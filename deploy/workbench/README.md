# Standalone Workbench deployment

This Compose project is independent of the existing documentation image and Kubernetes cluster. It runs one eve service, PostgreSQL/pgvector, and Caddy with automatic HTTPS. The CI image target is Linux amd64, matching the intended VPS. A single host is a deliberate availability limit.

## Provision once

1. Prepare a separate Contabo host/project with Docker Engine and the Compose plugin. Point a hostname at it. Only SSH, HTTP and HTTPS need host access; PostgreSQL and the app have no published ports. Do not reuse the existing cluster's ingress or volumes.
2. Create `/opt/rillmark-workbench`, owned by the deployment account. Copy this directory's deployment files there. Install the host `flock` utility used by the release lock.
3. Copy `.env.example` to `.env`, set the hostname/origin and model allowlist, and replace every placeholder. Generate secrets with `openssl rand -hex 32`. Use hexadecimal PostgreSQL passwords to avoid URL-encoding ambiguity. Set file permissions to `600`. Do not commit or pass production secrets into Docker build arguments.
4. If the GHCR images are private, authorize read-only pulls on the host. Keep that credential outside the repository. Record and verify the host's SSH key independently.
5. Configure GitHub environment `workbench-production` with `WORKBENCH_SSH_HOST`, `WORKBENCH_SSH_USER`, `WORKBENCH_SSH_KEY`, and `WORKBENCH_SSH_KNOWN_HOSTS`. Set repository variable `WORKBENCH_DEPLOY_ENABLED=true` only after provisioning. Protect the environment as appropriate. No deployment is enabled by default.

The default provider is OpenRouter: put `OPENROUTER_API_KEY` in the host's protected `.env`. The same key covers chat and fixed-model embeddings. Configure its spending limit in OpenRouter; Auto's cost tier is a preference, not a monetary cap. See the [Workbench model configuration](../../apps/workbench/README.md#openrouter-one-key-automatic-or-manual-selection) for explicit Auto candidates and manual choices. Validate the public model catalog with `npm run check:models` before a release. The release's indexing step makes billable embedding requests when the key is configured.

## Release

The Workbench workflow runs unit, PostgreSQL, export-compilation, browser and container checks, plus a production npm audit. It reports all image vulnerability findings and blocks fixable critical findings using the same pinned Trivy release as the existing image workflow. Main builds are pushed to the canonical repository's GHCR namespace. Deployments use the resulting immutable digests, not a moving `latest` tag:

```sh
./release.sh ghcr.io/bereketabera/rillmark-workbench@sha256:APP_DIGEST \
  ghcr.io/bereketabera/rillmark-workbench-web@sha256:WEB_DIGEST
```

The script acquires a release lock, pulls images, waits for PostgreSQL, backs up an existing installation, applies additive migrations, refreshes the index, replaces app/web containers, and verifies the public HTTPS health route. A failed startup attempts to restore the previous images. It does not automatically reverse database migrations; keep migrations compatible with the prior release or plan a maintenance restore. The release currently causes a brief maintenance window, including while backups run.

After every release, sign in, complete one real model turn, inspect its source, change and restore a draft, and reload the conversation. Health checks do not verify provider credentials or output quality. The included live evaluator can record a structural smoke result across the allowlist. Verify host HTTPS, the external callback 404, private DB networking and firewall behavior on the actual host.

## Local image verification

From the repository root:

```sh
docker build -f deploy/workbench/Dockerfile --target app -t rillmark-workbench:local .
docker build -f deploy/workbench/Dockerfile --target web -t rillmark-workbench-web:local .
node scripts/smoke-workbench.mjs rillmark-workbench:local rillmark-workbench-web:local
```

The smoke script creates and cleans up its own containers, network and test session volume. It checks real migrations, authentication, callback blocking, keyword retrieval, export and persistence across an app restart. It does not call a hosted model or modify an existing Compose project.

## Backup and recovery

`./backup.sh` briefly stops the app, captures a PostgreSQL custom-format dump and the local Workflow session volume, records the release images, and starts the app again. The two stores must be recovered together. Run it before upgrades and on your chosen host schedule. Copy backups to encrypted storage outside this host and set a retention policy; a second directory on the same disk is not disaster recovery. `.env`, TLS material and registry credentials require a separate protected recovery procedure.

To roll back application images, copy `release.previous.env` to `release.env`, then run:

```sh
docker compose --env-file .env --env-file release.env -f compose.yml up -d --wait app web
```

To restore data, take a current backup, inspect the chosen backup, then explicitly run:

```sh
CONFIRM_RESTORE=replace-workbench-data ./restore.sh ./backups/TIMESTAMP
```

Restoration replaces only this project's database content and Workflow volume and uses the backup's recorded images. Practice this on a disposable host before depending on it in production. Host backup scheduling, off-host copies, restore drills and Contabo deployment remain operator steps until access is supplied and evidence is recorded.

## Operations

- Compose defaults cap app memory at 1536 MiB, PostgreSQL at 768 MiB and Caddy at 128 MiB, with configurable CPU limits. Leave room for the OS and Docker; size the VPS from measured workload and monitor out-of-memory restarts.
- `docker compose --env-file .env --env-file release.env -f compose.yml logs --tail 100 app` shows bounded JSON/container logs. Avoid enabling verbose provider prompt logging.
- `... run --rm index` refreshes the document snapshot with your configured embeddings. Model changes require reindexing. Old citation passages remain resolvable.
- Monitor container health, disk space, backup freshness, provider errors, latency and spend. The app has bounded model loops and per-process request limits, not a comprehensive observability platform.
- Keep one app replica. Preserve the Workflow volume at `/app/apps/workbench/.eve/.workflow-data`. The app deliberately receives no Docker socket and no shell/file tools.
- Review dependency/image updates and run the same verification before updating digests. Core npm publication is a separate release action.
