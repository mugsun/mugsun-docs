---
title: 性能压测基准
description: 五大数据库在十万、百万、千万级数据下的全页面真实压测、查询优化实证与复现方法。
---

# 性能压测基准

本页记录 `mugsun-boot` 与 `mugsun-pc` `1.0.0` 在五大数据库下的真实压测数据。

测试覆盖三档数据量、全系统 103 个路由与六类标准负载模型，全程开启严格持久化且零 Mock。

下方所有交互图表与查询矩阵均直接读取 `.vitepress/data/benchmark-data.json` 原始汇总生成。

## 测试硬件与环境声明

压测在两台独立虚拟机上执行，明确区分原生 `x86_64` 与信创软件仿真环境。

| 节点 | 架构与虚拟化 | 规格 | 系统与 JDK | 实测数据库 |
| --- | --- | --- | --- | --- |
| Node A | `x86_64` KVM 虚拟化 | 16 vCPU / 62 GiB | Anolis OS 8.10 / OpenJDK 21 | PostgreSQL 16.16、MySQL 8.4.13 |
| Node B | `aarch64` QEMU TCG 仿真 | 16 vCPU / 46 GiB | openEuler 24.03 / 毕昇 JDK 21 | openGauss 6.0、达梦 DM8、金仓 V9 |

::: warning 关于 Node B 仿真环境的声明
Node B 在 x86 宿主机上通过 QEMU 软件模拟 ARM64 指令，单核速度约低于物理机一个量级。

三款国产数据库在 Node B 上用于验证千万级 SQL 兼容、索引命中与 200 VU 零崩溃稳定性。

切勿将 Node B 的绝对毫秒数与 Node A 原生 `x86_64` 直接做速度对比。
:::

## 数据库引擎指纹与持久化基线

每个数据库在压测前均采集真实 `SELECT version()` 或 `V$VERSION` 指纹，严格开启事务落盘。

| 数据库 | 实测引擎版本指纹 | 持久化与调优模板 | 覆盖路由 |
| --- | --- | --- | --- |
| PostgreSQL 16 | `PostgreSQL 16.16 (Debian 16.16-1.pgdg13+1)` | `synchronous_commit=on` / `postgresql-16.conf` | 103 / 103（含埋点） |
| MySQL 8.4 | `8.4.13` | `innodb_flush_log_at_trx_commit=1` / `mysql-8.4.cnf` | 91 / 91 |
| openGauss 6.0 | `openGauss 6.0.0` | `synchronous_commit=on` / `opengauss-6.0.conf` | 91 / 91 |
| 达梦 DM8 | `DM Database Server 64 V8` | 默认 ACID 事务落盘 / `dm8.ini` | 91 / 91 |
| 金仓 KingbaseES | `KingbaseES V009R001C010` | `synchronous_commit=on` / `kingbase-v8.conf` | 91 / 91 |

数据灌库采用 20 个租户模型，其中头部租户 `000000` 占 70% 数据，贴近真实生产倾斜场景。

| 档位 | 目标总行数 | 核心大表分布 | 头部租户占比 |
| --- | --- | --- | --- |
| L1 十万级 | >= 150,000 | 操作日志 6 万、访问日志 3 万、登录日志 2 万、表单 2 万 | 70.0% |
| L2 百万级 | >= 2,000,000 | 操作日志 80 万、访问日志 50 万、登录日志 30 万、表单 23 万 | 70.0% |
| L3 千万级 | >= 10,000,000 | 操作日志 400 万、访问日志 300 万、登录日志 150 万、表单 100 万 | 70.0% |

## 五库 × 三级全页面实测总览

全页面矩阵对每个路由首屏主接口采样不少于 25 次，统计 P50、P95、P99 与持续 QPS。

<BenchmarkCharts section="matrix" />

