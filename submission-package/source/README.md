# FormFlow capstone

FormFlow is a three-tier form management app: Next.js frontend, Express/Prisma API, and PostgreSQL. The deployment uses Docker Compose on one Azure Ubuntu VM. GitHub Actions verifies the code, builds two images, pushes immutable Git SHA tags to Docker Hub, and deploys over SSH. The frontend is served on the VM's public IP at **port 80**, with no port suffix in the browser address.

## Project layout

| Path | Purpose |
| --- | --- |
| `frontend/` | Next.js UI and frontend Dockerfile |
| `backend/` | Express API, Prisma schema/migrations, backend Dockerfile |
| `docker-compose.yml` | Three production containers and private network |
| `docker-compose.local.yml` | Local image build override |
| `.github/workflows/ci-cd.yml` | Verification, image publishing, SSH deployment |
| `scripts/deploy.sh` | Pull, deploy, smoke test, auto-restore on failure |
| `scripts/rollback.sh` | Deploy an older known-good SHA tag |
| `scripts/status.sh` | Show declared tag, actual container images and health |
| `docs/phase-0-design.md` | Required design worksheet |
| `docs/incident-report.md` | Report to complete after a real deployment incident |
| `docs/evidence/README.md` | Required screenshots and command outputs |

## Architecture

```text
Internet :80
    |
    v
Next.js frontend container -- /api rewrite --> Express API container --> PostgreSQL container
                                              private Compose network       persistent volume
```

Only the frontend publishes a host port. The API and database are reachable only on the Compose network. The PostgreSQL volume survives container replacement. The initial application has no external API keys or user accounts; it is a capstone demo, so do not enter sensitive information into forms. Read the [design worksheet](docs/phase-0-design.md) for the boundary, tagging, secrets, and rollback rationale.

## Local run from a clean clone

Install Docker Desktop with Compose. Copy `.env.example` to `.env` and replace the Docker Hub username and database password. Generate a **hex** password with `openssl rand -hex 24`; the hex format is required because Compose inserts it into a PostgreSQL URL. Keep `IMAGE_TAG=git-local` for local testing.

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up --build -d --wait
curl http://localhost/
curl http://localhost/api/health
curl http://localhost/api/db-check
```

Open `http://localhost/`. To stop without deleting form data:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml down
```

Do not run `down -v` unless you intentionally want to erase the database. On Windows PowerShell, use `Copy-Item .env.example .env` and `Invoke-WebRequest http://localhost/api/health`.

### Run the API and UI with npm

The backend's local `DATABASE_URL` points to PostgreSQL on `localhost:5433`. Start the database container before running `npm run dev` in `backend/`:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d postgres --wait
cd backend
npx prisma migrate deploy
npm run dev
```

Run `npm run dev` separately in `frontend/`. The local Compose override publishes PostgreSQL only on `127.0.0.1:5433`; keep the password in `backend/.env` equal to `POSTGRES_PASSWORD` in the root `.env`.

On Windows, an existing local cluster in `tmp/postgres-data` can be restarted after a reboot with `powershell -ExecutionPolicy Bypass -File scripts/start-local-db.ps1`. Keep that data directory if you want to retain local forms.

## Azure setup: what to do next

The following steps are for **your later cloud setup**. No Azure VM, Docker Hub push, GitHub deployment, or real rollback evidence has been created by this repository preparation.

### 1. Create the Docker Hub repositories

Create two **public** repositories in your Docker Hub account: `formflow-frontend` and `formflow-backend`. Public repositories allow the VM to pull images without storing a Docker Hub token there. Create a Docker Hub personal access token with permission to push to these repositories. Keep the token private. Enable immutable tags on these repositories if available so a `git-<SHA>` tag cannot be overwritten.

### 2. Create the Azure VM

In the [Azure portal](https://portal.azure.com), create a resource group (for example `formflow-rg`) and a **Linux virtual machine**:

1. Choose **Ubuntu Server 24.04 LTS**, a size with at least 2 vCPUs and 4 GiB RAM for the three containers, and SSH public-key authentication. Record the SSH username (for example `azureuser`). Keep the downloaded private key outside this repo.
2. Give the VM a **static public IP** so GitHub Actions and the demo URL do not change. Record the IP.
3. In the VM network security group, allow inbound TCP **80** for the app and TCP **22** for SSH. Do not open 3000, 5000, or 5432. GitHub-hosted runners need to reach SSH, so an IP allowlist for port 22 requires a compatible runner/network design. Use key authentication and disable password login.
4. Keep enough disk space for Docker images, release history, and the PostgreSQL volume. Review Azure's displayed price before creating the VM.

Azure's [VM portal guide](https://learn.microsoft.com/en-us/azure/virtual-machines/linux/quick-create-portal) shows the VM and inbound-rule screens. The app must open as `http://<PUBLIC_IP>/`, **without `:3000` or any other port suffix**.

### 3. Install Docker Engine and Compose on the VM

SSH into the VM using the key Azure gave you:

```bash
ssh -i /path/to/your-key.pem azureuser@<PUBLIC_IP>
```

