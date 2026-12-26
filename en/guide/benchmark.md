---
title: Performance Benchmarks
description: Real-world benchmarks for mugsun 1.0.0 across five databases, 150k–10M rows, 103 routes, and query optimizations.
---

# Performance Benchmarks

This page documents real-world benchmark results for `mugsun-boot` and `mugsun-pc` `1.0.0` across five databases.

Tests span three data scales, all 103 routes, and six load models with strict ACID durability enabled and zero mocks.

Every interactive chart and filterable table below reads directly from `.vitepress/data/benchmark-data.json`.

## Test Environment and Hardware Disclosure

Runs executed on two isolated VMs to separate native `x86_64` execution from emulated domestic ARM64 validation.

| Host | Architecture | Compute | OS & JDK | Databases |
| --- | --- | --- | --- | --- |
| Node A | `x86_64` KVM | 16 vCPU / 62 GiB | Anolis OS 8.10 / OpenJDK 21 | PostgreSQL 16.16, MySQL 8.4.13 |
| Node B | `aarch64` QEMU TCG emulation | 16 vCPU / 46 GiB | openEuler 24.03 / BiSheng JDK 21 | openGauss 6.0, DM8, KingbaseES V9 |

::: warning About the Node B Emulated Environment
Node B runs ARM64 via QEMU software emulation (TCG) on an x86 host, making single-core execution roughly an order of magnitude slower than bare metal.

The three domestic databases on Node B validate 10M-row SQL compatibility, index plans, and zero-crash stability up to 200 VUs.

Do not compare absolute milliseconds on Node B directly against native `x86_64` numbers on Node A.
:::

## Engine Fingerprints and Strict ACID Baseline

Each database captured its live `SELECT version()` or `V$VERSION` output with full transaction durability enabled.

| Database | Captured Engine Fingerprint | Durability & Tuning Template | Route Coverage |
| --- | --- | --- | --- |
| PostgreSQL 16 | `PostgreSQL 16.16 (Debian 16.16-1.pgdg13+1)` | `synchronous_commit=on` / `postgresql-16.conf` | 103 / 103 (incl. Analytics) |
| MySQL 8.4 | `8.4.13` | `innodb_flush_log_at_trx_commit=1` / `mysql-8.4.cnf` | 91 / 91 |
| openGauss 6.0 | `openGauss 6.0.0` | `synchronous_commit=on` / `opengauss-6.0.conf` | 91 / 91 |
| Dameng DM8 | `DM Database Server 64 V8` | Default ACID logging / `dm8.ini` | 91 / 91 |
| KingbaseES | `KingbaseES V009R001C010` | `synchronous_commit=on` / `kingbase-v8.conf` | 91 / 91 |

Data seeding models 20 tenants with 70% of rows concentrated in primary tenant `000000` to mirror real multi-tenant skew.

| Scale | Target Rows | Core High-Volume Tables | Top Tenant Share |
| --- | --- | --- | --- |
| L1 (150k+) | >= 150,000 | 60k oper logs, 30k api logs, 20k login logs, 20k form rows | 70.0% |
| L2 (2M+) | >= 2,000,000 | 800k oper logs, 500k api logs, 300k login logs, 230k form rows | 70.0% |
| L3 (10M+) | >= 10,000,000 | 4M oper logs, 3M api logs, 1.5M login logs, 1M form rows | 70.0% |

## 5 Databases × 3 Scales Overview

Each route's primary first-screen API was sampled at least 25 times per scale to record P50, P95, P99, and sustained QPS.

<BenchmarkCharts section="matrix" />

