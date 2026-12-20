# Phase 6B — Safe local release integration

**20 December 2026. Complete locally.** Remote freshness was checked before checkout modifications. `origin/main` remained at `8a6f9a2fe1f0920e3fc3f7687278558c0a0ecb23`; local `main` remains at that same revision. No push, deployment, force-reset or main fast-forward occurred.

## Commits and integration

| Revision | Purpose |
| --- | --- |
| `253b88c8910d56f5b80e5b85bf9cb532c7ae8b66` | Preserve the owner's artwork module, original image and project-audit skill on `preservation/owner-artwork-2026-12-20` |
| `1bb84a5042b410300253d3ebf02ac1b14b992831` | 69 implementation/configuration/skill/test paths, including the intentional static sitemap/redirect-source deletions |
| `54b4def79910ca3fb73f87a8b4de5a538be5d613` | 27 final reports, concise measurement/evidence files, reproduction scripts and private-evidence locator |
| `e46044b5dcbf54483a5a1f3a1392ada6a4a57f3a` | Tested two-parent local merge preserving owner history on the release branch |

The only merge conflict was the predicted [artwork module](../src/data/artworks.js). It was resolved by keeping the generated image-binding architecture, while checking every owner record against [artworkRecords.js](../src/data/artworkRecords.js) and every source media file against the verified backup. The merge tree retains the already-integrated owner content rather than duplicating the old import map. No unexpected conflict occurred.

The original checkout now uses the preservation branch, **not `main`**. Its application, media, skill and owner-report contents are unchanged. Its only remaining untracked files are the two owner-only private inventory reports. Those reports were not copied into the release commit. The release worktree remains on `agents/i-approve-worktree-isolation-continue-with-phase`.

This reporting-only commit follows the tested merge; its hash is recorded by Git. No runtime changes follow the tested revision.

## Final inventory and artifact hygiene

The [machine-readable manifest](./release-integration-2026-12-20.json) lists every path and status: **98 changed paths** relative to the original base, comprising 69 implementation paths, 27 concise evidence/documentation paths, and these two integration-report files.

- All four workspace skills, 11 regression-test files/four Playwright configurations, original artwork/media, lockfile, build/SEO scripts and existing implementation improvements are included.
- The old public redirect/sitemap sources are intentionally deleted; production generation owns their replacements. Generated build output is not committed.
- Approximately 198 kB of selected pre-integration reports/summaries/scripts replaced the proposed bulk evidence snapshot. Original bulky Lighthouse JSON, failed experiment artifacts, rejected font files, screenshots, machine-specific reports, dependencies and caches are excluded.
- Raw local copies remain ignored; the verified private archive outside both checkouts retains the original evidence. Eight obsolete links were redirected to the [private evidence explanation](./PRIVATE_EVIDENCE.md). Retained documentation was sanitized of private absolute filesystem locations. Failed optimization results remain honestly summarized in the historical reports.
- Staging used explicit, validated path lists. No blanket staging, skipped hooks, amend, signing override or forced Git operation was used. One extra EOF blank line in the newly introduced artwork-record module was removed after staged whitespace validation; record values are unchanged.

## Backup verification

Before modifying either checkout, a private owner-controlled archive was created with restrictive permissions. It contains **165 original-checkout files and 296 release-worktree files**, tracked/untracked project contents, binary Git diffs, relevant retained visual evidence and a verified Git bundle. Dependencies and regenerable builds were omitted. Every regular copied file was SHA-256 compared with its source; inventories were checked for concurrent changes.

All archived file hashes were checked again after integration. The original-checkout file contents still match its backup. The [locator](./PRIVATE_EVIDENCE.md) records an archive label and manifest digest without exposing private locations. The archive also receives a separate integration verification record; its original pre-integration manifest remains unchanged.

## Verification results

| Check | Result |
| --- | --- |
| Owner artwork content / featured selection | All 15 normalized records identical |
| Source media | All 101 files byte-identical |
| Workspace skills | All four byte-identical |
| Regression files | All 11 byte-identical to the approved pre-integration snapshot |
| Public output | All 24 public pages + shared noindex 404; all 15 artwork social images match original bytes |
| Lint | Passed, zero warnings |
| Clean production build | Passed |
| Unit | 22 passed |
| SEO artifacts / browser | 5 + 30 passed |
| Accessibility, stability and consent | 50 passed |
| Prerender artifacts / hydration | 3 + 34 passed |
| Performance delivery artifacts / browser | 2 + 2 passed |
| Total | **148 passed, zero failures/skips** |

Commands: `npm run lint`, `npm run build`, `npm test`, `npm run test:seo`, `npm run test:a11y`, `npm run test:prerender`, `npm run test:performance`. These ran on the integrated merge. No new Lighthouse experiments or performance optimizations were undertaken. Final report generation does not change application inputs.

## Remaining release gates

- Separate approval is required to push, deploy a Netlify preview, or advance original `main`. Remote freshness is a point-in-time fetch result; review again if integration/publication is delayed.
- On an approved Netlify preview: verify direct routes and aliases, slash/query handling, genuine missing-page/artwork/asset statuses, encoded artwork paths, video ranges/MIME, compression and real security/cache headers. Local routing tests are not deployed-edge validation.
- Verify form detection/postprocessing, hydration and actual receipt/notification with an explicitly approved test message. No live form was submitted here.
- Verify preview indexing protection, canonical/sitemap/social metadata and no-JavaScript content; complete representative cross-browser, mobile and screen-reader checks.
- Historical Homepage LCP remains above 2.5 seconds. Field CWV and INP are unverified. The [consent repair report](./consent-persistence-repair-2026-12-20.md) documents unavoidable total-storage-loss limitations; do not claim absolute cross-session persistence under complete browser-storage failure.
- Preserve the pre-integration archive and owner-preservation branch. If later release verification fails, stop and retain the candidate; use reviewed corrective/revert changes rather than destructive resets. Production rollback requires a recorded known-good Netlify deployment and separate authorization.
