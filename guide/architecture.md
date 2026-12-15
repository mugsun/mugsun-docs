# 架构

mugsun 的后端有单体版和微服务版。业务只写一份，部署可以是一个进程，也可以拆成多个进程。

下文的「终态」是已经定下来、代码还要往上靠的样子。还没改完的不写成已经做完。

2026-12-14 审查回写：同日两份审查清单（逻辑缺陷 99 条、打磨审计 20 条）已逐条复核处置。

代码已分批提交：boot 82105fd/b016303/d15c9f1，cloud 25c5f6c/3676de3/c053e82。

core c32e476、track 5f74951、pc af1a3f7 也是同批提交。

仍未处理的条目与残留风险列在两份审查文档的回写章节里，不写成已完成。

状态总览见[当前状态](/guide/status)。

2026-12-14 二轮回写：首轮留下的未处理项已逐条清完（boot b1aabab、cloud 9f83b43/fde84c1、pc 33458a7）。

含监控中心 CSRF 开启、内部调用逐服务密钥收口、埋点改接收时序定序、GIS 瓦片跨界与质心/极地等。

逐条终态与证据在两份审查文档的二轮回写章节。

唯一外部阻塞是百度瓦片编号，需真实 AK 抓样实测。无 AK 时上游对任意坐标都回同一占位图，已实证留档。

<ArchDiagram />

上面这张图是单体版：一个可执行 JAR，数据在 PostgreSQL 和 Redis。微服务版的进程见下一节。

## 代码写在哪

业务代码只在单体版仓库 `mugsun-boot` 里改。

同步脚本是 `scripts/sync_from_boot.py`，规则在 `scripts/sync-rules.json`。

它把类原样复制到各服务的 `src/boot`。

`AiModelService` 被放进公共层，每个服务都会注册这个 Bean。见问题清单。

`src/boot` 不要手改。网关、注册、内部调用、各服务的启动类写在 `src/main`。

| 仓库 | 负责什么 | 对外提供 |
| --- | --- | --- |
| [boot](/boot/) | 业务功能和三个可选模块。表结构由 Flyway 管理 | HTTP，默认端口 `8080` |
| [cloud](/cloud/) | 同一份业务拆成网关和多个服务 | 只对外暴露网关 `8080` |
| [pc](/pc/) | 管理后台。菜单和按钮由后端下发 | 开发时端口 `3006` |
| [track](/track/) | 浏览器埋点 SDK | npm 包 `@mugsun/track-web` |
| [core](/core/) | 统一响应、异常处理和接口加解密等公共库 | Maven 坐标 |
| [ms-ui](/uniappx/) | uni-app x 组件库，不依赖后端 | `uni_modules` 目录 |

Flyway 是随应用启动、按版本执行的建表和改表脚本。

boot 和 cloud 依赖 core。管理后台不直接依赖 core。

boot 的父工程把 core 钉在 `0.3.0`。core 仓库自己的版本号是 `0.4.0-SNAPSHOT`。

`0.4.0` 发到 Maven 中央仓库之前，boot 继续钉 `0.3.0`，不要同时挂 core 里的 starter。

## 进程和端口

单体版只有一个进程，端口 `8080`。

微服务版对外只有网关。其余端口给内网，不要映射到公网。

| 进程 | 端口 | 做什么 |
| --- | --- | --- |
| `mugsun-cloud-gateway` | 8080 | 转发、按地址挡洪水、灰度、动态路由。不解析登录令牌 |
| `mugsun-cloud-auth` | 8100 | 登录、注册、验证码、第三方登录、OAuth2、在线用户 |
| `mugsun-cloud-system` | 8101 | 账号、角色、菜单、租户、数据权限 |
| `mugsun-cloud-gis` | 8102 | 地图。可以不部署 |
| `mugsun-cloud-track` | 8103 | 埋点。可以不部署 |
| `mugsun-cloud-ai` | 8104 | 模型、对话、知识库。可以不部署 |
| `mugsun-cloud-log` | 8105 | 系统日志的查询和处理 |
| `mugsun-cloud-report` | 8106 | 报表定义和预览 |
| `mugsun-cloud-develop` | 8107 | 代码生成和在线表单 |
| `mugsun-cloud-job` | 8108 | 定时任务和 PowerJob 执行器 |
| `mugsun-cloud-resource` | 8109 | 文件存储和短信 |
| `mugsun-cloud-flow` | 8110 | 审批流 |
| `mugsun-cloud-desk` | 8111 | 通知公告和登录后的工作台 |
| `mugsun-cloud-admin` | 8200 | 实例监控。可以不部署 |

