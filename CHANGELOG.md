# Changelog

## [Unreleased]

## [1.1.0] - 2026-12-31

- Add federated registry index merger and verification suite (`scripts/registry-federation.mjs`, `test/registry-federation.test.mjs`) supporting multi-source registry federation, deduplication, and provenance metadata.
- Align Node engine baseline to `^24.22.3 || >=26.13.1` and refresh six-language README verification stamps (keeping `data/repos.json` and `data/catalog.json` byte-identical to sibling `perrylink-dsh-kit`).

## [1.0.30] - 2026-12-29

- Sync `data/catalog.json` with the renamed `perrylink-dsh-kit` package entry.

## [1.0.29] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [1.0.28] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [1.0.27] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

- Compatibility: accept DeepSeek Harness 0.3.x in `engines.dsh` (`<0.3.0` widened to `<0.4.0-0`); 0.2.x support unchanged.

## [1.0.26] - 2026-12-15

### Changed

- Catalog snapshot resynced with the final post-release perrylink-dsh-kit refresh (182 rows; 85 row updates including the latest commit `updatedAt` and README line counts for the completed 2026-12-15 release waves). `node scripts/verify-portal.mjs` passes all 12 checks and the snapshot remains byte-identical to the perrylink-dsh-kit copy; roster/levels/attestations are unchanged.
- Version bump to `1.0.26`.

## [1.0.25] - 2026-12-15

### Changed

- Catalog snapshot regenerated from the refreshed perrylink-dsh-kit family registry: 182 rows (was 174), adding the new active family entries `dsh-audit-log`, `dsh-certification`, `dsh-fin-statement`, `dsh-insurance-claim`, `dsh-review-inbox`, `dsh-sanctions`, `dsh-famling` and `dsh-scaffold`. Every row keeps a non-empty Chinese summary and the snapshot remains byte-identical to the perrylink-dsh-kit copy.
- `data/repos.json` (98-entry curated roster) and `data/attestations.json` are unchanged; `node scripts/verify-portal.mjs` passes all 12 checks against the refreshed catalog.

## [1.0.24] - 2026-12-13

### Fixed

- Catalog snapshot rows for roster-only entries now carry a non-empty English summary (fixes the two empty `summary_en` rows caught by `verify-portal` after the Chinese-summary regeneration).
## [1.0.23] - 2026-12-13

### Fixed

- Regenerated the catalog snapshot with Chinese summaries for the 17 infra/tooling rows that previously had none.
## [1.0.22] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after the real-asset completion batches (158/170 repos now carry real DSH Web UI captures; 12 documented exceptions).
## [1.0.21] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after tool-result batches TT–VV plus the first real CLI shell-card and Plugins-detail-card captures.
## [1.0.20] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after tool-result asset batches X–AA (16 more repos; fixture/schema-based inputs documented per repo).
## [1.0.19] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after tool-result asset batches T–W (16 more repos, including schema/fixture-based captures without quickstart samples).
## [1.0.18] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after tool-result asset batches P–S and the third repro-audit fix batch.
## [1.0.17] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after tool-result asset batches L–O (16 more checker repos repointed to real UI screenshots).
## [1.0.16] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after tool-result asset batches H–K (16 more checker repos repointed to real UI screenshots).
## [1.0.15] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after tool-result asset batches D–G (15 more checker repos moved to real UI screenshots).
## [1.0.14] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after the real tool-result asset batches (14 checker repos repointed to real UI screenshots).
## [1.0.13] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after the third real-asset batch (checkpoint-rewind, memento, autotier, reach, talk, etc.).
## [1.0.12] - 2026-12-13

### Changed

- Regenerated the catalog snapshot after the 2026-12-13 real-asset README updates (same 174 active rows; readme lines/timestamps refreshed).
## [1.0.11] - 2026-12-13

### Changed

- `data/catalog.json` regenerated from the converged `perrylink-dsh-kit/data/family.json` roster: 172 → 174 entries. The new rows are `advisers` (npm `dsh-advisers`) and `jevcore` (npm `jevcore-dsh`), two active repositories that were missing from the family roster; check 12 keeps the snapshot self-consistent and identical to the sibling `perrylink-dsh-kit` copy.
- Version bump to `1.0.11`.

## [1.0.10] - 2026-12-13

### Fixed

- `data/catalog.json` is now generated from the current `perrylink-dsh-kit/data/family.json` active roster (172 entries) instead of a stale dated preflight batch; the kit and portal copies are regenerated from the same bytes and must match.
- `verify-portal.mjs` check 12 guards the snapshot: `count` equals the row count, ids and repos are unique, required display fields are non-empty, and the file is identical to the sibling `perrylink-dsh-kit/data/catalog.json` when that checkout is present (self-consistency only on a bare checkout).

## [1.0.9] - 2026-12-13

### Fixed

- Docs: removed a duplicated compatibility section and a reference to a non-existent `docs/compatibility.md` (five-language parity).

## [1.0.8] - 2026-12-13

### Changed

- Docs structure: added a "What it does not do" boundary section and a "Capability table" (question / what it checks / what it does not judge) in all five languages, placed before the compatibility section. No code/API change.

## [1.0.7] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [1.0.6] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [1.0.5] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [1.0.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [1.0.3] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [1.0.2] - 2026-12-05


## [1.0.1] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

All notable changes to `dsh-plugin-portal` are recorded here.

## Unreleased

- Documentation baseline: privacy, icon, security, contributing, changelog and diagram metadata.
