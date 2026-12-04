# Implementation checklist

## Illustrated Workbench states — 2026-12-04

- [x] Bring Collected currents into new-chat, tool-activity and source-search states using shared decorative artwork with reserved dimensions and Rillmark's appearance attribute. Preserve the Fieldnotes light shell and existing canvas artwork.
- [x] Make chat suggestions prepare and focus an editable prompt, with no automatic send. Offer source browsing in Explore mode; leave manual screen creation available. Keep the welcome illustration visible by applying transcript auto-scroll only to conversations with messages.
- [x] Add a Tools view backed by actual conversation tool parts, with input disclosures, real statuses/results, a useful idle state, and a separate pending/restoration state. Empty retrieval results link back to source search.
- [x] Distinguish an unsearched reference shelf, no matching passages, an empty index, a pending query and a failed query with retry. Suggested searches use real retrieval; query/results survive panel switching. Abort requests on unmount and keep search errors separate from chat errors.
- [x] Pass root generation/validation, TypeScript, ESLint, 62 unit tests, static build and packed-consumer checks. Pass Workbench production build/typecheck, 16 unit tests and all six headless browser journeys; the six standalone database integration tests were not enabled for this UI-only pass.
- [x] Verify 320/1440px layouts, nine new accessibility scans, loaded illustrations, prompt focus without sending, keyword search/citation dialogs, failed-search retry, empty-index Explore mode with real manual draft creation, and empty tool retrieval recovery. Existing tool execution/edit/restore/export/resume/model-selection/cancellation journeys still pass. Review desktop and mobile captures and the Tools/Sources views in the in-app browser.

Browser runs use the explicitly labeled scripted model with real tools and the dedicated test database. Live OpenRouter, semantic retrieval quality and public Workbench deployment remain unverified; the separate Contabo host/domain/secrets and provider key are still required. The previously documented development Workflow retry/authentication limitation continues for older stored runs. No API/auth/deployment configuration was changed, and the temporary fixture server/database are stopped after review.

## Original vector collection — 2026-12-04

- [x] Draw four original scenes in local Python geometry: a working studio, an open collection, a connected search and a quiet inbox. Supply matching light/dark palettes, named Inkscape layers and a review board.
- [x] Use Inkscape 1.4.4 to render all 20 brand proof PNGs, export both vector PDF boards and convert the eight new web SVGs to paths. Keep the downloadable layered masters editable and package them with the MIT license in a reproducible ZIP.
- [x] Add the responsive Collected currents gallery, individual SVG/collection downloads, homepage feature and illustrated discovery/activity/dashboard empty states. Reserve image dimensions, follow the existing theme state and keep decorative artwork out of the accessibility tree.
- [x] Document usage, licensing and the two-step generation/export workflow; expose the guide to consuming agents. Assets are separate from the npm component distribution.
- [x] Pass `npm run check` (62 unit tests), `npm run build`, fresh packed-consumer verification and 11 focused Chromium journeys. Pass the gallery workflow in Chromium, Firefox and WebKit: 320/1440px, all six preset/appearance combinations, 36 accessibility scans total, loaded artwork and both download formats.
- [x] Validate unique SVG IDs, named layers, portable web geometry and ZIP integrity. Review the Inkscape proof board, mobile WebKit captures and the light/dark gallery in the in-app browser.
- [x] Push source `678e63661935fca7ee253850a029cb450d2b5c08`, verify the preview and publish its 291-file static artifact. Production `dpl_GJbGEY2ftf7ReuCGyiFjqYyKyWTX` is ready on https://rillmark.vercel.app; the expected bundle, artwork and gallery render are verified. The connected deployment fetch returns the ZIP successfully; browser-download completion on the public domain remains unverified after the in-app download wait stalled, while local downloads pass in all three engines.

The illustrations use no raster inputs, stock artwork, external resources or scene fonts. Real-device and assistive-technology release gates remain as documented below. Publication provenance is recorded in [live iterations](docs/live-iterations.md).

## Component layout audit — 2026-12-04