公共层 `mugsun-cloud-common` 和配置模块 `mugsun-cloud-config` 不单独占端口。

网关的 `pom.xml` 不依赖业务包，也不依赖公共层。它依赖 `mugsun-cloud-config`。

服务注册和配置用 Nacos。Nacos 是注册中心，也保存各服务的配置。

灰度是给一部分请求打标记，让它们优先落到带同样标记的实例上。

## 数据放在哪

默认部署是一个主库 `mugsun`，再加埋点库 `mugsun_track`。

编排文件是 `deploy/docker/docker-compose.yml`。

各服务的 `JDBC_URL` 指向 `mugsun`。埋点另有 `TRACK_JDBC_URL`。

大客户用同一套代码，再叠上下面这份编排。默认部署不包含它：

```bash
docker compose -f deploy/docker/docker-compose.yml -f deploy/docker/docker-compose.split-db.yml up -d
```

分库一共 10 个库。谁的表谁查，服务之间不写跨库 SQL。

| 库 | 谁用 | 里面有什么 |
| --- | --- | --- |
| `mugsun` | 系统、代码生成、定时任务 | 主库。权限和租户规则的原件在这里 |
| `mugsun_track` | 埋点 | 埋点自己的表 |
| `mugsun_log` | 日志 | 日志表 |
| `mugsun_flow` | 审批流 | 流程引擎 7 张表，见 `V1__init_flow.sql` |
| `mugsun_desk` | 工作台 | 公告和工作台自己的表 |
| `mugsun_resource` | 文件短信 | 附件、存储配置、短信配置 |
| `mugsun_report` | 报表 | 只有 `sys_report` |
| `mugsun_gis` | 地图 | 地图表，需要 PostGIS |
| `mugsun_ai` | AI | AI 表，需要 pgvector |
| `mugsun_auth` | 登录 | 见下面三张表 |

登录库的迁移脚本里是这三张表：`sys_user_oauth`、`sys_oauth_client`、`sys_oauth_log`。

第一张是第三方账号绑定。后两张是开放平台客户端和调用日志。

账号、角色不放在登录库。登录服务经 `AuthAccountPort` 向系统服务要账号。

代码生成和定时任务继续留在主库，不单独建库。

代码生成的 Mapper 只碰自己的元数据表。建表会拒绝 `sys_`、`flow_` 这类前缀，见 `DdlService`。

读表清单和执行建表，用的是这个服务连上的库。默认就是主库。

定时任务不查别的域的表。清理日志走 `LogCleanPort`，清缓存只删 Redis 里 `mugsun:` 开头的键。

表只由三套方言的 Flyway 基线创建：PostgreSQL、达梦、openGauss。启动时不要再执行建表。

现在 `HolidaySchemaRunner` 和 `RateLimitSchemaRunner` 仍会在启动时建表，和基线抢。见问题清单。

节假日表 `sys_holiday` 和限流规则表 `sys_rate_limit` 归系统服务，在主库里。

## 服务怎么互相调用

服务之间只走内网的 `/inner` 接口。网关不转发这个前缀，直接当不存在。

调用和响应都用共享密钥 `MUGSUN_INNER_SECRET` 做 HMAC-SHA256 签名。

签名覆盖这八项。少一项或被改掉，验签失败。

| 签名里有 | 请求头或内容 |
| --- | --- |
| 方法 | 固定 `POST` |
| 路径 | `/inner/...` |
| 时间 | `X-Mugsun-Inner-Timestamp` |
| 随机串 | `X-Mugsun-Inner-Nonce` |
| 调用方 | `X-Mugsun-Inner-Caller` |
| 目标服务 | 签进字符串，不单占一个头 |
| 租户 | `X-Mugsun-Inner-Tenant` |
| 请求体摘要 | 正文的 SHA-256 |

下面这些不进签名。

| 不进签名 | 原因 |
| --- | --- |
| 等待时间 `X-Mugsun-Inner-Wait` | 只限制对方查询还能跑多久 |
| 灰度标记 | 只用来挑实例 |
| 语言 `Accept-Language` | 只影响返回给用户的句子 |
| `traceparent` | 只用来把日志串起来 |

调用方白名单默认是空的。空表示签名通过以后，持有密钥的服务可以调任何一个内部接口。

必须当时知道结果的调用走同步内部接口。登录校验账号、删除租户时清理 AI 密钥，都属于这一类。

不必当时知道结果的副作用，终态是本地事务加发件箱。发件箱是和业务写在同一笔数据库事务里的待发记录，提交成功后再投递。