| 数据库 | 档位 | 实查总行数 | 页面数 | 持续 QPS | P50 (ms) | P95 (ms) | P99 (ms) | 业务码通过率 |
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
| 达梦 DM8 (Node B) | L1 | 150,401 | 91 | 15.59 | 693.33 | 1900.77 | 2658.60 | 100.00% |
| 达梦 DM8 (Node B) | L2 | 2,003,906 | 91 | 16.24 | 640.27 | 1800.84 | 2820.37 | 100.00% |
| 达梦 DM8 (Node B) | L3 | 10,077,725 | 91 | 13.43 | 720.88 | 2331.30 | 3108.00 | 100.00% |
| 金仓 KingbaseES (Node B) | L1 | 150,401 | 91 | 21.32 | 436.37 | 1685.98 | 2860.27 | 100.00% |
| 金仓 KingbaseES (Node B) | L2 | 2,003,898 | 91 | 26.16 | 317.94 | 1270.14 | 3364.74 | 100.00% |
| 金仓 KingbaseES (Node B) | L3 | 10,071,501 | 91 | 11.22 | 515.69 | 3705.46 | 12236.24 | 100.00% |

在 Node A 上，数据从 15 万增至 1,007 万后，PG 16 与 MySQL 8.4 的 P50 始终低于 30 ms。

在 Node B 上，三款国产数据库在 1,007 万行全量 91 页下均保持 0% HTTP 错误与 100% 业务码通过。

## 全系统 103 页交互式查询矩阵

下方组件支持按数据库、档位、模块与关键词实时检索全部 103 个页面的首屏实测延迟。

<BenchmarkExplorer />

按 11 个业务模块汇总的 L3 千万级 P95 中位数热力分布如下。

<BenchmarkCharts section="heatmap" />

## 数据库与查询深度优化实证

先在千万级基线采集五库真实 `EXPLAIN` 执行计划，再按瓶颈落地三类工程优化并复测。

- 六方言单基线 `V1__baseline.sql` 均已固化高频租户复合索引，由 `HighVolumeIndexGuardTest` 守卫。
- `HighVolumePageHelper` 对万行以上大表短周期缓存 `COUNT(*)`，深偏移自动改走两阶段延迟关联。
- `SysUserController#export` 与操作日志导出改用 Keyset Seek 游标流式写盘。

<BenchmarkCharts section="opt" />

| 优化场景（PG 16 · 10,071,501 行） | 优化前 P95 | 优化后 P95 | 提速倍数 | 核心手段 |
| --- | ---: | ---: | ---: | --- |
| 访问日志首页分页（300 万行） | 358.46 ms | 24.69 ms | 14.52x | 大表短 TTL `COUNT(*)` 缓存 |
| 操作日志深分页 Page 10,000（400 万行） | 1017.56 ms | 103.64 ms | 9.82x | 两阶段延迟关联 + `COUNT(*)` 缓存 |
| 操作日志首页分页（400 万行） | 473.91 ms | 49.28 ms | 9.62x | 消除 280 万行索引计数全扫 |
| 登录日志首页分页（150 万行） | 157.80 ms | 25.65 ms | 6.15x | 大表 `COUNT(*)` 缓存 + 复合索引 |
| 错误日志状态筛选（50 万行） | 80.93 ms | 27.26 ms | 2.97x | `idx_error_log_tenant_status_id` |
| 低代码表单填报分页（100 万行） | 83.65 ms | 33.83 ms | 2.47x | `idx_form_data_tenant_key_id` + 延迟关联 |
| 慢接口筛选分页（300 万行） | 62.17 ms | 26.88 ms | 2.31x | `idx_api_log_tenant_slow_id` |
| 通知公告置顶排序分页（5 万行） | 68.24 ms | 32.96 ms | 2.07x | `idx_notice_tenant_top_id`（SQL 111x） |

重操作 10 万行流式 CSV 导出（`GET /system/oper-log/export?maxRows=100000`）实测结果如下：

- 导出 100,000 行（13.54 MB）耗时 `1.69 s`，吞吐 `59,177 行/秒`。
- 导出前后 JVM 堆由 `365.33 MB` 降至 `284.89 MB`，峰值堆增量为 `0 MB`。

## 阶梯并发拐点与突发流量自愈

