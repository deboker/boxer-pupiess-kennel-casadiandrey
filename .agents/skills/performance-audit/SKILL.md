---
name: performance-audit
description: Audit web performance with reproducible laboratory measurements, source evidence and field-data context. Use for performance reviews and remediation planning across web stacks; implement optimizations only when separately requested.
---

# Web Performance Audit

Apply to React, Vite, Next.js, WordPress, PrestaShop, static sites and other web
projects. Investigate the actual delivery/rendering path instead of assuming a
framework, plugin, rendering mode or hosting provider is the root cause.

## Scope and preservation

- Establish authorization, repository instructions, existing changes, target
  origins, important journeys and resource budget. Preserve source, media quality,
  typography, branding, animations, accessibility, consent, SEO, commerce and forms.
  An audit does not authorize optimization, dependency upgrades, deployments,
  cache purges, plugin changes, commits or submission of real messages/orders.
- Read scripts before executing tools. Audit output and measurement dependencies
  may write files: keep them in authorized report/scratch locations, avoid changing
  application dependencies/lockfiles, and disclose required execution permissions.
- Identify build provenance and input freshness. Prefer a current production build
  and an isolated preview over dev mode. Rebuild only when needed and authorized.
  Never compare a dev server with production as an optimization experiment.
- Use fresh browser contexts; block analytics and real form/cart/checkout mutations.
  Record consent state and blocked requests because these change the workload.
  Do not clear a user's browser state or alter shared pages/settings.

## Resource-efficient measurement plan

Start with representative templates: landing/LCP, media-heavy listing and a key
interaction/detail page as appropriate. Inspect source and asset sizes once.
Run a small initial sample; add focused repeats only for noise, errors or a decision
that needs more confidence. Do not default to exhaustive route scans or repeated
builds. Save an early Markdown checkpoint with scope, completed work, raw evidence,
reproduction commands and remaining tasks; update it before interruption/completion.

For each run record timestamp, URL/final URL, source/build identity, tool/browser
versions, OS/hardware context, device viewport/DPR, CPU throttle, network throughput
and latency, simulated versus applied throttling, cold/warm cache, service workers,
consent, blocked domains, observation interval, actions, and sample count.
For local/live comparisons keep the harness/settings equivalent and disclose
unavoidable differences: CDN geography/compression, localhost TTFB, content versions,
HTTP protocols, cache state and server load. Do not attribute all deltas to code.

## Metrics and interpretation

