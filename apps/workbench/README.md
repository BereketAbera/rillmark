# Rillmark Workbench

A private design-system workspace: ask questions with source citations, create supported screens with typed tools, edit and restore revisions, and export React that uses the real Rillmark package. The companion app is separate from the npm component library.

## Run locally

Use Node 24 and Docker Compose. From the repository root:

```sh
npm ci
npm run package:build
cd apps/workbench
npm ci
cp .env.example .env
```

Replace the example password and session secret with unique values. Keep `APP_ORIGIN` exactly equal to the browser origin, including its port. Then:

```sh
docker compose -f compose.dev.yml up -d --wait
npm run prepare:data
npm run db:migrate
npm run index
npm run dev
```

Open `http://localhost:5180` and sign in. Without model credentials, the app explicitly runs in **Explore mode**: manual screens, export and keyword search still work. `npm run index` adds embeddings when configured. The small corpus uses exact pgvector distance scans and a PostgreSQL full-text index; an ANN index is unnecessary at this size.

## OpenRouter: one key, automatic or manual selection

Set `OPENROUTER_API_KEY` in the uncommitted server `.env`. Use an OpenRouter key with a spending limit and available credits. The same key supplies chat and embeddings; no Vercel hosting or separate provider keys are required. `npm run check:models` verifies the public catalog and tool/context capabilities without making an inference request or sending the key.

The default selector has six choices:

- **Auto · Balanced** (the default), **Auto · Economy**, and **Auto · Quality** call `openrouter/auto`, using `medium`, `low`, and `high` cost preferences respectively.
- **Claude Haiku 5.5**, **GPT-6.2 Sol**, and **Claude Sonnet 5.5** select exact model IDs. These were checked against OpenRouter's catalog on 2026-11-25; account access and live behavior still require verification.

Auto is restricted to those three concrete models. Its cost preference is not a dollar ceiling; configure the key's spending limit in OpenRouter. Requests cap output at 4096 tokens and retain the existing model-call/session limits. Both Auto and manual models use the official `@openrouter/ai-sdk-provider` adapter.

`WORKBENCH_MODELS` replaces the defaults with up to 12 server-controlled choices. For example:

```json
[
  {"id":"auto","label":"Auto · Balanced","provider":"openrouter","model":"openrouter/auto","routing":{"costTier":"medium","allowedModels":["anthropic/claude-haiku-5.5","openai/gpt-6.2-sol"]}},
  {"id":"haiku","label":"Claude Haiku 5.5","provider":"openrouter","model":"anthropic/claude-haiku-5.5"},
  {"id":"sol","label":"GPT-6.2 Sol","provider":"openrouter","model":"openai/gpt-6.2-sol"}
]
```

Every Auto candidate must appear as a manual OpenRouter choice; wildcards and nested routers are rejected. `contextWindowTokens` defaults to a conservative 32000 and must fit every candidate. Set `DEFAULT_MODEL` to an allowlist ID. The client can only choose an ID, never supply credentials, an endpoint or routing rules. Existing `openai`, `anthropic`, and `gateway` choices remain available through an explicit allowlist and their respective server keys. The old `AI_PROVIDER`/`CHAT_MODEL` default shortcuts are replaced by this list.

The preference and full routing policy are saved per turn, so changing a selection affects the next turn. **Auto can select a different concrete model for each model call within a turn.** Run details show the actual response model, provider when reported, input/output tokens, duration and reported cost for each call. Chat costs exclude indexing and query embeddings. Missing usage is displayed as “Not reported”, not zero. A process interrupted mid-call can leave a “running” record; this metadata is an operational aid, not the billing ledger. OpenRouter's usage dashboard is authoritative. Only metadata is stored in this table; prompts, response bodies and credentials are excluded. The legacy native provider options do not populate OpenRouter run details.

RAG uses `EMBEDDING_PROVIDER=openrouter` with the fixed `EMBEDDING_MODEL=openai/text-embedding-3-small`. Re-run `npm run index` with the key configured to create the vectors. Changing the embedding model requires reindexing; vectors from different identities are never combined. Explicit OpenAI and Vercel Gateway embedding configurations remain supported.

### When the key is ready

1. Save it as `OPENROUTER_API_KEY` in `apps/workbench/.env` (or the deployment environment), without sharing it in chat.
2. Run `npm run check:models`, `npm run db:migrate` and `npm run index`.
3. Stop the fixture preview and restart with `WORKBENCH_TEST_AGENT` unset. An inherited environment value takes precedence over `.env`; the existing preview deliberately has empty provider keys.
4. Run `RUN_LIVE_EVALS=1 npm run eval:live`. It makes billable calls to all configured choices and records actual model IDs, reported costs, citations and draft outcomes. Compare Auto with manual choices; inspect the answers before making quality claims.

