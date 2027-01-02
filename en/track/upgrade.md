# Upgrade & DB operations

`mugsun-boot-track` `1.0.0` consolidates the tracking schema into a single baseline `T1__baseline.sql`: **fresh `1.0.0` installations require zero manual migration steps**.

This page covers single-baseline initialization, database connection requirements, and three operational tasks: UTC historical UV backfill, user timeline indexes, and the timeline device limit.

::: warning Existing pre-1.0 databases must be rebuilt
Tracking databases created from pre-1.0 development builds cannot upgrade in place. Rebuild the database and flush Redis as described in the [backend upgrade guide](/en/boot/upgrade#baseline).

A freshly created `1.0.0` database is ready on startup and needs no backfill or migration cleanup.
:::

| Topic | Who needs it |
| --- | --- |
| [Backfilling historical UV](#backfilling-historical-uv) | UTC-timezone deployments retaining pre-1.0 daily rollup data |
| [User timeline indexes](#user-timeline-indexes) | PostgreSQL partitioned deployments verifying index readiness and backfill settings |
| [Device limit of the user timeline](#device-limit-of-the-user-timeline) | All deployments: 1000-device cap when querying User Drilldown by user ID |
| [Cleaning up old migration records](#cleaning-up-old-migration-records) | Legacy pre-1.0 preview builds only; not needed on fresh `1.0.0` installs |

For SDK `1.0.0` privacy defaults and strict masking presets, see [Privacy](/en/track/privacy#strict-masking).

## Browser queue upgrade and delivery limits

IndexedDB (IDB) v3 keeps queued events in sequence by indexing `app_key` and `seq`. Close tabs running the old SDK if the upgrade is blocked. Clearing site storage deletes pending events.

The default queue holds at most **500 events for up to 24 hours**. Overflow evicts the oldest events. Expired events are discarded.

The replay buffer defaults to **5 minutes or 10 MB**, whichever comes first. On page close, the SDK discards replay data beyond the **44 KB** tail budget.

## 1.0.0 single baseline and connection requirements

The server requires a separate `mugsun_track` database on **PostgreSQL or MySQL 8**. For other primary databases, configure a supported tracking data source separately before enabling tracking.

At startup, `TrackFlywayConfig` automatically ensures the isolated `mugsun_track` database exists and runs the single-baseline migration for its dialect:

| Dialect | Migration location & scripts | Partitioning & timeline indexes |
| --- | --- | --- |
| PostgreSQL (primary) | `db/track/migration/T1__baseline.sql` + Java migration `T4__track_event_timeline_index_partitions` | `track_event` partitioned monthly; T4 attaches timeline indexes on empty partitions outside a transaction |
| MySQL 8 | `db/track/migration-mysql/T1__baseline.sql` | 17 equivalent non-partitioned tables with composite indexes; PG partition DDL and T4 are skipped automatically |

With Boot `v2.0.0`, verify that migrations also reach `T5` (indexes), `T6` (replay blocks) and `T7` (application-scoped identities). Keep the existing baseline.

- PostgreSQL tracking connections must connect directly or via PgBouncer in **session mode**. Concurrent multi-node startups wait on the Flyway lock for up to ~10 minutes.
- Setting `mugsun.track.flyway-enabled=false` skips auto-creation and migration; pre-create the database and run the matching `T1__baseline.sql` manually.

::: warning PgBouncer transaction mode is not supported on PostgreSQL
Both the tracking Flyway lock (`postgresql.transactional.lock=false`) and partition index jobs rely on session-level advisory locks, which are unsafe in transaction mode.
:::

::: details Dialect differences, time zones, and connection pitfalls
- PostgreSQL vs MySQL 8 `T1__baseline.sql`: PostgreSQL partitions `track_event` monthly and attaches timeline indexes lock-free via non-transactional `T4` plus a background job; MySQL 8 creates 17 equivalent non-partitioned tables with standard composite indexes and skips partition maintenance automatically.
- Startup fails with missing `CREATEDB` privilege (SQLState `42501`): grant `ALTER USER <user> CREATEDB` or pre-create the `mugsun_track` database manually before starting.
- Do default `Asia/Shanghai` deployments need UV backfill: no—only UTC dashboards read `track_stats_day`; non-UTC time zones query raw events directly.
- Multi-node concurrent startup pauses briefly: secondary nodes wait on the Flyway lock for up to ~10 minutes until the first node finishes baseline migration.
:::

## Backfilling historical UV

UV is deduplicated per device (`distinct_id`). If an older database kept daily rollups computed by signed-in user, run the backfill job to recompute historical rows.

Only UTC-timezone deployments read `track_stats_day`. The default `Asia/Shanghai` and other non-UTC zones query raw events directly and can skip this section.

| Setting | Purpose |
| --- | --- |
| `mugsun.track.timezone.default-zone` | Default dashboard time zone (`Asia/Shanghai`) |
| `mugsun.track.timezone.tenants` | Per-tenant time zone overrides |

<div class="ms-steps">

### Test one day on a small application

Run once at off-peak with the parameters below; running a second time should report 0 changed rows:

```json
{"days": 1, "appKey": "small-app-key"}
```

### Run the full backfill

After verifying, run with empty parameters to backfill the last 90 days by default. Choose one method (never use startup mode at peak hours):

| Method | How | Completion check |
| --- | --- | --- |
| PowerJob | Schedule a daily job at 02:05 using the processor class below | Disable the job after the completion log appears |
| At startup | Set `MUGSUN_TRACK_UV_BACKFILL_ON_STARTUP=true` and restart off-peak | Set back to `false` after the completion log appears |

```text
com.mugsun.boot.track.powerjob.TrackUvBackfillProcessor
```

### Verify the result

Each run logs a summary line containing `run_id=uvbf-...`, application and day counts, changed rows, and the backup table name (`track_stats_day_uv_backup`). The backfill is finished only when the completion summary line appears:

```text
# Example log fields emitted on completion:
# run_id=uvbf-20261120T180500Z-1a2b, apps=3, days=270, updated=1520, backup=track_stats_day_uv_backup
```

PowerJob marks success only after all work completes. Pausing at window end or a single-day timeout reports failure so the next run resumes from the cursor.

</div>

PowerJob parameters can be empty, specify a day count, or target a single app:

```text
{"days": 180}
{"days": 30, "appKey": "your-app-key"}
```

### What it changes

| Item | Notes |
| --- | --- |
| Modified data | Only the `uv` column of `track_stats_day`, and only rows whose value differs |
| Unchanged data | PV, sessions, and other columns stay untouched; no new rows are inserted |
| Purged detail days | Original UV values are preserved rather than overwritten with 0 |
| Backup | Before updating any row, the old value is written to `track_stats_day_uv_backup` with `run_id` |
| Re-runs | Matching rows are skipped and not backed up again (idempotent) |
| Range | Last 90 closed days excluding today; configurable via `MUGSUN_TRACK_UV_BACKFILL_DAYS` (1 to 3660) |

### Impact on a live database

Each "application × day" runs in its own transaction and scans that day's detail partition once:

| Limit | Default | How to override |
| --- | --- | --- |
| Run window | 02:00–07:00 Asia/Shanghai | `MUGSUN_TRACK_UV_BACKFILL_WINDOW_ENABLED=false` to disable |
| Per-transaction timeout | 120 seconds | `mugsun.track.uv-backfill.statement-timeout-seconds` |
| Sort memory | 256MB | `MUGSUN_TRACK_UV_BACKFILL_WORK_MEM` |
| Pause between units | 300 ms | `MUGSUN_TRACK_UV_BACKFILL_SLEEP_MILLIS` |

The job pauses automatically at window end and stores progress in `track_rollup_cursor`. A Redis lock ensures single-node execution; if Redis is down, the job skips.

If a single day times out or deadlocks, only that day rolls back with a warning while other applications proceed. Raise the timeout for a single large app if needed:

```yaml
mugsun:
  track:
    uv-backfill:
      app-statement-timeout:
        "[MyApp_1]": 600s
```

Quote and bracket the key so Spring keeps uppercase letters, underscores, and dots intact.

::: details Pre-checks for large databases
1. On a replica, run `EXPLAIN (ANALYZE, BUFFERS)` for one day of a large app after setting `work_mem = '256MB'`.
2. Confirm only that month's partition is scanned (BRIN bitmap scan or single-partition seq scan is normal).
3. If runtime approaches the timeout or spills temp files, raise `work-mem` or increase the per-app timeout.
4. If still slow, create a temporary index on target partitions with `CREATE INDEX CONCURRENTLY` and drop it afterward.
5. Drop and rebuild any index left with `indisvalid = false` after an interrupted concurrent build.

Full SQL steps are in [track-uv-backfill.md](https://github.com/mugsun/mugsun-boot/blob/main/docs/upgrade/track-uv-backfill.md) (in Chinese).
:::

### Restore and clean up

```sql
-- Restore one batch by run_id from the log
UPDATE track_stats_day d SET uv = b.old_uv, update_time = now()
FROM track_stats_day_uv_backup b
WHERE b.run_id = 'run_id from the log' AND d.id = b.stats_day_id;

-- Purge backups older than 30 days once verified
DELETE FROM track_stats_day_uv_backup WHERE backup_time < now() - interval '30 days';
```

Running the backfill again after restoring reapplies the new calculation.

## User timeline indexes

On PostgreSQL, User Drilldown relies on two partitioned `(ts, id)` indexes. Verify both parent indexes are valid with:

```sql
SELECT c.relname AS parent_index, x.indisvalid
FROM pg_index x JOIN pg_class c ON c.oid = x.indexrelid
WHERE c.relname IN ('idx_event_user_ts_timeline', 'idx_event_distinct_ts_timeline');
```

Both rows show `indisvalid = t` when ready. MySQL 8 creates standard composite indexes directly in `T1__baseline.sql` and needs no check.

### How the indexes get built

Because `track_event` is partitioned monthly on PostgreSQL, creating parent indexes directly would lock writes. Building happens in three lock-free phases:

<div class="ms-flow ms-flow--3">

1. `T1__baseline.sql` registers both parent indexes `ON ONLY` without scanning data or blocking writes.
2. Java migration `T4` builds and attaches indexes on empty partitions at startup while skipping non-empty partitions.
3. `TrackTimelineIndexBackfillJob` builds non-empty partitions off-peak one by one; once all attach, parent indexes become valid automatically.

</div>

Queries remain available throughout: finished partitions use the new indexes while remaining ones use the legacy indexes.

### Configuration

```yaml
mugsun:
  track:
    timeline-index:
      backfill-enabled: true   # MUGSUN_TRACK_TIMELINE_INDEX_BACKFILL_ENABLED
      pause-millis: 5000       # pause between partitions (ms)
      window-enabled: true     # MUGSUN_TRACK_TIMELINE_INDEX_WINDOW_ENABLED
      window-start: "02:00"
      window-end: "06:00"
      window-zone: Asia/Shanghai
```

- Set `backfill-enabled: false` to build partitions manually during a maintenance window; new and empty partitions are still handled automatically.
- New partitions only start inside the window; an in-progress partition runs to completion even past `window-end`.
- A session-level advisory lock ensures only one instance builds at a time.

### How long it takes

Each partition builds two indexes, scaling roughly with row count:

| Partition size | Approximate time |
| --- | --- |
| 3 million rows, 507 MB | ~40 seconds (idle PostgreSQL 16 benchmark) |
| 100 million rows | ~20–30 minutes (extrapolated; slower under live writes) |

Each finished partition logs its partition name and elapsed time in milliseconds:

```text
# Example partition completion log entry:
# partition=track_event_2026_10 elapsed=41250 ms
```

Stopping the app cancels the active build; any resulting invalid index is automatically dropped and rebuilt next run.

The job disables `statement_timeout` in its session. If a database role or PgBouncer enforces a hard timeout, lift it for the tracking connection or build manually.

::: details Inspect per-partition progress
Attached partition indexes:

```sql
SELECT p.relname AS parent_index, t.relname AS partition, ci.relname AS child_index, x.indisvalid
FROM pg_inherits i
JOIN pg_class p  ON p.oid = i.inhparent
JOIN pg_class ci ON ci.oid = i.inhrelid
JOIN pg_index x  ON x.indexrelid = i.inhrelid
JOIN pg_class t  ON t.oid = x.indrelid
WHERE p.relname IN ('idx_event_user_ts_timeline', 'idx_event_distinct_ts_timeline')
ORDER BY 1, 2;
```

Partitions not attached yet:

```sql
SELECT p.relname AS parent_index, part.relname AS partition
FROM pg_class p
CROSS JOIN pg_inherits pi
JOIN pg_class part ON part.oid = pi.inhrelid
WHERE p.relname IN ('idx_event_user_ts_timeline', 'idx_event_distinct_ts_timeline')
  AND pi.inhparent = 'track_event'::regclass
  AND NOT EXISTS (
    SELECT 1 FROM pg_inherits ii JOIN pg_index x ON x.indexrelid = ii.inhrelid
    WHERE ii.inhparent = p.oid AND x.indrelid = part.oid)
ORDER BY 1, 2;
```

Partitions marked complete by the background job:

```sql
SELECT app_key AS partition, last_bucket AS done_at
FROM track_rollup_cursor WHERE job_key = 'timeline_index' ORDER BY 1;
```
:::

## Device limit of the user timeline

When querying User Drilldown by user ID, the backend merges at most the 1000 most recently active anonymous devices of that user.

Beyond that cap, the API returns `devicesTruncated: true` and `deviceCount`, and the page shows a hint to query a single device by Guest UUID instead.

## Cleaning up old migration records

Fresh `1.0.0` installations and GA upgrades do not need this step. It applies only to legacy pre-1.0 preview builds with old `T2`/`T3`/`T5` records in `flyway_schema_history`.

::: details Legacy pre-1.0 preview build (T2 / T3 / T5) cleanup
If a pre-1.0 preview database fails Flyway validation on startup, **do not run `flyway repair`** (repair rewrites old entries into T2 and prevents creating the UV backup table).

Rebuilding onto the `1.0.0` single baseline per the [backend upgrade guide](/en/boot/upgrade#baseline) is strongly recommended. If you must clean old preview records in place, verify you are connected to the tracking database first:

```sql
-- 1) Confirm you are on the tracking DB (track_event exists), NOT the main DB
SELECT current_database(), to_regclass('track_event') IS NOT NULL AS is_track_db;

-- 2) Inspect old SQL migration records to delete
SELECT installed_rank, version, description, script, success
FROM flyway_schema_history
WHERE script LIKE 'T%'
  AND (version IN ('3', '4') OR (version = '2' AND description = 'track event timeline index'));

-- 3) Delete verified old SQL records
DELETE FROM flyway_schema_history
WHERE script LIKE 'T%'
  AND (version IN ('3', '4') OR (version = '2' AND description = 'track event timeline index'));

-- 4) T4 is a Java migration whose script is a class name
DELETE FROM flyway_schema_history
WHERE version = '4' AND script LIKE 'db.track.migration.T4%';
```

All legacy T2, T3, and T5 SQL changes are already folded into `T1__baseline.sql` in `1.0.0`.
:::

## Next

<div class="ms-cards">

- [Install & setup](/en/track/install) Install `@mugsun/track-web` `1.0.0` and configure options.
- [Error issues](/en/track/error-issues) Group errors by fingerprint to assign, resolve, and track regressions.
- [Backend upgrade guide](/en/boot/upgrade) Single-baseline migration and backend breaking changes.

</div>