- Core Web Vitals: report LCP, INP and CLS with their scope. Consult current primary
  [Web Vitals guidance](https://web.dev/articles/vitals). Current good thresholds
  are LCP <= 2.5 s, INP <= 200 ms and CLS <= 0.1 at the field 75th percentile,
  segmented by device. Reverify guidance when the metric definitions change.
- Separate lab observations from CrUX, Search Console or authorized RUM field data.
  Field data has a collection window and URL/origin scope; do not invent unavailable
  values or treat absence as a pass. A single browser navigation is not field p75.
- Record Lighthouse version, performance score and underlying LCP, FCP, Speed Index,
  TBT and CLS, plus document TTFB where available. Identify the LCP element and
  distinguish server response, resource delay/load and render delay. A Lighthouse
  score is not a real-user guarantee or a direct measure of INP.
- Navigation-only Lighthouse generally does not measure INP. TBT is a diagnostic,
  not INP. If safe, exercise representative interactions and record Event Timing/
  long tasks with defined actions, sample size and duration threshold. Label these
  scripted lab latencies; do not present a maximum click duration as field INP.
- Use medians/ranges for repeated runs; retain individual runs and failures. Explain
  warm-cache, throttling, background-load and instrumentation effects. Do not sum
  overlapping opportunity savings or promise an unmeasured score improvement.

## Diagnose delivery and rendering

- JS/CSS: distinguish raw, compressed and transferred bytes; initial versus route-
  specific chunks; source ownership, coverage and parse/execute/style costs. Trace
  imports, code splitting, lazy boundaries, duplicated modules, critical CSS and
  render-blocking requests. Coverage is workload-specific, not proof code is dead.
- Images: inspect actual LCP/gallery resources, dimensions, displayed sizes, DPR,
  encoding, quality, loading priority, srcset/sizes, discovery, lazy loading and
  layout reservations. Budget largest originals separately from first-view bytes.
  Do not recommend degrading approved quality or lazy-loading an LCP image.
- Videos: inspect preload, posters, autoplay, controls, request ranges, MIME type,
  codecs, duration/bitrate when available, download-on-interaction and offscreen
  behavior. Do not download every large file to estimate a transfer budget.
  Compression/streaming proposals require visual/playback and device validation.
- Fonts: trace stylesheet chains, font families/weights/subsets, actual requests,
  font-display, fallback geometry, preconnect/preload and cache behavior. Preserve
  typography/licensing; self-hosting or subset changes need glyph/style review.
- Network/third parties: categorize requests, initiators, duplicate downloads,
  connections, critical chains, failed resources, analytics/consent, widgets and
  third-party JS/CSS. Consider expected accepted-consent workload separately.
- Hosting/CDN: inspect real GET/HEAD status and headers, Brotli/gzip negotiation,
  cache-control, validation, immutable hashed assets, HTML freshness, HTTP versions,
  CDN/geographic effects, redirects and range requests. Local static preview
  headers/TTFB do not establish deployed behavior. Do not purge live caches.
- Rendering/hydration: compare raw HTML and no-JS paint with hydrated content;
  inspect main-thread tasks, lazy chunk discovery, hydration errors, early input,
  reveal effects, layout shifts and duplicated fetch/work. Preserve SSR/CSR routing,
  form detection and deterministic state. More HTML or hydration is not inherently
  faster/slower: report measured critical-path and CPU evidence.
- Mobile/slow connections: use explicit emulation and throttling; include CPU as
  well as network constraints. Check image/video/font costs and interactive paths
  without claiming device emulation equals a physical handset.
- Memory and re-renders: inspect subscriptions, observers, timers, DOM growth and
  cleanup; sample bounded navigation/modal cycles only if justified. JS heap is
  not total process memory. Growth without GC/control runs is not proof of a leak.
  Count/profile commits or long work before blaming React re-renders; Strict Mode
  development behavior and a large bundle do not prove excessive production renders.

Use stack-specific evidence without changing the project: framework build outputs,
React profiling where available, WordPress themes/plugins/cache layers, PrestaShop
modules/product-listing/cart behavior, or other equivalents. Missing profiling
instrumentation is a stated limitation, not authorization to ship an instrumented app.

## Findings and handoff

Classify confidence as source-confirmed, lab-observed, live-header-confirmed,
field-confirmed or requiring verification. Prioritize demonstrated user impact:
P1 major loading/responsiveness issues, P2 meaningful scoped inefficiency, P3 minor
opportunity; reserve P0 for demonstrated widespread unusability. Do not fill quotas.

Every finding must include:

- Stable ID, severity, issue, affected routes and clickable affected files/lines.
- Reproducible measurements, raw evidence references, tool/settings and sample size.
- Impact and a specific recommended fix tied to the observed cause.
- Expected benefit, distinguishing measured opportunity estimates from hypotheses.
- Risks to visual/media quality, behavior, accessibility, SEO, caching and deployment.
- Verification/acceptance steps and explicit limitations or unavailable field data.

Save a Markdown report with executive summary, methodology, local/live metrics,
prioritized findings, ordered remediation/dependencies, preserved invariants,
verification plan, evidence locations, completed tasks and remaining work. Record
failed/skipped tools and why. Do not claim an audit certifies CWV, memory health or
performance on every route/device. Finish by stating actual file changes and that
optimizations were not implemented when the task is audit-only.
