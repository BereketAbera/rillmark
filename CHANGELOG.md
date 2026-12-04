# Changelog

## 0.3.0-dev.0 (unreleased)

- Bring Collected currents into Workbench chat, tool activity and RAG empty states, with editable prompt starters, inspectable tool inputs, source-search suggestions and recovery actions.
- Add Collected currents: four original Inkscape illustration scenes in light/dark, a free editable SVG download gallery, homepage artwork and illustrated example empty states.
- Base dashboard metric columns, heading size and status layout on available content width, including when embedded beside documentation navigation.
- Harden long-label reflow across text and action components; keep pagination actions aligned in narrow containers and align table headers with their cells.
- Make AppShell respond to its container, fix RTL confirmation positioning and submenu arrows, constrain navigation/combobox overlays, and prevent documentation previews from clipping dropdowns.
- Normalize native Meter colors and sizing; tighten the smallest documentation header and add mobile, RTL, long-content and container-resize regressions.

- Fix crowded native select arrows with a shared `NativeSelect`: inset carets, reserved text space and RTL support across DataTable, the dashboard editor, the documentation preset picker and Workbench controls.
- Add DataTable powered by TanStack Table 9: stable selection, single-column sorting, exact facets, global search, column visibility, bounded pagination, loading/error/empty states and controlled server mode.
- Add responsive AppShell and a free MIT project dashboard block with create/edit, async save failures, bulk archive/undo, restore, derived metrics and formula-safe CSV export. Ship typed block subpaths and both CSS paths.
- Add DirectionProvider, logical spacing, logical Sheet sides, translated close/pagination labels and ref typing on presentational components. Pagination arrows are now decorative and mirror in RTL; accessible button names are Previous/Next.
- Add a generated 55-module contract matrix, focused Firefox/WebKit regressions, a packed Next.js 16 consumer and pinned Linux visual comparisons across all six palettes. Preserve explicit real-device/assistive-technology and full-localization release limits.

- Fix Combobox cancelled reset, external form association and IME handling; normalize non-finite Progress and Pagination values.
- Add experimental Conversation/Message, ChatComposer, ToolCall and SourceCitation modules with compiling docs and interaction coverage.
- Add a separate AI Workbench with a model allowlist, persistent chat, typed draft tools, versioned retrieval, preview/edit/restore and deterministic React export.
- Default Workbench to one server-side OpenRouter key for chat and fixed-model embeddings, with bounded Auto policies, manual model selection and provider-reported usage details. Add adapter, routing, persistence and browser regression checks without paid inference.
- Add a standalone Docker Compose deployment, GitHub Actions workflow, container persistence smoke test and recovery scripts. Live-provider and host verification remain pending.
- Introduce original SVG branding, illustrations and reproducible local Python/Inkscape tooling.
- Make automated browser checks headless by default; add hydration and production contract regressions.

## 0.2.0

- Three coordinated visual presets: Fieldnotes, Studio and Play. Set `data-rillmark-preset` and `data-rillmark-mode` on `html`; choose light, dark or system appearance independently. Every preset ships in both CSS entry points, with root inheritance for portals and reduced-motion support.
- Sixteen new components: Toggle, ToggleGroup, Collapsible, ContextMenu, HoverCard, NavigationMenu, ScrollArea, Command, NumberInput, TagInput, FileDropzone, Stepper, Timeline, Meter, Spinner and Kbd. The library now has 48 components with working examples and generated API documentation.
- Two complete browser-local workflows: a validated project brief with review/download and an activity inbox with filters, saved/read states, context actions and command search. Five examples now share the presets.
- A live preset explorer, persistent site controls, configuration copying and focused theme documentation for developers and agents.
- Runtime CSS variables for shape, type, shadow and motion. Existing Fieldnotes color tokens, imports and `.dark` usage remain supported; explicit appearance attributes take precedence over the legacy class.

## 0.1.0

Initial independent npm release: 32 components, Fieldnotes light/dark palettes, three complete examples, focused AI documentation and a bundled consuming skill.
