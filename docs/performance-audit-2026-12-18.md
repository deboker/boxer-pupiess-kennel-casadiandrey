# Casa di Andrey — Phase 4 performance audit

> **Follow-up — 19 December 2026:** B01 is repaired and the complete 24-page build
> and 130-test suite now pass locally. See the [Phase 4A repair handoff](./phase-4a-build-reliability-2026-12-19.md).
> The measurements and partial-build limitations below remain unchanged historical evidence.


**Date:** 18 December 2026. **Status:** audit complete within the bounded sampling plan;
complete-production-build verification is **blocked**. **No optimization implemented.**

## Executive summary

The live homepage's largest loading issue is late discovery of its hero image.
Image delivery and render-blocking font/icon stylesheets are higher-value targets
than a framework migration or broad JavaScript rewrite. Videos already avoid
initial MP4 downloads in the sampled visits. Browser caching can be improved.

The current worktree includes a newer, 15th artwork: its authoritative inventory
now contains **24 public pages**, not the previous 23. One fresh build failed on
an encoded artwork filename. Six routes were fully rendered before the failure;
only home/puppies were used for explicitly limited **partial-build diagnostics**.
The output is **not deployable**. Fix/verify the build separately before release
or drawing conclusions about a complete Phase 3B production build.

The partial local homepage exposes the hero directly to the HTML parser, unlike
live production. Its modeled LCP was lower in this sample, but the puppies sample
had a different LCP element and a font-related layout shift. These results do not
prove a causal prerendering improvement or regression.

## Scope, provenance and reproducibility

Reviewed source: home, puppies, gallery, media cards, fonts/global CSS, route
inventory, metadata, shared layout, hydration entry, build script, consent,
lightbox cleanup and Netlify configuration. Measured representative pages only.

- **Tools:** Lighthouse **12.8.2**, Chromium **161.0.8219.4**, Node **22.17.1**.
  Lighthouse 13.9.0 was initially discovered but requires Node >=22.19; it was not
  used for measurements. No application dependency/lockfile changes were made.
- **Host:** Apple M4, 10 logical CPUs, 24 GiB RAM, macOS/darwin 25.6.0. Physical
  handset, external background load and browser-engine variability are uncontrolled.
- **Lighthouse:** one cold sample per URL; mobile 390x844, DPR 2; simulated network
  RTT 150 ms, throughput 1638.4 Kbps, CPU multiplier 4. Configuration also records
  the emulation counterparts (562.5 ms request latency, 1474.56/675 Kbps down/up).
  Do not describe simulated results as a physically throttled phone.
- **Order/timestamps UTC:** live home 20:24:24, live puppies 20:24:36; partial local
  home 20:30:26, partial local puppies 20:30:37. Each report stores exact timestamps,
  settings, user agents, benchmark index, network records and audit details.
- **Storage/privacy:** clean browser profiles, consent unset, analytics domains
  blocked. No acceptance, real forms, purchases, deployments or cache purges.
  The accepted-consent analytics workload is not measured.
- **Live:** Netlify over HTTPS/HTTP/2, Brotli for observed text assets. The live
  gallery has no prerender marker and live home image discovery depends on JS.
- **Local:** isolated Vite production preview at `127.0.0.1:4178`, HTTP/1.1. This is
  partially generated output from an unsuccessful build, not a Netlify preview.
  Local latency, compression behavior, origin cache, content/version and transport
  differ from live. Entry-script wire bytes were ~100.3 kB local versus 91.1 kB
  live. Do not attribute all score/timing differences to prerendering.
- **Gallery diagnostic:** one separate ~4.94 s live mobile session, cold/cache
  disabled, applied 4x CPU, **unthrottled host network**, three image-lightbox cycles.
  Its numbers are not directly comparable to Lighthouse's simulated metrics.
- **Budget:** one build attempt, four Lighthouse navigations, one gallery probe,
  five HEAD requests and one 32-byte video range request. No repeated builds,
  exhaustive browser scan, optimization experiments or full regression rerun.

### Reproduce deliberately, not as an automatic repeat loop

From the repository root, with installed project dependencies and Playwright's
Chromium available:

```sh
node docs/performance-audit-2026-12-18/measure.mjs
node docs/performance-audit-2026-12-18/measure-local.mjs
```