| Database | Scale | Verified Rows | Routes | Sustained QPS | P50 (ms) | P95 (ms) | P99 (ms) | Biz Pass Rate |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| PostgreSQL 16 | L1 | 150,418 | 103 | 278.71 | 28.01 | 61.24 | 82.83 | 100.00% |
| PostgreSQL 16 | L2 | 2,001,501 | 103 | 247.23 | 30.32 | 94.33 | 170.02 | 100.00% |
| PostgreSQL 16 | L3 | 10,076,926 | 103 | 295.56 | 19.99 | 51.95 | 140.07 | 100.00% |
| MySQL 8.4 | L1 | 150,401 | 91 | 245.91 | 30.98 | 74.38 | 109.74 | 100.00% |
| MySQL 8.4 | L2 | 2,003,889 | 91 | 261.16 | 22.75 | 47.67 | 213.41 | 100.00% |
| MySQL 8.4 | L3 | 10,076,269 | 91 | 248.09 | 22.84 | 59.93 | 220.55 | 100.00% |
| openGauss 6.0 (Node B) | L1 | 150,401 | 91 | 19.43 | 494.02 | 1882.78 | 2717.37 | 100.00% |
| openGauss 6.0 (Node B) | L2 | 2,003,889 | 91 | 20.79 | 418.56 | 2101.82 | 4041.76 | 100.00% |
| openGauss 6.0 (Node B) | L3 | 10,076,269 | 91 | 7.58 | 616.58 | 3985.86 | 27289.23 | 100.00% |
| Dameng DM8 (Node B) | L1 | 150,401 | 91 | 15.59 | 693.33 | 1900.77 | 2658.60 | 100.00% |
| Dameng DM8 (Node B) | L2 | 2,003,906 | 91 | 16.24 | 640.27 | 1800.84 | 2820.37 | 100.00% |
| Dameng DM8 (Node B) | L3 | 10,077,725 | 91 | 13.43 | 720.88 | 2331.30 | 3108.00 | 100.00% |
| KingbaseES (Node B) | L1 | 150,401 | 91 | 21.32 | 436.37 | 1685.98 | 2860.27 | 100.00% |
| KingbaseES (Node B) | L2 | 2,003,898 | 91 | 26.16 | 317.94 | 1270.14 | 3364.74 | 100.00% |
| KingbaseES (Node B) | L3 | 10,071,501 | 91 | 11.22 | 515.69 | 3705.46 | 12236.24 | 100.00% |

On native `x86_64`, scaling from 150k to 10.07M rows kept median (P50) latency under 30 ms for both PostgreSQL 16 and MySQL 8.4.

On Node B, all three domestic databases completed 91/91 routes at 10.07M rows with 0% HTTP error and 100% business-code pass rate.

## Interactive 103-Route Matrix

Filter all 103 application routes by database engine, scale, module, or keyword below.

<BenchmarkExplorer lang="en" />

The L3 (10M-row) median P95 heatmap across all 11 business modules is shown below.

<BenchmarkCharts section="heatmap" />

## Database and Query Optimization Evidence

Baseline `EXPLAIN` plans were captured across all five engines before shipping three targeted optimizations:

- All six single-baseline `V1__baseline.sql` files bake in high-frequency tenant composite indexes guarded by `HighVolumeIndexGuardTest`.
- `HighVolumePageHelper` caches `COUNT(*)` with a short TTL for tables with `>= 10,000` rows and switches deep offsets to two-phase deferred joins.
- `SysUserController#export` and `GET /system/oper-log/export` stream rows via Keyset Seek cursors (`id < lastId`).

<BenchmarkCharts section="opt" />

| Scenario (PG 16 · 10,071,501 Rows) | Before P95 | After P95 | Speedup | Optimization |
| --- | ---: | ---: | ---: | --- |
| API Log page 1 (3M rows) | 358.46 ms | 24.69 ms | 14.52x | Short-TTL `COUNT(*)` cache for large tables |
| Oper Log deep page 10,000 (4M rows) | 1017.56 ms | 103.64 ms | 9.82x | Deferred join + `COUNT(*)` cache |
| Oper Log page 1 (4M rows) | 473.91 ms | 49.28 ms | 9.62x | Eliminated 2.8M-row index count scan |
| Login Log page 1 (1.5M rows) | 157.80 ms | 25.65 ms | 6.15x | Large-table `COUNT(*)` cache + composite index |
| Error Log status filter (500k rows) | 80.93 ms | 27.26 ms | 2.97x | `idx_error_log_tenant_status_id` |
| Form Data page 1 (1M rows) | 83.65 ms | 33.83 ms | 2.47x | `idx_form_data_tenant_key_id` + deferred join |
| Slow API Log filter (3M rows) | 62.17 ms | 26.88 ms | 2.31x | `idx_api_log_tenant_slow_id` |
| Notice pinned sort (50k rows) | 68.24 ms | 32.96 ms | 2.07x | `idx_notice_tenant_top_id` (111x SQL plan) |

