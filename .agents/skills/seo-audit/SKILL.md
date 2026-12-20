---
name: seo-audit
description: Perform an evidence-based technical SEO audit of a website or web project, comparing crawlability, raw and rendered HTML, indexing signals, metadata, URLs, media and performance. Use for SEO reviews and architectural remediation planning; implement changes only when separately requested.
---

# SEO Audit

Audit React, Vite, Next.js, WordPress, static HTML, and other web stacks without
assuming a framework, hosting provider, SEO plugin, or rendering strategy.
Recommend the smallest reliable changes that address demonstrated problems.

## Scope, authorization, and preservation

- Read repository instructions and record existing changes. Preserve application
  code, tests, design, animations, content, skills, and configuration outside the
  authorized scope. An audit request does not authorize SEO fixes or migration.
- Default to read-only inspection. Do not install dependencies, run builds that
  write output/caches, modify CMS/plugin/hosting settings, submit URLs/sitemaps,
  change Search Console, or commit/push/merge/deploy without authorization.
- Prefer an existing preview. Inspect scripts before checks; obtain authorization
  for required writes or broader execution permissions. Generated output can be
  stale: identify its provenance and never treat it as the current source alone.
- Use bounded, ordinary GET/HEAD requests and isolated browser contexts. Do not
  send forms/messages, change saved consent, trigger purchases, or run active
  security probes. Block analytics when rendering audit pages. Do not expose
  credentials, private analytics, or customer data.
- Separate local development, built preview, hosting configuration, live responses,
  and authenticated search-platform evidence. A localhost status is not proof of
  production behavior. Verify preview/source alignment and note access limitations.

## Evidence and priority

