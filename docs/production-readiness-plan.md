# Rillmark production readiness and AI Workbench

Audit date: 2026-11-25. Baseline: `107e89f`. Working branch: `feat/production-workbench`.

## Outcome and scope

Make the existing React 19 design system dependable for product interfaces, then ship a self-hostable AI Workbench that uses the real package. The Workbench must answer with sources, operate typed tools, maintain editable screen drafts and export usable React. Deploy with Docker Compose and GitHub Actions on a separate Contabo host/project, outside the existing Kubernetes deployment.

The core package owns components, semantic tokens and consumer documentation. The application owns authentication, sessions, retrieval, model access, persistence and tool execution. Preserve all existing exports and styling paths. No custom component CLI, MCP server or public configuration language.

## Evidence and audit method

- Existing release evidence: `docs/verification.md` (2026-11-04), 45 unit tests, 42 browser cases, six palettes, packed npm consumer checks. These are historical results, not a fresh certification.
- Latest main release checks and image workflow passed on 2026-11-08 for `107e89f`; the older documentation's queued/failed CI statements are stale.
- Reviewed canonical controls, overlays, tokens, package build, generated metadata, consumer harness, Playwright configuration and CI.
- Initial fresh check could not start because this checkout had no installed dependencies. Restore the lockfile dependencies, then record actual new results in `IMPLEMENTATION.md`.
- Evidence labels: **confirmed source defect**, **verification gap**, **product gap**, **external verification**. Missing evidence is not automatically a broken component.

## Prioritized backlog

P0 blocks safe end-to-end Workbench use or existing core behavior. P1 blocks the intended stable release. P2 is a follow-on improvement. Effort is relative (S: focused change; M: several connected changes; L: subsystem), not a delivery promise.

| ID | Priority / effort | Finding and evidence | Implementation / acceptance | Dependencies |
|---|---|---|---|---|
| CORE-01 | P0 / S | Confirmed: Combobox reset listener ignores cancelled native resets; unlike NumberInput/TagInput it changes state immediately. | Defer until reset dispatch completes, honor defaultPrevented; regression covers cancelled and accepted resets. | Baseline |
| CORE-02 | P0 / S | Confirmed: Combobox hidden input omits `form`, losing selected values when associated with an external form. | Forward form association and test submitted FormData and reset behavior. | Baseline |
| CORE-03 | P0 / S | Confirmed: Combobox intercepts Enter during IME composition. | Respect isComposing and modified editing keys; composing Enter must not select or close. | Baseline |
| CORE-04 | P1 / S | Confirmed: Progress and Pagination allow non-finite numbers into widths/page state. | Normalize invalid bounds and values; no NaN/Infinity styles or navigation targets. | Baseline |
| QA-01 | P1 / M | Verification gap: Playwright only configures Chromium; desktop/mobile screenshots are captured without comparison baselines. | Add focused cross-browser interaction suite and reviewed screenshot comparisons for representative components, states and six palettes. Keep expensive full catalogue scans bounded. | CORE fixes |
| QA-02 | P1 / M | Verification gap: package SSR check renders only Button; no interactive hydration fixture or Next consumer. | Test Field/controls/overlays hydration without recoverable errors; add a real Next fixture before claiming Next support. Preserve client directives and both CSS paths. | Package build |
| QA-03 | P1 / M | External verification: real Safari/iOS and screen readers are explicitly unverified. | Record device/browser/AT versions and keyboard, focus, announcements, zoom/reflow results. Keep release limitations visible until performed. | QA-01, AI UI |
| API-01 | P1 / M | Contracts need a systematic matrix across all 48 components. | Track controlled/default state, refs, events, disabled/read-only, form reset, names, portals and localization. Verify relevant contracts; mark not-applicable explicitly. | Audit |
| DS-01 | P1 / M | Product gap: composition rules and application layouts are thinner than primitive coverage. | Add shell/navigation, panels and form/content patterns driven by Workbench; document responsive and error states. Use semantic tokens. | Core baseline |
| DS-02 | P1 / M | Product gap: no reusable AI interaction family. | Conversation, composer, tool activity, sources and code/artifact UI; keyboard/IME, safe content, cancellation, errors and scroll behavior tested. Keep backend/provider dependencies out of the package. | DS-01 |
| DOC-01 | P1 / M | Metadata has local props only and no version envelope; inherited APIs are intentionally incomplete. | Version the retrieval snapshot, preserve source provenance, document inherited contracts; compile all examples. Do not present generated metadata as full upstream API truth. | Core fixes |
| APP-01 | P0 / M | No backend/session model. | Protected owner workspace, persistent conversations and drafts, validated requests, bounded inputs, same-origin writes and server-only secrets. Public access fails closed without configuration. | Runtime spike |
| APP-02 | P0 / L | No real model chat. | Streaming chat with saved user/assistant turns, cancellation and errors; configurable provider/model; explicit test provider never masquerades as live AI. | APP-01 |
| TOOL-01 | P0 / L | No draft domain or action contracts. | Typed tools for contracts, search, tokens, create/update/validate/export; bounded loop, optimistic revision checks, undo, safe export, idempotent writes. Model cannot choose another user's scope. | APP-01, DOC-01 |
| RAG-01 | P0 / L | No ingestion or retrieval. | Index trusted versioned docs/examples in Postgres; keyword baseline plus semantic retrieval, source IDs and passage citations; atomic refresh, content hashes, deletion and embedding-version tracking. | DOC-01, database |
| RAG-02 | P1 / M | Need evidence that retrieval helps. | Curated questions with expected sources; compare keyword and hybrid retrieval; no-answer cases and prompt-injection cases. Report metrics without claiming unmeasured quality. | RAG-01 |
| APP-03 | P1 / L | No editable artifact flow. | Settings/form/dashboard drafts, preview and direct edits, revision restore, code export that compiles against the packed package. No arbitrary generated JS execution. | TOOL-01, DS-02 |
| OPS-01 | P0 / M | Need deployable isolation and secret handling. | Separate Compose app, database and HTTPS proxy; health/readiness checks, durable volumes, resource bounds and environment template. Model configuration is server-side. | APP/RAG |
| OPS-02 | P1 / M | Need CI/CD and recovery path. | CI test/build/scan, immutable GHCR image, restricted SSH deploy, migration locking, post-deploy smoke, prior-image rollback and backup/restore runbook. No changes to existing cluster. | OPS-01 |
| OBS-01 | P1 / M | Need operational evidence. | Request/run IDs, tool outcomes, model usage, latency and bounded redacted diagnostics. Avoid logging credentials or document/chat bodies by default. | APP-02 |
| RELEASE-01 | P1 / M | Stability and adoption policy incomplete. | Publish support matrix, stable/experimental APIs, changelog and migration policy; verify installed package in Workbench and a separate consumer. Update stale source/CI descriptions. | All P0, relevant P1 |
| LATER-01 | P2 / L | Additional breadth: dates, complex tables, localization/RTL completeness, integrations. | Prioritize from actual consumer needs; compose established behavior libraries. Add GitHub writes only with review of exact outgoing changes. | Stable release |

