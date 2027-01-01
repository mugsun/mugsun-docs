---
title: 生产部署与上线指南
description: mugsun 2.0.0 生产拓扑、密钥生成、JVM 与数据库调优、监控探针、备份回滚及上线检查清单。
---

# 生产部署与上线指南

把试跑环境搬到生产最容易踩的坑，几乎都集中在密钥漏配、反代断连、连接池打爆与日志不可追。

本页按 `mugsun-boot` 与 `mugsun-pc` `2.0.0` 生产源码整理出一套可直接照做的上线手册。

## 推荐生产拓扑

标准单集群架构只需四个核心组件，即可通过 Redis 发布订阅实现后端无状态水平扩展：

| 层级 | 组件 | 生产部署要点 |
| --- | --- | --- |
| 边缘与前端 | TLS 网关 + `mugsun-pc`（非 root Nginx `uid=101`） | 托管静态产物（0 `.map`/0 `eval`），`/api/` 转发后端并透传 WebSocket |
| 应用服务 | `mugsun-boot`（1 或多副本，激活 `prod`） | 开放 `8080` 内网访问，配置 40s 优雅停机（应用内 20s 收尾） |
| 关系数据库 | PostgreSQL 16 / MySQL 8 / 国产库（独立主机） | 开启严格持久化与定时备份；埋点库 `mugsun_track` 独立隔离 |
| 缓存与协调 | Redis 7（主从或哨兵，设强口令） | 承载 Sa-Token、JetCache 广播、动态限流桶与 WebSocket 推送 |
| 对象存储 | 8 类存储按需选择（MinIO/RustFS/云 OSS/本地） | 生产默认关闭本地匿名 `/file/**` 直出，私有附件走授权或预签名 |

数据库与 Redis 严禁直接映射公网端口；仅对外暴露 HTTPS 443 入口。

## 密钥生成与环境变量注入

生产环境启动必须激活 `--spring.profiles.active=prod`，切勿在仓库或镜像中写入明文密钥。

在部署机执行 `mugsun-boot` 自带脚本一次生成国密密钥对、初始口令与文件签名密钥：

```bash
# 需 OpenSSL 1.1.1+（支持 SM2），生成后设置 0600 权限且切勿提交 Git
cd mugsun-boot
./scripts/gen-keys.sh --all > /etc/mugsun/boot.env
echo "MUGSUN_SM4_INDEX_KEY=$(openssl rand -hex 32)" >> /etc/mugsun/boot.env
chmod 600 /etc/mugsun/boot.env
```

`prod` 下核心必填环境变量如下（其余邮件、短信与 PowerJob 按需追加）：

| 环境变量 | 必填 | 用途与校验规则 |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | 是 | 设为 `prod`（自动关接口文档与 mock 登录，强制 `strict-keys`） |
| `JDBC_URL` / `JDBC_USERNAME` / `JDBC_PASSWORD` | 是 | 主库连接；埋点库另配 `TRACK_JDBC_URL` 与对应账号 |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` | 是 | Redis 地址与口令；特殊字符由 JetCache 自动百分号编码 |
| `MUGSUN_INIT_PASSWORD` | 是 | `admin` 首次初始口令，缺省拒绝启动；首次登录须改密 |
| `MUGSUN_SM4_KEY` | 是 | 32 位 hex 字段主密钥，缺失或格式不合法拒绝启动 |
| `MUGSUN_SM4_INDEX_KEY` | 推荐 | 独立 HMAC-SM3 盲索引密钥，须与 `MUGSUN_SM4_KEY` 不同 |
| `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | 是 | 登录、改密与注册 SM2 传输密钥对，`prod` 缺失拒绝启动 |
| `MUGSUN_API_KEY` | 多实例必配 | 32 位 hex 接口传输密钥，多副本或无共享卷容器须统一 |
| `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | 多实例必配 | 审计哈希链 SM2 签名密钥对，多副本须保持一致 |
| `MUGSUN_FRONT_URL` | 是 | 管理后台 `https://` 完整域名，用于 OAuth 回跳与安全边界 |
| `MUGSUN_OPENAPI_TRUSTED_PROXIES` | 反代必配 | 仅填真实上游 Nginx/网关 CIDR（如 `10.0.0.10/32`），禁填 `0.0.0.0/0` |
| `MUGSUN_FILE_SIGN_SECRET` | 本地直出必配 | 至少 32 字符签名密钥，多副本须保持一致 |