Use current primary documentation: [Google Search Central](https://developers.google.com/search/docs),
[Schema.org](https://schema.org/), [Sitemaps protocol](https://www.sitemaps.org/protocol.html),
and [Open Graph protocol](https://ogp.me/). Distinguish search-engine guidance,
protocol requirements, rich-result eligibility, and optional improvements.
Do not claim ranking boosts, guaranteed indexing, or invalidation from arbitrary
character limits, a missing SEO plugin, or the choice of framework alone.

Classify every conclusion as source-confirmed, locally observed, production-
confirmed, or needing verification. Use P0 for demonstrated widespread loss of
access/indexability; P1 for major discovery/indexing/canonical failures; P2 for
meaningful scoped issues; P3 for minor issues or opportunities. Calibrate impact
and likelihood; do not invent findings to fill categories or duplicate root causes.

## Discovery and rendering

- Inventory routes, templates, content records, important conversions, media, and
  intended canonical origins. Trace server/client rendering, hydration, caches,
  routing, lazy chunks, middleware, host rewrites, CMS themes, and SEO plugins.
- Sample home, listing, detail, contact, policy, and missing-page states. Include
  dynamic records, language variants, legacy URLs, and pagination where present.
- Compare fetched response HTML with the rendered DOM: main content, crawlable
  links, title/description, canonical, robots, social tags, and structured data.
  Record which signals require JavaScript, interaction, cookies, or authentication.
- Google can render JavaScript; many social fetchers do not. Do not claim that
  all SPAs are unindexable. Assess rendering dependencies and initial HTML instead.
- Evaluate SSR/SSG/prerendering against the actual content/update model. Prefer
  framework-native or build-time remedies before migration; serve equivalent
  content to users and crawlers rather than proposing bot-only cloaking.

## Technical SEO and indexability

- Inspect robots.txt per origin, robots meta, X-Robots-Tag, authentication, blocked
  assets, crawlable navigation, and canonical consistency. Distinguish crawling
  from indexing: robots disallow is not a reliable removal/noindex mechanism.
- Check titles/descriptions for accurate route specificity, duplication, missing
  values, stale defaults, and conflicting plugin/template output. Length is a
  display consideration, not a rigid pass/fail or ranking guarantee.
- Inspect absolute canonical URLs, self-canonicals, host/protocol/trailing-slash
  policy, queries, fragments, aliases, pagination and duplicate signals. Canonicals
  are signals, not redirects; do not canonicalize distinct pages to a listing.
- Parse XML sitemap validity, namespaces, canonical URLs, status/indexability,
  completeness against content records, and robots discovery. Use truthful lastmod
  values only when known. Sitemap omission is not proof of non-indexing, and
  sitemap inclusion does not guarantee indexing.
- Check actual status codes, redirect targets/hops/loops, permanent versus
  temporary moves, legacy routes and invalid dynamic slugs. Distinguish HTTP
  redirects from client navigation and rewrites. A branded error page with status
  200 can create soft-404 risk; only search-platform evidence confirms Google's
  classification. Validate missing assets do not silently return HTML.

## Presentation, semantics, and linking

- Compare initial and rendered Open Graph and social-card metadata, including
  image URLs, type, titles, descriptions and canonical identity. Check public
  asset responses, dimensions, MIME type and practical preview eligibility.
  Local tag inspection is not a real Facebook/X/LinkedIn scraper validation.
- Review JSON-LD, microdata and RDFa, including existing CMS-generated output.
  Parse syntax and validate applicable vocabulary/relationships separately from
  Google's supported rich-result rules. Use Schema.org Validator and Rich Results
  Test when available and authorized; disclose if they were not run.
- Structured data must match visible, verified facts. Do not invent addresses,
  reviews, prices, stock, dates, offers or business classifications. Missing
  optional schema is an opportunity, not automatically an SEO defect.
- Check meaningful landmarks, descriptive headings and hierarchy without treating
  a single H1 count as a ranking rule. Preserve approved marketing copy; flag
  content concerns separately rather than rewriting them during technical audits.
- Audit internal anchor hrefs, route coverage, orphaned records, fragment targets,
  broken links, redirect chains and unhelpful repeated link text in context.
  HTTP 200 is insufficient evidence that a link or asset resolves correctly.

## Images, video, international SEO, and performance

- Review discoverable image/video URLs, alternatives, surrounding text, dimensions,
  responsive delivery, lazy loading, posters, and interaction-only media. Check
  whether video discovery needs dedicated watch pages or applicable VideoObject
  metadata/video sitemaps; do not promise video indexing from markup alone.
- Do not download all large media unnecessarily. Missing captions/descriptions
  require actual content review before a conformance conclusion. Separate media
  discovery opportunities from accessibility and creative-content decisions.
- Establish whether real language/regional variants exist before recommending
  hreflang. Where applicable, verify language-region codes, reciprocal/self links,
  canonicals, language switching and x-default. Worldwide customers alone do not
  make an English-only site require hreflang.
- Review SEO-related resource delivery, fonts, LCP assets, image sizing, JS/CSS,
  caching and compression. Preserve visual design/animations unless authorized.
  Do not infer poor Core Web Vitals from file size or development timings alone.
- Separate lab measurements from field data (CrUX/Search Console/RUM). Record
  tool, device, network, viewport, cache, route, date and measurement limitations.
  Evaluate LCP, INP and CLS using current guidance; a lab score cannot certify
  field performance or identify real-user INP without suitable evidence.

## Search Console readiness

- Check intended domain property, verification options, sitemap URL, URL Inspection
  and rendered-HTML checks, indexing/canonical/soft-404 reports, CWV, structured-data
  reports, security/manual actions, and before/after monitoring requirements.
- Missing HTML verification is not proof of an unverified property: DNS or other
  verification may be used. Without authorized account access, report readiness
  and the exact checks the owner must perform, not invented account/indexing data.
  A site: query is not a comprehensive indexing test.

## Report and remediation plan

Report in chat unless another destination is authorized. Give overall risk,
reviewed source/runtime/production scope, and an ordered findings list.
Every finding must include:

- ID, severity, problem-oriented title, affected routes and clickable file links
  with 1-based lines where source evidence exists.
- Concrete source, raw-response, rendered-DOM or search-platform evidence and a
  safe reproduction; user/business impact and confidence/evidence classification.
- A specific recommended fix, verification/acceptance steps, and per-finding
  testing limitations or unverified assumptions. Use URL evidence for remote-only
  findings rather than fabricating a repository cause.

Separate confirmed defects from opportunities and dimensions with no supported
issues. Provide a prioritized remediation sequence, dependencies, architectural
options/tradeoffs, deployment risks, rollback considerations, and regression checks.
Finish with checks/results, skipped tools and reasons, measurement freshness,
remaining uncertainty, and confirmation of preserved work and actual file changes.
Never claim a full technical audit proves indexing, rankings, or SEO success.
