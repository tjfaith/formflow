# FormFlow capstone submission package

This package is for the compulsory Dockerized three tier app project in the supplied capstone brief. It contains a clean source snapshot, the architecture and deployment report, the Phase 0 worksheet, a demo guide, local verification logs, and an evidence checklist.

**Repository:** https://github.com/tjfaith/formflow  
**Snapshot commit:** `952463923b1cf5e634e07ce468549afc457ef8a6`  
**Public demo URL:** pending confirmation  
**Submission status:** evidence incomplete. Production deployment and rollback screenshots/logs and a completed incident report are still required.

## Contents

| Path | Purpose |
| --- | --- |
| `source/` | Versioned app code, Dockerfiles, Compose files, GitHub Actions workflow, scripts, README, and Phase 0 worksheet. Secrets and generated dependencies are excluded. |
| `REPORT.md` | Architecture, configuration, deployment, versioning, rollback, and verification narrative. |
| `SUBMISSION_CHECKLIST.md` | Requirement-by-requirement status against the brief. |
| `DEMO_GUIDE.md` | Live presentation sequence and commands. |
| `evidence/local-verification/` | Fresh local lint, build, and deployment logic test outputs. These do not prove a production deployment. |
| `evidence/PRODUCTION_EVIDENCE.md` | Required production captures and where to place them. |
| `reference/` | Original capstone brief used to map the checklist. |

The source repository is the code submission link. Give the reviewer the public demo URL and this package after the pending evidence is added. Do not add VM `.env` files, SSH keys, Docker Hub tokens, or private database credentials.
