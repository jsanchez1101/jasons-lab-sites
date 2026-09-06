# NetOps trajectory export handoff

## Purpose

Run the first stage on `node1`, the frozen benchmark box. The raw file stays there. Only the projected, sanitized JSONL and its manifest may be copied to the portfolio workstation.

## What the source contains

`trajectories/trajectories.jsonl` is append-only and has one JSON object per task attempt. Each record includes the task ID, prompt, frozen pass/fail result, machine failure reason, model name, iteration count, and message transcript. The exporter also verifies a normalized prompt hash against the exact frozen `evals/tasks.yaml` so an ID cannot conceal prompt drift.

## Operator exercise

From the NetOps Agent repository on `node1`:

```bash
pwd
ls -lh trajectories/trajectories.jsonl evals/tasks.yaml
python3 - <<'PY'
import json
from collections import Counter
from pathlib import Path

rows = [json.loads(line) for line in Path("trajectories/trajectories.jsonl").read_text().splitlines() if line]
print("records:", len(rows))
print("models:", Counter(row.get("model") for row in rows))
print("frozen verdicts:", Counter(type(row.get("success")).__name__ for row in rows))
PY
```

Do not copy the raw JSONL. First place `sanitize_trajectory_source.py` on node1 and run:

```bash
python3 sanitize_trajectory_source.py \
  trajectories/trajectories.jsonl \
  outputs/portfolio-trajectories.sanitized.jsonl \
  --model=qwen2.5-vyos:latest \
  --expect-records=120 \
  --expect-prompts=12
```

Verify the generated manifest and independently recompute the digest:

```bash
cat outputs/portfolio-trajectories.sanitized.jsonl.manifest.json
sha256sum outputs/portfolio-trajectories.sanitized.jsonl
```

The two SHA-256 values must match, `tailscale_cgnat_matches` must be `0`, and `mac_address_matches` must be `0`. The record count and model counts tell us whether the append-only log contains exactly one 10-run post-training benchmark or needs an explicit selection step. Stop here and bring those counts back for review before transfer.

## Portfolio-side build

After the approved sanitized JSONL arrives, the static artifact is built with:

```bash
npm run export:trajectories -- \
  --tasks=/path/to/evals/tasks.yaml \
  --trajectories=/path/to/portfolio-trajectories.sanitized.jsonl \
  --evaluation=/path/to/vyos_posttrain_evaluation.json \
  --failure-analysis=/path/to/failure-analysis.json \
  --output=public/data/netops-trajectories.json
```

The build fails on an unmatched or drifted prompt, a missing frozen grader verdict, an incorrect per-task attempt/pass count, a headline other than the aggregate-derived score, fixture data, or any surviving Tailscale CGNAT address. Verdicts and machine reason codes come from stored frozen-evaluator records; the exporter verifies their counts and prompt lineage but does not rerun the graders. The exporter does not substitute the obsolete substring grader.
