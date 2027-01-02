# 配置参考

`mugsun-boot` `2.0.0` 按三层叠加配置：默认走安全闭环，环境按 profile，本机放 `application-local.yml`。

Boot 支持 **7 种数据库产品**，维护 **6 套主库 SQL 迁移体系**，适配 **4 个方言族**。[在 Mugsun Start 选型](https://start.mugsun.com)。

## 5 行最小可用配置

::: details 5 行最小可用配置参数与示例

本机已启动 PostgreSQL 且使用默认开发账号时，在启动 Boot 的终端执行以下配置。按实际情况调整库名和地址。

```bash
export SPRING_PROFILES_ACTIVE=dev
export MUGSUN_DB_HOST=localhost
export MUGSUN_DB_PORT=5432
export MUGSUN_DB_NAME=mugsun
export MUGSUN_REDIS_HOST=localhost
```

记住优先级即可快速定位任何配置项（后加载覆盖前者，环境变量与命令行参数最高）：

| 文件 | 作用 |
| --- | --- |
| `application.yml` | 公共默认值（默认关闭 API 文档与高危调试开关） |
| `application-dev.yml` / `application-prod.yml` | 对应 profile 覆盖项（`prod` 强制开启严格密钥与安全基线） |
| `config/application-local.yml` | 本机覆盖文件（不入库、排在 import 最后，可覆盖模块配置） |

未列出的细节键以 `mugsun-boot-core/src/main/resources/application*.yml` 为准。

:::

## 按场景找配置

| 场景 | 跳转章节 |
| --- | --- |
| 本机开发与无 Redis 降级 | [本地开发](#本地开发) |
| 数据库、Redis、存储与日志追踪 | [数据源与缓存](#数据源与缓存) |
| 初始口令、国密与 TOTP MFA | [安全与密钥](#安全与密钥) |
| 裁剪与开关可选模块 | [可选模块](#可选模块) |
| 允许 AI / OSS 访问内网服务 | [AI 出站白名单](#ai-出站白名单) |
| 开放用户自助注册 | [自助注册](#自助注册) |
| 行为验证码与社交登录 | [安全验证](#安全验证-行为验证码)、[社交登录](#社交登录) |
| 排查启动被拦截的原因 | [启动守卫与豁免开关](#启动守卫与豁免开关) |
| 生产部署最小环境变量 | [生产环境](#生产环境) |

## 本地开发

::: details 本地开发参数与示例

复制示例文件到 `config/application-local.yml` 后按需调整：

```bash
cp config/application-local.yml.example config/application-local.yml
```

启动工作目录须为仓库根目录，`mvn spring-boot:run` 默认激活 `dev`。

使用 `java -jar` 启动本地开发时，须显式加 `--spring.profiles.active=dev`。

| 配置项或环境变量 | 默认值 | 说明 |
| --- | --- | --- |
| `MUGSUN_DB_HOST` / `MUGSUN_DB_PORT` / `MUGSUN_DB_NAME` | `localhost` / `5432` / `mugsun` | 本地主库连接，整条连接串可用 `MUGSUN_DB_URL` 覆盖 |
| `MUGSUN_DB_USERNAME` / `MUGSUN_DB_PASSWORD` | `mugsun` / `mugsun` | 本地主库账号与口令 |
| `MUGSUN_REDIS_HOST` / `MUGSUN_REDIS_PORT` / `MUGSUN_REDIS_PASSWORD` | `localhost` / `6379` / 空 | 本地 Redis 地址与口令 |
| `mugsun.redis.mode` | `auto` | 非生产无 Redis 时自动降级内存并告警；`redis` 禁降级；`fallback` 强制降级 |

`dev` 下缺 `MUGSUN_SM4_KEY` 会自动写入本地密钥文件，详见[本地开发密钥](/boot/crypto-keys#本地开发)。

:::

## 数据源与缓存

::: details 数据源与缓存参数与示例

下表为 `prod` profile 读取的基础设施与可观测环境变量：

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `JDBC_URL` | — | 主库 JDBC 连接串（配合 `-Pmysql`、`-Pdameng`、`-Pkingbase`、`-Poracle`、`-Psqlserver`） |
| `JDBC_USERNAME` / `JDBC_PASSWORD` | — | 主库数据库账号与口令 |
| `REDIS_HOST` / `REDIS_PORT` / `REDIS_PASSWORD` / `REDIS_DB` | — / `6379` / 空 / `0` | 生产 Redis 连接（JetCache 自动合成并转义口令） |
| `FILE_STORAGE_PATH` / `FILE_DOMAIN` | `/var/lib/mugsun/files/` / — | 本地存储目录与外链域名 |
| `MUGSUN_FRONT_URL` | 生产必填（开发 `http://localhost:3006`） | 管理后台域名，用于 OAuth 回调与 WebSocket 来源校验 |
| `MUGSUN_LOG_FORMAT` | `plain` | 控制台日志格式：`plain`（文本）或 `json`（Boot 4 原生 ECS JSON） |
| `MUGSUN_LOG_PARTITION_ENABLED` | `true` | PG 日志按月分区自动探测与维护（另含 `PREBUILD_MONTHS=3`、`CRON=0 15 2 * * ?`） |
| `MUGSUN_OTLP_ENABLED` / `MUGSUN_OTLP_ENDPOINT` | `false` / `http://localhost:4318/v1/traces` | 开启后经 OTLP HTTP 导出链路追踪 Span（含虚拟线程传播） |
| `mugsun.datasource.read-replica.enabled` | `false` | 开启 `@ReadOnly` 主从分流，配 `keys`、2s `write-sticky-ms` 与 `fallback-to-primary-on-error` |
| `mugsun.websocket.sender-type` | `redis` | WebSocket 推送扇出：`redis`（多实例 Pub/Sub）或 `local`（单机） |

覆盖 `jetcache.remote.default` 时须保留 `type: redis.lettuce`。

同级还须保留 `broadcastChannel: mugsun`，切勿写入空映射。

:::

## 安全与密钥

::: details 安全与密钥参数与示例

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `MUGSUN_INIT_PASSWORD` | — | 平台 `admin` 初始口令，生产必须注入且不能为 `123456` |
| `MUGSUN_GM_ENABLED` | `true` | 国密总开关：登录口令 SM2 传输、通用摘要 SM3 |
| `MUGSUN_SM4_KEY` | 空 | SM4-GCM 字段加密密钥，非 `dev` 环境必填 |
| `MUGSUN_SM4_INDEX_KEY` | 空 | HMAC-SM3 盲索引独立密钥，生产推荐配独立 32 字节 hex |
| `MUGSUN_API_KEY` | 空 | 接口 SM4-GCM 传输密钥，未配自动持久化到 `~/.mugsun` |
| `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | 空 | SM2 传输密钥对，`prod` 下必填 |
| `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | 空 | SM2 审计签名密钥对，未配自动持久化到 `~/.mugsun` |
| `MUGSUN_HOME` | `~/.mugsun` | 自动生成密钥文件目录（`mugsun.home`） |
| `MUGSUN_STRICT_KEYS` | `false`（`prod` 为 `true`） | 缺失 `MUGSUN_SM4_KEY` 或 SM2 传输密钥对时拒绝启动 |
| `MUGSUN_TOTP_ISSUER` | `Mugsun` | RFC 6238 TOTP 双因素认证签发者名称（`mugsun.auth.totp.issuer`） |
| `MUGSUN_OPENAPI_TRUSTED_PROXIES` | 空 | 可信反向代理网段，见[客户端 IP 与可信代理](/boot/open-api#客户端-ip-与可信代理) |
| `MUGSUN_FILE_SIGN_SECRET` | 空 | 本地文件直出 HMAC 签名密钥（≥32 字符），见[本地文件访问](#本地文件访问) |

密钥格式与离线轮换见[密钥与加密](/boot/crypto-keys)。重置口令、新建租户管理员和导入用户都会各自生成随机一次性口令，首次登录强制改密。

### 关闭国密后的行为

`MUGSUN_GM_ENABLED` 对应 `mugsun.crypto.gm-enabled`。设为 `false` 后：

- 登录、改密与注册口令不再经 SM2 加密，改由 HTTPS 直接传输，管理后台运行时自动感知无需重构建。
- 通用摘要从 SM3 切到 SHA-256；审计日志签名仍使用独立 SM2 密钥不受影响。
- 口令落库仍由 `KdfBoundedPasswordEncoder` 用 **Argon2id** 存储（透明升级 BCrypt），字段仍为 SM4-GCM。

生产环境关闭国密会触发启动守卫拒绝启动，等保与密评场景务必保持开启。

:::

## 审计日志

::: details 审计日志参数与示例

| 配置项 | 默认 | 说明 |
| --- | --- | --- |
| `mugsun.audit.anonymous-max-pending` | `64` | 未登录请求操作日志最大排队数，超出丢弃并限频告警 |

已登录请求的操作日志不受匿名队列限制。多实例写入哈希链时通过链头行锁与唯一索引防分叉，无需额外配置。

:::

## 本地文件访问

开发态本地存储经 `/file/**` 提供访问，`mugsun/public/` 前缀可匿名直取。

其余私有文件须带 `GET /system/file/download/{id}` 签发的短时签名。

```yaml
mugsun:
  file:
    local-access:
      public-prefixes: [mugsun/public/]
      sign-secret: ${MUGSUN_FILE_SIGN_SECRET:}
      expire-seconds: 300
```

`prod` 默认关闭 `/file/**` 直出，私有附件统一走授权流式或预签名下载。

若在生产手动开启直出，必须注入至少 32 字符的 `MUGSUN_FILE_SIGN_SECRET`。

直出响应默认附加 `X-Content-Type-Options: nosniff`，对 HTML、SVG、PDF 强制下载。

HTML 与 SVG 另附 `Content-Security-Policy: sandbox`。

## 全局入站 XSS 防护

全局入站 XSS 过滤默认关闭，避免改写普通纯文本；富文本列已由 `RichTextSanitizer` 单独净化。需要服务端统一拦截时可开启：

```yaml
mugsun:
  security:
    xss:
      enabled: ${MUGSUN_XSS_ENABLED:false}
      mode: ${MUGSUN_XSS_MODE:clean}   # clean | escape | reject
```

过滤器同时覆盖 Query、表单与 JSON 请求体，不改动全局 Jackson 3 `JsonMapper`。

单个接口需接收原文时，可标注 `@XssIgnore` 放行。

## 操作日志排除

所有写接口（`POST`、`PUT`、`DELETE`、`PATCH`）自动记录「自动留痕」并写入审计链。高频浏览器上报接口默认排除：

```yaml
mugsun:
  oper-log:
    exclude-paths:
      - /track/collect
      - /track/replay
      - /track/api-body
      - /csp-report
```

配置此列表会整体替换默认值，新增路径时请保留原有四项；显式标注 `@OperationLog` 的接口不受排除影响。

## 可选模块

::: details 可选模块参数与示例

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `MUGSUN_GIS_ENABLED` | `true` | GIS 模块开关 |
| `MUGSUN_TRACK_ENABLED` | `true` | 埋点分析模块开关 |
| `MUGSUN_AI_ENABLED` | `true` | AI 模块开关（含 Spring AI 与 `/api/mcp`） |
| `POWERJOB_ENABLED` | `false` | PowerJob Worker，开启时同步配置 `POWERJOB_SERVER` |
| `MUGSUN_IP2REGION_ENABLED` | `false` | 离线 IP 归属地解析，见 [IP 归属地](#ip-归属地) |

三个业务模块变量仅接受 `true` 或 `false`（不区分大小写且无空格），非法值直接阻断启动，详见[可选模块](/guide/architecture#可选模块)。

:::

## 知识库资料上传上限

知识库单份文档默认上限 20MB、最多切 5000 段，支持 `pdf`、`docx` 与 `pptx`。

文档由 Apache Tika 解析并校验文件头，不做 OCR：

```yaml
mugsun:
  ai:
    kb:
      max-upload-bytes: 20971520
      max-segments-per-asset: 5000
    spring-ai:
      timeout: 5m   # ChatClient.Builder 调用超时（单次或流式相邻片段）
```

业务代码通过 `ChatClient.Builder` 调用大模型时，模型地址与密钥仍来自「大模型配置」，`spring.ai.*` 配置不生效。

## AI 出站白名单

模型调用、知识库抓取、渠道 Webhook、MCP 远程调用与工作流 HTTP 节点均过 `OutboundUrlValidator`。

默认拦截全部内网、回环与云元数据地址。

需要连接本地 Ollama、内网模型或内网 MinIO / RustFS 时，分别配置出站白名单：

```yaml
mugsun:
  ai:
    outbound:
      allow-hosts: [localhost, ollama.internal]
      allowed-ports: [80, 443]
  oss:
    outbound:
      allow-hosts: [minio.internal, rustfs.internal]
```

::: details 白名单规则与禁访网段说明
- 仅限在平台配置文件中设定，租户无法自助放行内网；支持精确主机名或 `*.example.com` 通配（不含裸域）。
- 仅允许 `http`/`https`，连接前二次解析 DNS 防 DNS rebinding，且不自动跟随 3xx 重定向。
- 禁止私网、回环、链路本地、CGNAT 与 IPv6 映射内网段。
- 云元数据地址（`169.254.0.0/16`、`100.100.100.200`、`fd00:ec2::254`）即使命中白名单也拒绝。
- 工作流 HTTP 节点不读取 `allow-hosts`，一律禁止访问内网。
:::

## 自助注册

::: details 自助注册参数与示例

| 配置项 | 取值与默认 | 说明 |
| --- | --- | --- |
| `mugsun.auth.register.mode` | `OFF` / `OPEN` / `APPROVAL`（生产默认 `OFF`，开发默认 `OPEN`） | `APPROVAL` 为预留值，设为它拒绝启动 |
| `mugsun.auth.register.enabled` | `true` / `false`（简写） | 与 `mode` 含义冲突时拒绝启动 |
| `mugsun.auth.register.rate-limit.per-ip` | `10` | 单 IP 窗口内最大注册请求数 |
| `mugsun.auth.register.rate-limit.per-account` | `5` | 单账号或手机号窗口内最大注册数 |
| `mugsun.auth.register.rate-limit.window-seconds` | `3600` | 限流时间窗口（秒） |

关闭时 `POST /auth/register` 返回 404，前端按 `registerMode` 自动隐藏入口。

部署在反向代理后必须配置 `MUGSUN_OPENAPI_TRUSTED_PROXIES`。

注册赋予的角色由参数 `security.register.register-role-code` 决定（基线默认 `user`）。

:::

## 安全验证（行为验证码）

::: details 安全验证（行为验证码）参数与示例

登录、注册、忘记密码与发送短信验证码默认启用内置五题型行为验证码，常用配置如下，完整说明见[行为验证码](/boot/captcha)：

| 配置项 | 默认 | 说明 |
| --- | --- | --- |
| `mugsun.captcha.enabled` | `true` | 全局行为验证码开关 |
| `mugsun.captcha.store` | `redis` | `memory` 仅限单机开发，`prod` 下启动失败 |
| `mugsun.captcha.default-types` | 五题型全开 | 租户未单独设定时随机抽题的范围 |

:::

## 社交登录

基于 JustAuth 支持 `github`、`gitee`、`qq` 与 `wechat_open` 四种来源。

同时填写 `client-id` 与 `client-secret` 后会自动出现在登录页：

```yaml
mugsun:
  social:
    enabled: true
    type:
      github:
        client-id: <应用 ID>
        client-secret: <应用密钥>
        redirect-uri: <第三方登记的回调地址>
        scopes: []
```

管理后台须先登录再绑定，移动端 `clientType=app` 支持自动建号；`mock` 在 `prod` 下强制关闭。

## IP 归属地

::: details IP 归属地参数与示例

登录日志的离线 IP 归属地默认关闭。

开启前先从 `lionsoul2014/ip2region` 下载 `ip2region_v4.xdb` 放至服务器本地目录：

| 配置项 | 环境变量 | 默认 | 说明 |
| --- | --- | --- | --- |
| `mugsun.ip2region.enabled` | `MUGSUN_IP2REGION_ENABLED` | `false` | 启用 IPv4 离线归属地解析 |
| `mugsun.ip2region.xdb-path` | `MUGSUN_IP2REGION_XDB_PATH` | 空 | 服务器上 `ip2region_v4.xdb` 的绝对路径 |

文件缺失或损坏时仅记错误日志并停用解析，不阻塞应用启动。

:::

## 单号与默认 Schema

::: details 单号与默认 Schema参数与示例

| 配置项 | 默认 | 说明 |
| --- | --- | --- |
| `mugsun.serial-number.provider` | `redis` | 单号引擎：`redis`（原子自增、多实例共用同 Redis）或 `db`（行锁） |
| `mugsun.db.default-schema` | 空 | 为金仓、openGauss、PostgreSQL 业务表统一指定独立 schema（`track_*` 除外） |

:::

## 启动守卫与豁免开关

::: details 启动守卫与豁免开关参数与示例

生产环境检测到高危配置时，启动阶段 fail-fast 直接拒绝启动。

### 怎么判定是不是生产

仅依据显式 `spring.profiles.active`（去空白转小写）：

- 仅当非空、含 `dev`/`test`/`local`，且不含 `prod`/`production`/`prd`/`staging` 时算非生产。
- 未配置任何 profile，或仅设置 `spring.profiles.default=dev`，一律按生产环境拦截。

### 会拒绝启动的配置

| 配置项 | 触发拦截条件 | 豁免开关 |
| --- | --- | --- |
| `mugsun.security.init-password` | 未注入、为空或等于 `123456` | 无（`InitPasswordHardeningGuard`） |
| `springdoc.api-docs.enabled` | 生产下显式设为 `true` | 无（`ProdHardeningGuard`） |
| `mugsun.lab.seed-fronttest` | 设为 `true`（会创建弱口令联调账号） | 无（`LabSeedProdGuard`） |
| `mugsun.open-api.sign-required` | 设为 `false` | `mugsun.open-api.i-understand-unsigned-requests-are-insecure=true` |
| `mugsun.crypto.gm-enabled` | 设为 `false` | `mugsun.crypto.i-understand-plaintext-passwords-rely-on-tls=true` |

关闭国密并启用豁免后，`PlaintextPasswordTlsGate` 仍强制登录、注册、改密走 HTTPS。

反代场景需传 `X-Forwarded-Proto` 并配 `server.forward-headers-strategy=native`。

:::

## 生产环境

激活 `prod` 会自动关闭接口文档与 mock 社交登录，并开启 `strict-keys` 与验证码 UA 绑定。最小启动示例：

```bash
export SPRING_PROFILES_ACTIVE=prod
export JDBC_URL=jdbc:postgresql://db:5432/mugsun
export JDBC_USERNAME=mugsun JDBC_PASSWORD='<数据库口令>'
export REDIS_HOST=redis MUGSUN_FRONT_URL=https://admin.example.com
export MUGSUN_INIT_PASSWORD='<初始 admin 口令>'
export MUGSUN_SM4_KEY='<32 位 hex 密钥>'
export MUGSUN_SM4_INDEX_KEY='<64 位 hex 独立盲索引密钥>'
export MUGSUN_SM2_PRIVATE_KEY='<64 位 hex 私钥>'
export MUGSUN_SM2_PUBLIC_KEY='<130 位 hex 公钥>'
# 容器不挂卷或多实例部署时同步固定以下两类密钥
export MUGSUN_API_KEY='<32 位 hex 密钥>'
export MUGSUN_SIGN_PRIVATE_KEY='<64 位 hex 私钥>'
export MUGSUN_SIGN_PUBLIC_KEY='<130 位 hex 公钥>'
java -jar mugsun-boot.jar
```

全部国密密钥可用仓库的 `scripts/gen-keys.sh` 一次生成，详见[生成密钥](/boot/crypto-keys#生成密钥)。

## 下一步

<div class="ms-cards">

- [密钥与加密](/boot/crypto-keys) 查看五类密钥格式、SM4-GCM 与离线迁移。
- [行为验证码](/boot/captcha) 调整题型、限流、错误码与私有素材。
- [安全清单](/boot/security-checklist) 上线前逐项核对配置与等保三级自检接口。

</div>
