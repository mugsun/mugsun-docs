---
title: 常见问题
description: 按现象 1 秒定位安装、端口冲突、多库切换、埋点隐私、多实例部署与压测复现问题。
---

# 常见问题

手头有具体报错原文时，优先使用[报错速查](/guide/errors)即时检索更快。

## 按现象 1 秒定位

| 遇到的现象 | 直接看这里 |
| --- | --- |
| 不带 `dev` 启动源码 JAR 直接退出 | [不带 dev 启动进程退出](#不带-dev-启动进程直接退出) |
| 本机 5432 或 6379 端口已被占用 | [5432 或 6379 端口被占用](#port-conflict) |
| 启动报 `Migration checksum mismatch` | [迁移校验和不一致](#checksum) |
| 后端重启后接口报「加密报文解密失败」 | [重启后加密报文解密失败](#transport-key) |
| 切到 MySQL、openGauss、达梦或金仓启动失败 | [如何切换国产数据库与 MySQL](#switch-db) |
| 新开浏览器标签页提示需要重新登录 | [为什么新开标签页要重新登录](#new-tab-login) |
| 多实例下部分用户收不到推送或附件打不开 | [多实例站内信与附件签名](#multi-instance) |
| Nginx 反代后 WebSocket 断连或 AI 流式卡顿 | [Nginx 反代 WebSocket 与 SSE 配置](#nginx-ws) |
| 生产环境需要轮换 `MUGSUN_SM4_KEY` | [生产如何轮换 SM4 主密钥](#sm4-rotate) |
| 想在本机复现压测数据或查看原始脚本 | [如何复现性能压测](#repro-bench) |

## 产品与许可

### mugsun 适合什么项目？

适合数据须留内网、需要多租户、工作流与权限体系的中后台项目，埋点、GIS 与 AI 按需开关。

详细功能边界与选型对比见[介绍](/guide/introduction)。

### MIT 许可可以免费商用吗？有没有隐藏的商业版阉割？

可以免费商用与闭源二次开发，无需付费授权；后端、管理后台、埋点 SDK、`mugsun-core` 与 `ms-ui` 核心代码全量以 MIT 开源。

管理后台界面基于 `art-design-pro`（MIT）演进，分发时须保留仓库内的 `NOTICE` 文件。

### 有可以直接体验的在线演示吗？

移动端组件库 `ms-ui` 提供[在线 H5 实时演示](/demo#ms-ui)，可在浏览器直接操作与扫码体验。

管理后台公网只读演示站已上线：<https://demo.mugsun.com>（访客账号 `demo`，密码 `MugsunDemo2026!`；写入 / 上传 / AI 接口已拦截）。如需完整读写体验，三条 Docker 命令即可在本机完整运行，见[在线演示](/demo#local)。

### `ms-ui` 的源码、组件数量与 HBuilderX 版本要求？

源码以 MIT 开源在 [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui)（`v1.1.0`），含 151 组件与 9 套模板。

151 个组件由 137 个核心组件、6 个合规组件与 8 个扩展包组成。

需 `HBuilderX 5.38+`（推荐 `5.39+`）并开启蒸汽模式；文档站全量收录 151 篇组件页，见 [ms-ui 概述](/uniappx/)。

## 启动、构建与多库切换

### 用 Docker 启动还需要本机装 JDK 或 Node 吗？

不需要。[快速开始](/guide/getting-started)中的 `docker-compose.full.yml` 默认直接拉取 GHCR 多架构预构建镜像并启动全套服务。

### 从源码启动需要本地安装 `mugsun-core` 吗？

不需要。`mugsun-core 1.0.0` 已发布到 Maven Central，构建 `mugsun-boot` 时自动下载。

仅在修改 `mugsun-core` 源码本地联调时，才需在其目录先执行 `mvn clean install -DskipTests`。

### 本机源码开发最少需要启动哪些依赖？

只需要 PostgreSQL 16 与 Redis 7，在 `mugsun-boot` 执行 `docker compose up -d` 即可拉起。

PowerJob、MinIO、外部向量库与第三方短信均按需接入，默认开发无需部署。

### `docker compose up -d` 为什么没启动后端？

两个 Compose 文件职责不同：

| 命令 | 启动范围 |
| --- | --- |
| `docker compose up -d` | 仅 PostgreSQL（5432）与 Redis（6379），用于源码本地开发 |
| `docker compose -f docker-compose.full.yml up -d` | 拉取 GHCR 预构建镜像，起后端、管理后台、PostgreSQL 与 Redis（加 `--build` 改从源码构建） |

### 5432 或 6379 端口被占用怎么办？ {#port-conflict}

Compose 与后端共享环境变量，导出新端口后两边自动生效，无需修改 yml：

```bash
export MUGSUN_DB_PORT=55432 MUGSUN_REDIS_PORT=56379
docker compose up -d
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

数据库或 Redis 在远端时，可覆盖 `MUGSUN_DB_URL` 与 `MUGSUN_REDIS_HOST` 等变量，见[配置参考](/boot/configuration)。

### 不带 `dev` 启动，进程为什么直接退出？ {#不带-dev-启动进程直接退出}

这是生产安全守卫的主动保护：不激活 `dev`/`test`/`local` 时一律按生产环境校验，缺少初始口令或 SM4/SM2 密钥立即拒绝启动。

本地调试请加 `--spring.profiles.active=dev`，常见启动报错见[报错速查](/guide/errors#startup)。

### 启动报 `Migration checksum mismatch for migration version 1`？ {#checksum}

库表由 `1.0.0` 之前的多文件旧版建立，与冻结后的单基线 `V1__baseline.sql` 校验和不一致。

| 场景 | 处理办法 |
| --- | --- |
| 本地开发库（数据可清空） | 执行 `docker compose down -v && docker compose up -d` 后重启后端 |
| 已有数据需保留 | 先自行备份导出业务数据，重建空库迁移后再导入 |

切勿直接修改迁移历史表的校验和，那样会导致基线中新增的表、字段与复合索引缺失，详见[后端升级指南](/boot/upgrade#baseline)。

### 如何切换国产数据库与 MySQL？ {#switch-db}

打包时追加目标 Profile（`-Pmysql`、`-Pdameng`、`-Pkingbase`、`-Poracle`、`-Psqlserver`）。

openGauss 6.0 须先用 `gsql` 导入基线并前置 `opengauss-jdbc:6.0.0`，见[信创与多数据库](/guide/xinchuang)。

### 只想要核心后端，不要埋点、GIS 或 AI？

支持构建期与启动期两层开关：

- 构建期裁剪：打包加 `-Pbasic,'!full'`，仅打入 `mugsun-boot-core`。
- 运行期关闭：保留完整 JAR，把对应 `MUGSUN_*_ENABLED` 环境变量设为 `false`。

详见[架构与可选模块](/guide/architecture#可选模块)。

## 管理后台与埋点

### 为什么新开一个标签页要重新登录？ {#new-tab-login}

登录令牌默认存在当前标签页的 `sessionStorage`，关闭即清除，用以降低 XSS 长期窃取令牌的风险。

语言与界面偏好等非敏感数据仍保存在 `localStorage`，见[本地开发](/pc/development#登录状态存在哪里)。

### 埋点会话回放会记录输入框里的内容吗？

不会。自动采集从不读取输入框值；`@mugsun/track-web 1.0.0` 会话回放默认开启 `maskAllInputs: true`。

所有输入框内容默认遮罩为 `***`，密码框与敏感字段始终禁止录制；页面文本遮罩等选项见[隐私与合规](/track/privacy#开启遮罩与过滤)。

### URL 里的 `token` 会被埋点上报吗？

不会原文上报。SDK 会自动把 URL 查询参数与 hash 中的 `token`、`access_token`、`code` 等敏感值脱敏为 `***`。

完整脱敏字段清单见[隐私与合规](/track/privacy#url-敏感参数)。

### `appKey` 暴露在前端代码里安全吗？

`appKey` 用于标识上报应用，属于公开标识而非密钥。服务端按 IP 限流、校验报文大小与结构，异常上报见[接入健康](/track/first-event#接入健康)。

## 部署、多实例与压测

### 后端重启后，加密接口报「加密报文解密失败」？ {#transport-key}

后端重启后更换了接口传输密钥，而未刷新的页面仍在用旧密钥加密请求。

未设 `MUGSUN_API_KEY` 时密钥保存在 `~/.mugsun/api-transport.key`，容器未挂卷或多实例部署会造成不一致。

刷新浏览器可立即恢复；生产与多实例请统一配置 `MUGSUN_API_KEY`（或挂载共享目录）。

### 多实例部署时，站内信收不到或附件链接时好时坏？ {#multi-instance}

两类高频多实例漏配排查：

| 现象 | 原因与修法 |
| --- | --- |
| 部分在线用户收不到站内信推送 | 检查 `mugsun.websocket.sender-type`，须保持默认 `redis` 走发布订阅广播 |
| 附件下载链接跨实例间歇失效 | 给全部实例配置相同的 `MUGSUN_FILE_SIGN_SECRET`（至少 32 字符） |
| 覆盖 JetCache 后配置报错 | 保留同级 `type: redis.lettuce` 与 `broadcastChannel: mugsun`，勿手写冲突 `uri` |

Redis 口令中的 `@` `:` `/` `?` `#` `%` 会自动百分号编码，无需手动转义。

### 「定时任务」页面提示调度服务连不上？

默认 Compose 未启动 PowerJob Server。如需使用调度中心，请独立部署并设 `POWERJOB_ENABLED=true`，见[定时任务](/boot/features/job)。

### 为什么登录高并发时可能返回 503？

`1.0.0` 使用并发受控 Argon2id（`KdfBoundedPasswordEncoder`），防止高并发登录耗尽虚拟线程内存，见[安全与工程质量](/guide/security)。

### Nginx 反代后，站内信 WebSocket 断连或 AI 流式输出卡住？ {#nginx-ws}

自建 Nginx 转发 `/api/` 时漏配了协议升级头或未关闭缓冲，导致 WebSocket 建连失败或 SSE 攒满才输出。

请补齐 `proxy_http_version 1.1` 与 `Upgrade`/`Connection` 头，避免建连失败。

同时设 `proxy_buffering off` 与 `proxy_read_timeout 300s`，模板见[生产部署](/guide/production)。

### Docker 非 root 容器挂载目录报 `Permission denied`？

`mugsun-pc` 镜像基于 `nginx-unprivileged`（`uid=101`），挂载宿主机目录时需提前调整属主或写权限。

使用 `docker-compose.full.yml` 时，切勿保留数据库卷却单删 secrets 卷，否则随机口令重建后无法鉴权。

### 生产环境如何安全轮换 `MUGSUN_SM4_KEY`？ {#sm4-rotate}

切勿直接改环境变量后重启，启动自检 `Sm4KeySelfCheck` 会因解不开旧密文直接拦截。

请先离线备份主库，再运行 `Sm4KeyMigrationTool` 批量重加密全部密文列，步骤见[密钥与加密](/boot/crypto-keys#migrate)。

### 开发与生产如何控制 Redis 降级或集群模式？

开发环境默认 `mugsun.redis.mode=auto`，未起 Redis 时自动回退本地缓存；生产环境始终强制依赖 Redis 并忽略降级开关。

如需在开发环境也强制连接 Redis，显式设置 `mugsun.redis.mode=redis` 即可，见[配置参考](/boot/configuration)。

### 如何复现性能压测？ {#repro-bench}

`mugsun-boot` 内置可直接运行的混合读写脚本 `k6-prod-benchmark.js` 与五库调优模板 `deploy/db-tuning/`。

完整五库三档实测数据、硬件声明与执行命令见[性能压测基准](/guide/benchmark)。
