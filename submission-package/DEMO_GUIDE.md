# Live demo guide

1. Open the public FormFlow IP in a browser using `http://<PUBLIC_IP>/`, with no port suffix. Show Overview and All forms.
2. Create a sample form, refresh, and show that the form persists. Show edit and delete confirmation if time permits.
3. Open the successful GitHub Actions run. Point out verification, both SHA-tagged Docker Hub images, and SSH deployment.
4. On the VM, run `cd /opt/formflow && bash scripts/status.sh`. Match the declared release, running frontend/backend image references and IDs, health, and API version to the commit shown in Actions.
5. Show the saved rollback evidence: the previous healthy tag, the failed release or manual rollback command, before/after `status.sh` output, and the recovered public UI with preserved form data. Explain that the volume is retained and a prior release is required.
6. Explain the main tradeoff: one VM avoids staging cost but leaves a short replacement window and no VM-level high availability. Describe the health-check and rollback controls, then the incident's root cause and design improvement from the completed report.

Keep secrets, private keys, database passwords, and tokens out of the screen share. If the public URL or rollback evidence is missing, do not present the local test as the production demo.