- [x] Inspect all 55 component demos at 320, 390, 768 and 1440px, plus 320px RTL; exercise overlays and long identifiers in 240px consumer containers.
- [x] Fix wrapping and minimum sizing across text-bearing components, multiline action padding, adjacent Field control alignment, Table header alignment, SourceCitation version bounds, native Meter rendering, and RTL menu/toast details.
- [x] Make Pagination and DataTable navigation fit narrow containers. Make AppShell respond to its own container and release mobile modal focus when expanded. Constrain NavigationMenu to its available width and keep its last link reachable. Fix RTL AlertDialog centering and short-screen Combobox scrolling.
- [x] Add permanent consumer fixtures and cross-engine layout regressions, including the complete 55-component mobile LTR/RTL sweep. Refresh and inspect the affected Linux visual baselines.
- [x] Pass generation/validation, TypeScript, ESLint, **62 unit tests**, the documentation build, fresh packed Vite and Next.js consumers, **82 browser tests** (two intentionally skipped duplicate catalog sweeps), **330 accessibility scans**, and **14 visual tests / 16 snapshots**. Workbench TypeScript and both existing fixture journeys pass with the updated package.
- [x] Review embedded mobile AppShell navigation in the in-app browser. Stop the temporary Workbench fixture server and its isolated database afterward.
- [x] Clarify that the live 0.3 documentation preview includes unreleased work; ordinary npm installation still installs the published release. Publishing this site does not publish npm or deploy the authenticated Workbench.
- [x] Follow up on the live embedded dashboard review: use available content width for metric columns, heading size and status layout so currency amounts remain intact at 320–1440px. Add three-engine coverage and let dashboard journey tests target the real published route.
- [x] Give consumer test fixtures their own Tailwind source declarations, eliminating accidental dependence on utilities used by unrelated production components.
- [x] Verify the final follow-up with **42 focused browser checks** across Chromium, Firefox and WebKit, **14 visual comparisons / 16 snapshots** without update mode, a fresh packed consumer, and the complete check/build commands. The earlier 82-test full suite and 330 component accessibility scans cover the wider audit.
- [x] Push both code commits to the canonical feature branch and publish the final static artifact at https://rillmark.vercel.app. Verify the expected bundle and the final dashboard layout/create/filter flow in the in-app browser. The public automated dashboard run encountered Vercel's security checkpoint; local three-engine coverage passed and protection remains enabled. Deployment IDs and rollback provenance are recorded in the live-iteration runbook.

The geometry checks cover supported examples and deliberately long labels; they are not certification of every consumer composition, physical device or assistive technology. Evidence is in ignored `evidence/layout-audit/`, `evidence/visual/` and the local test reports. See [live iteration deployment](docs/live-iterations.md) for the separate documentation and Workbench paths.

## Select caret spacing — 2026-12-04

- [x] Replace every application-owned native select with shared `NativeSelect`: DataTable facets/page size, dashboard status editor, documentation preset picker, and Workbench model/preset/control selectors. Keep native events, forms, refs and keyboard behavior.
- [x] Inset the decorative caret by 14px using logical positioning and reserve 40px of end padding. Match existing Radix Select/Combobox spacing, preserve native listboxes without a caret, and document the public export with a compiling consumer example.
- [x] Pass `npm run check` (62 unit tests), documentation build, fresh packed consumer verification, 21 focused Chromium/Firefox/WebKit checks, Workbench TypeScript, and two existing fixture journeys covering model switching and draft editing.
- [x] Measure 90 rendered controls across 27 desktop/mobile/LTR/RTL layouts; all carets have the expected 14px inset. Review the dashboard in the in-app browser and the Workbench editor screenshot.
- [x] Refresh the seven affected dashboard snapshots; verify all 14 visual tests / 16 snapshots in pinned Linux without update mode. Explicit snapshot refresh now writes all actual images so small intentional changes below the comparison tolerance are captured.

No provider credentials, publication or deployment were needed. The existing Workbench fixture-generation retry limitation documented below remains unchanged; the current UI journeys passed.

## Release hardening and data workspace checkpoint — 2026-12-04

The unpublished **0.3.0-dev.0** candidate now has **55 component modules and one reusable free MIT dashboard block**. This checkpoint supersedes the older core verification gaps below; Workbench live-provider and deployment gates remain separate.

