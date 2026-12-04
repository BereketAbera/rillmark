# Live Rillmark iterations

The component documentation, examples and free dashboard block are a static Vite site at https://rillmark.vercel.app. The owner-only AI Workbench is a separate application with its own database and secrets. Publishing the site does not publish an npm release or deploy the Workbench.

## Documentation and dashboard

Use the existing `rillmark` Vercel project (`prj_2yzU3wqx6glBgCXSNeF4ChQqqW4P`) in `bereketaberas-projects` (`team_1eGtu9WXhYyDSABiAGY9XMff`). Do not create a replacement project or modify unrelated domains.

For each iteration:

1. Run `npm run check`, `npm run build`, packed-consumer checks and the browser/visual checks appropriate to the change. Review intentional visual changes before refreshing snapshots.
2. Commit the verified source. Publish only the resulting `dist/` artifact through the connected Vercel API, or deploy the repository with an authenticated Vercel CLI. The source project uses `vercel.json` to build Vite; an already-built static artifact needs deployment-scoped framework/build/install commands disabled and the output root set to the uploaded root. Never upload `.env`, Workbench runtime data or local evidence.
3. Inspect the preview deployment, verify its asset/source contents and relevant interactions, then promote that same static artifact to the production domain. Run a public-site smoke test after promotion.
4. Record the deployment ID and source commit. Keep the previous production deployment available for rollback.

The connected Vercel account can deploy this site without new user credentials. The local CLI credential was invalid during the December 4 audit; using the authenticated connector avoids requiring a local login. If that connection expires, reconnect Vercel or authenticate the CLI directly; do not put tokens in chat or Git.

Automatic Git-triggered deployments are currently disabled in `vercel.json`. The existing GitHub Release checks workflow builds and saves the static artifact. A future unattended deployment job should consume that successful artifact, run only for the intended protected branch/environment, and use a Vercel credential stored in GitHub Actions secrets with this project's organization/project IDs. Until that is configured, each verified iteration can be published through the connected account during development.

## AI Workbench on Contabo

The Compose and GitHub Actions release implementation already exists. To complete its first live release, supply the dedicated host and deployment account, a hostname with DNS pointing to it, and the server-side OpenRouter key. Configure the host's protected `.env` with the login password, session/database secrets and origin; configure the `workbench-production` GitHub environment with the SSH host/user/key/verified known-host entry. Enable `WORKBENCH_DEPLOY_ENABLED` only after provisioning. Authorize private GHCR pulls on that host if required.

Follow [the deployment and recovery runbook](../deploy/workbench/README.md) for exact names and commands. The first release must verify HTTPS, a real provider turn, indexing, persistence, rollback and a disposable backup/restore drill. Each subsequent release can use the existing immutable-image workflow. The existing Kubernetes cluster is not involved.

The site remains a clearly labeled **0.3 development preview** until the separate npm release gates are complete.
