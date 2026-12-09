# FormFlow live demo guide

**Public app:** http://102.37.20.21/

**Public source:** https://github.com/tjfaith/formflow

**Successful release shown in the evidence:** `git-7352caef58c123a67a8128c1be411094b360bd0c`

1. Open the public app without a port suffix. Show **Overview** and **All forms**. Explain that only the frontend is exposed on VM port 80; the API and PostgreSQL use the private Compose network.
2. In **All forms**, show the saved `Submission Demo Check - Dec 9` form from the rehearsal, or create a new sample form. Refresh the page and confirm the form remains. Demonstrate search, edit, and the reusable delete confirmation if time permits. Do not delete a form needed for evidence.
3. Open [successful GitHub Actions run #8](https://github.com/tjfaith/formflow/actions/runs/48285636869). Point out the successful verify, publish, and deploy jobs, then show the matching full SHA tags in the [frontend](https://hub.docker.com/r/tjfaith/formflow-frontend/tags) and [backend](https://hub.docker.com/r/tjfaith/formflow-backend/tags) repositories. The saved captures are under `evidence/github-actions/` and `evidence/docker-hub/`.
4. On the presenter's Windows computer, connect to the VM with the already verified SSH host key:

   ```powershell
   $key = "$env:USERPROFILE\Downloads\vm-formflow-prod_key.pem"
   ssh -i "$key" azureuser@102.37.20.21
   ```

   On the VM, run:

   ```bash
   cd /opt/formflow
   bash scripts/status.sh
   tail -n 5 deployment-history.log
   ```

   Match the declared tag, both running image references and IDs, container health, and API version. If the live tag has changed since run #8, show the corresponding successful workflow and both image tags. Do not bypass a host-key warning; verify the VM fingerprint before connecting.
5. Show the saved manual rollback sequence: `evidence/vm/05-manual-rollback-status-before.png`, `06-manual-rollback-command-and-health.png`, and `07-manual-rollback-status-after-and-history.png`. It changes both application images from `git-7352cae...` to `git-9524639...`, keeps PostgreSQL running, and ends with healthy containers and API. Show `evidence/github-actions/05-failed-deploy-auto-restore-healthy.png` for the earlier automatic restore. The public forms visible after rolling forward support persistence; there is no browser screenshot from immediately after the manual rollback, so describe that limit accurately.
6. Summarize [the incident report](INCIDENT_REPORT.md): the deliberately introduced frontend startup command exited immediately; the production health gate detected it; the script restored the prior healthy tag. Explain the design tradeoff: one VM keeps cost down but can have a short replacement window and no VM-level high availability. The proposed improvement is a CI smoke test of the built frontend image before publishing.

Keep private keys, tokens, `.env` contents, and database passwords off the screen share. The [rehearsal record](evidence/12-live-demo-rehearsal.json) documents public repository access and HTTP/API checks; the actual reviewer presentation must be performed by the presenter.