- [x] Enforce a generated public contract matrix covering state/events, native refs, forms, keyboard behavior and localization boundaries for every component module.
- [x] Correct presentational ref types; add DirectionProvider, logical spacing/Sheet sides, configurable close/pagination copy and mirrored decorative pagination arrows.
- [x] Add DataTable with client/server ownership, sorting, facets, global search, stable row selection, column visibility, pagination and loading/error/empty states.
- [x] Add AppShell with desktop collapse, mobile modal navigation, skip links, labels, focus return and responsive modal cleanup.
- [x] Add the project dashboard block: derived metrics, create/edit, async save/retry, bulk archive/undo, restore and spreadsheet-safe CSV export. Keep persistence/authorization application-owned.
- [x] Ship typed block subpaths, both CSS integrations, compiling examples, generated source, guides and agent-discoverable documentation.
- [x] Add fresh packed Next.js verification and Linux screenshot comparisons to release CI. Interactive review stays in the in-app browser; automation stays headless.

### Measured evidence for this milestone

| Check | Result |
|---|---|
| `npm run check` | Passed generation/contracts/validation, TypeScript, ESLint and **62 unit tests**. Tests include stable selection, server delegation, page clamping, failed-save retry and CSV formula handling. |
| `npm run build` | Passed. DataTable loads in a separate documentation chunk (19.67 kB gzip). |
| Full `npm run test:e2e` | **63 checks passed**: full Chromium documentation/workflow suite plus focused Firefox/WebKit release and dashboard checks. |
| Focused three-engine suite | **21 checks** passed across Chromium, Firefox and WebKit: release contracts plus dashboard/table/shell flows. |
| Component accessibility sweep | **330 scans** passed: all 55 components in each of six palettes, headless Chromium. |
| `npm run test:visual` | **14 tests / 16 reviewed snapshots** passed without update mode in digest-pinned Linux amd64 Playwright 1.64.1 / Node 24.22.2. Includes six control palettes, six dashboard palettes, mobile and RTL overlays. |
| `npm run test:package` | Fresh tarball passed strict declarations, all 55 component subpaths plus the block, root imports/SSR, forms, six palettes and both precompiled/Tailwind 4 paths. Dashboard styles and filtering verified in both paths. |
| Bundle isolation | Button-only production consumer, including React: **78,936 gzip bytes**, below the 100,000-byte gate; table engine excluded. The tarball is 96,667 bytes compressed. |
| Next.js consumer | Packed Next.js **16.5.0** production build passed server rendering, hydration, forms, portals and dashboard/table/shell behavior including mobile navigation. |
| Dependency audit | Root production tree: **zero known vulnerabilities** on 2026-12-04. |
| Existing Workbench | Local-package metadata synchronized while preserving optional platform dependencies; install dry-run and TypeScript check passed. AI/backend behavior was not changed in this milestone. |
| Interactive review | Project dashboard and editor reviewed in the in-app browser; no separate browser window opened. |

Evidence is in ignored `evidence/npm-package/`, `evidence/next-consumer/` and `evidence/visual/`; reproducible baselines are committed under `tests/visual/snapshots/`. See [visual review workflow](docs/visual-verification.md), [DataTable integration](docs/guides/data-tables.md), [block integration](docs/guides/blocks.md) and [public contracts](docs/component-contracts.md).

### Remaining boundaries

- Real Safari/iOS, screen-reader sessions and complete localization remain release gates. Automated WebKit is not a real-device certification. English copy remains in TagInput, FileDropzone, Stepper and the editable dashboard block.
- The dashboard demo resets on reload. Consumers must connect persistence, authorization and conflict handling; whole-collection mutations suit modest datasets. Use controlled server DataTable state for larger datasets. No virtualization, spreadsheet editing, grouped headers or infinite scrolling is claimed.
- The AI Workbench still needs the server-side OpenRouter key, live evaluation and host-specific deployment/recovery verification documented in the previous checkpoint. These are not blockers to consuming the UI components locally.
- No npm publication, remote push or production deployment was performed. Manual device/AT review and final API/support-policy disposition remain before calling the entire system stable.

