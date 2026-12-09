# Submission checklist status

Mapped from pages 4-7 of `reference/Capstone Project Brief.pdf`. The compulsory FormFlow Dockerized three tier project applies to every group. Other group-only projects in the packet are outside this package.

| Requirement | Status | Package evidence or action |
| --- | --- | --- |
| GitHub repository with clear source structure and all code/scripts in one link | Prepared | `https://github.com/tjfaith/formflow`; `source/` contains the tracked app and deployment files. Confirm reviewer access to the repository. |
| Architecture, configuration, and deployment documentation | Prepared | `REPORT.md`, `source/README.md`, `source/docs/phase-0-design.md` |
| Phase 0 tier boundaries, tagging strategy, secrets plan | Prepared | `source/docs/phase-0-design.md` |
| Frontend/backend Dockerfiles and three-service Compose | Prepared | `source/frontend/Dockerfile`, `source/backend/Dockerfile`, `source/docker-compose.yml` |
| GitHub Actions build, push, and SSH deploy pipeline | Prepared in code | `source/.github/workflows/ci-cd.yml`; a successful production run capture is still required. |
| Versioned Docker Hub image tags | Prepared in code | SHA tagging in workflow and worksheet; add actual image-tag screenshots. |
| Linux VM publicly reachable by IP on port 80 without a port suffix | Not verified | Add public URL/IP and a browser screenshot with address bar visible. |
| Successful deployment and functioning app | Not verified | Add VM status output, successful workflow run, live UI with a persisted form, and API health checks. |
| Documented, performed rollback with screenshot/log proof | Not verified | Add before/after `status.sh`, rollback output or failed-deploy auto-restore output, and public UI verification. Local script test is only supporting evidence. |
| Incident report: symptom, investigation, root cause, fix/proof, design reflection | Incomplete | Complete `source/docs/incident-report.md` from actual VM evidence; do not submit it as a finished incident report yet. |
| Screenshots illustrating the build and deployment process | Incomplete | Follow `evidence/PRODUCTION_EVIDENCE.md`. |
| Live demo and explanation of design choices/challenges/solutions | Prepared as runbook | `DEMO_GUIDE.md`; perform with a working public URL. |

**Submission gate:** Replace the pending items with genuine captures and a completed incident report. Local build logs or commit history must not be labeled as production deployment proof.
