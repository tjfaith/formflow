# FormFlow project report

## Project and design decision

FormFlow is a small form management application. The founder needs frequent releases, an exact answer to which version is live, and a reliable way back to the last healthy release without paying for a second staging environment. The design uses one Linux VM, immutable Git SHA image tags, automated verification and deployment, health checks, and a prior-release rollback.

## Architecture

```text
Browser -> public VM port 80 -> Next.js frontend -> Express API -> PostgreSQL
                                   private Compose network   persistent volume
```

The frontend serves the UI and proxies `/api` requests. The backend owns form routes, validation, Prisma, and database migrations. PostgreSQL holds durable form records in a named volume. The API and database are not published publicly. The tier boundaries, their reasons, and the single-VM tradeoff are detailed in `source/docs/phase-0-design.md`.

## Configuration and secrets

`source/docker-compose.yml` defines the three production services, network, volume, dependencies, and health checks. `source/docker-compose.local.yml` provides local builds and a loopback-only PostgreSQL port for development. The frontend and backend Dockerfiles are in their respective source directories. `source/.env.example` documents configuration names; real `.env` files and SSH keys are excluded from this package.

The VM stores the PostgreSQL password in a restricted `.env` file. GitHub Actions stores the Docker Hub token and VM SSH key as secrets. The browser receives no database credential. See `source/docs/phase-0-design.md` for the full secrets plan.

## Build, release, and rollback

`source/.github/workflows/ci-cd.yml` verifies both apps and the deployment scripts, builds both container images, tags them `git-<full 40-character commit SHA>`, pushes them to Docker Hub, and deploys over SSH. The VM's `release.env` records the selected tag. `source/scripts/status.sh` compares that tag with actual running image references, image IDs, health, and API version.

`source/scripts/deploy.sh` pulls both images, waits for healthy containers, and checks `/` and `/api/db-check`. On a failed deployment it attempts to restore the previous tag. `source/scripts/rollback.sh` supports an operator-selected prior tag. The PostgreSQL volume is retained. The exact setup, deployment, rollback, and teardown commands are in `source/README.md`.

## Verification and current limit

The `evidence/local-verification/` logs show successful frontend lint/build, backend build, and the scripted deployment/rollback logic test for this snapshot. These checks do not establish that a public VM deployment or production rollback succeeded. The required public URL, production screenshots/logs, and completed incident report must be added before submission. `evidence/PRODUCTION_EVIDENCE.md` lists the captures.

## Challenges and solutions

Local API development initially failed because its configured PostgreSQL port was unavailable. A local PostgreSQL database was started on port 5433 and the Prisma migration was applied; the frontend proxy then returned the forms response successfully. This local setup is separate from the VM's private Compose database. The production rollback test still needs its actual VM evidence and investigation trail documented in `source/docs/incident-report.md`.
