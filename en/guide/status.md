# Current status (2026-12-14)

Handoff page after two audit-cleanup rounds. New sessions start here, then follow the write-back links below instead of re-auditing from scratch.

## Repository positions (all on `origin/main`)

| Repo | HEAD | Notes |
| --- | --- | --- |
| mugsun-boot | `b1aabab` | Both cleanup rounds (round 2: GIS/track/security batch) |
| mugsun-cloud | `fde84c1` (incl. `9f83b43`) | Sync of boot `b1aabab` + cloud-side monitor CSRF / inner-call hardening |
| mugsun-pc | `33458a7` | GIS round 2 |
| mugsun-docs | `9cea1d2` (status rows since updated) | Architecture/deployment final-state docs |
| mugsun-core | `c32e476` | Round 1, unchanged since |
| mugsun-track | `5f74951` | Round 1, unchanged since |

## Where each disposition lives

- All 99 logic findings + 27 unverified items: the "second-round write-back" section at the end of `mugsun/审查-逻辑缺陷-2026-12-14.md` (covers round-1 leftovers 52/53/55/56/57/62/63/67/87/96 and 核-1..核-27); round-1 dispositions are in the earlier write-back section of the same file.
- The 20 polish findings: the two write-back sections in `mugsun/_bench/findings/polish-audit-2026-12-14.md` (items 7/8/15 follow the second round).
- Cross-repo architecture and residual-risk wording: the two audit write-back notes and table rows in [Architecture](/en/guide/architecture); deployment details in [Cloud deployment](/en/cloud/deploy) and the repo's `deployment.md`.

## Open items blocked on external credentials (do not re-derive; advance under these conditions)

- **Baidu tile numbering (核-5)**: needs a real Baidu AK. Without one the upstream returns the same 210-byte placeholder for any coordinates (verified, identical MD5). The verification recipe and candidate conversion are in the `BaiduEngine.tileUri` code comment and the 核-5 entry; capture a few Beijing/Shanghai tiles with a real AK to settle it.
- **Google bounds (logic 57)**: mechanism landed (`GoogleEngine` center bias); no real Google Key, upstream response not yet measured.
- **Caller allowlist (核-14/16)**: per-caller secrets and strict allowlist semantics are in place; each environment must configure `caller-secrets` for key callers and `allowed-callers` for sensitive paths (see the deployment doc). Unconfigured deployments keep verified-caller pass-through plus a startup warning.
- **Monitor token on existing volumes**: the compose init migrates old volumes automatically; manual installs follow the deployment doc to write the same token into the service and admin files.
- **Admin embedding**: `X-Frame-Options` stays off (the console embeds it), mitigated by the password guard and localhost-only binding; see the architecture table row.

## Verification baseline (2026-12-14)

- boot `mvn verify` green: core 1296 (1 skipped), gis 291, track 86, ai 262, server 277+7+15.
- cloud `mvn verify` green (incl. gateway 733); `sync_from_boot.py --locked --check`, `boot_cloud_diff.py --check`, and `compare_libs.py` all pass.
- Dameng live test: both DEFAULT clause orderings are accepted (dm8_20260710; container removed).
- Slice check `scripts/check_split_db_slices.py` passes: 8 slice files, 54 table definitions aligned with the monolith PG baseline.
- Full-stack smoke ran repeatedly: every individual check has a passing record, but no single uninterrupted run completed within this machine's 8GB Docker VM (see the "partly verified" row in Architecture). Docker Desktop was stopped on the evening of 2026-12-14 (settings restored to 8192); click its Dock icon before Docker-based verification.

## What comes next

In the order of [Architecture](/en/guide/architecture) "Next on main": item 4 (tenant deletion must not silently skip AI cleanup) landed on 2026-12-14 (cloud `a203db9`; live-stack verification follows once Docker is back); item 5 (audit logs must not just drop when in-flight is full) also landed that night (cloud `227eff3`, boot `f57c021`; full-load spill to synchronous delivery instead of dropping); next are item 6 (no fail-open on empty rules before system is ready), item 8 (gateway multi-instance Redis bucket in compose), and item 10 (smoke close-out: one clean full run on a larger-memory machine plus the split-database overlay).