boot 的业务代码还没有调用发件箱。幂等守卫会先把消息记成已处理，见问题清单。

### 一次请求一个编号

一次请求在全链路只用同一个编号：32 位十六进制。

`X-Trace-Id` 和 `traceparent` 里的跟踪号是这一个数。

`traceparent` 是 W3C 规定的请求头，形如 `00-跟踪号-跨度号-标志`。跟踪号就是上面这个 32 位编号。

终态按下面做。

第一跳只认 32 位十六进制。客户端带来的别的写法丢掉，换一个新的合法编号，响应头也回这个。

内部调用的 `X-Trace-Id` 和 `traceparent` 写同一个号。

这个号收不成 32 位十六进制时，不发送 `traceparent`，也不另起一条链路。

OpenTelemetry 以后再接在这个号上，不另编一套跟踪号。

代码现在还不是这样，见问题清单。

## 权限、租户和几项防护

权限规则和租户规则的原件在系统服务所在的库里。

别的服务内存里留一份。有人改了规则，改动的实例给 Redis 里的版本换一个新值。

每个实例大约每秒看一次版本，变了就重新加载。版本没变时，离上次加载满 30 秒也再加载一次。Redis 不通时靠这 30 秒。

用户自己的权限还有一份本地缓存，默认 15 秒（`mugsun.cloud.scope.cache-ttl-ms`）。版本通知会把这份缓存清掉。

删租户时，系统服务同步调用 AI 服务的内部接口，清掉该租户的 AI 密钥。

地图对账接口 `GET /system/gis/spatial/drift` 的 SQL 不带租户。有图层权限的账号能看到其他租户的图层名。

流程定义列表不按租户过滤。表上有 `tenant_id`。任何登录用户都能看到各租户的流程名。

在线表单拿不到租户编号时，不附加租户条件。没有会话租户时，这和「查看全部」是同一个空值。

MyBatis 遇到没有租户上下文会拒绝查询。在线表单这条路不会。

埋点上报的限流和存储配额，在 Redis 连不上时放行。回放的封禁检查也放行。

监控中心不经网关，默认账号和口令都是 `mugsun`。编排默认只把端口绑在本机。

各业务服务的 `/actuator` 在请求不带转发头时不登录。能连上服务端口的人可以看环境变量，也能导出内存快照。

平台超管保存角色时，自定义数据权限语句没有过滤注释和右括号。查询时先套括号，再 AND 到原条件上。

按这个拼法，`--` 能把补上的右括号注释掉。后面的 OR 就不再受租户条件约束。持有该角色的人会走到这条语句。这条 SQL 没有实际执行过。

日志发给日志服务，不在业务请求里等它落库。

### 两种限流

业务限流和网关限流是两件事。

业务限流的规则在主库 `sys_rate_limit`，计数在 Redis。归系统服务。

四个维度由字段 `limit_type` 表示，取值见[动态限流](/boot/features/rate-limit)。

网关限流按客户端地址挡洪水，不读业务库。

网关默认用本机内存桶。只有把 `MUGSUN_GATEWAY_RATE_LIMIT_STORE` 设成 `REDIS` 并写上地址，才用共享桶。

这个变量留空等于没配，仍用内存桶。Redis 连不上时，这一次退回内存桶，网关照常启动。

### XSS、存储、短信、节假日

XSS 是入站脚本过滤。终态放在每个接受浏览器请求的服务里，默认关闭（`mugsun.security.xss.enabled=false`）。

打开以后，过滤器不跳过 `/inner`，而且排在验签后面。见问题清单。

存储和短信都进文件短信服务。单体版当前的 `main` 里已经有这些代码。

| 种类 | 已接入 |
| --- | --- |
| 存储（7） | 本地、MinIO、阿里云、腾讯云、华为云、七牛、S3 兼容 |
| 短信（6） | 阿里云、腾讯云、华为云、七牛、云片、天翼云 |

节假日以主库 `sys_holiday` 为准，用 boot 里的 `HolidayService`。

core 里另有一套 `HolidayCalendar`。`0.4.0` 发布前不要两套一起生效。

## 报表

`SysReportController` 只调用 `SystemAnalyticsPort`，自己不拼查询。

系统服务本地登记了 5 个统计：

| 键 | 含义 |
| --- | --- |
| `user_status` | 用户状态 |
| `tenant_user` | 租户用户数 |
| `dept_user` | 部门人员 |
| `role_user` | 角色授权 |
| `user_growth_7d` | 近 7 天新增用户 |

