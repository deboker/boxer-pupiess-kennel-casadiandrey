# Phase 4A — Build reliability repair

**Date:** 19 December 2026. **Status:** complete locally. The Phase 4 B01 build
blocker is resolved. No performance optimization, commit, push, merge or deployment.

## Root cause

The owner's intentionally added artwork is valid and remains unchanged:
**Elysia Nova’s Delicate Gold Necklace**. Its filename contains spaces and a curly
apostrophe. Vite correctly produces a URL such as
`/assets/Elysia%20Nova%E2%80%99s%20Delicate%20Gold%20Necklace-….webp`.
The prerender check passed that URL encoding directly to filesystem `access`,
which looked for literal percent escapes rather than the actual file name.

The combined worktree also retained a hand-maintained artwork image-import map
and tests fixed at 23 pages / 14 artworks, despite the owner's current inventory
being 24 pages / 15 artworks. Those were separate future-addition failure points.

## Changes

- [prerender-assets.js](../scripts/prerender-assets.js) separates HTML attribute
  decoding, URL path decoding and filesystem resolution. It decodes exactly once,
  removes URL query/fragment delimiters before decoding, rejects malformed/unsafe
  paths, and verifies real-file containment within the build's assets directory,
  including symlink targets. Public asset URLs encode each emitted path segment.
- [build.js](../scripts/build.js) uses that validator and explicitly cleans output
  before the client build. The existing prerendering strategy, router, hydration,
  consent state and metadata generation remain in place.
- [seo-plugin.js](../scripts/seo-plugin.js) emits correctly encoded social-image
  URLs, including literal percent signs and other URL-special filename characters.
- [artwork-assets-plugin.js](../scripts/artwork-assets-plugin.js) derives ordinary
  Vite image imports from the existing authoritative artwork records, for both
  client and build-time rendering. [artworks.js](../src/data/artworks.js) no longer
  requires a second manual import map. Small artwork files remain file-backed
  rather than becoming data URLs that disagree with initial social metadata.
  Only registered artwork images are bound; no image processing is performed.
- [vite.config.js](../vite.config.js) registers the same artwork binding plugin for
  client builds; the build script also registers it for server rendering.
- [SEO tests](../tests/seo/seo.test.js) retain an independent list of required base
  routes and compare complete route sets against artwork records. All existing
  uniqueness, per-artwork metadata, sitemap, status, asset and form checks remain.
  MIME assertions derive the exact expected type from the image's declared format.
  Counts are no longer fixed at 23/14. A new artifact test rejects stale HTML output.
- Added [URL-path regressions](../tests/asset-paths.test.js) and a real, small
  [future-artwork Vite fixture build](../tests/artwork-assets.test.js). The fixture
  adds a record and a tiny Unicode/percent-named image without a manual map and
  verifies the emitted URL, original bytes and absence of unregistered assets.
- Updated [README](../README.md) with the record-plus-image workflow. Future valid
  artwork records automatically feed collection/detail rendering, public routes,
  initial/client metadata, social-image URLs, sitemap and prerendering.

## Preservation

Reviewed the combined Git working-tree state and saved pre-repair checksums, rather
than treating the repository HEAD as the owner's current content baseline.

- Every artwork record, including titles, descriptions, order, featured flags,
  alt text and filenames, is unchanged from the start of Phase 4A.
- All source media hashes are unchanged. All 15 emitted artwork image files match
  their corresponding originals byte for byte; none were renamed or recompressed.
- All four skills are unchanged. CSS, typography, animation definitions, visual
  component markup, videos, consent helpers, Error Boundary, lightbox, form,
  routing inventory, Netlify configuration and dependency lockfile are unchanged.
- Prior regression cases remain. The original 119 cases plus two cases generated
  for the new artwork and nine new regression cases produce **130 tests**.
- Existing historical performance measurements were not rerun or overwritten.
  Generated partial build output has been replaced by a successful complete build.

## Results

| Check | Result |
| --- | --- |
| Project lint | Passed, zero warnings |
| Clean production build | Passed: 24 public pages plus shared 404 |
| Unit suite | 15 passed |
| SEO artifact/unit and browser suite | 5 + 30 passed |
| Accessibility/stability browser suite | 43 passed |
| Prerender artifact/unit and hydration browser suite | 3 + 34 passed |
| Total | **130 passed, zero failed/skipped** on this macOS/Chromium environment |
| Raw HTML/rendered metadata, sitemap and images | All 24 pages / all 15 artworks verified |
| Clean output | Obsolete pre-build HTML sentinel removed; exact inventory output set |
| Whitespace | Passed |

Commands: `npm run lint`, `npm run build`, `npm test`, `npm run test:seo`,
`npm run test:a11y`, `npm run test:prerender`.
The future-artwork fixture also invokes a tiny isolated Vite build as a regression;
it never modifies application records or media and cleans up its temporary files.

Browser coverage includes meaningful JavaScript-disabled content on every public
page, retained DOM through hydration, the new artwork route and image, exact
metadata/MIME, sitemap XML, consent/storage denial, form validation/recovery,
mobile navigation, lightboxes, reduced motion, video range delivery, invalid routes,
legacy deep links and live dog-age updates. It is local production-preview evidence,
not evidence about the deployed Netlify edge or Forms service.

[Verification manifest](./phase-4a-build-reliability-2026-12-19.json) records all
current routes, artwork/social URLs and byte-preservation checks.

## Remaining limitations / next scope

- No Netlify deployment preview or real form submission was performed. Hosting
  status/redirect/form processing still needs an approved preview before release.
- Browser regressions used Chromium on macOS. Safari, Firefox, physical devices
  and Windows were not exercised; the symlink fixture is platform-skipped only
  on Windows, not in this run.
- Original Phase 4 local measurements remain historical partial-build diagnostics.
  A future separately scoped measurement pass can establish a new complete-build
  baseline. No Lighthouse reruns, font/image/video optimization or cache changes
  were included here, and no performance improvement is claimed.
- Static no-JavaScript dog ages retain the documented build-date snapshot behavior;
  this repair does not change that earlier design limitation.

The work remains entirely uncommitted in the existing isolated worktree.

> Release integration note (20 December 2026): this phase report is historical.
> Bulky raw reports, failed experiments and temporary screenshots are retained in
> the verified [private evidence archive](./PRIVATE_EVIDENCE.md), not the release
> commit. Concise summaries and reproducible scripts remain here. The
> [consent repair](./consent-persistence-repair-2026-12-20.md) supersedes the earlier
> consent finding; integration status is recorded in the Phase 6B report.
