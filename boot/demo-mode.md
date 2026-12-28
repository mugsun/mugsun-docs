# 只读演示模式

只读演示模式用于对外公开只读体验站：访客可以登录并浏览页面，但无法修改任何业务数据。

防护分两层：应用层拦截所有非白名单写请求，数据库层切换为最小权限账号，即使绕过应用层也会被数据库拒绝。

::: warning 仅支持 PostgreSQL
当前只读演示模式仅面向 PostgreSQL，其余数据库方言暂不开启。本机完整启动请看[在线演示](/demo)。
:::

## 准备账号与示例数据 {#prepare}

开启只读模式后无法建号、改密或造数，务必先在普通模式下完成准备：

1. 按[快速开始](/guide/getting-started)启动，用 `admin` 登录并改掉初始口令。
2. 新建访客演示账号并仅授予查看类权限。
3. 用访客账号登录一次并改成公开口令（跳过会导致演示站无法过首次改密拦截）。
4. 保持 `security.password.expire-days` 为 `0`，录入需要展示的数据。

## 一键公开演示站部署套件 {#turnkey-deploy}

面向 `demo.mugsun.com` 的 `deploy/demo/` 套件拉取 GHCR `1.0.0` 镜像，免本地编译。

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
./deploy/demo/deploy-demo.sh --domain demo.mugsun.com
```

- 内置 `Caddyfile` 自动签发 HTTPS 与安全响应头，并在边缘剥离伪造 `X-Forwarded-For`。
- 最低规格 `2 vCPU / 4 GB RAM`（推荐 `4 vCPU / 8 GB RAM`）；支持 `--local` 无域名本机冒烟。
- 在仓库外生成 `0600` 权限的 `~/.mugsun-demo.env` 与三组 32 位随机低权限数据库口令，重复执行幂等。
- 执行 `./deploy/demo/reset-demo.sh` 完整重置（加 `--soft` 仅清日志与 Redis DB 4）。

## Docker 一键部署 {#docker}

`docker-compose.demo.yml` 叠加在 `docker-compose.full.yml` 之上运行，共享同一数据卷。

<div class="ms-steps">

### 生成三个低权限数据库口令

口令仅允许字母数字且不少于 16 位，环境文件保存在仓库外部避免误提交：

```bash
umask 077
for name in RO LOG TRACK; do
  echo "MUGSUN_DEMO_${name}_DB_PASSWORD=$(openssl rand -hex 16)"
done > ~/mugsun-demo.env
echo "MUGSUN_DEMO_FRONT_URL=https://demo.example.com" >> ~/mugsun-demo.env
```

### 叠加启动

```bash
docker compose --env-file ~/mugsun-demo.env \
  -f docker-compose.full.yml -f docker-compose.demo.yml up -d
```

默认拉取 GHCR 预构建镜像；需要从源码重建时追加 `--build`。

</div>

编排按序执行四阶段：`boot-migrate`（迁移退出）→ `demo-accounts`（建低权账号）→ `boot` → `pc`。

管理后台容器默认开启拦截模式 CSP，违规报告发往 `/api/csp-report`。

端口默认仅监听 `127.0.0.1:8088`，对外开放前在前方配置 HTTPS 反代，见[真实 IP 和反向代理](#real-ip)。

## 手工部署 {#manual}

<div class="ms-steps">

### 属主账号迁移

```bash
java -jar mugsun-boot-server/target/mugsun-boot.jar \
  --spring.profiles.active=prod --mugsun.demo.migrate-only=true
