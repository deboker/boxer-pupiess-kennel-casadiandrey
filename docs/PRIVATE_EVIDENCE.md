# Private verification evidence

The owner-controlled, access-restricted **Phase 6B pre-integration backup** retains
original reports and raw measurements from both checkouts, failed experiments,
local inventory reports and the retained visual capture cache. It is outside both
Git checkouts and is not published or included in this commit. No credentials,
usernames, absolute private filesystem locations or machine inventory copies are
required to retrieve evidence from the owner. Ask the owner for the archive.

Archive label: `phase-6b-2026-12-20T07-57-49-618Z`.
Manifest SHA-256: `6669e035032b057a793370e882e6687d3085f116a9c77367022119abd18a429b`.

Before modifying either checkout, every copied regular file was SHA-256 verified
against its source, inventory consistency checked, and the repository Git bundle
verified. The manifest records each file, checkout state and bundle digest.

## Retained privately

- Complete Lighthouse JSON for original live/partial-local runs and all Homepage
  before/after/diagnostic runs.
- Failed experiment outputs, font provenance, rejected font-download helper and
  copied third-party font CSS; these are not runtime dependencies.
- Original desktop/mobile screenshots and their metadata in the visual cache.
  A temporary browser-results copy was already absent before integration; the
  original cached captures were verified present and backed up.
- Owner-only local skills/machine-inventory reports.
- Original unsanitized reports, Git diffs and tracked/untracked project files.

Concise measurement summaries, settings, regression checks and reproduction scripts
remain versioned. Historical reports link here instead of nonexistent or private
raw files. Reproduction scripts generate ignored raw output; running them is a
new measurement, not recovery of the original result. Do not run the rejected
font-download experiment as a release or verification step.