The 100k-row streaming CSV export (`GET /system/oper-log/export?maxRows=100000`) verified constant memory:

- Exported 100,000 rows (13.54 MB) in `1.69 s` (`59,177 rows/s`).
- JVM heap moved from `365.33 MB` before export to `284.89 MB` after export (`0 MB` peak heap delta).

## Concurrency Breakpoints and Spike Recovery

The stepped breakpoint suite applies an 80% skewed-read and 20% real-write mix from 10 to 200 VUs.

<BenchmarkCharts section="breakpoint" />

| Database | Scale | Peak QPS | Saturation VU | 200 VU P95 (ms) | Error Rate (All Steps) |
| --- | --- | ---: | ---: | ---: | ---: |
| PostgreSQL 16 (Node A) | L3 (10M) | 281.38 | 25 VU | 2089.07 | 0.00% |
| MySQL 8.4 (Node A) | L2 (2M) | 318.20 | 100 VU | 1454.54 | 0.00% |
| openGauss 6.0 (Node B) | L2 (2M) | 8.89 | 100 VU | 20881.58 | 0.00% |
| Dameng DM8 (Node B) | L2 (2M) | 14.66 | 150 VU | 13635.89 | 0.00% |
| KingbaseES (Node B) | L2 (2M) | 8.57 | 10 VU | 28792.67 | 0.00% |

The 10× spike run pulsed L3 PostgreSQL 16 from `15 VU` to `150 VU` and back down:

- Baseline P95 was `159.35 ms`, peaking at `7335.79 ms` during the 150 VU burst across `7,615` requests.
- Latency self-healed to `198.24 ms` within 30 seconds after load dropped, with `0.00%` recovery error rate.

## 10M-Row Soak Endurance and Headless Chrome TTI

A `10.28`-minute soak run on L3 PostgreSQL 16 with `-Djdk.tracePinnedThreads=full` paired with headless Chrome checks across L1–L3:

<BenchmarkCharts section="soak" />

- Completed `61,806` requests at `100.47 QPS` (`P50 16.69 ms`, `P95 228.52 ms`, `0%` errors).
- Across 39 samples, JVM heap recycled in a clean `150.80–733.24 MB` sawtooth with no leak and `0` pinned virtual threads.
- Headless Chrome inspected 6 large tables across L1, L2, and L3 with `0` console errors and `0` page errors.
- Warm route-switch TTI remained `17–46 ms` with JS Heap steady at `40.55–53.70 MB`.

## Production Tuning Templates and Local Reproduction

Five strict-ACID tuning templates live in `mugsun-boot/deploy/db-tuning/` alongside JVM and HikariCP guidelines.

Run the built-in `k6` mixed read/write script directly inside `mugsun-boot` to reproduce on your own machine:

```bash
# 1. Inspect the 5 database tuning templates (postgresql-16 / mysql-8.4 / opengauss-6.0 / dm8 / kingbase-v8)
ls mugsun-boot/deploy/db-tuning/

# 2. Run the mixed read/write k6 benchmark against a live mugsun-boot instance
cd mugsun-boot
K6_BASE_URL=http://127.0.0.1:8080 K6_AUTH_TOKEN='<your session token>' \
  k6 run scripts/perf/k6-prod-benchmark.js
```

::: details Static SVG Archive and Anti-Fraud Verification Gate
The six static benchmark SVGs remain archived under `public/benchmark/01..06-*.svg` backed by `.vitepress/data/benchmark-data.json`.

Before release, `scripts/verify-bench-gate.mjs` cross-checks all 5 DB identities, 15 raw k6 summaries, and doc metrics within `<= 0.5%`.
:::

## Next steps

<div class="ms-cards">

- [Xinchuang & multi-DB](/en/guide/xinchuang) Review the 7-database matrix and Maven profile switching commands.
- [Security & quality](/en/guide/security) Explore GM/T encryption, MLPS checks, and 100% mutation gates.
- [Getting started](/en/guide/getting-started) Launch a local stack and run the built-in `k6` script yourself.
- [Configuration](/en/boot/configuration) Tune datasources, JetCache, and production startup guards.

</div>
