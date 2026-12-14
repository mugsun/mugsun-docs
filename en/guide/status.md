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

- All 99 logic findings + 27 unverified items: see the second-round write-back section at the end of that file.
  - File: `审查-逻辑缺陷-2026-12-14.md`, at its end.
  - It covers round-1 leftovers 52/53/55/56/57/62/63/67/87/96 and 核-1..核-27.
  - Round-1 dispositions are in the earlier write-back section of the same file.
- The 20 polish findings: see the two write-back sections in `mugsun/_bench/findings/polish-audit-2026-12-14.md`.
  - Items 7/8/15 follow the second round.
- Cross-repo architecture and residual-risk wording: the two audit write-back notes and table rows in [Architecture](/en/guide/architecture); deployment details in [Cloud deployment](/en/cloud/deploy) and the repo's `deployment.md`.

## Open items blocked on external credentials (do not re-derive; advance under these conditions)

- **Baidu tile numbering (核-5)**: needs a real Baidu AK.
  - Without one the upstream returns the same 210-byte placeholder for any coordinates, verified with identical MD5.
  - The recipe and candidate conversion are in the `BaiduEngine.tileUri` comment.
  - The 核-5 entry holds the same notes.
  - Capture a few Beijing/Shanghai tiles with a real AK to settle it.
- **Google bounds (logic 57)**: mechanism landed (`GoogleEngine` center bias); no real Google Key, upstream response not yet measured.
- **Caller allowlist (核-14/16)**: in place.
  - Per-caller secrets and strict allowlist semantics are ready.
  - Each environment must configure `caller-secrets` for key callers.
  - Configure `allowed-callers` for sensitive paths per the deployment doc.
  - Unconfigured deployments keep verified-caller pass-through plus a startup warning.
- **Monitor token on existing volumes**: the compose init migrates old volumes automatically; manual installs follow the deployment doc to write the same token into the service and admin files.
- **Admin embedding**: `X-Frame-Options` stays off (the console embeds it), mitigated by the password guard and localhost-only binding; see the architecture table row.

## Verification baseline (2026-12-14)

- boot `mvn verify` green: core 1296 (1 skipped), gis 291, track 86, ai 262, server 277+7+15.
- cloud `mvn verify` green (incl. gateway 733).
  - `sync_from_boot.py --locked --check` and `boot_cloud_diff.py --check` pass.
  - `compare_libs.py` passes too.
- Dameng live test: both DEFAULT clause orderings are accepted (dm8_20260710; container removed).
- Slice check `scripts/check_split_db_slices.py` passes: 8 slice files, 54 table definitions aligned with the monolith PG baseline.
- Full-stack smoke ran repeatedly. Every individual check has a passing record.
  - No single uninterrupted run completed within this machine's 8GB Docker VM, see Architecture's "partly verified" row.
  - Local Docker Desktop recovered on the morning of 2026-12-15 (started normally from the Dock; VM memory stayed at 8192).

## What comes next

In the order of [Architecture](/en/guide/architecture) "Next on main": item 4, tenant deletion without a silent AI skip, landed on 2026-12-14 (cloud `a203db9`).

Live-stack verification follows once Docker is back. Item 5, audit logs at full in-flight load, also landed that night (cloud `227eff3`, boot `f57c021`).

At full load, logs spill to synchronous delivery instead of dropping.

Item 6, no fail-open on empty rules before the system is ready, followed (cloud `a27e922`, boot `5b3c467`).

Unloaded indexes deny requests, and a failed fetch never overwrites the last good snapshot.

Item 7 (XSS /inner skip) and item 8 (gateway multi-instance Redis bucket) followed.

Item 8's live two-instance Redis check waits for Docker.

Item 9, the 0.4.0 dependency-tree audit with a build-time freeze guard on both starters, followed (boot `94ecf2e`, cloud `a938a19`).

Only item 10, the smoke close-out, remains in the architecture table.

## Waiting on Docker recovery (each with its verification recipe)

Accumulated while Docker Desktop is down; work through and check off in order once it is back.

Retry on the evening of 2026-12-14: `open -a Docker` exited 0.

But ~3 minutes of 10-second `docker info` polls never connected.

`docker info` reports it cannot connect to the Docker API socket; the file does not exist.

The backend log shows the freshly started backend exiting seconds later, exit code 150.

Same symptom as the earlier VM-resize attempt. Launching the GUI app from an agent shell does not stick here.

So nothing could be verified locally while the machine is down; that evening items 1–4 below were instead verified on a mini-stack on mini2, and item 5 stays open.

Recovery is clicking the Docker icon in the Dock and letting it start on its own (settings restored to 8192, data volumes untouched).

1. **Item 4 live-stack**: ✅ verified on the evening of 2026-12-14 on a mini-stack on mini2 (system+auth containers, AI down): tenant deletion returned "AI service temporarily unavailable, tenant AI secrets not cleaned, deletion cancelled" and the tenant remained (rollback); with AI started, the same delete succeeded and the tenant was gone.
2. **Monolith integration tests**: ✅ green under Docker on mini2: `OperLogChainGuardTest` 3/3 (boot `d89ee62` made the fallback-count assertion deterministic); the previously failing `TrackSpatialApiTest` case passes on a clean `-am` build — the local failures were stale local-repo artifacts, not a baseline defect.
3. **Item 6 cold-start ordering**: ✅ mostly verified (2026-12-14 evening, mini2): with gis started before system, both rule loaders logged the unloaded-and-denying state and kept retrying; window requests returned no data. The clean guard 403 is covered by unit tests; live requests currently surface a 500 from the earlier parameter lookup (no fail-soft on that port yet — a known follow-up), which is still fail-closed.
4. **Item 8 two-instance Redis**: ✅ verified on mini2: two gateway instances against one Redis shared one 10/60s ceiling (alternating requests were denied in aggregate once the quota was spent, probe requests included); after killing Redis, requests recovered via the local bucket and the log carried the bucket-prefix fallback warning.
5. **Item 10 smoke close-out (still open)**: two attempts on the morning of 2026-12-15 — the dual-instance run stalled in the shuffled-restart phase (Nacos registration herd, 360s wait expired); the single-instance run reached the final sweep, which first exposed 5 holiday read-only endpoints missing from the roleless allowlist (verified as public calendar data and registered, cloud `12f8ffb`), then hit a develop/Nacos restart window (32 endpoints at 503, no over-permission). A third attempt the same morning ran on mini2 (10GB VM) and was aborted during stack startup to protect the host: image rebuilds consumed its disk from 8.8GB free down to 827Mi (cleanup afterwards restored 15GB free and its Docker was shut down per house rules). Still needs one clean default dual-instance full run plus the split-database overlay on a machine with both memory and ≥20GB free disk, exit codes recorded for both.

Status follows each repo's main and this page.
