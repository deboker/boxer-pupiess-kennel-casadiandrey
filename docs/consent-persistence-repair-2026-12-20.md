# Release-blocker repair — consent persistence

**20 December 2026.** Targeted follow-up to F02 in the [final audit](./final-release-readiness-2026-12-20.md). No performance optimization, unrelated refactoring, commit, push, merge or deployment.

## Fix

- [Consent helpers](../src/components/analytics/consent.js) retain the existing primary key and introduce rejection markers under `cda-cookie-rejected` in both localStorage and sessionStorage. Any readable marker or primary rejection takes precedence over stale acceptance.
- Reject immediately disables analytics, attempts both markers and the primary rejection write, and attempts removal of old acceptance if that primary write fails or is silently ignored. Storage exceptions never escape into the UI.
- Restoring stored acceptance requires actual mutation/read-back verification of the existing primary key: change to non-acceptance `verifying`, verify it, restore `accepted`, verify again. Rewriting `accepted` to the same value would not detect silently ignored writes. Interrupted verification fails closed. Unreadable rejection stores also fail closed.
- A new explicit acceptance must persist and verify, clear both denial markers with read-back confirmation, and pass restoration checks. Failure rolls back to conservative rejection and keeps analytics off.
- [Cookie banner](../src/components/analytics/CookieConsent.jsx) enables analytics only for verified acceptance; otherwise it retains an off/rejected in-memory state and the existing cookie-settings control for retry. Existing cookie cleanup remains. Markup, text, styles, focus behavior and layout are unchanged.

## Regression coverage and verification

All **134 existing cases retained**, with two affected test files adapted to the stronger contract: realistic read-back storage fixtures, analytics remaining off on failed acceptance, and session rejection surviving reload when localStorage is blocked. No cases removed or skipped. The first browser run exposed the obsolete expectation that this reload must reopen the banner; it now asserts the persisted rejection and disabled analytics instead.

Added **7 unit + 7 production-browser cases** covering readable stale acceptance, thrown and silent writes, deletion fallback, denial markers in each store, recovered writes after rejection, actual page reloads, blocked stores, uncleared markers, failed acceptance, and successful later re-acceptance. Browser tests intercept Google requests in isolated contexts; they assert no analytics script/request after uncertain restoration, and do not alter the user's shared browser or real preferences.

| Final check | Result |
| --- | --- |
| Lint | Passed, zero warnings |
| Clean production build | Passed: 24 public pages / 15 artworks + shared 404 |
| Unit suite | 22 passed |
| SEO artifact/browser suites | 5 + 30 passed |
| Accessibility/stability/consent browser suite | 50 passed |
| Prerender artifact/hydration suites | 3 + 34 passed |
| Performance delivery/cache regression suites | 2 + 2 passed |
| Total | **148 passed, zero failed/skipped** |

Commands: `npm run lint`, `npm run build`, `npm test`, `npm run test:seo`, `npm run test:a11y`, `npm run test:prerender`, `npm run test:performance`. The final complete run follows the silent-write hardening; no runtime changes afterward. No Lighthouse reruns or performance claims.

[Unit tests](../tests/consent.test.js), [existing storage-denial case](../tests/accessibility/accessibility.spec.js), [new reload browser tests](../tests/accessibility/consent-persistence.spec.js).

## Browser-storage limits (not hidden guarantees)

- Local denial markers can protect later tabs/visits; session denial markers protect reloads in that tab. If only session persistence works, closing that session can lose the marker.
- If every write and deletion fails or is ignored, the browser cannot record the withdrawal. While this uncertainty is observable, acceptance verification fails and analytics remains off. If no rejection trace survives and storage later recovers with an old acceptance readable/writable, a future document cannot reconstruct the lost withdrawal. This requires explicit owner acceptance as a client-storage limitation; the repair does not claim absolute cross-session durability under total storage failure.
- Clearing browser data, separate profiles/devices and independently running tabs are not durable synchronized consent records. This scoped fix adds no cross-tab messaging, server persistence, cookie workaround or fingerprinting.
- Verification failure can discard a previous acceptance and require a fresh explicit choice. This intentionally favors privacy over retaining analytics consent. Read-only or inaccessible storage can prevent enabling analytics while leaving the website usable.
- Rejection cannot retract already sent requests. It disables future analytics and keeps the existing cookie cleanup. Browser tests are Chromium/macOS with injected failures, not proof about every browser policy or race between concurrent documents.

Operational details are also documented in [README](../README.md).

## Preservation and remaining release gates

Before/after checksums confirm all four workspace skills, original media, artwork records, CSS/typography/animations, SEO inventory, build scripts and unrelated regression files are unchanged. Runtime changes are limited to the two consent files; documentation and targeted tests are the only other edits. Owner artwork and all previous improvements remain in the same isolated worktree.

F02's reproduced stale-acceptance paths are repaired wherever a denial can be retained or uncertainty detected; the irreducible total-storage-loss limit above remains documented. Other [final-audit release gates](./final-release-readiness-2026-12-20.md) remain: approved integration of both dirty checkouts, Netlify preview routing/headers/cache/form-processing verification, representative cross-browser/screen-reader checks, and explicit production-release approval. Historical Homepage LCP remains above 2.5 seconds; no attempt was made to optimize it here. No live form submission or deployment was performed.

> Release integration note (20 December 2026): this phase report is historical.
> Bulky raw reports, failed experiments and temporary screenshots are retained in
> the verified [private evidence archive](./PRIVATE_EVIDENCE.md), not the release
> commit. Concise summaries and reproducible scripts remain here. The
> [consent repair](./consent-persistence-repair-2026-12-20.md) supersedes the earlier
> consent finding; integration status is recorded in the Phase 6B report.
