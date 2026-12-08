# FormFlow incident report

**Status:** Pending a real, verified VM deployment and incident. Complete this with actual evidence; do not present a simulation as a production event.

## Symptom

- Date/time (UTC):
- Deployed tag:
- What failed:
- How it was observed (command output, logs, screenshot link):

## Investigation trail

| Order | Check and command | What it showed | Ruled in or out |
| --- | --- | --- | --- |
| 1 | `bash scripts/status.sh` | | |
| 2 | `docker compose --env-file .env --env-file release.env logs --tail=100 backend frontend` | | |
| 3 | `curl -i http://127.0.0.1/api/db-check` | | |

## Root cause

One or two sentences based on the evidence:

## Fix and proof

- Change made or rollback tag:
- Before evidence:
- After evidence (including public IP on port 80 and actual image IDs):

## Design reflection

Explain whether the Phase 0 design made this failure more or less likely, easier or harder to catch, and one design improvement beyond the immediate fix:
