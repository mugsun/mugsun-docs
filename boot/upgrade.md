# 升级指南

本页说明 `mugsun-boot` `1.1.0` 的增量迁移，并保留 `1.0.0` 正式版的变更和早期预览版迁入步骤。

## 从 1.0.0 升级到 1.1.0

六种主库方言新增 `V18` 性能索引与 `V19` 租户审计链。PostgreSQL 和 MySQL 埋点库新增 `T5` 性能索引。

Flyway 在启动时执行待应用的迁移。openGauss 需用 `gsql` 按版本顺序手工执行。

### 部署 main 分支时的后续迁移

`main` 在 `v1.1.0` 之后追加了主库 `V20` 和 `V21`，分别更新 GIS 图层摘要和安全与 AI 相关字段。

埋点库追加 `T6` 回放分片和 `T7` 应用级身份隔离。升级时使用目标版本随附的迁移，保留已发布脚本。

## 1.0.0 关键变更一览

| 变更项 | 影响范围 | 升级动作 |
| --- | --- | --- |
| [单基线迁移 `V1__baseline.sql`](#baseline) | 合并基线前的早期部署 | 重建空库或导出再导入，清理 `target/` 残留 |
| SM4-GCM 与 Argon2id | 全部部署 | 新写入全切 SM4-GCM；旧 BCrypt 登录自动升 Argon2id，推荐配 `MUGSUN_SM4_INDEX_KEY` |
| [multipart 白名单](#multipart) | 自定义上传接口或 URL 传令牌 | 登记路径至 `allowed-paths`，改用 `Authorization` 请求头 |
| [生产默认关闭自助注册](#register) | 生产开放注册的部署 | 显式设置 `mugsun.auth.register.enabled=true` 并配可信代理 |
| [新增权限码](#perm-codes) | 新建角色与前端直传 | 新角色按需授 `sys:file:upload` 等权限，直传带 `fileSize` |
| [移除旧图形验证码](#移除旧的数字图形验证码) | 停留在旧验证码的部署 | 删除旧配置，切到五题型行为验证码接口 |
| [早期数据唯一性校验](#同租户重复手机号) / [V11 租户编码](#v11) | 导回合并基线前旧数据的部署 | 导入前核对手机号与租户编码唯一性 |

## 单基线迁移 `V1__baseline.sql` {#baseline}

`1.0.0` 将碎片脚本合并为单基线：主库六方言均为 `V1__baseline.sql`，埋点库为 `T1__baseline.sql`。

主库另含 Java 迁移 `V17` 及六方言增量 `V18` 索引与 `V19` 分链审计，埋点库含 `T4` 与 `T5`。

从 `1.0.0` 起已发布基线保持冻结，后续表结构演进均按更高版本号增量脚本递增。

| 数据库方言 | 基线脚本目录 | 执行方式 |
| --- | --- | --- |
| PostgreSQL 16 / 金仓 V9 | `db/migration/V1__baseline.sql` | Flyway 自动迁移（金仓带 `-Pkingbase`） |
| MySQL 8.4 | `db/migration-mysql/V1__baseline.sql` | `-Pmysql`，Flyway 自动迁移 |
| openGauss 6.0 | `db/migration-og/V1__baseline.sql` | 见[openGauss 手工导入](#baseline-opengauss) |
| 达梦 DM8 | `db/migration-dm/V1__baseline.sql` | `-Pdameng`，Flyway 自动迁移 |
| Oracle 23c | `db/migration-oracle/V1__baseline.sql` | `-Poracle`，Flyway 自动迁移 |
| SQL Server 2022 | `db/migration-sqlserver/V1__baseline.sql` | `-Psqlserver`，Flyway 自动迁移 |

::: warning 早期未合并基线的开发库须重建
合并基线前初始化的旧库记录了逐条旧版本号，直接启动会触发 Flyway 校验失败（`Migration checksum mismatch`）。

升级步骤：备份业务数据后重建空库（本地 Docker 可 `docker compose down -v && up -d`）。

随后清空 Redis 缓存，并在仓库根目录执行 `./mvnw clean` 清理 `target/` 残留再启动。
:::

### openGauss {#baseline-opengauss}

社区版 Flyway 会发送 openGauss 拒绝的 `SET ROLE`，因此须手工导入基线。

以下示例在空的 `DBCOMPATIBILITY 'PG'` 数据库中安装 `v1.1.0`。已有基线的库只执行尚未应用的增量脚本。

```bash
for f in V1__baseline.sql V18__dba_perf_indexes.sql \
         V19__tenant_audit_chain.sql; do
  gsql -d mugsun -U <用户名> \
    -f "mugsun-boot-core/src/main/resources/db/migration-og/${f}" \
    -1 -v ON_ERROR_STOP=1
done
```

部署 `main` 时，按顺序继续执行以下脚本。

1. `V20__gis_feature_digest.sql` 增加 GIS 图层摘要。
2. `V21__phase4_security_ai_hardening.sql` 更新安全与 AI 相关字段。

内置 PG 驱动连 openGauss 6.0 会触发 SCRAM 认证失败。

启动默认包时须把 `opengauss-jdbc:6.0.0` 置前，URL 仍用 `jdbc:postgresql://...`：

```bash
java -cp opengauss-jdbc-6.0.0.jar:mugsun-boot.jar \
  org.springframework.boot.loader.launch.JarLauncher --spring.flyway.enabled=false
```

## 密码学与安全基线变化

`1.0.0` 引入四项安全增强，从早期开发版升级时请一并核对：

- 字段加密全切 SM4-GCM（读侧兼容旧 ECB 与明文）；换密钥请跑 `Sm4KeyMigrationTool`（见[迁移旧数据](/boot/crypto-keys#migrate)）。
- 生产建议配置独立的 `MUGSUN_SM4_INDEX_KEY` 供 HMAC-SM3 盲索引使用，切勿与 `MUGSUN_SM4_KEY` 相同。
- 口令升级为并发有界 Argon2id（`KdfBoundedPasswordEncoder`），旧 BCrypt 下次登录自动重哈希。
- `ProdHardeningGuard` 在生产禁止 `springdoc.api-docs.enabled=true`，无 profile 启动同样拦截。

## multipart 请求白名单 {#multipart}

`multipart/form-data` 仅放行白名单路径，且须从 `Authorization` 头或同名 Cookie 传令牌。

不再接受 URL 参数令牌：

- 自定义上传接口须加入 `mugsun.security.multipart.allowed-paths` 并保留原有 7 条默认路径，否则返回 `415`。
- 路径为空、不以 `/` 开头或包含 `*`、`..`、`;`、`{`、`}` 时拒绝启动；反向代理建议限制请求体约 21MB。

完整白名单与直传规则见[multipart 请求白名单](/boot/permissions#未登录的-multipart-请求)。

## 生产默认关闭自助注册 {#register}

生产下 `register.mode` 默认 `OFF`（返回 404），仅 `dev`、`test`、`local` 默认 `OPEN`。

生产开放注册须设 `register.enabled=true` 与 `MUGSUN_OPENAPI_TRUSTED_PROXIES`，见[自助注册](/boot/configuration#自助注册)。

## 导出、导入与上传权限码 {#perm-codes}

`1.0.0` 基线已内置以下权限码并默认授给对应内置角色，新建角色须在「角色管理」手动勾选：

| 操作 | 权限码 | 说明 |
| --- | --- | --- |
| 导出用户 / 导入用户 | `sys:user:export` / `sys:user:import` | 细化用户批量导出与导入控制 |
| 上传附件 | `sys:file:upload` | 默认已授给内置 `user` 与 `admin` 角色 |
| 表单、流程写操作 | 见[权限与附件](/boot/permissions) | 默认授给各租户 `admin` 角色 |

前端直传须携带 `fileSize` 且预签名 15 分钟内有效，见[前端直传](/boot/permissions#前端直传)。

## 移除旧的数字图形验证码

`GET /auth/captcha` 已移除，登录、注册与发码均改走行为验证码换取 `captchaToken`。

请删除旧键 `mugsun.captcha.type` 与 `expire-seconds`，否则 `IMAGE` 会阻断启动。

## 同租户重复手机号

`V1__baseline.sql` 已对 `sys_user` 同租户非空有效手机号建立唯一约束。从合并基线前的旧库导回数据前，先查重并清理重复号码。

::: details 旧库手机号查重 SQL（openGauss / 达梦）
::: code-group

```sql [openGauss / PostgreSQL]
SELECT tenant_id, max('****' || right(phone, 4)) AS phone_tail, count(*) AS users,
       string_agg(id::text || ':' || username, ', ') AS id_username
FROM sys_user
WHERE is_deleted = 0 AND phone IS NOT NULL AND phone <> ''
GROUP BY tenant_id, phone
HAVING count(*) > 1;
```

```sql [达梦]
SELECT tenant_id, MAX('****' || RIGHT(phone, 4)) AS phone_tail, COUNT(*) AS users,
       LISTAGG(id || ':' || username, ', ') WITHIN GROUP (ORDER BY id) AS id_username
FROM sys_user
WHERE is_deleted = 0 AND phone IS NOT NULL AND phone <> ''
GROUP BY tenant_id, phone
HAVING COUNT(*) > 1;
```

:::
:::

## 租户编号唯一性校验 {#v11}

`V1__baseline.sql` 要求 `sys_tenant.tenant_code` 全局永不复用（含已删租户）。

导回早期旧库数据前请先排查重复编码。

::: details 旧库租户编码查重 SQL
::: code-group

```sql [PostgreSQL / 金仓 / openGauss]
SELECT tenant_code, count(*) AS tenants,
       string_agg(id::text || ':' || is_deleted, ', ') AS id_deleted
FROM sys_tenant
GROUP BY tenant_code
HAVING count(*) > 1;
```

```sql [达梦]
SELECT tenant_code, COUNT(*) AS tenants,
       LISTAGG(id || ':' || is_deleted, ', ')
         WITHIN GROUP (ORDER BY id) AS id_deleted
FROM sys_tenant
GROUP BY tenant_code
HAVING COUNT(*) > 1;
```

:::

保留在用租户，将已删除重复行的 `tenant_code` 改为未占用的 6 位编码后再导入。
:::

## 达梦：清掉失败记录

达梦 DDL 自动提交，若自定义增量迁移中途失败，Flyway 历史表会残留失败行并阻塞下次启动。先备份历史表，再按 SQL 或 CLI 清理：

::: code-group

```sql [SQL 清理]
CREATE TABLE flyway_schema_history_bak AS SELECT * FROM flyway_schema_history;
DELETE FROM flyway_schema_history WHERE "version" = '<失败版本号>' AND "success" = 0;
```

```sh [Flyway CLI]
flyway -url="jdbc:dm://<主机>:5236?schema=<模式名>" -user=<用户名> -password=<密码> repair
```

:::

::: details 升级后 3 分钟验收清单
1. 探测健康接口：`curl -s http://localhost:8080/actuator/health/readiness` 返回 `UP`。
2. 核对加密日志：检索启动日志确认 `SM4 字段加密密钥自检通过` 且无 `SM4 解密失败`。
3. 核验等保自检：用平台超管调用 `GET /system/security/compliance-report`，确认 6 项控制全为 `PASS`。
4. 核对基线状态：Flyway 核查 `V1` 成功；openGauss 核查 `sys_changelog` 版本为 `1.0.0`。
:::

## 下一步

<div class="ms-cards">

- [生产部署与上线指南](/guide/production) 拓扑规划、密钥注入、健康探针与回滚演练。
- [版本总览](/guide/upgrade/) 查看 `1.0.0` 全仓库版本矩阵与兼容说明。
- [Spring Boot 4 与 Jackson 3](/guide/upgrade/spring-boot-4) 了解序列化迁移要点。
- [安全清单](/boot/security-checklist) 升级后上线前逐项核验。

</div>