工作台概览、审批流选人、表单快照走同一组端口，由拥有那张表的服务查自己的库。

新统计由拥有那张表的服务登记。报表服务按名字汇总，不连别人的库。

禁止管理员自写 `SELECT`。代码里没有 `SqlReportDatasetProvider`。

`tenant_user` 这一项：请求级 `TenantGuardInterceptor` 已把 `/system/report` 收在平台超管路径内。

普通租户进不来。2026-12-14 下午又在控制器里加了显式平台超管门控，作纵深防御，见问题清单。

## 出故障时

日志投递同时在途默认最多 512 条。再多就丢掉，业务请求仍然当成功。丢掉的条数在 `LogDispatchExecutor` 里累计。

AI 服务不在线时，删租户会跳过密钥清理，删除本身继续。调用方看不出密钥还在。

网关配了 Redis 但连不上时，退回本机内存桶。多个网关实例各算一份洪水上限，加起来比配置的限额宽。

默认就是内存桶。两个网关实例即使 Redis 正常，只要没把存储设成 `REDIS`，也是各算一份。

系统服务还没连上时，别的服务会把数据权限规则先装成空集。表不在这份空名单里，查询就不会加上数据权限条件，直到后一次加载成功。

埋点服务自己有一批 Spring 定时任务。Redis 锁不可用时，每个实例都会执行。

5 分钟和按天汇总是覆盖写。月分区搬迁不是覆盖写，两台一起做可能插重。

日志清理在定时任务服务里既有 Spring 定时，也有 PowerJob 入口，共用同一把锁。

埋点模块里的三个 PowerJob 处理器不会跑。这个服务排除了执行器的自动配置。执行器只在定时任务服务里启动，而那边没有这三个类。

## 这里不用的做法

不用 Seata。要马上知道结果的，用同步内部调用。不必马上知道的，用上一节的发件箱。

不建设统一的 `sk-` 密钥管线。不把字段加密列进还要交付的平台能力。

代码里 AI 对外密钥前缀已经是 `sk-`。一部分字段已经用 SM4 加密。这是现状，不是待办。

报表不提供自定义 SQL。

不在启动时再建表。

网关不解析登录令牌。

OpenTelemetry 不单独产生另一个跟踪号。

## 代码和终态还差在哪

「已核对」表示读过对应代码，没有为这一行另起进程复验。「还没验证」表示没跑，或没把相关类读完。