## Delivery sequence and gates

### A. Audit and core hardening

1. Restore dependencies and run fresh baseline checks.
2. Reproduce CORE defects with meaningful regression tests, then fix.
3. Add compatibility/interaction/visual gates without weakening existing checks.
4. Gate: check, build, packed consumer and relevant headless browser suites pass; limitations documented.

### B. Vertical Workbench slice

1. Verify version-matched eve/AI SDK APIs and self-host deployment behavior.
2. Build protected persistent sessions and the real streaming endpoint.
3. Add versioned docs retrieval and read tools.
4. Connect the conversation UI, source inspection and observable tool states.
5. Gate: UI → API → retrieval/model → persisted response works, plus explicit failure and cancellation cases. Live-provider verification requires a configured credential.

### C. Editable artifacts and evaluation

1. Introduce settings, form and dashboard draft schemas and safe renderers.
2. Add mutations, revision conflict handling, undo and deterministic React export.
3. Add direct editing so routine changes do not require a model call.
4. Evaluate retrieval, tool final state, export compilation, isolation and malicious retrieved instructions.
5. Gate: ask for a settings screen, refine twice, inspect sources, undo once, reload, export and compile in a fresh consumer.

### D. Release and deployment

1. Package reusable AI components with compiling documentation.
2. Build Compose images, CI/CD and recovery scripts; verify migrations and restart persistence.
3. Deploy when the intended host/domain and model credentials are available; verify HTTPS and rollback on that deployment.
4. Perform the manual device/AT checks and record exact evidence before broad production-readiness claims.

### E. Original vector identity (added at the user's request)

1. Draw a distinctive Rillmark symbol and original vector wordmark, including light/dark and app-icon variants.
2. Develop a related illustration family for the canvas, sources and tool actions plus a reusable flow motif.
3. Keep geometry in local standard-library Python scripts and editable SVG masters with Inkscape layers. No external imagery or raster tracing.
4. Validate the SVGs, export PNG proofs and a vector PDF in Inkscape, inspect small-size rendering and both backgrounds.
5. Integrate the logo and relevant illustrations into documentation and Workbench; document sizing, clearspace, color and regeneration.

Priority: P1 for a coherent portfolio presentation, after the functional Workbench gates. Do not confuse a visual refresh with production reliability or trademark clearance.

## Verification strategy

- Preserve `npm run check`, `npm run build`, `npm run test:package` and headless interaction checks (in-app browser for interactive review).
- Test domain invariants and real failure boundaries; use provider doubles for deterministic CI, separately from opt-in live-provider evaluation.
- Retrieval evaluation identifies expected sources, version filters, unrelated requests and outdated/deleted passages; compare against keyword-only search.
- Export tests compile emitted TSX with real Rillmark types; malicious text remains inert data.
- Security tests cover unauthenticated access, wrong-origin writes, size bounds, cross-session scope, stale revisions and unsafe content/URLs.
- Record exactly which browser/device/AT environments were exercised. WebKit automation does not prove real Safari/iOS behavior.
- A green build does not certify all accessibility behavior, deployment health or live model quality.

