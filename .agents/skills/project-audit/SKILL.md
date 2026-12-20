---
name: project-audit
description: Perform a read-only audit of the Casa di Andrey repository covering architecture, code quality, SEO, accessibility, and security. Use when a project audit or prioritized review is requested, not for implementation or automatic fixes.
---

# Casa di Andrey Project Audit

Audit the repository and return prioritized, actionable findings in chat. Do not implement fixes.

## Read-only boundary

- Do not create, edit, delete, or format files, including reports, lockfiles, caches, generated output, and this skill. Preserve existing user changes.
- Do not install or update dependencies, run autofix commands, commit, push, deploy, or change repository or service configuration.
- Inspect command definitions before running checks. Run only checks verified not to write files; do not run the normal Vite build or dev server because they can write output or caches. An existing local preview may be inspected without submitting forms, changing consent or stored state, or triggering external actions.
- Do not submit contact forms, send messages, run active security probes, or change live services. Do not expose secret values; identify suspected secrets by location and type only.
- If a check requires writes, missing dependencies, network access beyond the requested audit, or unavailable tools, skip it and state the limitation. Never silently relax the read-only boundary.

## Establish scope and evidence

Read applicable repository instructions and inspect current Git status without altering the index. Identify the repository root rather than assuming the shell starts there. Review the current source and configuration; treat this repository map as orientation, not proof of the current implementation:

- React/JavaScript with Vite and React Router: `src/main.jsx`, `src/App.jsx`, `src/pages/`, shared `src/components/`, `src/data/`, and `src/index.css`.
- SEO and assets: `src/components/Meta.jsx`, `index.html`, `public/robots.txt`, `public/sitemap.xml`, `site.webmanifest`, and media under `src/assets/` and `public/`.
- Contact and privacy: `src/components/forms/ContactForm.jsx`, the hidden Netlify form in `index.html`, `src/components/analytics/`, and `src/pages/PrivacyPolicy.jsx`.
- Tooling and hosting: `package.json`, `package-lock.json`, `eslint.config.js`, `vite.config.js`, `netlify.toml`, `public/_redirects`, and `.github/`.
- Read `README.md` and relevant `docs/` as context, verifying their claims against source. Exclude dependency contents, Git internals, and generated `dist/` from the primary source review. Existing generated output may be stale; never regenerate it during this audit.

Trace representative routes and shared components, including home, puppies/litters, artwork detail, contact, and not-found handling. Inspect additional routes wherever evidence suggests wider impact. Record which areas were actually reviewed.

## Audit dimensions

### Architecture

Trace entry point, routing, layout, state, data ownership, and component boundaries. Assess coupling, duplication across pages/data, route loading and errors, legacy redirects, deep-link behavior, and how assets are served. Recommend structural changes only when tied to a concrete maintenance, reliability, or user-facing cost.

### Code quality

Look for correctness defects, hook/effect dependencies and cleanup, stale state, unstable list keys, storage failures, dead code, inconsistent data, and avoidable rendering or media-loading costs. Check scripts, lint configuration, runtime version compatibility, and dependency usage. Existing local ESLint may be run only after verifying scripts/configuration are read-only, with no fix or cache flags. Distinguish observed failures from stylistic preferences and missing test coverage from proven bugs.

### SEO

Compare static HTML and route-specific metadata: unique titles/descriptions, canonical URLs, Open Graph/Twitter tags, social image URLs, heading structure, internal links, and any structured data. Reconcile router paths, sitemap, robots rules, redirects, and actual asset locations. Consider client-rendered metadata visibility to crawlers and social scrapers, indexability, and soft-404 risk. Do not infer production HTTP status, indexing, or headers solely from source configuration; label these as unverified when no authorized runtime evidence exists.

### Accessibility

Assess WCAG 2.2 AA-relevant issues: semantic landmarks and headings, accessible names, image alternatives, form labels/errors, keyboard navigation, visible focus, mobile navigation, focus management after navigation, dialogs/consent, motion preferences, and video controls/captions where applicable. Identify likely contrast and responsive issues from source, but reserve confirmed visual/interaction claims for observed behavior. Automated checks alone do not establish conformance.

### Security and privacy

Trace form submission and validation, trust boundaries, HTML/URL injection sinks, external links/resources, client-exposed configuration, third-party scripts, analytics consent timing, and personal-data handling. Review hosting security-header configuration and dependency/lockfile evidence. Distinguish public client identifiers from credentials and frontend checks from server-side enforcement. Do not claim a dependency vulnerability from age alone or assert that production headers are absent merely because the repository does not define them. Report vulnerability lookup freshness and limits if advisory data is available.

## Report

Return a concise summary of overall risk and reviewed scope, then findings ordered by severity and impact across all five dimensions. Use P0 (critical/immediate), P1 (high/next), P2 (medium/planned), and P3 (low/opportunistic); calibrate severity to demonstrated impact and likelihood.

For each finding include:

- Priority, category, and a concrete problem-oriented title.
- Evidence with a clickable file link and 1-based line number; use the actual absolute path in chat. Include a safe reproduction or trace when useful.
- User/business/maintenance impact and affected routes or components.
- A specific recommended fix and how to verify it, without applying it.
- Confidence and whether the issue is confirmed or needs runtime verification.

Avoid speculative findings and duplicate root causes. Do not invent findings to fill categories; explicitly note dimensions with no supported findings. Separate confirmed defects from optional improvements. Finish with a short ordered remediation plan, checks performed and their results, skipped checks and limitations, and confirmation that no files or live services were modified. Keep the report in chat unless the user separately authorizes another output destination.