| 核对 | 现象 | 为什么不好 | 文件 |
| --- | --- | --- | --- |
| 已核对 | 客户端传来的 `X-Trace-Id` 只要是 1 到 64 位字母、数字或连字符就沿用，不必是 32 位十六进制 | 和终态的「第一跳只认 32 位」不一致。后面的内部调用会对不上 | `mugsun-cloud-gateway` 的 `TraceIds.java`、`TraceIdFilter.java` |
| 已核对 | 内部调用发现编号不合 32 位十六进制时，另起一条新的 `traceparent` | 同一次请求在日志里裂成两段。终态是收不齐就不发这个头，也不另起 | `W3cTraceContext.java` 的 `w3cTraceId` |
| 已核对 | `HolidaySchemaRunner`、`RateLimitSchemaRunner` 启动时建表。基线里已有 `CREATE TABLE IF NOT EXISTS` | 两套机制。Runner 先建出没有唯一索引的表时，基线不会再补索引 | boot 的这两个类，以及 `V1__baseline_0_2.sql` |
| 已核对 | 报表预览把 `tenant_user` 的租户参数设成空（取全平台口径）。单体由 `TenantGuardInterceptor` 的平台专属路径门控，普通租户进不来 | 控制器本身只有登录注解，单独部署时没有这道门会敞开全平台人数；已在控制器加显式平台超管门控（2026-12-14） | `SysReportController.java` 约 247 行；`TenantGuardInterceptor.java` 第 59 行；`TenantPackageModules.java` 第 106 行 |
| 已核对 | AI 不在线时删租户只打日志并返回 | 密钥残留。终态要求这次调用必须知道清理结果 | `CloudAiSecretPurger.java` |
| 已核对 | 日志在途满了就丢，并记一条警告 | 审计可以在业务已经成功之后消失，没有发件箱可补 | `LogDispatchExecutor.java` |
| 已核对 | 网关限流默认内存桶；变量为空也是内存桶 | 多个网关实例各有一份上限 | `GatewayGuardProperties.java`、`application.yml` |
| 已核对 | boot 自己有 XSS 和节假日；core 里又有 `mugsun-starter-xss`、`mugsun-starter-holidays`。boot 钉 `0.3.0`，pom 未引用这些 starter | 两套 XSS、两套日历。过早同时挂上会各判各的 | boot 的 `pom.xml`、`XssProtectionFilter.java`、`HolidayService.java`；core 的 `HolidayCalendar.java` |
| 已核对 | 打开 XSS 后，过滤器不跳过 `/inner`，且排在验签之后 | 验签用的正文和业务读到的正文可能不再相同。默认关着，所以现在不会发生 | `XssProperties.java` 的 `skipPaths`；`InnerRequestFilter` 顺序 `-160`，XSS 顺序 `-98` |
| 已核对 | 系统服务连不上时，数据权限规则按空名单启动 | 受控表在补上规则之前不加数据权限条件。加载失败时会保留已有快照，第一次的空名单不算「已有」 | `RemoteDataScopeLookupPort.java`、`DataScopeEngine.java` |
| 已核对 | 用户权限缓存默认 15 秒，规则快照另有 30 秒兜底 | 两套时钟。文档如果只写 30 秒，会把用户权限的延迟说错 | `ScopeApiAutoConfiguration.java`、`SharedStateSyncTask.java` |
| 已核对 | 登录分库脚本是三张表，其中两张不是第三方登录绑定 | 和「三张第三方登录表」这句口径不一致。账号查询本身走 `AuthAccountPort` | `db/migration/auth/V1__init_auth.sql` |
| 已核对 | `gen.AiModelService` 被规则放进公共层，引用它的只有代码生成服务的 `GenModelingController` | 每个服务都会注册这个 Bean，只有代码生成用得到。接口 `GenAiDraftEnhancer` 留在公共层是因为 AI 服务要实现它 | `scripts/sync-rules.json`。干跑同步划分：公共层 249 个类，没有 `@Table` 或 Mapper |
| 已核对 | core 有发件箱实现，boot 的业务代码没有调用它 | 终态要的发件箱还没接上。日志走的是会丢弃的异步投递 | core 的 `mugsun-starter-tx`；boot 中无 `OutboxTemplate` |
| 已核对 | 自检脚本的服务名单已是 12 个业务服务，注释仍写「四个」 | 后面的人会按注释漏扫新服务，或以为日志和登录不在自检里 | `deploy/docker/smoke.sh`、`smoke-sweep.py` 约 182 行 |
| 已核对 | 文档站报表页要求在控制器里加 SQL；部署页写链路已经和 `traceparent` 对齐；部署页的契约模块少列了三个 | 和代码、和本页不是同一套说法。报表页和部署页这一轮改过 | 见本仓库 `boot/features/report.md`、`cloud/deploy.md` |
| 已核对 | 工作区根目录说明指向不存在的 `mugsun/CLAUDE.md` | 下一位维护者会去读一份没有的完成定义 | `/Users/wdx/opc/java/CLAUDE.md` |
| 已核对 | 登录服务的 Mapper 只有三张表。账号、客户端策略走端口，不查 `sys_user` | 和分库脚本一致。没有发现第四张业务表 | `mugsun-cloud-auth` 的 `src/boot/java` 里全部 `@Table` 和 Mapper |
| 已核对 | 代码生成只写自己的元数据表，建表拒绝系统表前缀。定时任务清理日志走端口，清缓存只动 Redis | 默认仍连主库，新建的业务表和系统表在同一个库里。这是继续共用主库的原因 | `DdlService.java`、`OnlineService.java`、`LogCleanJob.java`、`CacheEvictProcessor.java` |
| 已核对 | 内部接口全部先验签再执行。没有 Controller 挂在 `/inner` 下，启动时会拒绝 | 白名单默认空，持有密钥就能调全部内部接口。带编码的路径过滤器放行，靠没有 Controller 接住 | `InnerRequestFilter.java`、`InnerMappingGuard.java`、`InnerProperties.java` |
| 已核对 | PowerJob 执行器只在定时任务服务启动。埋点服务排除了自动配置，三个处理器不会接到任务 | 埋点汇总改由该服务自己的 `@Scheduled` 跑。Redis 锁失败时每个实例都执行 | `TrackApplication.java`、`JobApplication.java`、`TrackJobGuard.java` |
| 已核对 | 日志清理既有 Spring `@Scheduled`，也有 PowerJob 处理器，两套入口共用一把锁 | 锁失效时两套都会跑。定时在 `tick`，PowerJob 调 `cleanNow` | `LogCleanJob.java` 46–47 行；`LogCleanProcessor.java` 28–29 行 |
| 已修（2026-12-14） | 直连 `/actuator` 必须带对监控令牌头 `X-Mugsun-Monitor-Token`（`MUGSUN_MONITOR_TOKEN`，至少 32 字符），对得上才以监控身份放行；health 本身只探活、不回明细。经网关来的仍走登录校验。已废弃「没转发头就是监控中心」的判定 | 令牌由编排 `gen-secrets.sh` 生成写进密钥文件，监控中心经 `InstanceWebClientCustomizer` 带上同值。已有密钥卷不回填，见部署文档 | `MonitorAccessFilter.java`、`MonitorTokenConfiguration.java`（admin）、`mugsun-cloud-defaults.yml` 的 `mugsun.cloud.monitor.token` |
| 已核对 | 角色自定义语句原样拼进数据权限条件。保存时不拒绝 `--` 和右括号。只有平台超管能写入 | 注释能吃掉外层补上的右括号，OR 可以落到租户条件外面。持有该角色的账号会带上这段语句。没有实际执行这条 SQL | `SysRoleController.java` 181–188 行；`CustomSqlDataRule.java` 32–34 行；`DataScopeEngine.java` 58–64 行 |
| 已核对 | `GET /system/flow/definitions` 的 SQL 不读 `flow_definition.tenant_id`。接口只要登录 | 任何登录用户能看到各租户的流程名称、编码和表单路径 | `FlowService.java` 79–84 行；`FlowController.java` 52–54 行 |
| 已核对 | 在线表单用 `TenantContext.current()`。返回 null 时不附加 `tenant_id` | 没有会话租户和「查看全部」在这里是同一个空值。MyBatis 会拒绝，这条路不会 | `OnlineService.java` 139–140 行、189–191 行、204–210 行；`TenantContext.java` 74–77 行、115–120 行 |
| 已修（2026-12-14 二轮） | 采集队列满时回 503 并释放幂等键；分钟窗限流 Redis 故障仍放行（队列背压兜底）；回放/响应体存储配额与回放单会话体积记账的 Redis 故障改 503 故障关闭（SDK 可重试，防匿名写入在故障窗口无界刷存储） | 一套故障口径：记账类故障关闭、分钟窗限流放行靠队列与配额兜底 | `TrackIngestService.java`、`TrackStorageGuard.java`、`TrackReplayService.java` |
| 已修（2026-12-14） | 对账查询带当前租户条件（`l.tenant_id = ?`），只列本租户图层；平台超管「查看全部」时保留全量 | 原生 SQL 不走租户插件这一路已收口；其余空间查询读路径见 GIS 文档 | `GisFeatureStore.drift`、`GisSpatialController` |
| 已修（2026-12-14 二轮） | 非 dev 环境监控口令未配或仍是公开默认值 `mugsun` 时拒绝启动；直连实例的令牌见上一行；CSRF 已开启（Cookie 令牌仓 + 同仓生成喂给 SBA 模板、裸令牌比对；仅 POST /mcp 豁免，理由见部署文档） | 端口仍默认只绑本机；内嵌窗口靠关 X-Frame-Options（靠口令守卫与绑定地址兜住点击劫持面）；实测：登录/首页/退出全流程可用，无令牌 POST 回 403 | `SecurityConfiguration.java`（admin）、`deploy/docker/docker-compose.yml` |
| 已修（2026-12-14） | 守卫要求在业务数据库事务内调用：去重登记与业务同事务，业务失败回滚时登记一并回滚；无事务调用直接抛错 | 此前无外层事务时登记即提交、业务失败把消息误吞。守卫签名不变，新增前置校验 | `IdempotentConsumerGuard.java`；`JdbcOutboxStore` 完成更新按 worker CAS |
| 部分已核（2026-12-14） | 单库整套冒烟已按当前代码多轮实跑：构建、配置中心分发与热更新、机器号、登录/改密/验证码、埋点上报可见、跨服务调用、双 system 实例一致性、请求编号三处日志、Nacos 删重建恢复、扰序重启恢复（含 AI 库地址取配置中心值）、634 接口扫尾（584 个要登录的全部 401、公开清单与路由归属全对）逐项均有通过记录；受本机 Docker VM 内存（8GB 跑 19 个 JVM）限制，单次连贯跑完被随机超时打断过数次（每次卡在不同一步、对应服务日志均为超时无异常堆栈）。2026-12-15 已在第二台（VM 10GB）单次连贯全程跑通：单库 824 秒、分库叠加全程，退出码均为 0，物理分库 10 库隔离与 Prometheus 12/12 抓取均过。本行就此关掉（证据见状态页待 Docker 清单第 5 条） | `deploy/docker/smoke.sh`、`docker-compose.split-db.yml` |
| 已修（2026-12-14） | 分区维护任务改锁故障即跳过（`withLockFailClosed`），DETACH 与 DROP 同一事务，并扫描已脱离父表的到期孤儿月表 | 两实例同跑不再互相搬数插重；中断在两句之间下轮也能清掉孤儿 | `TrackPartitionJob.java`、`TrackJobGuard.java` |

