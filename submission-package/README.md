# FormFlow Capstone Project Submission

This package contains the documentation and evidence for the compulsory Dockerized 3-Tier Application project. The application source code, Dockerfiles, Compose files, workflow, and scripts are in the public GitHub repository linked below.

**GitHub Repository:** https://github.com/tjfaith/formflow
**Verified Deployment Commit:** `7352caef58c123a67a8128c1be411094b360bd0c`
**Live Demo URL:** http://102.37.20.21
**Submission Status:** Public repository access and a live API rehearsal are verified. The successful pipeline, matching Docker Hub SHA tags, VM health, manual rollback, and incident report are documented. The actual reviewer presentation remains to be performed; a post-rollback public UI capture would strengthen persistence proof.

## What's Included

| Folder/File | Description |
| --- | --- |
| `REPORT.md` | Explains the project architecture, configurations, deployment process, versioning strategy, rollback process, and tests carried out. |
| `PHASE_0_DESIGN.md` | Documents the tier boundaries, release strategy, secrets plan, and rollback approach. |
| `INCIDENT_REPORT.md` | Documents the real VM failure and recovery during the deliberate rollback test, with evidence links and design reflection. |
| `SUBMISSION_CHECKLIST.md` | Shows the project requirements and what has been completed or is still pending. |
| `DEMO_GUIDE.md` | Contains the steps and commands to follow when presenting the project. |
| `evidence/local-verification/` | Contains the results of the local linting, build, and deployment tests carried out. These are local test results and do not count as proof of a successful production deployment. |
| `evidence/public-site/`, `evidence/github-actions/`, `evidence/docker-hub/` | Original screenshots of the live app, successful pipeline, and matching image tags for release `git-7352caef58c123a67a8128c1be411094b360bd0c`. |
| `evidence/vm/` | VM screenshots showing deployment history, startup logs, and a controlled rollback with before/after status, image IDs, and healthy API. |
| `evidence/12-live-demo-rehearsal.json` | Public repository access, live endpoint checks, deployed version, and a persisted demonstration form. |
| `evidence/PRODUCTION_EVIDENCE.md` | Indexes the production screenshots and remaining VM and rollback evidence. |

Use the GitHub repository link above to review the implementation; this folder contains the submission documents and captures.