Official references: [Auto Router](https://openrouter.ai/docs/guides/routing/routers/auto-router), [AI SDK integration](https://openrouter.ai/docs/guides/community/vercel-ai-sdk), [embeddings](https://openrouter.ai/docs/api/api-reference/embeddings/submit-an-embedding-request).

## What the AI can do

### Illustrated starting points

The Workbench uses Rillmark's original **Collected currents** artwork. A new chat offers prompts that fill and focus the composer for editing; choosing a prompt does not send it. Explore mode links to source search and keeps the manual canvas starters available.

The **Tools** view shows the conversation's actual tool calls, including their statuses and results. Before the first call, it explains what tools can do and offers a screen-request starter. During a turn or conversation restoration it shows a waiting state instead. A retrieval tool with no matches offers a route back to source search.

The **Sources** view distinguishes an unsearched shelf, zero matching passages, an empty index, search in progress and a failed request with retry. Suggested searches call the existing retrieval endpoint; opening a match shows its versioned source. Queries and results survive switching between Assistant, Tools and Sources within a conversation.

Artwork is decorative, uses explicit dimensions and follows the host's Rillmark appearance attribute. The Workbench shell currently uses Fieldnotes light; changing the preview's preset affects the screen draft, not the shell. All SVGs are local, with no new runtime dependency or external image request.

The eight authored tools are `search_guidance`, `get_component_contract`, `get_theme_tokens`, `get_screen_draft`, `create_screen_draft`, `update_screen_draft`, `validate_screen_draft`, and `export_react`. Built-in shell/file/web tools and delegation are disabled. The model cannot supply arbitrary executable preview code or choose a different session for draft writes.

Drafts support settings, form and dashboard layouts, up to 12 text/email/textarea/switch fields, and up to six metrics. Changes use optimistic revision checks and stable operation IDs. Restore creates another revision. The preview is a compiled renderer in a same-origin iframe; exported strings are escaped JavaScript literals. Preview form submission is explicitly local—connect exported `onSubmit` to your product's persistence.

RAG indexes repository-owned documentation and compiling examples. Passages retain content-derived identities, package version and source path. Reindexing deactivates old passages while retaining them for historical citations. Search combines weighted lexical matches and optional semantic matches using reciprocal-rank fusion. The UI and tool result disclose keyword versus hybrid mode. Embedding failures surface as errors; they do not silently claim hybrid success. Retrieved text is untrusted reference material. Generated metadata only describes locally declared props; it is not a complete Radix/native API reference.

## Architecture and boundaries

```text
Browser → Caddy → eve HTTP/session service → hosted model
                       ├─ bounded tools → PostgreSQL revisions
                       ├─ retrieval → PostgreSQL full-text + pgvector
                       └─ durable session events → local Workflow volume
```

This release targets **one owner and one app process**. It is not a public multi-user SaaS. Owner authentication uses a signed 12-hour HttpOnly, SameSite=Strict cookie, HTTPS Secure cookies, exact-origin write checks, request-body bounds, and process-local rate limits. Logout clears the browser cookie; rotate `SESSION_SECRET` to revoke all existing cookies. Use a long random password. Keep API keys and `.env` on the server. Budget controls bound model calls and session usage; provider billing limits remain the final spending ceiling.

Workflow callbacks are internal to the app's loopback interface in production. The Caddy configuration rejects public `/.well-known/workflow/*` requests; only the `/eve/*` API and static site are exposed. Do not publish the app or PostgreSQL ports. Do not add replicas to the local Workflow backend. Moving to multiple processes requires a supported shared workflow world plus distributed rate limits and deployment testing.

The custom hooks log session/turn identifiers, outcomes and usage, without prompt text. Durable session storage necessarily contains conversation and tool data; protect and back up its volume. Full tracing dashboards, retention automation, multi-user isolation, real-device/AT certification and a broader live quality dataset remain roadmap items.

## Verify

```sh
npm run typecheck
npm test                           # deterministic unit tests
npm run test:export                # compile all emitted TSX templates
```

Integration tests require a dedicated database whose name ends in `_test`:

```sh
docker compose -f compose.dev.yml exec -T db createdb -U workbench workbench_test
TEST_DATABASE_URL=postgres://workbench:local-workbench-development@127.0.0.1:54329/workbench_test npm test
npm run test:e2e
```

The browser suite starts the separate `tests/fixture` agent and calls real tools and PostgreSQL. Its responses are scripted and labeled **Test fixture**. This verifies application behavior, not model quality. Browser automation is headless by default to avoid interrupting local work; visual review uses the in-app browser. `RILLMARK_HEADED=1` is an explicit opt-in.

For an actual provider smoke evaluation, start the production agent locally, index embeddings, then run `RUN_LIVE_EVALS=1 npm run eval:live`. This makes billable calls to every configured model and records outcomes, citations, draft revisions and latency. Read the transcripts to assess correctness; structural checks alone do not establish answer quality. No live evaluation has been claimed without real credentials.

Deployment and recovery are documented in [`../../deploy/workbench/README.md`](../../deploy/workbench/README.md). Audit, priorities and remaining release gates are in [`../../docs/production-readiness-plan.md`](../../docs/production-readiness-plan.md).

The interface bundles DM Sans under the included [SIL Open Font License](public/licenses/dm-sans-OFL.txt). Original vector assets and generation guidance live in `../../brand`.