本机 core 的 `0.4.0-SNAPSHOT` 有没有发到 Maven 中央仓库，这次没查。

## 接下来在 main 上

都在各仓库的 `main` 上改，不开分支。单测通过只说明这一步能编译。每步还要按「怎样算做完」在真实进程里看结果。

| 顺序 | 做什么 | 怎样算做完 |
| --- | --- | --- |
| 1 | 报表的 `tenant_user` 只给平台超管。普通租户不返回全平台人数 | 普通租户令牌调用预览被拒绝，或只看到本租户。平台超管仍能看到分布。要用真实请求看，不要只看单测 |
| 2 | 网关第一跳只留 32 位十六进制。内部调用收不齐时不发 `traceparent`，不另起一条 | 非法编号被换成新号，响应头和内部两个头是同一个号。至少走一次网关到某个服务 |
| 3 | 删掉两个启动建表类，表只留在三套 Flyway 基线里 | 空库只跑迁移就能建出带唯一索引的 `sys_holiday` 和 `sys_rate_limit`。启动日志里不再执行这两段 `CREATE TABLE` |
| 4 | 删租户时 AI 不在线必须让调用方知道没清成，或把清理放进可重试的发件箱 | 已做（2026-12-14）：配置层面开着 AI 时不可达/调用失败抛错中止删除、事务回滚；显式 `MUGSUN_AI_ENABLED=false` 才跳过清理。真栈验证（停 AI 删租户看报错）待 Docker 恢复后在冒烟里补 | `CloudAiSecretPurger.java`、`CloudAiModuleStatus.switchedOn()` |
| 5 | 审计日志在途满了不能只丢。接上发件箱，或让调用方看到失败 | 已做（2026-12-14，定案选补写不选业务失败）：云侧 `LogDispatchExecutor` 在途满时由调用线程同步投递同一条（业务多等一次往返、不失败），对方明确回正忙补投一次、结果不确定的失败不重投防重复；单体版未登录审计排队满时同样改同步落库。满载与补投均有自动化测试；进程在投递完成前崩溃仍可能丢失在途条目，是内存队列硬边界 | `LogDispatchExecutor.java`、`OperationLogService.java`（单体） |
| 6 | 系统服务还没就绪时，不要用空规则把数据权限放开 | 已做（2026-12-14）：接口权限与数据权限索引新增「已加载」标记，未加载时守卫拒绝已登录请求、数据引擎注入 `1 = 0`；加载器没取到快照时不覆盖索引。未登录与探活不受影响。冷启动顺序的真栈验证（先进服务后进 system）待 Docker 恢复后补 | `ApiScopeIndex.isLoaded`、`ApiScopeGuard`、`DataScopeEngine`、两个远程加载器 |
| 7 | XSS 打开时跳过 `/inner` | 已做（2026-12-14 核定补证据）：默认仍关闭；打开后 `/inner/**` 在默认跳过清单里整段不改写（正文与参数原样透传）；云侧验签过滤器排在 XSS 改写之前（-160 < -98）。三条断言均有自动化测试（boot 侧透传行为、云侧次序与默认形态） | `XssProperties`、`XssProtectionFilter`、`InnerRequestFilter.ORDER` |
| 8 | 网关若要多实例，编排里显式使用 Redis 桶。单实例才用内存桶 | 已做（2026-12-14，代码+单测；双实例真 Redis 待补）：Helm 在副本数/HPA 上限大于 1 且不是 REDIS 时拒绝渲染（此前默认 2 副本+MEMORY 静默放大上限）；Compose 单实例默认内存桶、多实例须显式 REDIS+URI（注释写明）；Redis 探测失败的降级警告带桶前缀与原因（30 秒节流）。两个限流器共用同一存储的合计配额有测试（内存替身），真 Redis 双实例待 Docker 恢复后在冒烟里补 | `RedisReactiveRateLimiter`、`templates/deployments.yaml` 校验、`docker-compose.yml` |
| 9 | `0.4.0` 发布前保持 boot 钉 `0.3.0`，不要同时启用 core 的 XSS starter 和节假日 starter | 已做（2026-12-14）：boot 钉 0.3.0 不变；两仓依赖树实测均只有 i18n/lock/mybatis/web 四个 starter（boot 走自己的 XSS 过滤器与节假日实现，未双开）；根 pom enforcer 新增冻结执行构建期拦下这两个 starter 的直接/传递引入，探针脚本负向验证全过。0.4.0 解冻时须连同测试与本行一起评审 | `mvn dependency:tree`、根 pom `freeze-starter-xss-holidays`、`scripts/check-banned-dependencies.sh` |
| 10 | 按本页再跑一遍默认单库的 14 个服务冒烟，以及分库叠加编排 | 已做（2026-12-15，在第二台 mini2 全程跑通，两次退出码均为 0）：单库 `smoke.sh` 824 秒（双实例一致性、停机切换 15 秒 1119 次访问全成功、Nacos 删重建 29 秒恢复、扰序恢复 192 秒、634 接口全量核对全绿）；分库 `smoke-split-db.sh` 全程通过（10 物理库隔离 + Prometheus 12/12 UP + PromQL 12 条时序）。过程揪出并修复两个真缺陷：监控过滤器不认 Prometheus 的 Bearer 抓取、凭据文件属主须归 nobody（证据见状态页待 Docker 清单第 5 条） | `deploy/docker/smoke.sh`、`docker-compose.split-db.yml` |

