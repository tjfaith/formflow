# Phase 0 design worksheet — FormFlow

## 2.1 Tier boundaries

| Tier | Owns | Boundary and reason |
| --- | --- | --- |
| Frontend | Next.js UI, browser assets, same-origin `/api` proxy | The only public entry point, bound to VM port 80. It can be changed without rebuilding the API or database. It has no database credentials. |
| Backend | Express routes, validation, Prisma, schema migrations | Serves the frontend over the private Compose network and is not published to the host. Separating it keeps DB access and application logic off the public edge. |
| Database | PostgreSQL form records and persistent Docker volume | Owns durable state independently of disposable frontend/backend containers. It is not published to the host or internet. |

```text
Browser -> VM public IP:80 -> frontend -> backend:5000 -> postgres:5432
                                  private Compose network
```

This is a single-VM design because the founder does not want a second full staging environment. Automated builds, health checks, smoke checks, and a prior-image rollback reduce deployment risk within that budget. It does not provide high availability if the VM itself fails.

## 2.2 Versioning, live-version proof, rollback

Every commit deployed from `main` produces **two image tags with the same full 40-character Git SHA**:

```text
<Docker Hub username>/formflow-frontend:git-<full SHA>
<Docker Hub username>/formflow-backend:git-<full SHA>
```

GitHub Actions builds and pushes these tags; no `latest` tag is used. The matching SHA ties the two images to one source revision. Enable immutable tag settings in Docker Hub if available. The workflow has one production concurrency group so deployments do not overlap. The PostgreSQL image is pinned to the `17-alpine` version family; for stronger supply-chain reproducibility, pin its digest before the final demo and plan updates separately.

The VM stores non-secret `IMAGE_TAG=git-<SHA>` in `/opt/formflow/release.env`. The deployment script changes this file only after both images are pulled and records successful/failed releases in `deployment-history.log`. `scripts/status.sh` prints that declared tag **and** inspects the actual running frontend/backend container image references and image IDs; it also reads the API-reported version. A file alone is not proof that the containers are running that version, which is why status checks both.

Rollback steps:

1. Find the prior known-good full SHA in `deployment-history.log` or the successful GitHub Actions run.
2. Run `bash scripts/status.sh` and save its output.
3. Run `bash scripts/rollback.sh git-<prior SHA>` on the VM. This pulls both old images, changes `release.env`, replaces the application containers, waits for database/API/frontend health, and checks HTTP endpoints. It does **not** delete the PostgreSQL volume.
4. Run `bash scripts/status.sh` again; match both actual image tags and IDs to the target release, then load the public IP on port 80 and test a form.
5. Save before/after screenshots, command logs, and the new history entry. If a normal deployment fails, `deploy.sh` automatically attempts this same restoration using the previously recorded tag and leaves the workflow red.

Image rollback does not roll back schema migrations or lost data. Migrations must be additive/backward compatible until the demo; take a database backup before any destructive schema change. There is a short replacement window on this one-VM design, not a zero-downtime guarantee.

## 2.3 Secrets handling plan

| Secret or configuration | Location | Why |
| --- | --- | --- |
| PostgreSQL password | VM `/opt/formflow/.env`, mode 600; local ignored `.env` | Passed into PostgreSQL and used to construct the backend's `DATABASE_URL`. Generate a random hex value so URL encoding is unambiguous. |
| Docker Hub access token | GitHub Actions secret `DOCKERHUB_TOKEN` | Allows CI to push the two repositories. Public images need no registry credential on the VM. |
| VM SSH private key | GitHub Actions secret `VM_SSH_KEY`; operator's private key store | Allows automated deployment and operator login. Only the public key is installed on the VM. |
| VM SSH host key | GitHub Actions secret `VM_KNOWN_HOSTS` (not confidential) | Pins the destination to prevent connecting to an impostor host. |
| Docker Hub username, VM host/IP, VM user | GitHub Actions variables; Docker Hub username also in VM `.env` | These are configuration values, not secrets. |
| External API keys | None in the current application | Add a GitHub/VM secret only if a future feature needs one. Never add it to frontend assets. |

No secret is hardcoded in a Dockerfile, workflow, source file, or committed to the repository. `.env`, `release.env`, private keys, generated outputs, and logs are Git ignored. The VM never stores the Docker Hub push token because it pulls public images. The browser never receives database credentials.

## Build alignment

The implementation follows the three-tier, SHA-tagged, single-VM design above. The deployment workflow transfers only version-controlled Compose and script files automatically over SSH; this is intentional automation, not the previous untracked manual file-copy process. The database uses a persistent named volume and is never re-created with `down -v` during deploy or rollback.