## 0.3 development / Workbench checkpoint — 2026-11-25

This branch is **0.3.0-dev.0**, unpublished and not deployed. It contains the audited core fixes, four experimental AI component modules (52 total), a functioning owner-only Workbench, a standalone Compose/Actions deployment package, and an original vector identity. It is a verified development candidate, not a claim that every production-readiness gate is complete.

- [x] Reproduce and fix Combobox cancelled resets, external form association and IME handling; normalize non-finite Progress/Pagination inputs.
- [x] Add Conversation/Message, ChatComposer, ToolCall and SourceCitation with compiling examples and provider-free package exports.
- [x] Add a real hydration regression for fields, controls and dialogs.
- [x] Build owner authentication, streaming/persisted conversations, cancellation and a server-only multi-model allowlist. Pin each active turn's selection in PostgreSQL; switching applies to the next turn.
- [x] Adopt OpenRouter with one server-side key for chat and embeddings. Add bounded Auto Economy/Balanced/Quality policies, three manual choices, fixed embedding identity and persisted response-model/token/latency/cost metadata. Pin routing policy per turn; Auto's concrete model can vary per call.
- [x] Implement eight typed tools, bounded model calls, idempotent draft mutations, optimistic revisions, direct editing, safe previews, restore and compiling TSX exports.
- [x] Index 229 versioned repository passages; combine PostgreSQL full-text and optional pgvector retrieval, preserve historical citations, cache embeddings and surface provider errors.
- [x] Add protected Compose app/database/proxy services, resource limits, immutable-image CI/CD, migration locking, release/backup/restore scripts and a container persistence smoke test. No existing cluster was changed.
- [x] Generate 11 original SVG masters with local Python, named Inkscape layers, a custom symbol/wordmark and related illustrations; export/inspect PNG and PDF proofs with Inkscape 1.4.4; integrate the assets.
- [x] Use headless automated browsers by default and keep interactive review in the chat's in-app browser, per the user's preference.

### Fresh evidence

Local macOS arm64 / Node 24.13.0; container build uses pinned Node 24.22.2 Alpine. These checks apply to this development tree, not the previously deployed documentation.

| Check | Result / boundary |
|---|---|
| `npm run check` | Passed: generation/validation, TypeScript, ESLint and 53 unit tests. |
| `npm run build` | Passed for static documentation. |
| `npm run test:package` | Passed against a fresh packed 0.3.0-dev.0 consumer: all 52 subpaths, root imports, declarations, SSR, precompiled CSS and Tailwind paths, six palettes, keyboard, portal styles and 390px reflow. |
| Core `npm run test:e2e` | 42 passed, headless Chromium; includes 312 component/palette accessibility scans. Final identity/navigation screenshots and targeted checks refreshed separately. No real screen reader/device claim. |
| Workbench typecheck and unit/integration suite | 22 passed with a dedicated PostgreSQL test database: auth/body bounds, safe drafts/exports, concurrent edits, idempotency, restore, six labeled retrieval queries, archived citations, model/policy pinning, persisted usage, and malformed API responses. Official OpenRouter adapter tests use stubbed HTTP for request policy/tool calls, streaming, cancellation, failures, reported usage and batched embeddings. No hosted inference was used. |
| OpenRouter catalog preflight | Passed against public language/embedding catalogs on 2026-11-25: all default IDs are listed, concrete chat candidates advertise tools and sufficient context, and the fixed embedding ID exists. This does not establish account access, routing quality or live compatibility. |
| Hybrid retrieval boundary | Real pgvector queries with synthetic embeddings verify fusion, model filtering, embedding reuse and atomic failure behavior. This does not measure a provider's semantic quality. |
| `npm run test:export` | All three supported templates compile as strict TSX against Rillmark, including every supported field type and adversarial text. |
| Workbench browser suite | 3 passed, headless: sign in → search/source dialog → real tool execution → draft → edit/preview → restore → export → reload; rejected requests/cancellation; manual/Auto selection, delayed saved-model lookup, usage rendering and long conversation titles. Desktop/mobile and automated WCAG checks passed. Agent output and usage-display inputs are explicitly labeled test fixtures. Saved-model restoration also verified in the in-app browser. |
| Docker images and smoke | Both images build; Caddy → production eve service → PostgreSQL works. Verified auth, JSON and zero-byte session creation/cancellation, public callback blocking, migrations, search/export, and draft/prewarmed-session persistence after app restart. Test resources cleaned up. |
| Production dependency audit | Both npm trees report zero known vulnerabilities on 2026-11-25. Runtime image scanning is wired into CI but has not run on GitHub for this branch. |
| Deployment config | Compose configuration, YAML syntax and all three shell scripts validate. This is not a host deployment or restore-drill result. |
| Vector assets | Python validation plus Inkscape PNG/PDF export passed; the identity board and small-size/light/dark marks were visually inspected. |