::: warning 切勿单删 secrets 卷而保留数据卷
若参考 `docker-compose.full.yml` 拆分密钥卷，数据库口令仅在首次初始化写入；删掉密钥卷重建会导致口令不匹配。
:::

## Nginx 反向代理与 WebSocket / SSE 要点

`mugsun-pc` 内置非 root Nginx 镜像（`docker/nginx/default.conf.template`）已预配生产规则。

若改用自建 Nginx 或云负载均衡，请确认 `/api/` 路由包含以下关键头与超时配置：

```nginx
# 放在 http {} 块内（如 conf.d/*.conf 顶层）
map $http_upgrade $connection_upgrade {
  default upgrade;
  ''      close;
}

# 放在 server {} 块内
location /api/ {
  proxy_pass http://mugsun-boot:8080/;
  proxy_http_version 1.1;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection $connection_upgrade;
  proxy_read_timeout 300s;
  proxy_buffering off;
}
```

- `Upgrade`、`Connection` 与 `proxy_http_version 1.1` 缺一不可，否则站内信 WebSocket 无法建连。
- `proxy_buffering off` 与 `300s` 超时用于保障 AI 流式输出（SSE）与大文件流式导出不被截断。
- 外层还有网关时，须配 `MUGSUN_GATEWAY_CIDRS` 与 `MUGSUN_OPENAPI_TRUSTED_PROXIES`。

## JVM、连接池与数据库生产调优

以下基线经千万级数据 10 分钟长稳浸泡验证，详细压测依据见[性能压测基准](/guide/benchmark)：

```bash
java -Xms2g -Xmx4g \
  -XX:+UseZGC -XX:+ZGenerational \
  -Djdk.tracePinnedThreads=full \
  -jar mugsun-boot.jar --spring.profiles.active=prod
```

| 调优项 | 推荐基线 | 原因 |
| --- | --- | --- |
| 容器镜像与冷启 | `jarmode=tools` 分层展开 + JDK 25 AppCDS（`/app/app.jsa`） | `mugsun-boot` 与 `mugsun-cloud` Dockerfile 已内置，冷启耗时降约 50% |
| JVM 内存与 GC | `-Xms2g -Xmx4g`，ZGC 分代或 G1GC | 堆稳态回收，`-Djdk.tracePinnedThreads=full` 巡检零虚拟线程 Pin |
| HikariCP 连接池 | 单实例 `maximum-pool-size = 32 ~ 64` | 按 `核心数 × 2 ~ 4` 控制，严禁盲目设成 500 导致数据库雪崩 |
| 读写分离 | `@ReadOnly` + 2 秒写后主库粘滞 + `ReadReplicaHealthTracker` | 读请求分流至从库，突发停从库约 `2.41 s` 摘除且 `0` 次 HTTP 500 |
| 日志按月分区（PG） | 执行 `scripts/pg-enable-log-partitions.sql` + `LogPartitionManager` | 5 张高频日志表原生按月 RANGE 分区，清理改走毫秒级 `DROP PARTITION` |
| 数据库持久化参数 | 套用 `mugsun-boot/deploy/db-tuning/` 五库模板 | 全程严格 ACID 开启下兼顾千万级分页与索引命中 |
| 优雅停机超时 | 容器 `stop_grace_period: 40s`（数据库 60s） | 避免发版强杀正在落库或写审计链的事务 |

多数据库驱动 Profile 与 openGauss 6.0 启动命令见[信创与多数据库](/guide/xinchuang)；微服务 K8s 极简部署见[微服务部署与治理](/cloud/deploy)。

## 健康探针、日志与定期安全巡检

![服务监控页：实时展示 JVM 堆内存、线程与进程运行状态](/screenshots/features/monitor.png)