## 可选模块

地图、埋点、AI 有两层开关。打包时决定进不进 JAR，启动时还可以关掉已经打进去的模块。

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests -Pbasic,'!full'
```

| Profile | 打进 JAR 的模块 |
| --- | --- |
| `full`（默认） | core、gis、track、ai |
| `basic` | 只有 core |
| `gis-only` `track-only` `ai-only` | core 加一个可选模块 |
| `kingbase` `dameng` | 在上面的选择上追加对应 JDBC 驱动 |

`basic` 和三个只含一个可选模块的 Profile，都要同时写上 `'!full'`。

启动时把对应环境变量设为 `false` 即可关闭，不必重新打包。

三个变量是 `MUGSUN_GIS_ENABLED`、`MUGSUN_TRACK_ENABLED`、`MUGSUN_AI_ENABLED`。

关掉以后，这个模块的接口返回 404，菜单里也不再出现。角色上已有的授权还在，重新打开后恢复。

地图和 AI 还可以用系统参数 `gis.module.enabled`、`ai.module.enabled` 关闭。埋点没有系统参数，只能用环境变量。

| 取值 | 环境变量和 yml | 系统参数 |
| --- | --- | --- |
| 不设置 | 开启 | 开启 |
| 空字符串 | 启动失败 | 开启 |
| `true` / `false` | 开启 / 关闭 | 开启 / 关闭 |
| 其他值 | 启动失败 | 保存时拒绝 |

管理后台的构建变量是 `VITE_ENABLE_GIS`、`VITE_ENABLE_TRACK`、`VITE_ENABLE_AI`。

设为 `false` 后要重新构建。

## 其他仓库

管理后台 `mugsun-pc` 把请求发到 `/api`。开发时代理会去掉这个前缀，再转到后端。

令牌放在 `Authorization` 头里，不加 `Bearer`。菜单和按钮由后端下发。管理后台不保存租户规则。

埋点 SDK `mugsun-track` 在浏览器里组包，发到 `/track/collect`，用应用标识，不带登录令牌。

项目生成器 `mugsun-start` 有自己的页面和 `/api/v1`。它用来生成工程，不进单体的登录和租户。

官网 `mugsun-site` 是静态页面，不调用后端接口。

组件库 `mugsun-uniappx-ui` 只提供界面组件，不访问 mugsun 的接口。

`mugsun-app` 和 `mugsun-uniappx-sdk` 目前只有说明，没有可运行的源码。

`mugsun-core` 是公共库。boot 钉 `0.3.0`。这个仓库的版本号是 `0.4.0-SNAPSHOT`。

它另有 XSS 和节假日 starter。boot 没有引用它们。

`mugsun-skills` 是给助手用的说明，不参与运行。

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 用 Docker 在本机启动单体版。
- [微服务版概述](/cloud/) 在本机或 Docker 里启动网关和服务。
- [网关与灰度](/cloud/gateway) 看转发、限流和灰度的开关。
- [报表](/boot/features/report) 看五个已登记的统计怎么用。

</div>
