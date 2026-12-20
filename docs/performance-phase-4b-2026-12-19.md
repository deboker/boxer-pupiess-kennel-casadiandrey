# Phase 4B — Targeted Homepage performance optimization

**19 December 2026. Complete locally; no commit, push, merge or deployment.**

Applied the [performance-audit skill](../.agents/skills/performance-audit/SKILL.md),
resuming the [saved audit](./performance-audit-2026-12-18.md) after the
[Phase 4A repair](./phase-4a-build-reliability-2026-12-19.md). Historical partial-build/live measurements remain untouched and are not the baseline below.

## Results: equivalent cold Homepage runs

| Metric | Before median, n=3 | After median, n=3 |
| --- | ---: | ---: |
| Mobile Lighthouse Performance | 88 | **91** |
| LCP | 3549.72 ms | **3271.55 ms** |
| FCP | 2123.05 ms | **1977.86 ms** |
| Speed Index | 2123.05 ms | **1977.86 ms** |
| TBT | 0 ms | 0 ms |
| CLS | 0 | 0 |
| Local server-response audit | 1.37 ms | 1.67 ms |
| Total transferred bytes | 1,587,499 | 1,578,338 |

Baseline scores **89/88/88**, LCP **3509/3550/3564 ms**.
Final scores **90/91/91**, LCP **3323/3257/3272 ms**.
Medians are calculated per metric. **Score target met locally; LCP target of 2.5 s is NOT met.** LCP improved 278 ms (7.8%); FCP improved 145 ms (6.8%). The combined changes saved 9,161 transferred bytes in these samples; this does not isolate each change's contribution.

### Methodology / reproduction

- Complete repaired production build, 24 public pages / 15 artworks + 404. Isolated Vite preview at `http://127.0.0.1:4178/`, not development mode.
- Lighthouse **12.8.2**, Chromium **161.0.8219.4**, Node **22.17.1**, macOS / Apple M4 / 10 cores / 24 GiB. Pinned Lighthouse avoids the newer CLI's unsupported Node requirement; project dependencies unchanged.
- Mobile 390×844, DPR 2; simulated RTT 150 ms, throughput 1638.4 Kbps, CPU slowdown 4×. Additional configured request latency 562.5 ms, download 1474.56 Kbps, upload 675 Kbps. Same UA/configuration for both sets.
- Each run uses fresh Lighthouse Chrome/storage; consent unset; GA/Tag Manager blocked. Navigation only, no form submission or accepted-consent workload. No warm service-worker/cache workload. No concurrent heavy builds/tests/browser captures during measurements.
- Raw reports include timestamps, environment, URL, audits and warnings. [Harness](./performance-phase-4b-2026-12-19/measure.js), [configuration](./performance-phase-4b-2026-12-19/lighthouse-config.json), [before summary](./performance-phase-4b-2026-12-19/before-summary.json), [after summary](./performance-phase-4b-2026-12-19/after-summary.json).
- Reproduce with `npm run build`, then the saved measurement harness. Use a new evidence label/directory before rerunning to preserve these results.

**Laboratory results, not field CWV.** No CrUX/Search Console/RUM p75 or INP measurement. TBT is not INP. Local HTTP/1.1, near-zero TTFB, compression and transport differ from Netlify/CDN delivery. External font timing and host noise can vary. No new equivalent live comparison was required for this local before/after task.

## Findings, changes and decisions

### P01 — P1, improved but open: Homepage LCP and hero

**Evidence:** source-confirmed and lab-observed. LCP is `section#meeting > img`, displayed at 390×760. The [original hero](../src/assets/banner_aria_puppy.webp) is 1688×932, 623,636 bytes. [Home](../src/pages/Home.jsx) already renders it in initial HTML with one React-generated image preload and no lazy loading. The old live CSR discovery bottleneck is absent from this repaired local build.

Baseline run 2 modeled breakdown: ~453 ms TTFB, zero modeled load delay/duration, ~3096 ms render delay. This is a simulation, not proof the image costs nothing: raw observed local breakdown was ~3 ms TTFB + 11 ms discovery + 7 ms load + 225 ms render delay. Render-blocking font/icon CSS is demonstrated. Baseline image priority was Low; changing priority alone was not a demonstrated cure.

**Retained fix:** remove unused blocking icon CSS and add font preconnections (P02). Hero priority/dimension experiments were reverted. No additional preload duplicates or hydration changes.

**Responsive delivery decision:** no smaller derivative/srcset shipped. Tall mobile `object-fit: cover` needs more source width than viewport×DPR alone suggests; blindly serving a 780-wide full image would upscale the crop and reduce approved detail. Nearly all original WebP bytes are image data. Color profile, sharpness, crop and original bytes are preserved; no recompression.

