# State file schema

```jsonc
{
  "id": "bmil-sysu",                 // optional; keys saved layout in localStorage (defaults to title)
  "title": "BMIL × SYSU-MM01",       // <title> of the page
  "lang": "zh",                      // "zh" (default) | "en" — UI strings
  "refresh_minutes": 15,             // page reload interval; keep equal to the rebuild loop interval
  "labels": {                        // optional display names per type
    "finding": "发现", "hypothesis": "假设", "innovation": "创新", "experiment": "实验"
  },
  "nodes": [ /* Node */ ],
  "edges": [["F1", "H1"], ["H1", "I1"]]   // [from, to]; unknown ids are dropped with a warning
}
```

## Node

| field | required | meaning |
|---|---|---|
| `id` | yes | short unique id shown on the card (`F1`, `H2`, `E3`) |
| `type` | yes | `finding` \| `hypothesis` \| `innovation` \| `experiment` — sets column, colour, shape |
| `status` | yes | `done` \| `running` \| `pending` \| `positive` \| `negative` \| `failed` |
| `title` | yes | one-line claim |
| `body` | no | full description (newlines kept), shown in the panel; first line is the card summary |
| `result` | no | manual result text (experiments with a `run.result` spec get it generated) |
| `run` | no | live-run spec, below |

Card summary priority: result (when not running) → live line → result → first line of body.

## `run` spec (experiments)

```jsonc
"run": {
  "metrics": "runs/cdc/metrics.jsonl",   // JSON lines, appended by the training job
  "log": "runs/cdc/log.txt",             // optional; existence => running
  "done_marker": "FINISHED",             // optional; present in log => done
  "auto_status": true,                   // false: keep the node's status as written
  "progress": ["epoch", "step"],         // keys of the LAST row shown in the live line
  "total": {"epoch": 50},                // optional denominators ("epoch 17/50")
  "metrics_show": ["all_R1", "all_mAP"], // latest row having all these keys -> live line
  "result": {                            // the reported point
    "where": {"epoch": 48},              // row filter (exact match on every key)
    "keys": ["all_R1", "all_mAP", "all_mINP"],
    "label": "fixed48"
    // or "best_by": "all_R1" to report the row maximising a key — label it as such ("best by test R1")
  },
  "baseline": "E2",                      // node id whose result row is subtracted -> "Δ vs E2" line
  "tables": [                            // detail-panel tables
    {"title": "评估历史", "where_has": ["all_mAP"],
     "keys": [["epoch", "epoch"], ["all_R1", "All R1"], ["all_mAP", "All mAP"]],
     "highlight": ["epoch", 48],         // bold rows where row[key] == value
     "newest_first": true, "max_rows": 200}
  ]
}
```

Columns whose key is missing in every row are hidden automatically, so one table spec can be
shared across runs that log slightly different fields. Floats are shown with two decimals.
