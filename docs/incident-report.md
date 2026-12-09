# FormFlow incident report: frontend startup failure and rollback

**Date:** December 9, 2026 (UTC)
**Status:** Completed from production deployment history, GitHub Actions output, Git changes, and VM screenshots. The failed release was deliberately introduced to test rollback; the failure and recovery occurred on the production VM.

## Symptom and impact

The VM recorded a failed deployment of `git-3049fc07ef50f8b0cb572700bbcf4d9e0b4ce90d` and completed restoration at 08:48:50 UTC. The [failed deploy job](../submission-package/evidence/github-actions/05-failed-deploy-auto-restore-healthy.png) shows PostgreSQL and the backend becoming healthy while `formflow-frontend-1` became unhealthy. The job reported `Deployment failed during startup or health checks` and exited with code 1. Because the frontend is the only public entry point on port 80, that candidate release could not be accepted as a healthy production version.

The [VM deployment history](../submission-package/evidence/vm/01-live-release-and-history.png) records `failed=git-3049fc07ef50f8b0cb572700bbcf4d9e0b4ce90d restored=git-076ecb78ad27f6b6296d7642e1e392f3465414b7` at 08:48:50 UTC. A separate earlier failure at 08:37:19 UTC also restored `git-076ecb7...`; its cause is not established by this report. No request-level outage duration or user impact was measured, so none is claimed.

## Investigation trail

| Order | Evidence and check | Finding |
| --- | --- | --- |
| 1 | [GitHub Actions deploy log](../submission-package/evidence/github-actions/05-failed-deploy-auto-restore-healthy.png) | `verify` and `publish` passed, but Compose reported the frontend unhealthy during deployment. The job then printed `Restoring last known-good release git-076ecb7...`. |
| 2 | [VM deployment history](../submission-package/evidence/vm/01-live-release-and-history.png) | The failed `git-3049fc0...` tag and restored `git-076ecb7...` tag were recorded at 08:48:50 UTC. The prior tag had a successful deployment entry at 08:32:58 UTC. |
| 3 | `git show 3049fc07ef50f8b0cb572700bbcf4d9e0b4ce90d -- frontend/Dockerfile` and the [saved diff](../submission-package/evidence/local-verification/temporary-failure-change.txt) | The candidate image replaced `CMD ["node", "server.js"]` with `CMD ["node", "-e", "process.exit(1)"]`. This deliberately terminates the frontend process at startup. |
| 4 | [Recovery portion of the deploy log](../submission-package/evidence/github-actions/05-failed-deploy-auto-restore-healthy.png) and [deployment script](../scripts/deploy.sh) | The restore path recreated both application containers. PostgreSQL, backend, and frontend all reported healthy. The script writes the `restored=` history entry only after Compose's health wait and local `/api/db-check` and `/` smoke checks succeed. |
| 5 | `git show 952463923b1cf5e634e07ce468549afc457ef8a6 -- frontend/Dockerfile`, [later successful run](../submission-package/evidence/github-actions/01-successful-run-summary.png), and [manual rollback proof](../submission-package/evidence/vm/06-manual-rollback-command-and-health.png) | Commit `9524639` restored `CMD ["node", "server.js"]`. History records a successful deployment of that tag at 08:55:45 UTC. The later `7352cae` run succeeded, and a controlled rollback to `9524639` separately showed healthy containers and API. |

The available `docker compose logs` screenshots were taken after the successful releases and show normal PostgreSQL initialization and backend startup. They are [supporting evidence](../submission-package/evidence/vm/04-compose-logs-backend-ready.png), not logs from the unhealthy frontend candidate. The visible portion of the failed job screenshot does not show the attempted tag; VM history identifies it. No failed-candidate frontend log or standalone `/api/db-check` output was supplied; the conclusion about its process comes from the Dockerfile diff and the deploy health result.

## Root cause

The intentionally introduced frontend Dockerfile `CMD ["node", "-e", "process.exit(1)"]` made the process exit instead of starting the Next.js server. The container could not pass its health check. GitHub Actions verification and image publishing still succeeded because those stages build and validate the source but do not run the published frontend image through a production-style startup health check.

## Fix and proof of recovery

The deployment script restored the previously healthy `git-076ecb78ad27f6b6296d7642e1e392f3465414b7` images. The [failed job output](../submission-package/evidence/github-actions/05-failed-deploy-auto-restore-healthy.png) shows `Restoring last known-good release` followed by all three services becoming healthy; the [history entry](../submission-package/evidence/vm/01-live-release-and-history.png) records the restored tag. The workflow remained red because the attempted new deployment failed, even though recovery succeeded.

Commit `952463923b1cf5e634e07ce468549afc457ef8a6` removed the test command and restored `CMD ["node", "server.js"]`. The VM history shows that release deployed successfully at 08:55:45 UTC. The later [successful workflow run #8](../submission-package/evidence/github-actions/01-successful-run-summary.png) deployed `git-7352caef58c123a67a8128c1be411094b360bd0c`, which is also shown in the [public UI screenshots](../submission-package/evidence/public-site/01-live-overview.png).

A later controlled manual rollback provided a separate end-to-end check: [before status](../submission-package/evidence/vm/05-manual-rollback-status-before.png) showed `git-7352cae...` with healthy containers, matching API version, and actual frontend/backend image IDs; the [rollback output](../submission-package/evidence/vm/06-manual-rollback-command-and-health.png) reported `Deployment healthy: git-9524639...`; [after status and history](../submission-package/evidence/vm/07-manual-rollback-status-after-and-history.png) showed both images and their changed IDs on `git-9524639...`, all three containers healthy, a matching healthy API version, and `deployed=git-9524639... previous=git-7352cae...` at 14:25:09 UTC. The database container remained running. A public browser capture immediately after this manual rollback was not supplied, so retained form data at that moment is not independently shown.

## Design reflection

The Phase 0 design made the failure visible and recoverable: full Git SHA tags identified both candidate images, Compose health checks rejected the frontend, and the deployment script restored the prior known-good tag while retaining the PostgreSQL volume. Its status command compares the declared tag with actual running image references, IDs, health, and API version. On one VM, replacing containers can still cause a short service interruption, and an image rollback cannot reverse an incompatible database migration.

**Improvement:** Add a CI smoke test that starts the built frontend image and checks its container health and `/` before publishing. That would catch an image whose startup command exits immediately. Keep the production health gate and automatic restore as the final safeguard. For rollback confidence, record time-stamped before/after `status.sh` output and a public form check during future release drills.
