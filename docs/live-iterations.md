# Live Rillmark iterations

The component documentation, examples and free dashboard block are a static Vite site at https://rillmark.vercel.app. The owner-only AI Workbench is a separate application with its own database and secrets. Publishing the site does not publish an npm release or deploy the Workbench.

## Documentation and dashboard

Use the existing `rillmark` Vercel project (`prj_2yzU3wqx6glBgCXSNeF4ChQqqW4P`) in `bereketaberas-projects` (`team_1eGtu9WXhYyDSABiAGY9XMff`). Do not create a replacement project or modify unrelated domains.

For each iteration:

1. Run `npm run check`, `npm run build`, packed-consumer checks and the browser/visual checks appropriate to the change. Review intentional visual changes before refreshing snapshots.
2. Commit the verified source. Publish only the resulting `dist/` artifact through the connected Vercel API, or deploy the repository with an authenticated Vercel CLI. The source project uses `vercel.json` to build Vite; an already-built static artifact needs deployment-scoped framework/build/install commands disabled and the output root set to the uploaded root. Never upload `.env`, Workbench runtime data or local evidence.
3. Inspect the preview deployment and verify its asset/source contents. Create a production deployment from that preview's deployment ID with `target: "production"`, keeping the static build/install commands disabled; Vercel's promotion endpoint only accepts deployments already targeting production. Verify the resulting production assets and relevant interactions on the public domain. No application recompilation is needed for the uploaded static artifact.
4. Record the deployment ID and source commit. Keep the previous production deployment available for rollback.

The connected Vercel account can deploy this site without new user credentials. The local CLI credential was invalid during the December 4 audit; using the authenticated connector avoids requiring a local login. If that connection expires, reconnect Vercel or authenticate the CLI directly; do not put tokens in chat or Git.

Automatic Git-triggered deployments are currently disabled in `vercel.json`. The existing GitHub Release checks workflow builds and saves the static artifact. A future unattended deployment job should consume that successful artifact, run only for the intended protected branch/environment, and use a Vercel credential stored in GitHub Actions secrets with this project's organization/project IDs. Until that is configured, each verified iteration can be published through the connected account during development.

## AI Workbench on Contabo

The Compose and GitHub Actions release implementation already exists. To complete its first live release, supply the dedicated host and deployment account, a hostname with DNS pointing to it, and the server-side OpenRouter key. Configure the host's protected `.env` with the login password, session/database secrets and origin; configure the `workbench-production` GitHub environment with the SSH host/user/key/verified known-host entry. Enable `WORKBENCH_DEPLOY_ENABLED` only after provisioning. Authorize private GHCR pulls on that host if required.

Follow [the deployment and recovery runbook](../deploy/workbench/README.md) for exact names and commands. The first release must verify HTTPS, a real provider turn, indexing, persistence, rollback and a disposable backup/restore drill. Each subsequent release can use the existing immutable-image workflow. The existing Kubernetes cluster is not involved.

The site remains a clearly labeled **0.3 development preview** until the separate npm release gates are complete.

## December 4 deployment record

- Source: `48f581d38bf63d63768ec47d99ec656d216238a0`, pushed to `BereketAbera/rillmark` on `feat/production-workbench`.
- Verified preview: `dpl_FaXTvnswrEcQGyLik4z6g2Uz3ojR`.
- Initial production: `dpl_25Yi3FH7V6rCbfrmVcHxNJ6kZts9`.
- Final dashboard follow-up: source `413e5eca39ad9995277b513645230ea5c8cae3d7`, production `dpl_6u47r9jWogaMcazigQUZXq7SAci5`, ready and assigned to `rillmark.vercel.app`. Verified the new bundle, intact budget amount, create/save/filter behavior and final rendering in the in-app browser; reloaded to clear disposable demo edits.
- Previous production retained: `dpl_DMuyuoSjD3zrDh6K3EQ7QnzZHshZ`.
- Only the 270 compiled static files were deployed. The public HTML matches the local artifact byte-for-byte; preview source and installation documentation contain the expected updates. Direct scripted source fetches can trigger Vercel's security checkpoint; deployment protection remains enabled.
- The initial public AppShell and NavigationMenu browser checks passed. The subsequent automated dashboard journey hit Vercel's browser-verification checkpoint before loading the application; the in-app browser loaded successfully after automatic verification. Do not weaken deployment protection to make a public smoke test pass.

## December 4 illustration collection

- Source: `678e63661935fca7ee253850a029cb450d2b5c08`, pushed to `BereketAbera/rillmark` on `feat/production-workbench`.
- Verified preview: `dpl_5huX3tRSgBKrACnrusDpQMBCSWsS`; confirmed the compiled bundle, layered SVG and illustration guide.
- Production: `dpl_GJbGEY2ftf7ReuCGyiFjqYyKyWTX`, ready and assigned to both existing production aliases. Published the same 291-file static artifact from the preview; no npm or Workbench deployment.
- Public verification: expected `index-BRVezxQa.js`, new dark artwork and gallery content/render in the in-app browser. The connected deployment fetch returns the collection with HTTP 200, `application/zip` and its ZIP signature. The in-app download completion wait stalled; a direct scripted download received HTTP 403 from the existing protection. Local SVG/ZIP download workflows pass in Chromium, Firefox and WebKit; no protection settings were changed.
- Local gates: generation/validation, TypeScript, lint, 62 unit tests, production build, packed consumers, 11 focused Chromium journeys, and the gallery across all three engines (36 accessibility scans over mobile/desktop and all six palettes). Inkscape proof board and mobile captures reviewed.
- Previous production retained for rollback: `dpl_6u47r9jWogaMcazigQUZXq7SAci5` from source `413e5eca39ad9995277b513645230ea5c8cae3d7`.
