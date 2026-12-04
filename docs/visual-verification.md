# Visual regression workflow

Run `npm run test:visual` with Docker running. The script builds a verification-only image, then compares screenshots without updating the committed baselines. It uses a digest-pinned Playwright 1.64.1 Ubuntu image, a digest-pinned Node 24.22.2 binary, bundled Chromium and fixed Linux amd64 architecture, fonts, dimensions and reduced motion. This avoids comparing macOS text rasterization with Linux CI output. It does not deploy anything.

`tests/visual/snapshots/` contains 16 reviewed images: six control palettes, mobile RTL controls and a logical sheet, six dashboard palettes, and the mobile dashboard/navigation panel. The fixtures use canonical package sources. `npm run test:package` independently checks the actual tarball with precompiled CSS and Tailwind 4; `npm run test:next` verifies production Next.js server rendering and hydration, including the block.

For an intended visual change:

1. Run `npm run test:visual:update` in this same Docker environment.
2. Inspect every changed image at readable scale. Check typography, spacing, clipping, focus states, RTL and desktop/mobile layouts. An updated image is not evidence that the rendering is correct.
3. Run `npm run test:visual` without update mode. Fix any unexplained differences.
4. Commit the reviewed images with the source change. CI never automatically accepts a new baseline.

Differences and traces go to ignored `evidence/visual/`. CI uploads them on failure. The comparison allows a 0.1% differing-pixel ratio; changes larger than that fail. Do not loosen the threshold to mask a regression. If upgrading Playwright, update its lockfile version and image tag/digest together and review the full baseline set.

The focused `npm run test:cross-browser` suite runs release and dashboard keyboard/forms/overlays/reflow/axe checks in Chromium, Firefox and WebKit. The full `npm run test:e2e` also scans every component in all six palettes using Chromium. This is representative automated evidence, not a claim of exhaustive browser, device or screen-reader support. Real Safari/iOS, assistive-technology sessions and broader localization remain documented release limits.