并发拐点测试使用 80% 倾斜读加 20% 真实写的混合负载，从 10 VU 逐级压升至 200 VU。

<BenchmarkCharts section="breakpoint" />

| 数据库 | 压测档位 | 峰值 QPS | 拐点并发 | 200 VU P95 (ms) | 全梯度 HTTP 错误率 |
| --- | --- | ---: | ---: | ---: | ---: |
| PostgreSQL 16 (Node A) | L3 千万级 | 281.38 | 25 VU | 2089.07 | 0.00% |
| MySQL 8.4 (Node A) | L2 百万级 | 318.20 | 100 VU | 1454.54 | 0.00% |
| openGauss 6.0 (Node B) | L2 百万级 | 8.89 | 100 VU | 20881.58 | 0.00% |
| 达梦 DM8 (Node B) | L2 百万级 | 14.66 | 150 VU | 13635.89 | 0.00% |
| 金仓 KingbaseES (Node B) | L2 百万级 | 8.57 | 10 VU | 28792.67 | 0.00% |

突发流量 Spike 在 L3 千万级 PG 16 上由 `15 VU` 瞬时冲高至 `150 VU`（10 倍脉冲）再回落：

- 脉冲前基线 P95 为 `159.35 ms`，150 VU 峰值 P95 升至 `7335.79 ms`，共完成 `7,615` 次请求。
- 回落后 30 秒内自愈至 `198.24 ms`，恢复期 HTTP 错误率为 `0.00%`。

## 千万级长稳浸泡与前端 Chrome 实测

在 L3 千万级 PG 16 上连续浸泡 `10.28` 分钟，并开启 `-Djdk.tracePinnedThreads=full` 监测虚拟线程。

<BenchmarkCharts section="soak" />

- 共完成 `61,806` 次请求，持续 `100.47 QPS`，P50 `16.69 ms`，P95 `228.52 ms`，错误率 `0%`。
- 39 个采样点显示 JVM 堆在 `150.80` 至 `733.24 MB` 之间锯齿回收，无泄漏且虚拟线程 Pin 为 `0`。
- 无头 Chrome 巡检 L1、L2、L3 下 6 个大表页，控制台与页面异常均为 `0`。
- 热切换路由 TTI 稳定在 `17` 至 `46 ms`，JS Heap 保持在 `40.55` 至 `53.70 MB`。

## 生产调优模板与本地复现

五套严格持久化调优模板位于 `mugsun-boot/deploy/db-tuning/`，含 JVM 与 HikariCP 参数建议。

在 `mugsun-boot` 仓库根目录可直接运行内置 `k6` 混合读写压测脚本验证本机环境：

```bash
# 1. 查看五库生产调优模板（postgresql-16 / mysql-8.4 / opengauss-6.0 / dm8 / kingbase-v8）
ls mugsun-boot/deploy/db-tuning/

# 2. 在 mugsun-boot 仓库内对运行中的后端执行混合读写 k6 压测
cd mugsun-boot
K6_BASE_URL=http://127.0.0.1:8080 K6_AUTH_TOKEN='<登录令牌>' \
  k6 run scripts/perf/k6-prod-benchmark.js
```

::: details 静态 SVG 产物与防篡改门禁说明
本页的原始 6 张静态 SVG 存档在 `public/benchmark/`，汇总数据位于 `benchmark-data.json`。

发布前由 `verify-bench-gate.mjs` 交叉校验 5 库指纹、15 份 k6 汇总与文档误差不超过 0.5%。
:::

## 下一步

<div class="ms-cards">

- [信创与多数据库](/guide/xinchuang) 查看七大数据库分级矩阵与 Maven Profile 切换步骤。
- [安全与工程质量](/guide/security) 查看国密加密、等保三级自检与 100% 变异测试门禁。
- [快速开始](/guide/getting-started) 在本机启动完整环境并亲自运行 `k6` 压测脚本。
- [配置参考](/boot/configuration) 查看数据源、缓存与生产启动守卫参数。

</div>