The first command performs the two live Lighthouse runs, gallery diagnostic and
client asset inventory. The second expects existing, prerendered home/puppies
output and starts/stops an isolated preview; it does not build or fix anything.
Both pin Lighthouse 12.8.2 via npm's tool cache. They write audit evidence only.
The local harness is intentionally labeled diagnostic: its marker checks do not
certify the whole build. After an authorized repair, require a successful build
and full regression run before repeating the local comparison.

## Measurements — laboratory, not field Core Web Vitals

All timings below are Lighthouse **modeled** values except CLS and the explicit
server-response diagnostic. Score is out of 100. Single samples have no confidence
interval; small differences are not actionable proof.

| Environment | Page | Score | FCP | LCP | Speed Index | TBT | CLS | Modeled TTFB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Live production | Home | 73 | 2.18 s | 6.79 s | 3.85 s | 6 ms | 0.00051 | 0.915 s |
| Partial local, diagnostic only | Home | 89 | 2.17 s | 3.51 s | 2.17 s | 0 ms | 0 | 0.455 s |
| Live production | Puppies | 90 | 2.03 s | 3.41 s | 2.03 s | 21 ms | 0 | 0.681 s |
| Partial local, diagnostic only | Puppies | 84 | 2.11 s | 4.13 s | 2.11 s | 0 ms | 0.06440 | 0.454 s |

- Live home transferred **1,551,306 bytes / 22 requests**; live puppies
  **2,731,377 bytes / 33 requests**. Local samples transferred **1,587,196 / 22**
  and **2,783,168 / 35**, respectively. This is the sampled navigation workload,
  not the sum of all files in the deployment.
- Actual document server-response diagnostics were **466 ms / 72 ms live**, versus
  **3.4 ms / 1.9 ms local**. These exclude parts of full navigation latency and
  must not be substituted for the modeled TTFB column. Gallery Navigation Timing
  responseStart-startTime was **398.5 ms** on the unthrottled connection.
- Live home LCP: hero image. Live puppies LCP: **cookie-banner paragraph**. Partial
  local puppies LCP: **page H1**. Thus the puppies comparison is not measuring
  the same visual element, and none of these values measures video startup.
- Local puppies CLS **0.0644** is below 0.1, but a cold-font shift is visible in
  the audit evidence. The affected section is `#eros-titan`; Lighthouse associates
  the shift with Inter and Cormorant Garamond loading.
- **INP:** no field measurement obtained. Six scripted gallery interaction groups
  had recorded durations **16, 16, 16, 16, 24 and 40 ms**, with Event Timing's
  16 ms reporting threshold. These are bounded lab samples, **not field INP**.
  Navigation TBT is not a substitute for INP.
