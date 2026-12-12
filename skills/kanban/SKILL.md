---
name: kanban
description: Build and maintain a live research board — one self-contained HTML file showing a draggable, zoomable graph of findings → hypotheses → innovations → experiments, with in-progress nodes outlined, click-for-details panels, system/light/dark themes, and automatic rebuilds every N minutes from training metrics. Use when the user asks for a 看板 / kanban / research dashboard / progress board / "dynamic board" for an ongoing research or ML project, wants to watch long-running experiments while away, or wants hypotheses and results tracked as a graph rather than a table.
compatibility: Python 3.9+ (standard library only) to build. Optional Playwright + Chromium for the headless render check. The output HTML needs no network and no external files.
metadata:
  version: "1.0"
  last-reviewed: "2026-12-13"
---

# Kanban research board

One HTML file, one picture: a graph whose nodes are **findings, hypotheses, innovations and
experiments**, laid out left to right in that order, with edges for "motivates / tests / builds on".
Running work wears a thick animated outline, so the user can see at a glance where the project is.
The page rebuilds from a state file plus live metrics on a timer, so it stays current while the user
is away.

## What the page does (don't re-implement — it's in `assets/board.html`)

- **Graph only.** Cards show type, id, status, title and a two-line summary. Clicking a card opens a
  side panel with the full description, result, live progress, metric tables and links to connected
  nodes. Esc or clicking outside closes it.
- **Drag** cards (movement under 4 px still counts as a click). **Pan** by dragging the background or
  scrolling; **zoom** with Ctrl/⌘+wheel or pinch, `+`/`-`, `0` to fit. Positions and view persist in
  `localStorage` per board.
- **Theme** follows the system by default. The 主题/Theme button cycles system → light → dark and the
  choice is remembered. Both modes are designed palettes (validated with the dataviz checks), not an
  automatic inversion.
- **Status encoding never relies on colour alone.** Type = colour, card shape and a text label;
  running = outline plus animated incoming edges; pending = dashed border; negative = hatched.
- **Auto refresh** every `refresh_minutes` (default 15). A reload is postponed while a detail panel is
  open.
- UI strings in Chinese (`"lang": "zh"`, default) or English (`"lang": "en"`).

## Workflow

1. **Write the state file** — see `references/state-schema.md`, and start from
   `assets/example/state.json`. Put the board's content in it: what was found, what is hypothesised,
   which innovation tests which hypothesis, which experiment tests which innovation. Each experiment
   that has a training run gets a `run` spec pointing at its metrics JSON-lines file and log.
2. **Make the runs write JSON lines.** One object per line, appended as training goes. For example,
   `{"epoch": 3, "step": 120, "loss": 1.9}` during training, then
   `{"epoch": 3, "done": true, "mAP": 51.2, ...}` after evaluation. The builder never parses free-form
   logs for numbers. It only checks the log for the `done_marker` string.
3. **Build once and look at it:**
   ```bash
   python3 scripts/build_board.py state.json out/index.html
   python3 scripts/check_board.py out/index.html /tmp/board   # optional: needs playwright
   ```
   Read the screenshots it writes (`/tmp/board_light.png`, `_dark.png`, `_panel.png`) before telling
   the user it works.
4. **Keep it fresh.** Run the loop *detached* (tmux/systemd/nohup), never as a child of a short-lived
   agent tool call, because it would die with that session:
   ```bash
   tmux new-session -d -s board "scripts/board_loop.sh state.json out/index.html 900"
   tmux new-session -d -s boardhttp "cd out && python3 -m http.server 8765"   # if viewed remotely
   ```
5. **Edit the state as the project moves.** Add findings when results land, flip hypothesis status to
   `positive` / `negative` after the experiment's decision rule is applied, and add new nodes for new
   ideas. Experiment status is derived from the run (`pending` → `running` when the log or metrics
   appear → `done` when the log contains `done_marker`). Set `"auto_status": false` in the run spec to
   control it by hand.

## Content rules

- **Status must be honest.** `negative` is a result, not a failure to hide. An experiment that crashed
  is not `negative`: mark it `failed` and say why in the body.
- **Put the decision rule in the hypothesis body before the result exists**, e.g. "supported if
  mAP ≥ baseline + 0.5". The board then shows both the rule and the outcome.
- **Results quote the reported point** (the `result.where` row, e.g. a fixed epoch), not the best epoch
  picked after the fact, and the delta against the matched baseline (`run.baseline`).
- Card titles are short claims ("Camera bias fragments clusters"), not topic words ("Camera").
- Keep each node's `body` to what someone reading only that panel needs, without the rest of the chat.

## Files

| File | Purpose |
|---|---|
| `assets/board.html` | The page template (all CSS/JS inline). Data is injected at `/*__STATE__*/null`. |
| `scripts/build_board.py` | state + metrics → HTML. Atomic write, so a browser reload never sees a partial file. One broken run only marks that node. It never blanks the page. |
| `scripts/board_loop.sh` | Rebuild forever every N seconds. |
| `scripts/check_board.py` | Headless check: screenshots both themes, opens a panel, drags, zooms, toggles theme; non-zero exit on any page error. |
| `references/state-schema.md` | Every field of the state file and the `run` spec. |
| `assets/example/` | A runnable example (state + fake metrics). |

## Gotchas

- `pkill -f <pattern>` also kills the shell that runs it if the pattern appears in its own command
  line. Use `pkill -f "board_loo[p]"`.
- Relative `metrics` / `log` paths resolve against the state file's directory.
- Changing `id` (or `title` when `id` is unset) resets saved card positions, because they are keyed
  by it.
- If several nodes have no saved position, the board lays them out by type in columns. "重置布局 /
  Reset layout" does the same for every node.