On the Ubuntu VM, install Docker from [Docker's official Ubuntu repository](https://docs.docker.com/engine/install/ubuntu/):

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker "$USER"
```

Log out and SSH back in so the new group applies. `docker version` and `docker compose version` should work. Docker group membership grants root-equivalent host access; use this account only for trusted deployment work.

### 4. Prepare the VM's private environment file

```bash
sudo mkdir -p /opt/formflow/scripts
sudo chown -R "$USER:$USER" /opt/formflow
cd /opt/formflow
umask 077
openssl rand -hex 24
nano .env
```

Paste the three variables from `.env.example` into `/opt/formflow/.env`, replacing:

| Variable | Value |
| --- | --- |
| `DOCKERHUB_USERNAME` | Your exact Docker Hub account name |
| `IMAGE_TAG` | Leave `git-local`; the deployment script writes the live SHA to `release.env` |
| `POSTGRES_PASSWORD` | The random **hex** string from `openssl rand -hex 24` |

Run `chmod 600 /opt/formflow/.env`. Never commit or upload this file to GitHub. `DATABASE_URL` is built inside Compose from this password, so it is not another value to copy.

### 5. Configure GitHub Actions

Push this repository to `main` on GitHub. In **Settings → Secrets and variables → Actions**, add these [repository variables and secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets):

| Type | Name | Value |
| --- | --- | --- |
| Variable | `DOCKERHUB_USERNAME` | Same name as VM `.env` |
| Variable | `VM_HOST` | Static Azure public IP |
| Variable | `VM_USER` | Azure SSH username |
| Secret | `DOCKERHUB_TOKEN` | Docker Hub access token |
| Secret | `VM_SSH_KEY` | Complete SSH private key text, including BEGIN/END lines |
| Secret | `VM_KNOWN_HOSTS` | Verified SSH host-key line for the VM |

For `VM_KNOWN_HOSTS`, run `ssh-keyscan -t ed25519 <PUBLIC_IP>` on your own machine, and verify its fingerprint against the VM's `/etc/ssh/ssh_host_ed25519_key.pub` fingerprint obtained through Azure's VM Run Command or a trusted initial console connection. Save the verified `ssh-keyscan` line as the secret. Do not use `StrictHostKeyChecking=no`.

The workflow uses a GitHub environment named `production`. Create it under **Settings → Environments** and restrict it to `main` if your GitHub plan supports branch rules. The workflow references repository-level variables/secrets listed above.

### 6. Trigger the first deployment

Push a commit to `main` or run **Actions → Build, publish and deploy → Run workflow**. The workflow runs frontend lint/build and backend generation/build, publishes:

```text
<DOCKERHUB_USERNAME>/formflow-frontend:git-<full-40-character-commit-SHA>
<DOCKERHUB_USERNAME>/formflow-backend:git-<same-full-40-character-commit-SHA>
```

It then uploads the version-controlled Compose/scripts files through SSH, pulls both images, waits for health checks, and tests `/` and `/api/db-check`. It never pushes or deploys `latest`. If the deployment fails and an earlier release exists, the script restores the prior tag automatically and the workflow remains failed. The first deployment has no prior release to restore.

Open `http://<PUBLIC_IP>/`. Create a form, refresh, and verify that it remains. Test `http://<PUBLIC_IP>/api/health` and `http://<PUBLIC_IP>/api/db-check`. No port suffix should be required. Because this demo uses HTTP, avoid sensitive form data; add a domain and HTTPS before real users.

### 7. Prove the exact production version

SSH into the VM and run:

```bash
cd /opt/formflow
bash scripts/status.sh
cat release.env
tail -n 10 deployment-history.log
```

`status.sh` shows the declared release, each running container's exact image tag and image ID, health, and the API's reported version. Match the SHA with the successful GitHub Actions run and Docker Hub tags. The container image IDs are the strongest evidence of the actual binaries running.

### 8. Perform and document a real rollback

After **two distinct successful deployments**, record the older known-good full SHA from `deployment-history.log`. On the VM:

```bash
cd /opt/formflow
bash scripts/status.sh
bash scripts/rollback.sh git-<OLDER_FULL_40_CHARACTER_SHA>
bash scripts/status.sh
curl -fsS http://127.0.0.1/api/db-check
```

Refresh the public page and confirm form data remains. Save screenshots of the before/after `status.sh` output, the successful rollback command, the public page, and GitHub Actions/Docker Hub release tags in `docs/evidence/`. The rollback reuses the same health checks and records a new history entry. **Do not delete the PostgreSQL volume.** Schema changes must remain backward compatible with the prior release; restoring images does not reverse a database migration.

### 9. Finish the capstone evidence

Follow [the evidence checklist](docs/evidence/README.md). After a real deployment and rollback, complete [the incident report](docs/incident-report.md) using actual logs/screenshots and a real symptom, investigation, root cause, fix, and design reflection. Do not invent a production incident. Add the public IP and screenshots to the repository documentation before submission, then give the live demo.

## Troubleshooting

- **Workflow cannot SSH:** verify VM IP/user, TCP 22 rule, `VM_SSH_KEY`, and the verified `VM_KNOWN_HOSTS` line.
- **Images cannot be pulled:** check both Docker Hub repositories are public and the username matches the VM `.env`.
- **Frontend opens but forms fail:** inspect `bash scripts/status.sh`, `docker compose --env-file .env --env-file release.env logs backend frontend`, and `curl http://127.0.0.1/api/db-check` on the VM.
- **Port 80 is busy:** stop the conflicting service, commonly Nginx/Apache, then rerun the workflow.
- **A deploy fails:** inspect the failed GitHub job and `deployment-history.log`; the script attempts to restore the prior good release when available.
