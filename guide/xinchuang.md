---
title: 信创与多数据库
description: mugsun 1.0.0 的 ARM64 信创环境验证、七大数据库分级支持矩阵与方言切换指南。
---

# 信创与多数据库

mugsun 1.0.0 面向全栈国产化与多库交付设计，原生支持国密算法、国产操作系统与七大数据库方言。

<XinchuangMatrixDiagram />

文档严格区分「已完成千万级实机压测」与「提供完整单基线方言支持」两个等级，不做模糊宣传。

## 信创软硬件实测基线

| 层级 | 实测组件 | 说明 |
| --- | --- | --- |
| 指令集与系统 | `aarch64` / openEuler 24.03 LTS-SP4 | 独立信创测试节点部署验证 |
| Java 运行时 | 毕昇 JDK 21（OpenJDK 21 兼容） | 支持 Java 21 虚拟线程与 ZGC/G1GC |
| 密码合规 | SM2、SM3、SM4-GCM、HMAC-SM3 盲索引 | 全链路国密，通过等保 2.0 三级自检 |
| 国产数据库 | openGauss 6.0、达梦 DM8、金仓 KingbaseES V9 | 千万级全量 91 页压测 0 报错通过 |
| 私有化部署 | 本地 Docker / 内网离线运行 | 零公有云强依赖，埋点与 AI 均支持内网自托管 |

## 七大数据库分级支持矩阵

主库迁移全部收口为单基线 `V1__baseline.sql`，内置跨库保留字守卫与高频租户复合索引。

### 第一梯队：实机运行与千万级压测验证（5 款）

| 数据库 | 实测版本 | Maven Profile | 迁移路径与方式 | 覆盖表与路由 |
| --- | --- | --- | --- | --- |
| PostgreSQL | `16.16` | 默认内置 | `db/migration/V1__baseline.sql`（Flyway 自动） | 112 表 · 103 / 103 页 |
| MySQL 8 | `8.4.13`（8.0+） | `-Pmysql` | `db/migration-mysql/V1__baseline.sql`（Flyway 自动） | 108 表 · 91 / 91 页 + 常驻 CI 冒烟 |
| openGauss | `6.0.0` | 默认包 + `opengauss-jdbc` | `db/migration-og/V1__baseline.sql`（`gsql` 手动导入） | 107 表 · 91 / 91 页 |
| 达梦 DM8 | `DM V8` | `-Pdameng` | `db/migration-dm/V1__baseline.sql`（Flyway 自动） | 108 表 · 91 / 91 页 |
| 人大金仓 | `KingbaseES V9`（PG 模式） | `-Pkingbase` | 复用 `db/migration/V1__baseline.sql`（`FlywayPgCompatConfig`） | 107 表 · 91 / 91 页 |

### 第二梯队：完整单基线 DDL、驱动 Profile 与方言适配（2 款）

以下两款提供完整 `V1__baseline.sql`、驱动 Profile 与运行时方言适配，暂未纳入千万级实测：

| 数据库 | 目标版本 | Maven Profile | 迁移路径与专项适配 | 表数量 |
| --- | --- | --- | --- | --- |
| Oracle | 19c+ / 21c / 23c | `-Poracle` | `db/migration-oracle/V1__baseline.sql`（函数唯一索引、空串即 NULL 防护） | 109 表 |
| SQL Server | 2022 | `-Psqlserver` | `db/migration-sqlserver/V1__baseline.sql`（过滤唯一索引、`NVARCHAR`、`GO` 批处理） | 109 表 |

## 打包与切换步骤

<div class="ms-steps">

### 选择数据库 Profile 重新打包

PG 用默认包，openGauss 6.0 用默认包前置 `opengauss-jdbc`，其余库追加 Profile：

::: code-group

```bash [MySQL 8]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pmysql
```

```bash [达梦 DM8]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pdameng
```

```bash [人大金仓 V9]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pkingbase
```

```bash [Oracle / SQL Server]
./mvnw -pl mugsun-boot-server -am package -DskipTests -Poracle
# 或 -Psqlserver
```

:::

### 初始化基线表结构

PostgreSQL、MySQL、达梦、金仓、Oracle 与 SQL Server 均由 Flyway 启动时自动执行 `V1__baseline.sql`。

openGauss 会拒绝 Flyway 发送的 `SET ROLE`，须先用 `gsql` 导入基线（库模式 `DBCOMPATIBILITY 'PG'`）：

```bash
gsql -d mugsun -U <用户名> \
  -f mugsun-boot-core/src/main/resources/db/migration-og/V1__baseline.sql \
  -1 -v ON_ERROR_STOP=1
```

内置 PG 驱动连 openGauss 6.0 会报 SCRAM 错误，启动须前置 `opengauss-jdbc:6.0.0`：

```bash
# JDBC URL 仍写 jdbc:postgresql://...，并关闭 Flyway 自动迁移
java -cp opengauss-jdbc-6.0.0.jar:mugsun-boot.jar \
  org.springframework.boot.loader.launch.JarLauncher \
  --spring.flyway.enabled=false
```

### 套用对应生产调优模板

五套千万级实测严格持久化参数模板位于 `mugsun-boot/deploy/db-tuning/`，按目标库直接套用并重启。

</div>

## 功能边界与自动回退

不同数据库的扩展支持不同，系统在非 PostgreSQL 环境下提供明确回退策略：

| 模块 | PostgreSQL 16 | MySQL 8 / 国产库 / Oracle / SQL Server |
| --- | --- | --- |
| 核心业务与权限 | 完整支持 | 完整支持（零功能阉割） |
| GIS 空间计算 | PostGIS 原生空间索引与矢量瓦片 | 自动退回应用层 JTS 与 GeographicLib 计算 |
| AI 知识库检索 | 内置 pgvector 混合向量检索 | 自动退回关键词检索，或对接外部 Milvus 向量库 |
| 埋点库 `mugsun_track` | 完整支持（含按月分区表） | MySQL 8 提供 `T1__baseline.sql`，其余库推荐外挂 PG |

::: details 跨库开发守卫：写新迁移时要注意什么？
- 严禁使用任何跨库保留字作表名或列名（如 `user`、`order`、`level`、`comment`、`key`、`value` 等）。
- Oracle 将空字符串 `''` 视为 `NULL`，业务唯一键与判空逻辑须统一兼容 `NULL`。
- 加密列（SM4-GCM 密文带前缀、IV 与 Tag）须预留足够列宽，避免在达梦与 Oracle 下截断。
:::

## 下一步

<div class="ms-cards">

- [性能压测基准](/guide/benchmark) 查看五大数据库 L1、L2、L3 实测指标与 Node B 仿真说明。
- [安全与工程质量](/guide/security) 查看国密算法、防篡改审计链与等保三级实时自检。
- [配置参考](/boot/configuration) 查看各数据库 JDBC 环境变量与生产必填项。
- [报错速查](/guide/errors) 排查 openGauss、Flyway 校验和与国密密钥常见启动报错。

</div>