### Remaining release gates

- [ ] Configure `OPENROUTER_API_KEY` server-side, run `npm run check:models`, migrate/reindex, restart without the fixture agent, then run `RUN_LIVE_EVALS=1 npm run eval:live` across the intended allowlist. The evaluator rejects fixture/keyword-only runs and records reported model identities and chat costs; indexing/query embedding costs are separate. Review answer support, tool decisions, injection resistance, no-answer behavior, latency and spend. Compare lexical versus hybrid retrieval with a larger labeled set.
- [ ] Provision the intended Contabo host/domain and GitHub environment; run the workflow, image scan, HTTPS check, signed-in provider flow, previous-image rollback and a disposable backup/restore drill. Set off-host backup retention and monitoring.
- [ ] Complete Firefox/WebKit coverage, reviewed visual comparison baselines, the 52-component API contract matrix, a Next consumer fixture and real Safari/iOS/screen-reader checks. Automated Chromium/axe is useful evidence but not full conformance.
- [ ] Review/polish experimental AI APIs and approve the documented support/migration policy (`docs/support-policy.md`) before promoting 0.3 to a stable release. Full multi-user authorization, external document uploads, arbitrary code execution and broader layout generation are outside this first owner workspace.
- [ ] Publish npm artifacts or deploy documentation only as a separate release action; neither was performed here.

The interactive preview uses the explicit test agent and isolated test database, with no hosted model calls. The dev server and database are left running for the in-app preview. See [the prioritized audit](docs/production-readiness-plan.md), [Workbench setup](apps/workbench/README.md), [deployment/recovery](deploy/workbench/README.md) and [vector sources](brand/README.md).

Development runtime limitation: pending Workflow deliveries from an earlier dev-server generation can retry with transport-authentication 401 errors after regeneration. Current fixture journeys and saved-model restoration pass; production-image restart persistence passes separately. Preserve existing sessions and keep transport authentication enabled. Long-running development-session recovery needs an upstream runtime investigation before being claimed as verified.

## Container image (deploy/k3s)

- [x] Serve `dist/`, and nothing of the base image's, from nginx-unprivileged: real 404s under hash routing, directories included, UTF-8 Markdown and TSX, immutable hashed assets, revalidating stable names, and cache and security headers on every response, errors included.
- [x] Precompress text files at level 9 in the build stage for `gzip_static`, with on-the-fly gzip as the fallback.
- [x] `scripts/smoke-image.sh` and `.github/workflows/images.yml`: build and smoke on pull requests; on main, push both platforms to GHCR, then smoke and scan the `linux/amd64` digest and record the digests.
- [x] No external Dockerfile frontend: BuildKit's built-in one reads the Dockerfile, so no build fetches `docker/dockerfile` by a tag.
- [x] Take Alpine's security fixes when the image is built: the runtime stage runs `apk upgrade` on the pinned base, so `images.yml` sets up QEMU for `linux/arm64`, from `tonistiigi/binfmt` pinned by digest, in both jobs. An image built later from the same commit can therefore hold newer packages.
- [ ] A passing run on GitHub. The first publish on main pushed, pulled back and smoke-tested its image, then failed trivy's gate on brotli-libs CVE-2026-111497, which the base had at 1.2.0-r1 and Alpine fixed in 1.2.1-r0. The pull request job has not run yet.
- [ ] Deployment at rillmark.bereket.dev, through the plane-platform repository. The Vercel deployment stays until the owner retires it.
- [ ] Pin the BuildKit image. `docker/setup-buildx-action` starts `moby/buildkit:buildx-stable-1`, a Docker Hub tag that can move, and that image now supplies the Dockerfile frontend as well. `driver-opts: image=moby/buildkit:<version>@sha256:<digest>` would pin it. plane-platform has the same gap, so change both together.

