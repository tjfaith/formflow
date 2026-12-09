# Evidence checklist

Capture actual screenshots or text logs **after** the Azure deployment. Do not fabricate them.

1. Azure VM overview showing Ubuntu VM and public IP, and NSG rules showing inbound 80 and 22 (no public 3000/5000/5432).
2. Green GitHub Actions run showing verification, both Docker Hub pushes, and the SSH deploy.
3. Docker Hub pages showing both `git-<full SHA>` image tags.
4. Browser at `http://<PUBLIC_IP>/` showing the live FormFlow UI and a created form; address bar has no port suffix.
5. `bash scripts/status.sh` output showing tag, image IDs, health, and API version for successful deploy.
6. A second successful release, then the completed `bash scripts/rollback.sh git-<older SHA>` command and before/after `status.sh` output. Verify public UI and persisted form data after rollback.
7. Real incident-report evidence linked from `docs/incident-report.md`.

Redact usernames, private IPs if needed, database passwords, private keys, and access tokens from screenshots. Keep the public demo IP visible for the capstone evaluator.