```

### 创建三个低权限数据库账号

替换 `docs/demo/sql/demo-accounts.sql` 中的口令、库名与属主占位符。

随后由数据库超级用户执行该脚本。

### 使用低权限账号启动

依次注入三组低权限账号的环境变量：

| 环境变量 | 对应账号 |
| --- | --- |
| `JDBC_USERNAME` / `JDBC_PASSWORD` | 业务只读账号 `mugsun_demo_ro` |
| `TRACK_JDBC_USERNAME` / `TRACK_JDBC_PASSWORD` | 埋点账号 `mugsun_demo_track` |
| `MUGSUN_DEMO_LOG_DB_PASSWORD` | 日志账号 `mugsun_demo_log` |

```bash
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=prod,demo
```

</div>

演示模式本身不执行迁移，启动时核对双库迁移版本，不一致直接拒绝启动。

## 请求放行策略与错误码 {#requests}

| 请求类别 | 策略 |
| --- | --- |
| `GET`、`HEAD`、`OPTIONS` | 放行（导出、下载、SSE 限制并发数） |
| 登录、退出、行为验证码、`POST /system/track/ask` | 放行并按 IP 限流 |
| `POST /csp-report` | 匿名放行、按 IP 限流，清洗后写入独立日志文件 |
| 埋点上报 `/track/collect`、`/track/replay`、`/track/api-body` | 默认拒绝，按需开启（见[埋点采集](#track-collect)） |
| `/open/**`、`/oauth2/**`、`/v1/**`、`/api/mcp`、`/system/ai/**`、`/system/crypto/**`、`/auth/social/**` | 全部拒绝（仅 `GET /auth/social/sources` 例外） |
| 其余写请求与方法覆写头（`X-HTTP-Method-Override`、`_method`） | 一律拒绝 |
| WebSocket | 仅接收服务端推送，除心跳外丢弃客户端消息 |

### 拒绝时的响应码 {#responses}

| HTTP 状态码 | `errorCode` | 触发场景 |
| --- | --- | --- |
| `403` | `DEMO_READONLY` | 写请求被拦，`msg` 为「演示环境只读」 |
| `429` | `DEMO_RATE_LIMITED` | 登录、埋点上报或 CSP 报告超单 IP 频率 |
| `429` | `DEMO_BUSY` | 导出、下载或 SSE 并发数达上限 |
| `503` | `DEMO_CAPACITY` | 埋点库达容量上限暂停采集 |

部署完成后可用两条命令验证只读拦截生效（查询返回 `200`，任意写接口返回 `403` 与 `DEMO_READONLY`）：

```bash
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8088/api/ping
curl -s -w '\n%{http_code}\n' -X POST http://127.0.0.1:8088/api/system/user/submit \
  -H "Authorization: $VISITOR_TOKEN" -H 'Content-Type: application/json' -d '{}'
```

### 可调限流与并发上限 {#request-limits}

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `MUGSUN_DEMO_LOGIN_PER_IP_PER_MINUTE` | `20` | 单 IP 每分钟登录次数 |
| `MUGSUN_DEMO_CSP_PER_IP_PER_MINUTE` | `30` | 单 IP 每分钟 CSP 违规报告数 |
| `MUGSUN_DEMO_TRACK_PER_IP_PER_MINUTE` | `120` | 单 IP 每分钟埋点上报数 |
| `MUGSUN_DEMO_HEAVY_CONCURRENCY` | `2` | 单实例导出、下载、SSE 并发上限 |
| `MUGSUN_DEMO_WS_ALLOWED_ORIGINS` | 管理后台地址 | 允许发起 WebSocket 握手的来源 |

## 数据库账号与仍会写入的数据 {#accounts}

| 账号 | 最小权限 | 用途 |
| --- | --- | --- |
| `mugsun_demo_ro` | 业务库全表 `SELECT` | 所有业务查询 |
| `mugsun_demo_log` | 五张日志表 `INSERT`、操作日志与链头表 `SELECT`、链头表 `update_time` `UPDATE` | 写入运行与审计日志（须连主库） |
| `mugsun_demo_track` | 埋点库全表 `SELECT` 与 `INSERT` | 埋点查询与只插不改采集 |

### 仍会写入的数据 {#writes}

| 数据 | 存储位置 | 说明 |
| --- | --- | --- |
| 登录、接口、错误与操作日志 | 业务库（`mugsun_demo_log`） | 失败仅打 WARN，不阻塞请求 |
| 会话令牌、验证码、登录锁与 IP 限流 | Redis（默认 4 号库，`MUGSUN_DEMO_REDIS_DB` 可改） | 强依赖 Redis |
| 埋点事件 | 埋点库（`mugsun_demo_track`） | 开启采集后仅追加不更新 |

### 被关掉的功能 {#disabled}

写库类启动与定时任务、二次验证、短信邮件站内信发送、第三方社交登录以及 AI 模型与 MCP 接口均自动停用。

### 已知限制 {#limits}

- 埋点账号无 `UPDATE` 权限，会话统计仅按首批上报计算。
- Redis 不可用时限流与登录都会失效；匿名埋点采集存在脏数据与存储型 XSS 风险。

## 真实 IP 和反向代理 {#real-ip}

演示模式默认仅信任本机回环传来的 `X-Forwarded-For`；Compose 编排已配置信任管理后台容器 IP `172.30.88.10`。

自建反代须把真实网段填入 `MUGSUN_OPENAPI_TRUSTED_PROXIES`，切勿放宽为整段内网。

前层另有网关时同步配 `MUGSUN_GATEWAY_CIDRS`，见[Docker 部署](/pc/deploy-docker#gateway)。

## 埋点采集 {#track-collect}

默认关闭访客埋点上报；需要开启时设 `MUGSUN_DEMO_TRACK_COLLECT=true`，后端每 5 分钟检查一次埋点库大小：

| 环境变量 | 默认值 | 超过阈值后的行为 |
| --- | --- | --- |
| `MUGSUN_DEMO_TRACK_WARN_MB` | `2048` | 输出 WARN 告警 |
| `MUGSUN_DEMO_TRACK_MAX_MB` | `4096` | 上报接口返回 `503`（`DEMO_CAPACITY`），空间释放后自动恢复 |

## 连接数与升级 {#connections}

三个演示连接池默认上限合计 13，按 `max_connections=30` 预留了迁移与备份余量。

可调环境变量：`MUGSUN_DEMO_DB_POOL_MAX=5`、`LOG_POOL_MAX=4`、`TRACK_POOL_MAX=4`。

### 升级 {#upgrade}

升级时先用属主账号跑 `migrate-only=true`（直连 PG 或 PgBouncer session 模式）。

若不停演示站，可在迁移命令临时调小连接池：

```bash
java -jar mugsun-boot-server/target/mugsun-boot.jar \
  --spring.profiles.active=prod --mugsun.demo.migrate-only=true \
  --mybatis-flex.datasource.primary.maximum-pool-size=4 \
  --mybatis-flex.datasource.track.maximum-pool-size=3
```

## 访问日志留存 {#access-log}

演示模式每日 gzip 滚动 `mugsun-boot-access.log`，默认留存 200 天且不少于 180 天。

日志只记路由模板、IP、状态码、耗时、用户 ID 与 `traceId`，不记查询串与请求体。

| 环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `MUGSUN_DEMO_ACCESS_LOG_PATH` | 日志目录 | 挂载持久卷（Compose 已挂 `boot-logs`），属主 uid `10001` |
| `MUGSUN_DEMO_ACCESS_LOG_MAX_HISTORY` | `200` | 留存天数（低于 180 自动钳位到 180 并告警） |
| `MUGSUN_DEMO_ACCESS_LOG_MIN_FREE_SPACE` | `10GB` | 每小时巡检可用磁盘，低于阈值发 WARN |

::: details 存储权限、磁盘估算与异步写入参数
#### 存放位置与权限 {#access-log-storage}
目录权限 `0750`、文件 `0640`，仅限运维与合规人员读取，建议每周异地备份且到期即删。

#### 磁盘容量参考 {#access-log-disk}
单行约 200B（压缩后约 20B）：日均 100 万请求 200 天约 4GB，500 万请求约 20GB。

请按峰值留一倍余量，满盘前扩容，勿删除不满 180 天的文件。

#### 异步写入队列 {#access-log-async}
`offer-timeout-ms` 默认 `50`，`drop-warn-interval-ms` 默认 `60000`。

丢弃行数写入指标 `mugsun.demo.access_log.dropped`。
:::

## 尚未内置的功能 {#todo}

部署面向公网的演示站前，请按需自行补充：每日定时重置示例数据、敏感词过滤、匿名内容转义以及前端只读弹窗提示。

## 下一步

<div class="ms-cards">

- [在线演示](/demo) 本机 Docker 一键启动与移动端 `ms-ui` 实时交互预览。
- [安全清单](/boot/security-checklist) 上线前逐项执行只读检查。
- [Docker 部署](/pc/deploy-docker) 配置管理后台网关与可信网段。
- [内容安全策略（CSP）](/pc/csp) 了解演示站拦截模式 CSP 细节。

</div>