Verified on the arm64 Mac only: the image builds, and `scripts/smoke-image.sh` passes all 158 checks on it and, under emulation, on the `linux/amd64` build; after `apk upgrade` both hold brotli-libs 1.2.1-r0. An uncached, cache-only two-platform build ran the build stage once and `apk upgrade` in each runtime stage. A text file without a `.gz` was still compressed on the fly. The first publish has since proved the native `linux/amd64` run, the GHCR push and pull-back with `GITHUB_TOKEN`, and trivy's download and checksum. Only CI can prove the rest: `apk upgrade` under QEMU on an x86-64 runner, a passing scan, the summary and artifact, and the pull request job.

## 0.2 expansion

- [x] Research established theme APIs and choose independent preset/appearance attributes.
- [x] Ship Fieldnotes, Studio and Play as coordinated color, shape, type and motion tokens.
- [x] Add 16 components, compiling demos and focused interaction coverage.
- [x] Add complete project onboarding and activity inbox examples.
- [x] Add a live preset explorer, persistent site controls and consumer documentation.
- [x] Verify all six palettes, responsive workflows, portal inheritance, system preference and both packed CSS paths.
- [x] Publish a verified 0.2.0 package, deploy documentation and push coherent commits to BereketAbera.

Rillmark 0.2.0 is published on npm and deployed at https://rillmark.vercel.app. It has 48 components, five full examples and three independent visual presets. All 45 unit tests and 42 local headed test cases pass, as do five targeted production cases. Both fresh local-tarball and public-registry consumers pass every styling/preset check, including CSS-only system preference and runtime shadows. Public package integrity matches the exact tested artifact. Source remains private under BereketAbera/rillmark.

## 0.1 release

- [x] Initialize Git and inspect workspace guidance.
- [x] Lightweight name check: Rillmark, no matching UI library found (2026-11-03; not trademark clearance).
- [x] Research reference systems and explore three small same-screen directions.
- [x] Select Fieldnotes; implement canonical tokens, light/dark themes and Radix primitives.
- [x] Implement all 31 requested components plus EmptyState and the practical patterns.
- [x] Build searchable documentation and three complete working example screens.
- [x] Generate focused API/docs/examples and an installable npm-consuming agent skill.
- [x] Use independent npm distribution and remove obsolete installer tooling.
- [x] Package independent JavaScript, declarations, styles, tokens and editable TypeScript source.
- [x] Complete packed-package verification, including project-scoped Codex/Claude skill installation.
- [x] Verify all components and workflows in headed browsers locally and on the public site; record observed hosting delays.
- [x] Publish the exact tested rillmark@0.1.0 package to npm.
- [x] Deploy the independent documentation and bundled-skill instructions to Vercel.
- [x] Commit work in coherent chunks and push to the private BereketAbera/rillmark repository.

## Initial release checkpoint

The independent release is implemented and published as rillmark@0.1.0 on npm, with documentation at https://rillmark.vercel.app. Canonical code is in packages/rillmark/src; the package includes JavaScript, declarations, both styling paths, editable source and the verified consuming skill. All 21 unit tests and 17 local headed browser tests pass. Public-site checks and observed network delays are documented in docs/verification.md. GitHub source is private under BereketAbera/rillmark; do not use another account. Commit messages and current files have been cleaned up while preserving the progress history. Hosted CI is queued without an assigned runner; local release checks are complete.

## Scope

React 19, TypeScript, original tokens and components, Radix primitives, precompiled CSS with optional Tailwind CSS 4 integration. Standard npm publication, focused AI documentation and an installable consuming skill. No custom CLI, MCP server or configuration framework.