## Implementation status and next priorities

The development implementation is now in place; current measured results and limitations are recorded in `IMPLEMENTATION.md`. The package is `0.3.0-dev.0`, not a published stable release. The Workbench consumes its package build and the in-chat preview clearly identifies its deterministic test agent.

| Area | Current status | Next action / release condition |
|---|---|---|
| CORE-01–04 | Implemented and regression-tested. | Preserve checks through package release. |
| DS-01–02 | Four reusable AI modules plus responsive Workbench shell, split canvas and source patterns implemented. | Review API ergonomics and extract additional patterns only from repeated application needs. |
| QA-01–03 / API-01 | Chromium plus focused Firefox/WebKit, six-palette comparisons, the 55-module contract matrix and packed Vite/Next consumers implemented. | **P1:** real Safari/iOS and manual assistive-technology evidence remain; see the December checkpoint in IMPLEMENTATION.md. |
| DOC-01 | Versioned immutable retrieval passages, package source/contracts and compiling docs implemented. | Keep inherited API limitations explicit; public API metadata still describes local props. |
| APP-01–03 / TOOL-01 | Protected persistent chat, OpenRouter manual/Auto selection, eight tools, three draft templates, editing/restore/export and cancellation implemented. Official adapter requests, streaming, usage and cancellation verified with stubbed HTTP; real storage/tool behavior verified with a fixture model. | **P0 before live use:** configure the OpenRouter key and verify real streaming/tools/cancellation across the intended allowlist. |
| RAG-01–02 | 229 passages, keyword/hybrid queries, embedding cache/version filters and archived citations implemented. Lexical cases and synthetic-vector integration checks pass. | **P1:** actual embedding/provider run, measured retrieval comparison and larger adversarial/no-answer evaluation set. |
| OPS-01–02 | Separate Compose stack and CI/CD/recovery artifacts built. Actual image/proxy/database/restart smoke passes locally. | **P0 before public use:** host/domain/secrets, GitHub run and scan, HTTPS and live-turn smoke. **P1:** backup/restore/rollback drills, retention and host monitoring. |
| OBS-01 | Session/turn/usage events, tool outcomes, bounded logs and persisted OpenRouter call details (actual model, latency, tokens, reported chat cost) implemented. Unknown usage stays unknown. | **P1:** aggregate latency/error/spend dashboards and alert thresholds informed by live usage. |
| RELEASE-01 | Unreleased version/changelog, support/migration policy, package consumers and limitations documented. | **P1:** API/policy release review after external gates. |
| Stage E | Eleven original editable SVG masters, Python generation and Inkscape exports completed and integrated. | Review the identity visually; regeneration and usage guidance are in `brand/README.md`. |
| LATER-01 | Deliberately deferred. | **P2:** add broader components, uploads or integrations from demonstrated demand. |

The useful portfolio story is the complete, observable path from a sourced answer to a validated, editable artifact. Quality evidence should show the final draft, the supporting passages and measured evaluation outcomes. A model dropdown alone does not establish provider compatibility, and a vector database alone does not establish better answers. Keep generation models, embedding models and their evaluations independently configurable.

## Decisions and outstanding inputs

- Reuse the clean current checkout on a feature branch; no new worktree needed.
- Keep the Workbench as a separate application under `apps/workbench` with its own runtime dependencies; consume the package through its distribution boundary.
- Default to one owner workspace for the first deploy, not a public multi-tenant SaaS. Authorization boundaries still apply to each operation.
- Use OpenRouter with one server-side key for chat and embeddings. Support manual models and Auto Economy/Balanced/Quality with explicit candidate lists. Persist the selected model or routing policy per turn; Auto may select a different concrete model on each call within that turn. Keep embedding model identity fixed and independent. Legacy native OpenAI/Anthropic and AI Gateway choices remain opt-in through an explicit allowlist. Never store credentials in the frontend or repository.
- Contabo host/domain/SSH and live model credentials are operational inputs, not reasons to leave the application or deployment artifacts unfinished.
- Broader component expansion and third-party integrations remain explicitly prioritized follow-on work; all unsatisfied release gates stay visible.

### Design-system milestone — 2026-12-04

Release hardening now includes enforced component contracts, ref typing, focused RTL, three-engine interaction checks, a fixed-environment visual gate and a real packed Next.js consumer. The next product layer is implemented: DataTable (client/server state), responsive AppShell and the first free MIT dashboard block. See [integration guides](guides/blocks.md) and [current evidence](../IMPLEMENTATION.md).

Remaining breadth is prioritized independently of this milestone: P1 manual Safari/iOS/assistive-technology review and localization completion; P2 date/calendar primitives, richer form patterns and additional dashboard/auth/settings blocks based on real consumer workflows. Spreadsheet editing, virtualization and complex charts should each receive a separate behavior and performance contract before being added.