**Recommended next verification / expected benefit:** first validate real transport on an approved Netlify preview. If still necessary, evaluate separately reviewed crop-aware responsive derivatives with equivalent visible detail. Smaller transfer could help slower networks, but no measured delta is promised. Risks: crop, sharpness, color, duplicate preloads and cache keys. Accept only after screenshot/quality review, actual requested-resource inspection and three equivalent runs. **LCP 2.5 s remains unresolved.**

### P02 — P2, partially resolved: font/icon blocking chain

**Evidence:** baseline run 2 Google Fonts CSS ~857 ms, unused Boxicons CSS ~843 ms, app CSS ~153 ms; aggregate Lighthouse blocking opportunity ~600 ms. Overlapping opportunities must not be summed.

**Changes:** [index.html](../index.html) removes unused Boxicons CSS and preconnects to `fonts.googleapis.com` and `fonts.gstatic.com` with the font-origin crossorigin attribute. No application Boxicons classes were found; existing React/SVG/Lottie icons remain. Original font families, all requested weights/ranges and `display=swap` remain byte-identical in [global CSS](../src/index.css). No new font source or runtime library.

**Benefit:** combined final changes yield the median gains above. Browser tests observe one font CSS request, two used font binaries and no Boxicons request, with and without JS. This is not independent causal attribution to preconnections. Google CSS remains blocking (~860 ms final run 2); remaining aggregate Lighthouse opportunity ~600 ms.

**Risks / verification:** external font dependency remains. Preserve glyph coverage and typography; compare actual families, weights, screenshots and no-JS behavior. More invasive alternatives failed locally and were not retained. Further benefit is unproven; do not promote one favorable run.

### P03 — P2, policy implemented; deployment verification pending: caching

**Change/evidence:** [SEO build plugin](../scripts/seo-plugin.js) generates `dist/_headers` with **103 exact emitted content-hashed asset paths**, each `Cache-Control: public, max-age=31536000, immutable`. Existing encoder preserves Unicode/space-named artwork URLs. No broad wildcard caching missing assets or mutable public files. HTML, sitemap, errors, redirects and mutable public files excluded. Existing Vite content hashes/asset bytes, Netlify routing and form detection unchanged.

**Expected benefit:** repeat visits can reuse versioned assets; **no deployed warm-cache benefit measured**. Cold Lighthouse gains do not validate this policy. Uses Netlify's [static custom-header format](https://docs.netlify.com/manage/routing/headers/).

**Risks / acceptance:** verify deployed GET/HEAD headers, encoded paths, missing assets, HTML freshness, rollbacks and updates before release. Changed assets need changed hashes. Vite preview does not apply Netlify `_headers`; edge compression, eviction and browser caching remain deployment-preview checks.

### P04 — P3, reviewed/deferred: JavaScript/CSS restructuring

Existing route splitting/prerendering retained. Representative Lighthouse run 2 estimates ~40 KiB unused initial JS, but TBT is zero and bootup ~0.1 s; app CSS has no reported unused-rule opportunity. Navigation coverage does not establish interaction code is removable. No new bundle splitting, hydration restructuring, CSS extraction or animation changes justified by measured benefit. Reprofile if slower-device/field evidence indicates a problem. No Puppies/video tuning undertaken.

## Unsuccessful experiments — all reverted

Raw `attempt-…-home-*.json`, summaries and medians remain in the [evidence directory](./performance-phase-4b-2026-12-19/).

| Variant | Samples | Score | LCP | Decision |
| --- | ---: | ---: | ---: | --- |
| 1: exact self-hosted fonts + font preloads + high-priority/dimensioned hero, no Boxicons | 3 | median 75 | median 7.660 s | Reverted |
| 2: same fonts/preloads, original hero | 1 | 90 | 3.511 s | Diagnostic only |
| 3: self-hosted/preloaded fonts, hero high priority only | 1 | 76 | 7.581 s | Reverted |
| 4: self-hosted/preloaded fonts, original hero | 3 | median 75 | median 7.730 s | Reverted; scores 91/75/75 |
| 5: self-hosted fonts without preloads, original hero | 1 | 74 | 7.658 s | Reverted |
| 6: Google font CSS directly linked in head + preconnections | 1 | 86 | 3.520 s | Reverted; FCP 2.631 s |
| 7: original font CSS import + preconnections, no Boxicons | 1 | 91 | 3.291 s | Final independent three-run sample above |

