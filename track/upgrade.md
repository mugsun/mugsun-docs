# 升级与库运维

`mugsun-boot-track` `1.0.0` 已收口为单基线 `T1__baseline.sql`，全新部署无需手工迁移。

本页说明单基线初始化、数据库连接要求，以及历史 UV 回填、用户时间线索引和设备上限三项运维操作。

::: warning 从 1.0 之前的开发版升级时，埋点库须重建
合并单基线之前的旧库无法原地迁移，请按[后端升级指南](/boot/upgrade#baseline)重建库并清 Redis 缓存。

重建出的全新 `1.0.0` 空库启动即就绪，不需要做历史回填或清理旧迁移记录。
:::

| 事项 | 适用范围 |
| --- | --- |
| [回填历史 UV](#回填历史-uv) | 看板时区为 UTC 且保留旧版日汇总数据的库 |
| [用户时间线索引](#用户时间线索引) | PostgreSQL 存量分区库确认索引就绪与后台补建配置 |
| [用户时间线的设备上限](#用户时间线的设备上限) | 所有部署：按用户 ID 查时间线时的 1000 设备上限说明 |
| [清理旧的迁移记录](#清理旧的迁移记录) | 仅历史预览版旧库原地排障使用，全新 `1.0.0` 无需操作 |

SDK `1.0.0` 的隐私默认口径与严格遮罩预设见[隐私与合规](/track/privacy#strict-masking)。

## 浏览器队列升级与上报边界

IndexedDB（IDB）v3 用 `app_key` 和 `seq` 索引保序迁移。受阻时关闭旧标签页。清除站点存储会丢失待发事件。

默认队列最多保留 **500 条事件，最长 24 小时**。超量淘汰最早的事件，过期事件会被丢弃。

回放默认最多缓冲 **5 分钟或 10 MB**，以先达到的上限为准。关页时回放尾部超出 **44 KB** 的部分会被丢弃。

## 1.0.0 单基线与连接要求

服务端须使用独立埋点库 `mugsun_track`，仅支持 **PostgreSQL 或 MySQL 8**。主库用其他产品时，先单独配置兼容的埋点数据源。

后端启动时，`TrackFlywayConfig` 会自动检查并创建独立的 `mugsun_track` 库，然后按数据源方言执行单基线迁移：

| 方言 | 迁移目录与脚本 | 分区与时间线索引 |
| --- | --- | --- |
| PostgreSQL（主路线） | `db/track/migration/T1__baseline.sql` + Java 迁移 `T4__track_event_timeline_index_partitions` | `track_event` 按月分区；T4 在非事务模式为空分区挂时间线索引 |
| MySQL 8 | `db/track/migration-mysql/T1__baseline.sql` | 17 张等价非分区表，直接创建复合索引，自动跳过 PG 分区维护与 T4 |

使用 Boot `v2.0.0` 时，还需核对 `T5` 索引、`T6` 回放分片和 `T7` 应用级身份隔离。保留已有基线。

- PostgreSQL 埋点库须直连或经 PgBouncer 的 **session 模式**。多节点并发启动时后到者自动等锁，最多约 10 分钟。
- 设 `mugsun.track.flyway-enabled=false` 时须手工建库并执行对应方言 `T1__baseline.sql`。

::: warning PostgreSQL 不支持 PgBouncer 的 transaction 模式
Flyway 锁（`postgresql.transactional.lock=false`）与索引构建均用会话锁，transaction 模式不可靠。
:::

::: details 方言差异与连接排障
- PG 与 MySQL 8 基线差异：PG 按月分区并经 `T4` 与后台补建索引；MySQL 8 用 17 张非分区表直接建索引。
- 启动报缺 `CREATEDB`（`42501`）：执行 `ALTER USER <账号> CREATEDB`，或手工建好 `mugsun_track` 再启动。
- 默认 `Asia/Shanghai` 需回填 UV 吗：不需要，仅 UTC 时区读 `track_stats_day`，其余时区直查明细。
- 多节点并发启动为何稍慢：后到节点会自动等待 Flyway 锁（最多约 10 分钟），待首节点完成单基线初始化后继续。
:::

## 回填历史 UV

当前 UV 统一按设备（`distinct_id`）去重。如果旧版库里留有按登录用户合并的日汇总数据，可用回填任务重算历史日表。

只有看板时区设为 UTC 时才读取日汇总表 `track_stats_day`。默认的 `Asia/Shanghai` 等非 UTC 时区直查明细，可跳过本节。

| 配置 | 作用 |
| --- | --- |
| `mugsun.track.timezone.default-zone` | 默认看板时区（默认 `Asia/Shanghai`） |
| `mugsun.track.timezone.tenants` | 按租户编号单独覆盖时区 |

<div class="ms-steps">

### 先用小应用试跑一天

低峰期用下面参数跑一遍；相同参数再跑一次，日志应显示改动 0 行：

```json
{"days": 1, "appKey": "small-app-key"}
```

### 跑全量

验证无误后不带参数运行，默认回填最近 90 天。以下两种方式二选一，高峰期不要用第二种：

| 跑法 | 怎么做 | 怎么算完成 |
| --- | --- | --- |
| PowerJob | 新建任务填下面处理器类名，配每天 02:05 调度 | 日志出现「UV 回填完成」后停用任务 |
| 启动时跑 | 设 `MUGSUN_TRACK_UV_BACKFILL_ON_STARTUP=true` 于低峰重启 | 日志出现「UV 回填完成」后改回 `false` |

```text
com.mugsun.boot.track.powerjob.TrackUvBackfillProcessor
```

### 看结果

每跑一遍日志输出一行汇总，以「UV 回填完成」开头才算全部结束：

```text
UV 回填完成：run_id=uvbf-20261120T180500Z-1a2b，应用 3 个，重算 270 天（有日表行但明细已清理、保留原值 0 天），改动 1520 行（旧值已备份到 track_stats_day_uv_backup）
```

PowerJob 仅在全部跑完时标记成功；不在时段、到点暂停或单日超时均记失败，下次从断点续跑。

</div>

PowerJob 任务参数可留空，也可指定天数或单个应用：

```text
{"days": 180}
{"days": 30, "appKey": "your-app-key"}
```

### 它改了什么

| 项目 | 说明 |
| --- | --- |
| 改哪些数据 | 仅更新 `track_stats_day` 的 `uv` 列，且只改与重算结果不一致的行 |
| 不改什么 | PV、会话数等其他列不变，也不新增行 |
| 明细已清理的日子 | 保留原值，不会覆盖成 0 |
| 备份 | 每修改一行先把旧值写入 `track_stats_day_uv_backup`，记录同一批 `run_id` |
| 重复执行 | 已一致的行不改也不重复写备份，幂等安全 |
| 范围 | 默认最近 90 天（不含今天），可用 `MUGSUN_TRACK_UV_BACKFILL_DAYS` 调至 1 到 3660 |

### 对线上库的影响

回填按「应用 × 天」逐个独立事务处理，单日只扫一次明细：

| 限制 | 默认值 | 怎么改 |
| --- | --- | --- |
| 运行时段 | 北京时间 02:00 到 07:00 | `MUGSUN_TRACK_UV_BACKFILL_WINDOW_ENABLED=false` 取消限制 |
| 单个事务超时 | 120 秒 | `mugsun.track.uv-backfill.statement-timeout-seconds` |
| 排序内存 | 256MB | `MUGSUN_TRACK_UV_BACKFILL_WORK_MEM` |
| 两次处理间隔 | 300 毫秒 | `MUGSUN_TRACK_UV_BACKFILL_SLEEP_MILLIS` |

到点自动暂停，进度记在 `track_rollup_cursor`；多节点靠 Redis 锁互斥，Redis 不可用时不执行。

单日超时或死锁只回滚该日并记警告，其余应用继续。大应用总超时可单独放宽：

```yaml
mugsun:
  track:
    uv-backfill:
      app-statement-timeout:
        "[MyApp_1]": 600s
```

键须用带引号的中括号包裹，防止含大写字母、下划线或点的 `appKey` 被 Spring 折成小写。

::: details 大库上线前的检查
1. 在从库对大应用单日跑 `EXPLAIN (ANALYZE, BUFFERS)`，先把 `work_mem` 设为 256MB。
2. 确认仅扫描当天所在月分区；BRIN 位图扫描或单分区顺序扫描都属正常。
3. 耗时逼近超时或临时文件读写多时，先调大 `work-mem` 或放宽单应用超时。
4. 仍不够时可对目标月分区用 `CREATE INDEX CONCURRENTLY` 建临时索引，跑完删除。
5. 并发建索引失败留下 `indisvalid = false` 的无效索引时，先删再重建。

完整语句见后端仓库 [track-uv-backfill.md](https://github.com/mugsun/mugsun-boot/blob/main/docs/upgrade/track-uv-backfill.md)。
:::

### 还原和清理

```sql
-- 按日志里的 run_id 还原该批旧值
UPDATE track_stats_day d SET uv = b.old_uv, update_time = now()
FROM track_stats_day_uv_backup b
WHERE b.run_id = '日志里的 run_id' AND d.id = b.stats_day_id;

-- 确认无误后清理 30 天前的备份
DELETE FROM track_stats_day_uv_backup WHERE backup_time < now() - interval '30 days';
```

还原后再次运行回填，仍会重算回新口径结果。

## 用户时间线索引

PostgreSQL 埋点库里，「用户细查」时间线依赖两个 `(ts, id)` 父子分区索引。可用下面 SQL 确认就绪：

```sql
SELECT c.relname AS parent_index, x.indisvalid
FROM pg_index x JOIN pg_class c ON c.oid = x.indexrelid
WHERE c.relname IN ('idx_event_user_ts_timeline', 'idx_event_distinct_ts_timeline');
```

两行 `indisvalid` 都为 `t` 即全部就绪。MySQL 8 非分区库已在 `T1__baseline.sql` 直接建好复合索引，无需检查。

### 索引是怎么建起来的

PostgreSQL 的 `track_event` 按月分区，直接在父表建索引会锁写入，因此分三步无锁完成：

<div class="ms-flow ms-flow--3">

1. `T1__baseline.sql` 用 `ON ONLY` 在父表登记两个索引，不扫数据也不锁写入。
2. 启动期 Java 迁移 `T4` 为空分区并发建索引并挂载；存量有数据分区跳过，不拖慢启动。
3. 后台任务 `TrackTimelineIndexBackfillJob` 在低峰期逐分区补建，全部挂完后父索引自动有效。

</div>

补建期间查询不受影响：已挂完的分区走新索引，未挂完的走原有旧索引。

### 配置

```yaml
mugsun:
  track:
    timeline-index:
      backfill-enabled: true   # MUGSUN_TRACK_TIMELINE_INDEX_BACKFILL_ENABLED
      pause-millis: 5000       # 两个分区之间的停顿毫秒数
      window-enabled: true     # MUGSUN_TRACK_TIMELINE_INDEX_WINDOW_ENABLED
      window-start: "02:00"
      window-end: "06:00"
      window-zone: Asia/Shanghai
```

- 需要在维护窗口手工建索引时，把 `backfill-enabled` 设 `false`；新分区与空分区仍自动建。
- 只在运行时段内开启新分区；已开始构建的分区会跑完，可能跨过 `window-end`。
- 多节点靠会话级咨询锁保证同一时刻只有一个实例在建。

### 要多久

每个分区建两个索引，耗时与分区行数近似成正比：

| 分区大小 | 大约耗时 |
| --- | --- |
| 300 万行，507 MB | 约 40 秒（空闲 PostgreSQL 16 实测） |
| 1 亿行 | 约 20 到 30 分钟（按比例估算，线上写入时更慢） |

每完成一个分区，后端日志记一行耗时：

```text
时间线索引后台补建：分区 track_event_2026_10 完成（41250 ms）
```

停机会取消正在建的索引，留下的无效索引下次会自动清理重建。

任务会在会话内取消语句超时；若数据库角色或 PgBouncer 强设超时，请对埋点库连接放宽或改手工建。

::: details 查看每个分区的进度
已挂载的分区索引：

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

尚未挂载的分区：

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

后台任务已登记完成的分区：

```sql
SELECT app_key AS partition, last_bucket AS done_at
FROM track_rollup_cursor WHERE job_key = 'timeline_index' ORDER BY 1;
```
:::

## 用户时间线的设备上限

按系统用户 ID 查「用户细查」时间线时，后端最多合并该用户最近活跃的 1000 个匿名设备。

超过上限时接口返回 `devicesTruncated: true` 和 `deviceCount`，页面同步提示；此时请改用访客 UUID 查单台设备。

## 清理旧的迁移记录

全新 `1.0.0` 部署与正式版都不需要此步骤。仅限曾跑过 1.0 之前预览构建、仍需原地排查旧 `T2`/`T3`/`T5` 记录的库。

::: details 历史预览构建（1.0 之前 T2 / T3 / T5）排障与清理
若旧预览库启动时报迁移校验失败，**不要执行 `flyway repair`**（repair 会把旧记录改写为新 T2，导致 UV 备份表漏建）。

建议直接按[后端升级指南](/boot/upgrade#baseline)重建单基线库；若必须在原旧库上修复预览记录，请先核对连的是埋点库：

```sql
-- 1) 确认当前连接的是埋点库（应存在 track_event），切勿连到主库
SELECT current_database(), to_regclass('track_event') IS NOT NULL AS is_track_db;

-- 2) 核对待清理的旧 SQL 迁移记录
SELECT installed_rank, version, description, script, success
FROM flyway_schema_history
WHERE script LIKE 'T%'
  AND (version IN ('3', '4') OR (version = '2' AND description = 'track event timeline index'));

-- 3) 确认无误后删除旧 SQL 记录
DELETE FROM flyway_schema_history
WHERE script LIKE 'T%'
  AND (version IN ('3', '4') OR (version = '2' AND description = 'track event timeline index'));

-- 4) T4 为 Java 迁移，script 为类名，须单独清理
DELETE FROM flyway_schema_history
WHERE version = '4' AND script LIKE 'db.track.migration.T4%';
```

关闭了 `mugsun.track.flyway-enabled` 的旧库，原 T2、T3、T5 SQL 已全部并入 `T1__baseline.sql`。
:::

## 下一步

<div class="ms-cards">

- [安装与初始化](/track/install) 查看 `@mugsun/track-web` `1.0.0` 的安装与配置项。
- [错误问题单](/track/error-issues) 按指纹归并错误，支持指派、解决与复发追踪。
- [后端升级指南](/boot/upgrade) 了解单基线切换与主库不兼容变更。

</div>
