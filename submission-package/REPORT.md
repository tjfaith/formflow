# FormFlow project report

## Project and design decision

FormFlow is a small form management application. The founder needs frequent releases, an exact answer to which version is live, and a reliable way back to the last healthy release without paying for a second staging environment. The design uses one Linux VM, immutable Git SHA image tags, automated verification and deployment, health checks, and a prior-release rollback.

## Architecture

```text
Browser -> public VM port 80 -> Next.js frontend -> Express API -> PostgreSQL
                                   private Compose network   persistent volume
```

The frontend serves the UI and proxies `/api` requests. The backend owns form routes, validation, Prisma, and database migrations. PostgreSQL holds durable form records in a named volume. The API and database are not published publicly. The tier boundaries, their reasons, and the single-VM tradeoff are detailed in `PHASE_0_DESIGN.md`. Code paths below refer to the [GitHub repository](https://github.com/tjfaith/formflow).

## Configuration and secrets

`docker-compose.yml` defines the three production services, network, volume, dependencies, and health checks. `docker-compose.local.yml` provides local builds and a loopback-only PostgreSQL port for development. The frontend and backend Dockerfiles are in their respective repository directories. `.env.example` documents configuration names; real `.env` files and SSH keys are excluded from this package.

The VM stores the PostgreSQL password in a restricted `.env` file. GitHub Actions stores the Docker Hub token and VM SSH key as secrets. The browser receives no database credential. See `PHASE_0_DESIGN.md` for the full secrets plan.

## Build, release, and rollback

`.github/workflows/ci-cd.yml` verifies both apps and the deployment scripts, builds both container images, tags them `git-<full 40-character commit SHA>`, pushes them to Docker Hub, and deploys over SSH. The VM's `release.env` records the selected tag. `scripts/status.sh` compares that tag with actual running image references, image IDs, health, and API version.

`scripts/deploy.sh` pulls both images, waits for healthy containers, and checks `/` and `/api/db-check`. On a failed deployment it attempts to restore the previous tag. `scripts/rollback.sh` supports an operator-selected prior tag. The PostgreSQL volume is retained. The exact setup, deployment, rollback, and teardown commands are in the [repository README](https://github.com/tjfaith/formflow#readme).

## Verification and current limit

The public app at `http://102.37.20.21` is shown in `evidence/public-site/` with saved forms. GitHub Actions [run #8](https://github.com/tjfaith/formflow/actions/runs/48285636869) shows successful verify, publish, and deploy jobs. Docker Hub screenshots show matching frontend and backend tags for commit `7352caef58c123a67a8128c1be411094b360bd0c`. `evidence/vm/01-live-release-and-history.png` shows that release and three healthy containers. Its history includes two automatic restore entries for earlier failed releases. The [failed deploy job](https://github.com/tjfaith/formflow/actions/runs/48264007622/job/148165557440) shows the prior tag being restored and all three services becoming healthy; it remains red because the attempted release failed. A separate controlled manual rollback is documented by `evidence/vm/05-manual-rollback-status-before.png` through `07-manual-rollback-status-after-and-history.png`: the deployed release changes from `git-7352caef58c123a67a8128c1be411094b360bd0c` to `git-952463923b1cf5e634e07ce468549afc457ef8a6`, both running image IDs change, and the containers and API are healthy afterward. The `evidence/local-verification/` logs show local frontend lint/build, backend build, and scripted deployment/rollback logic tests for the earlier source baseline. A recovered public UI screenshot would strengthen the persistence claim. The completed incident report is in `INCIDENT_REPORT.md`. `evidence/PRODUCTION_EVIDENCE.md` indexes the captures.

## Challenges and solutions

Local API development initially failed because its configured PostgreSQL port was unavailable. A local PostgreSQL database was started on port 5433 and the Prisma migration was applied; the frontend proxy then returned the forms response successfully. This local setup is separate from the VM's private Compose database. The production incident is documented in `INCIDENT_REPORT.md`: an intentionally failing frontend startup command caused an unhealthy deployment, which the automatic restore recovered; a later controlled rollback provided before/after image and API proof.
