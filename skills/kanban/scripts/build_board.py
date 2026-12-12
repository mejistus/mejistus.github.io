#!/usr/bin/env python3
"""Render a kanban state file into one self-contained HTML research board.

    python3 build_board.py state.json out.html [--template board.html]

state.json holds the graph (nodes + edges). Experiment nodes may carry a "run" spec that points
at a JSON-lines metrics file and a log; the builder then derives status, a live progress line,
the reported result, a delta against a baseline node, and detail tables. Nothing is fetched over
the network and the output has no external dependencies.
"""
import argparse, datetime, html, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_TEMPLATE = os.path.join(HERE, '..', 'assets', 'board.html')


def read_rows(path):
    if not path or not os.path.exists(path):
        return []
    rows = []
    for line in open(path, errors='replace'):
        line = line.strip()
        if line:
            try:
                rows.append(json.loads(line))
            except json.JSONDecodeError:
                pass  # a half-written last line while the run is appending
    return rows


def matches(row, where):
    return all(row.get(k) == v for k, v in (where or {}).items())


def num(v):
    return f'{v:.2f}' if isinstance(v, float) else str(v)


def result_row(run, rows):
    spec = run.get('result')
    if not spec:
        return None
    need = spec.get('keys', [])
    if spec.get('best_by'):  # explicitly labelled post-hoc pick, e.g. a checkpoint chosen by a metric
        cand = [r for r in rows if matches(r, spec.get('where')) and all(k in r for k in need) and spec['best_by'] in r]
        return max(cand, key=lambda r: r[spec['best_by']]) if cand else None
    for r in reversed(rows):
        if matches(r, spec.get('where')) and all(k in r for k in need):
            return r
    return None


def resolve(run, base_dir):
    """Relative metrics/log paths are relative to the state file."""
    for k in ('metrics', 'log'):
        if run.get(k) and not os.path.isabs(run[k]):
            run[k] = os.path.join(base_dir, run[k])


def enrich(n, nodes, rows_cache):
    run = n.get('run')
    if not run:
        return
    rows = rows_cache.setdefault(n['id'], read_rows(run.get('metrics')))
    log = run.get('log')
    if run.get('auto_status', True):
        text = open(log, errors='replace').read() if log and os.path.exists(log) else None
        if text is not None and run.get('done_marker') and run['done_marker'] in text:
            n['status'] = 'done'
        elif text is not None or rows:
            n['status'] = 'running'

    # live line: progress keys from the last row + latest values of metrics_show
    live = []
    if rows:
        total = run.get('total', {})
        prog = [f"{k} {rows[-1][k]}" + (f"/{total[k]}" if k in total else '') for k in run.get('progress', []) if k in rows[-1]]
        if prog:
            live.append('，'.join(prog))
        show = run.get('metrics_show', [])
        if show:
            latest = next((r for r in reversed(rows) if all(k in r for k in show)), None)
            if latest:
                tag = ''.join(f"{k} {latest[k]} " for k in run.get('progress', [])[:1] if k in latest)
                live.append(tag + ' / '.join(num(latest[k]) for k in show) + f"（{' / '.join(show)}）")
    if live and n.get('status') != 'done':
        n['live'] = '；'.join(live)

    # reported result and delta vs baseline
    spec = run.get('result')
    r = result_row(run, rows)
    if spec and r:
        keys = spec.get('keys', [])
        lines = [f"{spec.get('label', 'result')}: " + ' / '.join(num(r[k]) for k in keys) + f"（{' / '.join(keys)}）"]
        base_id = run.get('baseline')
        if base_id and base_id in nodes and nodes[base_id].get('run'):
            b = result_row(nodes[base_id]['run'], rows_cache.setdefault(base_id, read_rows(nodes[base_id]['run'].get('metrics'))))
            if b:
                lines.append(f"Δ vs {base_id}: " + ' / '.join(f"{r[k] - b[k]:+.2f}" for k in keys if k in b))
        n['result'] = '\n'.join(lines + ([n['result']] if n.get('result') and spec.get('keep_manual_result') else []))

    tables = []
    for t in run.get('tables', []):
        sel = [x for x in rows if all(k in x for k in t.get('where_has', []))] if t.get('where_has') else rows
        cols = t['keys']
        tables.append({'title': t['title'], 'columns': cols,
                       'rows': [{c[0]: x.get(c[0]) for c in cols} for x in sel][-t.get('max_rows', 200):],
                       'highlight': t.get('highlight'), 'newest_first': t.get('newest_first', True)})
    if tables:
        n['tables'] = tables


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('state')
    ap.add_argument('out')
    ap.add_argument('--template', default=DEFAULT_TEMPLATE)
    a = ap.parse_args()
    state = json.load(open(a.state, encoding='utf-8'))
    nodes = {n['id']: n for n in state['nodes']}
    ids = set(nodes)
    bad = [e for e in state.get('edges', []) if e[0] not in ids or e[1] not in ids]
    if bad:
        print(f'warning: edges with unknown node ids dropped: {bad}', file=sys.stderr)
        state['edges'] = [e for e in state['edges'] if e not in bad]
    base_dir = os.path.dirname(os.path.abspath(a.state))
    for n in state['nodes']:
        if n.get('run'):
            resolve(n['run'], base_dir)
    cache = {}
    for n in state['nodes']:
        try:
            enrich(n, nodes, cache)
        except Exception as e:  # one broken run must not stop the board from refreshing
            n['live'] = f'(build error: {type(e).__name__}: {e})'
    state['updated'] = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    tpl = open(a.template, encoding='utf-8').read()
    payload = json.dumps(state, ensure_ascii=False).replace('</', '<\\/')
    out = tpl.replace('/*__STATE__*/null', payload).replace('__TITLE__', html.escape(state.get('title', 'Research board')))
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    tmp = a.out + '.tmp'
    open(tmp, 'w', encoding='utf-8').write(out)
    os.replace(tmp, a.out)  # atomic: a browser reload never sees a half-written file


if __name__ == '__main__':
    main()
