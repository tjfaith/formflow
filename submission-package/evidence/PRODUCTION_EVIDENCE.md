# Production evidence

Screenshots supplied on December 9, 2026 are preserved in the folders below. The public demo is `http://102.37.20.21`, and the successful release shown in GitHub Actions and Docker Hub is `git-7352caef58c123a67a8128c1be411094b360bd0c`.

## Live application

- `public-site/01-live-overview.png`: public IP in the browser address bar without a port suffix; overview shows saved forms.
- `public-site/02-live-all-forms.png`: public IP and the list of saved forms.
- `public-site/03-create-form-entry.png`: populated create-form dialog before submission.
- `public-site/04-saved-customer-feedback.png`: the newly created Customer Feedback form appears in the list behind a delete confirmation dialog. This screenshot does not show a deletion.

## GitHub Actions

- `github-actions/01-successful-run-summary.png`: [run #8](https://github.com/tjfaith/formflow/actions/runs/48285636869), with successful verify, publish, and deploy jobs on commit `7352cae`.
- `github-actions/02-verify-job.png`: successful verify job.
- `github-actions/03-publish-job.png`: successful publish job.
- `github-actions/04-deploy-job.png`: successful deploy job.
- `github-actions/05-failed-deploy-auto-restore-healthy.png`: [failed run](https://github.com/tjfaith/formflow/actions/runs/48264007622/job/148165557440) shows the frontend becoming unhealthy, `Restoring last known-good release git-076ecb78ad27f6b6296d7642e1e392f3465414b7`, then PostgreSQL, backend, and frontend all reporting healthy. The job exits with code 1 because the attempted release failed; that red job status does not mean the restore failed.
- `github-actions/06-failed-run-summary.png`: the same run's summary, with verify and publish successful and deploy failed.

## Docker Hub

- `docker-hub/01-repositories.png`: both public repositories under `tjfaith`.
- `docker-hub/02-backend-overview.png` and `docker-hub/03-backend-sha-tags.png`: backend repository and its full `git-7352caef58c123a67a8128c1be411094b360bd0c` tag.
- `docker-hub/04-frontend-overview.png` and `docker-hub/05-frontend-sha-tags.png`: frontend repository and the same full SHA tag.

The `git-...` value is the Git commit based release tag. The shorter `sha256:` digest shown on Docker Hub identifies a container image and is a different value.

## Live rehearsal

`12-live-demo-rehearsal.json` records that the repository page and unauthenticated API were reachable, the public Overview and All forms routes returned HTTP 200, `/api/health` reported `git-7352caef58c123a67a8128c1be411094b360bd0c`, `/api/db-check` succeeded, and a new demonstration form appeared in a fresh forms request. The browser automation host was unavailable, so this is an HTTP/API rehearsal, not a screen capture of the reviewer presentation.

## VM screenshots

- `vm/01-live-release-and-history.png`: current declared tag `git-7352caef58c123a67a8128c1be411094b360bd0c`; Compose lists frontend, backend, and PostgreSQL as healthy. Deployment history shows successful releases and two `failed=... restored=...` entries for automatic rollback at 08:37:19 and 08:48:50 UTC on December 9, 2026.
- `vm/02-compose-logs-start.png`, `vm/03-compose-logs-database.png`, and `vm/04-compose-logs-backend-ready.png`: container startup logs, including PostgreSQL accepting connections and the backend reporting no pending migrations and listening on port 5000.
- `vm/05-manual-rollback-status-before.png`: `scripts/status.sh` before the controlled rollback shows release `git-7352caef58c123a67a8128c1be411094b360bd0c`, frontend and backend image IDs, three healthy containers, and the API reporting that release.
- `vm/06-manual-rollback-command-and-health.png`: `scripts/rollback.sh git-952463923b1cf5e634e07ce468549afc457ef8a6` pulls both prior images, replaces the application containers, reports `Deployment healthy`, and prints the new release, image IDs, and healthy API response.
- `vm/07-manual-rollback-status-after-and-history.png`: a separate `scripts/status.sh` confirms both prior images and their new image IDs, all three healthy containers, and the API version. Deployment history records `deployed=git-952463923b1cf5e634e07ce468549afc457ef8a6 previous=git-7352caef58c123a67a8128c1be411094b360bd0c` at 14:25:09 UTC.

The failed job output and history establish that the automatic restore path ran and its Compose health wait finished with all three services healthy. That historical event does not have before/after image ID captures. The separate controlled manual rollback above supplies the complete before, command output, and healthy after sequence with actual image IDs. The screenshots document console output; the original `.txt` files created on the VM have not been copied into this package.

## Optional supporting captures

1. Azure VM and inbound network-rule capture, if the brief or reviewer expects infrastructure evidence.
2. A public browser screenshot after the manual rollback showing the recovered app and retained form data would strengthen the data-persistence proof.
3. Raw redacted VM text logs, if the reviewer needs machine-readable copies. The incident report already links the deployment log, history screenshot, and Dockerfile diff.

Keep private keys, tokens, database passwords, and `.env` values out of captures. `local-verification/` contains local checks, not evidence of a production rollback.