Self-host experiment used byte-identical downloaded font binaries, unchanged faces/ranges/weights and license provenance. Some unthrottled observed paints improved, but modeled LCP became worse/inconsistent. Origin/transport/model dependency explanations are hypotheses, not proof of a simulator defect or hero priority as the sole cause. All experimental runtime fonts, preloads and hero attributes were removed. The saved font-download script is evidence only, not build-invoked; rerunning it recreates a rejected experiment. Failed variants are not hidden or presented as accepted final results.

## Verification

| Check | Result |
| --- | --- |
| Lint | Pass, zero warnings; unused variable in experiment script corrected before final run |
| Clean production build | Pass, 24 public pages + 404; no SSR bundle leakage |
| Existing unit tests | 15 passed |
| Existing SEO artifact/browser tests | 5 + 30 passed |
| Existing accessibility/stability tests | 43 passed |
| Existing prerender/hydration tests | 3 + 34 passed |
| New performance artifact/browser tests | 2 + 2 passed |
| Total | **134 passed: all original 130 plus 4 new; no failed/skipped cases** |

Commands: `npm run lint`, `npm run build`, `npm test`, `npm run test:seo`, `npm run test:a11y`, `npm run test:prerender`, `npm run test:performance`. Final clean build retains the measured candidate's application input/asset hashes. No subsequent runtime changes.

All 24 pages / 15 artworks pass existing exact metadata/sitemap, no-JS, image/status and hydration regressions. Existing mobile keyboard, reduced-motion, lightbox, video range, forms, consent/storage-denial and Error Boundary tests pass. New [performance tests](../tests/performance/) cover fonts/hero with and without JS, no duplicate font stylesheet, original families/weights/swap, no Boxicons requests and exact immutable-path coverage/encoded asset resolution. [Config](../playwright.performance.config.js) and [package scripts](../package.json) isolate these tests. Timing thresholds are not flaky CI assertions; Lighthouse evidence is separate.

### Visual preservation and other-page smoke checks

- Homepage, Contact, one artwork and 404 at desktop1280×900/mobile390×844: **all eight text/geometry snapshots identical; seven screenshots pixel-identical**. Mobile 404 has 5,349 changed pixels (0.9505%), visibly text-rendering differences, no content/layout difference. Do not claim eight exact pixel matches.
- [Before geometry](./performance-phase-4b-2026-12-19/visual-before.json), [after comparison](./performance-phase-4b-2026-12-19/visual-after.json), [screenshots (private evidence)](./PRIVATE_EVIDENCE.md) (ignored local evidence). Capture disables motion/masks time-varying social SVG frames, so it alone does not verify live animation; unchanged source plus interaction regressions complement it.
- Small fresh-context unthrottled mobile samples on Home/Contact/artwork/Puppies: FCP **296/184/212/220 ms**, load **406/341/397/405 ms**. No page/console errors or horizontal overflow. These single local observations are **not throttled Lighthouse comparisons or field CWV**. [Evidence](./performance-phase-4b-2026-12-19/basic-check.json).

## Exact changed scope / preservation

Four existing files changed this phase: [index.html](../index.html), [SEO build plugin](../scripts/seo-plugin.js), [visual helper](../scripts/prerender-visual.js) (optional output directory; unchanged default), [package scripts](../package.json). Added performance tests/config, this report and raw evidence/harness scripts. No dependency or lockfile changes.

[Checksums](./performance-phase-4b-2026-12-19/preservation.json) compare the start-of-phase working tree, not Git HEAD: **203 other existing files identical; none deleted**. All four skills, original tests, source components/CSS/data/media, owner artwork, typography, animations, consent, Error Boundary, forms, routing inventory, SEO, accessibility and prerendering improvements preserved.

## Remaining limitations / resumable tasks

1. LCP **3.27 s**, not ≤2.5 s. Verify real Netlify transport/field/physical-device evidence before further hero/font changes; any derivatives need original-quality review.
2. No deployment preview, real form submission, live cache/header/compression validation, CDN purge or release. Generated policy checked locally only.
3. Chromium/macOS emulation only; no Safari/Firefox, physical slow handset, field INP/RUM, accepted-consent performance or broad memory profiling.
4. Non-home pages received basic performance plus comprehensive existing regression verification, not repeated Lighthouse tuning. No significant new issue justified expanding scope.
5. Preserve failed-run evidence. No more speculative local experiments required without new evidence. Work remains uncommitted in the existing isolated worktree; release requires owner approval.

> Release integration note (20 December 2026): this phase report is historical.
> Bulky raw reports, failed experiments and temporary screenshots are retained in
> the verified [private evidence archive](./PRIVATE_EVIDENCE.md), not the release
> commit. Concise summaries and reproducible scripts remain here. The
> [consent repair](./consent-persistence-repair-2026-12-20.md) supersedes the earlier
> consent finding; integration status is recorded in the Phase 6B report.