- No CrUX, Search Console or RUM dataset was obtained. Do not infer either
  insufficient traffic or a field pass/fail. Current good field targets are LCP
  <=2.5 s, INP <=200 ms and CLS <=0.1 at p75, segmented by device; see
  [Web Vitals](https://web.dev/articles/vitals). A score of 90 does not certify this.

## Prioritized findings

### B01 — P1 verification/release blocker: encoded media filename fails prerender validation

- **Evidence/confidence:** confirmed build failure. `npm run build` completed
  client compilation and generated 24 metadata routes, then raised ENOENT in
  [build.js, line 32](../scripts/build.js#L32). It checked an asset path containing
  `%20` and `%E2%80%99` as a filesystem name. The real file has spaces and a curly
  apostrophe, introduced by pre-existing [artworkRecords.js](../src/data/artworkRecords.js#L46)
  and [artworks.js](../src/data/artworks.js#L1). [Build status](./performance-audit-2026-12-18/build-status.json)
  records six rendered routes and the remaining shells.
- **Impact/affected files:** no successful current production build; art collection,
  contact, policy, all detail pages and shared 404 are not validated/generated as
  a completed build. Current source has 24 routes/15 artworks; the preserved
  [SEO unit test](../tests/seo/seo.test.js#L8) still asserts 23/14. That assertion
  mismatch is source-confirmed; the suite was not executed in this audit.
- **Recommended fix:** separately authorize a narrow URL-to-filesystem validation
  repair: safely decode URL pathnames once, resolve within the output directory,
  retain containment checks and HTML escaping. Do not rename or remove artwork
  content merely to bypass validation. Reconcile intended inventory/test counts.
- **Expected benefit:** restores a verifiable deployable artifact and enables a
  valid full-build performance comparison; no score improvement is promised.
- **Risks/verification:** test spaces, Unicode, escaped entities, encoded characters,
  invalid paths and ordinary assets; require complete prerendered output, raw
  metadata/sitemap checks and the full preserved regression suite. Verify Netlify
  form processing and routing on an approved preview before release.
- **Limitations:** no repair made. Partial output must not be deployed or described
  as a completed Phase 3B production build. Prior 119-test success predates the
  newer artwork inputs and is not a current pass claim.

### P01 — P1 live loading: homepage hero is discovered after JavaScript

- **Evidence/confidence:** live lab observation, one sample. LCP **6786 ms**;
  hero **623,636 bytes**, selector `section#meeting > img`. Modeled breakdown:
  TTFB ~915 ms, load delay **3942 ms**, load time ~1794 ms, render delay ~135 ms.
  `lcp-discovery-insight` says initial-document discovery is false; preload audit
  estimates ~759 ms opportunity. See [live home JSON (private evidence)](./PRIVATE_EVIDENCE.md).
- **Affected source/routes:** home; [Home.jsx:45](../src/pages/Home.jsx#L45),
  [main.jsx](../src/main.jsx#L26), [build.js](../scripts/build.js). The local
  architecture already supports prerendering: its partial home report confirms
  **parser discovery**, no lazy-loading of LCP, and no preload audit opportunity.
- **Recommended fix:** resolve B01, verify the existing SSG path and deploy only
  after approval. Re-measure before adding anything. Consider explicit high fetch
  priority only if the hero remains delayed; avoid duplicate preload hints when
  React already emits a preload. No framework migration is justified.
- **Expected benefit:** remove the live JS-dependent discovery chain. The ~759 ms
  Lighthouse opportunity is an estimate, not a guaranteed reduction; the observed
  local/live LCP difference is not a controlled causal experiment.
- **Risks/verification:** preserve hero crop, gradients, text and animation. The
  hero is 1688x932 but displayed with `object-fit: cover` at 390x760 in the sample;
  blindly replacing it with a 780px-wide image can reduce visible crop quality.
  Compare raw HTML, initiator/priority and repeat equivalent mobile measurements
  after a successful build/deployment preview.
- **Limitations:** one sample, older live rendering path, different transports and
  TTFB; local modeled phase timings are not a precise attribution of savings.

### P02 — P2 transfer cost: listings deliver full-size images without responsive variants

- **Evidence/confidence:** source-confirmed plus live observations. Gallery images
  displayed at **355x266 CSS pixels / DPR 2** use sources from 1434–2048px wide,
  without srcset/sizes. The bounded gallery visit plus lightbox cycles transferred
  **2,715,359 image bytes**. Live puppies downloaded **19 images / 2,526,320 bytes**,
  but no MP4 payload. Home's responsive-image audit estimates **634,029 bytes** of
  savings, including the hero estimate; its two non-hero examples account for
  **480,375 bytes**. See [gallery probe](./performance-audit-2026-12-18/live-gallery-probe.json)
  and live Lighthouse reports.
- **Affected files:** [Gallery.jsx:86](../src/pages/Gallery.jsx#L86),
  [Puppies.jsx:203](../src/pages/Puppies.jsx#L203),
  [Home.jsx](../src/pages/Home.jsx), video posters and referenced image assets.
- **Recommended fix:** plan responsive thumbnail/poster derivatives with accurate
  sizes and DPR/cover-aware dimensions. Preserve originals for lightboxes/artwork
  viewing. Keep existing lazy loading where appropriate; do not lazy-load LCP.
  Evaluate formats only with equivalent-quality visual review, not a blanket
  quality reduction or deletion of photos.
- **Expected benefit:** fewer mobile image bytes/decode work. Lighthouse savings
  are hypotheses for a specific workload, not approved compression budgets. Its
  more aggressive compression estimates are not adopted because quality is fixed.
- **Risks/verification:** compare all representative desktop/mobile crops at DPR
  1/2, text/date overlays, lightbox zoom and posters; verify real selected variants,
  image quality and cache paths. Keep layout reservations and branded imagery.
- **Limitations:** gallery transfer total covers a bounded visit plus interactions,
  not an exact initial-only payload; full gallery/desktop/retina coverage was not run.

### P03 — P2 render path: external font/icon CSS blocks paint; cold fonts move SSR content

- **Evidence/confidence:** live and partial-local lab observations plus source.
  Google Fonts is imported from [index.css:1](../src/index.css#L1); Boxicons CSS is
  linked in [index.html:28](../index.html#L28). Observed two font transfers total
  **86,721 bytes**. Lighthouse blocking-resource estimates are ~**456 ms live
  home**, **600 ms live puppies**, **600/750 ms partial local**. Font preconnect
  opportunities are ~345–407 ms; **do not add these overlapping estimates**.
  No `bx-` use was found in inspected JS/JSX/CSS. Local puppies CLS **0.0644**
  explicitly identifies Inter/Cormorant loads as shift causes in `layout-shifts`.
- **Affected files/routes:** global [index.css](../src/index.css),
  [index.html](../index.html), [Puppies.jsx:132](../src/pages/Puppies.jsx#L132);
  shared typography affects all templates. `display=swap` already exists and
  Lighthouse's font-display audit passes; missing swap is not a finding.
- **Recommended fix:** verify whether the Boxicons stylesheet is truly unused,
  then consider removal only after full icon coverage checks. Evaluate limited
  font-origin preconnect or licensed self-hosting/critical font delivery. Preserve
  exact families, weights and needed Latin/diacritic glyph coverage. Investigate
  metric-compatible fallback geometry without changing final typography.
- **Expected benefit:** shorten the blocking stylesheet/font chain and reduce
  cold-font movement. Estimates above are provisional; CLS is currently within
  the good threshold in this single local sample, not a proven field failure.
- **Risks/verification:** font licensing/version drift, missing glyphs, fallback
  line wrapping and changed visual weight. Compare screenshots with cold/warm
  font caches, same viewport and text spacing; verify first paint and CLS again.
- **Limitations:** partial-build sample; font cache/CDN timing and the puppies LCP
  element differ from live. No claim that hydration itself caused the shift.

### P04 — P2 repeat-visit efficiency: hashed assets require browser revalidation

- **Evidence/confidence:** live-header-confirmed. Hashed JS, CSS, hero and sampled
  video all return `Cache-Control: public,max-age=0,must-revalidate` with ETags.
  Netlify serves Brotli text responses and HTTP/2. See
  [header evidence](./performance-audit-2026-12-18/live-headers.json).
- **Affected files/routes:** hosting policy in [netlify.toml](../netlify.toml),
  content-hashed assets under the generated assets directory; all templates.
- **Recommended fix:** evaluate long-lived immutable browser caching for existing
  content-hashed asset responses only. Keep HTML, errors, mutable/unhashed files
  and form endpoints appropriately fresh. Do not purge live CDN caches or change
  hosting settings as part of this audit.
- **Expected benefit:** avoid repeat validation requests on warm visits; not a
  promised first-visit LCP gain. Revalidation can return 304 rather than downloading
  everything again, and this finding does not mean Netlify has no CDN cache.
- **Risks/verification:** stale mutable assets, accidentally caching missing files,
  rollbacks and old deep links. Verify actual preview headers, status codes,
  versioned asset updates, HTML freshness and repeat navigation after approval.
- **Limitations:** no warm browser benchmark or multi-region CDN test; sampled
  HEADs do not quantify CDN hit rates. Compression is already present, not missing.

### P05 — P3 targeted opportunity: shared JS coverage warrants analysis, not a rewrite

- **Evidence/confidence:** live workload coverage estimates ~**35,414 / 34,384**
  unused JS bytes for home/puppies. Live entry script decodes to **321,718 bytes**;
  current intermediate entry is **335,740 raw / 99,853 gzip / 84,699 Brotli bytes**
  using offline compression. Current CSS is **43,831 raw / 9133 gzip / 8020 Brotli**.
  Route chunks already exist; largest route chunk is ~10.3 kB raw.
- **Affected files:** [App.jsx](../src/App.jsx),
  [Meta.jsx:3](../src/components/Meta.jsx#L3),
  [routes.js](../src/seo/routes.js), imports/build chunks. No source-map attribution
  or React commit profiler was produced.
- **Recommended fix:** after higher-priority delivery work, use one focused bundle
  attribution/profile to distinguish framework runtime, icons and shared metadata
  records from code that can safely be deferred. Do not remove unexercised dialog,
  validation or recovery code based on navigation-only coverage.
- **Expected benefit:** possible modest transfer/parse reduction; home audit
  estimates ~150 ms, puppies ~0 ms. TBT was **6/21 ms live and 0 ms local**, so JS
  blocking is not the demonstrated dominant bottleneck in these samples.
- **Risks/verification:** extra chunk waterfalls, delayed event attachment and lost
  early-input replay. Preserve code splitting and hydration/consent/recovery tests;
  measure both initial and route-transition workloads.
- **Limitations:** coverage is not proof of dead code; compressed size estimates
  are not CDN transfer measurements. No excessive React re-render finding proven.

## Opportunities and dimensions without a confirmed defect

### O01 — P3 optional playback-budget review, not an initial-video-download defect

- **Evidence/files:** 30 generated MP4 files total **184,224,813 bytes**, largest
  ~18.80 MB; [asset inventory (private evidence)](./PRIVATE_EVIDENCE.md).
  [PuppyCard.jsx:32](../src/components/home/PuppyCard.jsx#L32),
  [Puppies.jsx:166](../src/pages/Puppies.jsx#L166) and
  [Gallery.jsx:120](../src/pages/Gallery.jsx#L120) use `preload="none"`. No MP4
  transfers were seen in the sampled initial Lighthouse visits; gallery videos
  had readyState 0 before interaction. A 32-byte GET returned **206** with a
  correct Content-Range and `video/mp4`.
- **Recommendation/benefit:** retain controls/posters/on-demand loading. If owner
  playback data later shows slow starts, inspect duration/codec/bitrate for a few
  largest clips and test streaming or equivalent-quality alternatives alongside
  unchanged originals. Potential playback benefit is **not yet quantified**.
- **Risks/verification/limits:** do not lower video quality or remove clips to
  improve a navigation score. Verify startup, seeking, sound/controls, iOS/Android
  codec support and actual visual quality. No full playback/codec/bitrate study or
  download of every clip was performed; deployment size is not initial payload.

### R01 — P3 investigation: verify reveal effects after prerendered first paint

- **Evidence/files:** [Layout.jsx:41](../src/components/layout/Layout.jsx#L41)
  adds reveal classes after hydration; [index.css:430](../src/index.css#L430)
  sets opacity 0 before the existing reveal animation. Local puppies' LCP node is
  a revealed H1. This is a source-confirmed paint-lifecycle concern, **not a
  confirmed hydration regression or attribution of the 4.13 s modeled LCP**.
- **Recommendation/benefit:** after B01, inspect one cold-load filmstrip/trace to
  see whether already visible SSR text is hidden/replayed or merely animated as
  intended. Any refinement must retain the approved animation and no-JS content.
  Avoidable re-paint/reveal delay is a hypothesis, not measured savings.
- **Risks/verification/limits:** changing initialization can break reduced motion,
  visibility, focus and screenshot parity. Retain all animation/accessibility/
  hydration tests and verify early input. No optimization or extra filmstrip run
  was performed in this resource-bounded audit.

### Memory, interactions and third-party behavior

The live gallery's six reported interaction groups were 16–40 ms at applied 4x CPU;
no initial long-task entries or page JS errors were recorded in the bounded
observation. After three lightbox cycles and forced GC, JS used heap changed from
**3,086,288 to 3,520,212 bytes** (~0.43 MB increase), with **zero remaining dialogs**.
This is compatible with warm-up/allocation and is **not proof of a leak or memory
health**. JS heap excludes much native/GPU/media memory. Longer controlled runs,
retained-object inspection and actual React commit profiling remain optional
follow-ups only if symptoms justify them.

Source cleanup exists for dialog body locking, resize/intersection observers,
event listeners and calendar timers. Route rendering is memoized and consent uses
transitions; no architectural replacement or blanket memoization is justified.
Analytics was blocked/unset, so accepted-consent overhead is not characterized.
Do not treat Lighthouse's non-actionable bfcache memory-pressure diagnostic as an
application leak. Native device/browser playback and Safari/Firefox were not tested.

## Ordered remediation plan — approval required before implementation

1. **Unblock/build correctness:** B01 URL-path validation and intended 24/15
   inventory/test reconciliation; preserve the newly added artwork. Require a
   successful complete build and the preserved regression suite.
2. **Establish valid baseline:** repeat only home/puppies on that complete build
   and an approved Netlify deployment preview with the same pinned harness.
   Include a rejected-consent sample if content/video visibility matters; do not
   compare against a differently overlaid LCP element as if equivalent.
3. **Address live critical path:** validate parser discovery and hero priority
   using the existing SSG architecture (P01), then resolve verified blocking CSS/
   font work and cold-font shifts (P03). No Next.js migration or new renderer.
4. **Reduce image bytes without altering quality:** targeted responsive thumbnail/
   poster variants (P02); retain originals and current hero composition. Visually
   review mobile/desktop DPR variants before adoption.
5. **Warm-visit delivery:** scoped hashed-asset cache policy (P04), preserving
   HTML/error freshness and deployment rollback behavior.
6. **Only then profile smaller concerns:** JS attribution (P05), reveal lifecycle
   (R01) and playback budget (O01), guided by measured remaining symptoms.

For any implementation: preserve branding/typography/colors/layout/content,
animations, photo/video quality, mobile navigation, lightboxes, native controls,
contact form, consent gating, Error Boundary, canonical/metadata/sitemap signals,
Netlify form detection/routing and asset URLs. Require regression tests, raw HTML,
keyboard/reduced-motion checks, representative before/after screenshots and the
same performance harness. Seek field p75 data before claiming CWV compliance.

## Saved evidence and resumable remaining tasks

- [Build status and exact partial route coverage](./performance-audit-2026-12-18/build-status.json)
- [Lighthouse configuration](./performance-audit-2026-12-18/lighthouse-config.json)
- [Live home (private evidence)](./PRIVATE_EVIDENCE.md),
  [live puppies (private evidence)](./PRIVATE_EVIDENCE.md),
  [live summary](./performance-audit-2026-12-18/lighthouse-summary.json)
- [Partial local home (private evidence)](./PRIVATE_EVIDENCE.md),
  [partial local puppies (private evidence)](./PRIVATE_EVIDENCE.md),
  [partial local summary](./performance-audit-2026-12-18/partial-local-summary.json)
- [Gallery network/interaction/heap probe](./performance-audit-2026-12-18/live-gallery-probe.json)
- [Live headers and video range](./performance-audit-2026-12-18/live-headers.json)
- [Intermediate assets (private evidence)](./PRIVATE_EVIDENCE.md)
- [Live measurement harness](./performance-audit-2026-12-18/measure.mjs) and
  [partial-local harness](./performance-audit-2026-12-18/measure-local.mjs)

Completed: skill creation/validation; source/build freshness review; one failed
build; four successful Lighthouse samples (no runWarnings/runtime errors); one
bounded gallery diagnostic; delivery-header/range checks; prioritized report.

Remaining, deliberately not executed:

- [ ] Obtain separate authorization for B01 repair/inventory reconciliation.
- [ ] Produce a successful complete production build, then rerun the preserved
  regressions. Current audit did **not** certify all 119 tests still pass after
  pre-existing artwork changes; no tests were edited or removed by this audit.
- [ ] Re-establish a full-build/Netlify-preview comparison; repeat only important
  metrics enough to estimate variance before asserting improvement/regression.
- [ ] Obtain authorized CrUX/GSC/RUM field data for p75 LCP/INP/CLS.
- [ ] If warranted, profile cold-font shifts/reveal lifecycle, accepted-consent
  workload, native handset playback, retained memory and React commits.
- [ ] Implement approved remediation only after the owner chooses the next scope.

## Skill validation, preservation and testing limitations

The new framework-independent [performance skill](../.agents/skills/performance-audit/SKILL.md)
was checked for YAML/name/description/frontmatter/scaffold validity using installed
`js-yaml`, and its requested topic coverage, audit boundary and reporting behavior
were reviewed. The bundled Python validator could not run because **PyYAML is
missing**; installing it solely for this check was avoided. No claim is made that
structural skill validation proves every future audit decision.

Existing skills, all regression files, application source, CSS/media, configuration
and dependency lockfile were preserved. Only the new skill, this report and its
measurement evidence/harnesses were intentionally created. The authorized build
attempt replaced ignored generated `dist` with partial output; **do not deploy it**.
Temporary Lighthouse installs used npm's tool cache, not application dependencies.
The unchanged regression suite was not repeatedly run for a documentation/audit
phase. No performance optimization, commit, push, merge or deployment occurred.

### Final validation record

Targeted ESLint on both saved measurement harnesses passed with zero warnings
(after declaring their browser/Node globals). Every local report link resolves.
[Preservation check](./performance-audit-2026-12-18/preservation-check.json)
confirms all pre-existing files retain their pre-audit SHA-256 values. Git whitespace
check passed. The only build attempt failed as documented in B01; no successful
complete build or current regression-suite pass is claimed.

> Release integration note (20 December 2026): this phase report is historical.
> Bulky raw reports, failed experiments and temporary screenshots are retained in
> the verified [private evidence archive](./PRIVATE_EVIDENCE.md), not the release
> commit. Concise summaries and reproducible scripts remain here. The
> [consent repair](./consent-persistence-repair-2026-12-20.md) supersedes the earlier
> consent finding; integration status is recorded in the Phase 6B report.