| 观测维度 | 配置或接口 | 接入要点 |
| --- | --- | --- |
| 容器与 K8s 探针 | `GET /actuator/health/liveness` 与 `/readiness` | 免登录开放；前端镜像探活走 `GET /healthz` |
| Prometheus 指标 | `GET /actuator/prometheus` | 需登录且具备 `sys:monitor:list` 权限，勿对公网裸露 |
| 结构化 JSON 日志 | `MUGSUN_LOG_FORMAT=json` | 输出 Spring Boot 4 原生 ECS JSON，自动带 `traceId`；错误日志留 90 天 |
| OTLP 链路追踪 | `MUGSUN_OTLP_ENABLED=true` 与 `MUGSUN_OTLP_ENDPOINT` | 导出 HTTP 与 `@Async` 虚拟线程 span 至 Tempo 或 OTel Collector |
| 审计链定时验真 | `GET /system/oper-log/verify`（或后台操作日志页） | 建议每日定时验真 SM3+SM2 链条，定位首条篡改主键 |
| 等保三级实时自检 | `GET /system/security/compliance-report` | 发版后校验 `ProdHardeningGuard`、Argon2id、SM4-GCM 与 TOTP 状态 |

::: details 为什么生产环境默认关闭了 mail 健康指标？
默认将 `management.health.mail.enabled` 设为 `false`，防止未配 SMTP 时健康检查报 503。

接入真实邮件服务后再按需开启。
:::

## 备份、回滚与升级流程

1. 升级前先对业务主库 `mugsun`、埋点库 `mugsun_track` 与密钥文件执行全量快照备份。
2. 新版镜像先在预发环境演练增量 Flyway 迁移与核心接口冒烟，再滚动发布生产。
3. 回滚策略优先采用「切回旧镜像 + 恢复升级前数据库快照」，避免破坏已执行的表结构变更。
4. 如需轮换 `MUGSUN_SM4_KEY`，先离线备份再按[密钥与加密](/boot/crypto-keys#migrate)运行 `Sm4KeyMigrationTool`。

## 上线前检查清单

以下清单支持直接勾选，勾选状态自动保存在当前浏览器本地，方便逐项核验：

- [ ] 已使用 `SPRING_PROFILES_ACTIVE=prod` 启动，`springdoc` 与 mock 社交登录均已关闭
- [ ] 已通过 `scripts/gen-keys.sh --all` 注入独立密钥与强初始口令，且已修改 `admin` 密码
- [ ] 已配置独立 `MUGSUN_SM4_INDEX_KEY`，且与 `MUGSUN_SM4_KEY` 不相同
- [ ] 多实例已统一 `MUGSUN_API_KEY`、审计 SM2 密钥对与 `MUGSUN_FILE_SIGN_SECRET`
- [ ] 已收紧 `MUGSUN_OPENAPI_TRUSTED_PROXIES` 与 `MUGSUN_GATEWAY_CIDRS`，禁全网段
- [ ] Nginx `/api/` 已配置 WebSocket `Upgrade`/`Connection` 与 `proxy_buffering off`
- [ ] 数据库与 Redis 仅限内网可达，已套用 `deploy/db-tuning/` 模板并配置定时备份
- [ ] 已接入 `/actuator/health/readiness`、`MUGSUN_LOG_FORMAT=json` 与定时审计链验真
- [ ] 已调用 `GET /system/security/compliance-report` 并核对[安全清单](/boot/security-checklist)全部只读自检

## 下一步

<div class="ms-cards">

- [安全清单（上线前）](/boot/security-checklist) 逐项附带可直接执行的 `curl` 只读安全自检命令。
- [配置参考](/boot/configuration) 查阅全部后端环境变量、模块开关与启动守卫清单。
- [Docker 部署（管理后台）](/pc/deploy-docker) 查看 `mugsun-pc` 非 root Nginx 与 CSP 加固配置。
- [报错速查](/guide/errors#startup) 快速排查生产启动守卫与数据库迁移拦截原因。

</div>
