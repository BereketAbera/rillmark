# Rillmark · A considered flow

The symbol is a custom lowercase **r** built from two flowing ribbons. Its open shoulder suggests an interface left open to adaptation; the lower bend gives “rill” a literal stream-like shape. The wordmark uses original drawn glyphs rather than a font. All artwork is vector geometry authored in `scripts/generate-brand.py`, with editable named Inkscape layers and no embedded raster images or external resources.

The family includes a symbol, reversed symbol, full logos, app icon, flowing landscape, contour pattern, and three illustrations for the canvas, sources and tool actions. `svg/identity-board.svg` shows the family together. These are original project assets, not a claim of trademark clearance.

## Reproduce and edit

```sh
python3 scripts/generate-brand.py
python3 scripts/export-brand.py --inkscape /Applications/Inkscape.app/Contents/MacOS/inkscape
```

Open the SVG masters in Inkscape to inspect individual layers and paths. Make durable geometry changes in the Python generator, then regenerate. `public/brand` and `apps/workbench/public/brand` are synchronized outputs. PNG proofs and the vector PDF live in `brand/exports` and are not required to build the application.

Use the symbol at 20px or larger in navigation; the supplied app icon works at favicon sizes. Leave at least one quarter of the symbol's width clear around a standalone logo. Use the ink version on light backgrounds and the reverse version on dark backgrounds. Do not stretch, add effects, or place the logo over dense imagery. Illustrations can crop; the logo must remain intact. Decorative images use empty alt text; a standalone identity needs an accessible name.

The brand palette is forest ink `#245f55`, warm paper `#fffdf7`, sage `#e6eddf`, moss `#8da78b`, and ochre `#d8a54b`. These support the existing Fieldnotes preset. App controls continue to use the design system's semantic tokens; decorative colors do not replace accessible foreground/background pairs.
