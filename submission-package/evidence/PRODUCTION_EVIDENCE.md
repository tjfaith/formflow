# Production evidence to add

Place authentic screenshots or redacted command logs in this directory. Keep the public demo IP visible. Never include `.env`, private keys, tokens, or unredacted credentials.

Suggested files:

1. `01-azure-vm-and-network.png` - Linux VM public IP and inbound 80/22 rules.
2. `02-github-actions-success.png` - successful verify, publish, and deploy jobs for a SHA-tagged release.
3. `03-docker-hub-tags.png` - both frontend/backend `git-<full SHA>` tags.
4. `04-live-formflow-port-80.png` - public browser address bar with no port suffix and a created form.
5. `05-successful-deploy-status.txt` - `bash scripts/status.sh`, `release.env` tag, and health/API output. Redact as needed.
6. `06-rollback-before.txt` - status before rollback or failed release.
7. `07-rollback-command-and-history.txt` - actual rollback or automatic restore command output and history entry.
8. `08-rollback-after.txt` - recovered tag, actual image IDs, health, and API check.
9. `09-recovered-live-formflow.png` - public UI working after rollback with form data retained.
10. `10-incident-investigation.txt` - redacted commands/logs supporting the completed incident report.

Only `local-verification/` currently contains logs, and those are local checks. The production files above have not been supplied or verified yet.
