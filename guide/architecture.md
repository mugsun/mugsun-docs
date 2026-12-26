# 架构

mugsun 开源版以 `mugsun-boot` 为后端核心，打包为单个可执行 JAR，前端为 `mugsun-pc` 单页应用。

<ArchDiagram />

后端运行时只需要 PostgreSQL 和 Redis，同时也支持 MySQL 及多款国产数据库。

## 仓库分工

| 仓库 | 负责什么 | 对外提供 |
| --- | --- | --- |
| [mugsun-boot](/boot/) | 业务功能与三个可选模块，Flyway 管理表结构 | HTTP，默认端口 `8080` |
| [mugsun-pc](/pc/) | 管理后台，菜单和按钮权限由后端下发 | 开发时端口 `3006` |
| [@mugsun/track-web](/track/) | 浏览器埋点 SDK | npm 包 `@mugsun/track-web` |
| [mugsun-core](/core/) | 统一响应、异常处理和接口加解密等公共库 | Maven 坐标 `com.mugsun` |
| [ms-ui](/uniappx/) | uni-app x 组件库，不依赖后端 | [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) |
| [mugsun-start](/start/) | 项目生成器（开发中） | Spring Initializr |

`mugsun-boot` 依赖 Maven Central 上的 `mugsun-core` `1.0.0`，基于 Spring Boot 4.1。

管理后台直接通过 HTTP 调用后端接口，不依赖 `mugsun-core`。

## 数据存储与迁移

默认部署使用业务主库 `mugsun` 与独立的埋点库 `mugsun_track`，均由 Flyway 管理表结构。

主库提供六方言单基线 `V1__baseline.sql`，覆盖 PG、MySQL、openGauss、达梦、金仓与 Oracle/SQL Server。

埋点库使用独立的 `T1__baseline.sql` 基线脚本，仅部署在 PostgreSQL 上并按月分区存储事件明细。

Redis 用于会话存储、JetCache 远程缓存、分布式锁、动态限流计数与多实例 WebSocket 广播。

## 权限、租户与安全防护

账号、角色、菜单、数据权限与接口权限均由后端统一校验，前端只按后端返回的权限结果渲染界面。

多租户采用共享库表加 `tenant_id` 自动隔离，登录态与业务查询均在 MyBatis 层强制校验租户上下文。

安全与通用能力内置在 `mugsun-boot-core` 中，随主应用一起运行：

- 动态限流：按全局、IP、用户、租户四维计数，多实例共享 Redis 令牌桶并实时广播重载。
- 入站 XSS 过滤：默认关闭（`mugsun.security.xss.enabled=false`），可按需开启并用 `@XssIgnore` 豁免。
- 节假日日历：表结构由 Flyway 基线维护，通过 `HolidayService` 提供工作日判定与顺延计算。
- 报表统计：`SysReportController` 只调用已登记的数据集端口，不允许在接口或管理端提交自定义 SQL。

| 能力 | 已接入提供方 |
| --- | --- |
| 对象存储（7） | 本地、MinIO、阿里云、腾讯云、华为云、七牛、S3 兼容 |
| 短信通道（6） | 阿里云、腾讯云、华为云、七牛、云片、天翼云 |

系统内置五组只读统计数据集，供报表管理与工作台使用：

| 键 | 含义 |
| --- | --- |
| `user_status` | 用户状态分布 |
| `tenant_user` | 租户用户数（仅平台超管可见） |
| `dept_user` | 部门人员分布 |
| `role_user` | 角色授权分布 |
| `user_growth_7d` | 近 7 天新增用户 |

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
| `kingbase` `dameng` `mysql` | 在上面的选择上追加对应 JDBC 驱动 |

`basic` 和三个只含一个可选模块的 Profile，都要同时写上 `'!full'`。

启动时把对应环境变量设为 `false` 即可关闭，不必重新打包。

三个变量是 `MUGSUN_GIS_ENABLED`、`MUGSUN_TRACK_ENABLED`、`MUGSUN_AI_ENABLED`。

关掉以后，这个模块的接口返回 404，菜单里也不再出现。角色上已有的授权还在，重新打开后恢复。

地图和 AI 还可以用系统参数 `gis.module.enabled`、`ai.module.enabled` 关闭。埋点只能用环境变量。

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

令牌放在 `Authorization` 头里，不加 `Bearer`。菜单和按钮由后端下发，前端不保存租户规则。

埋点 SDK `mugsun-track` 在浏览器里组包，发到 `/track/collect`，用应用标识，不带登录令牌。

项目生成器 `mugsun-start` 有自己的页面和 `/api/v1`，用来生成工程骨架，不接入主应用的登录与租户。

官网 `mugsun-site` 是静态引导页，不调用后端接口。

组件库 `mugsun-uniappx-ui`（ms-ui）只提供跨端界面组件，不绑定后端接口。

`mugsun-core`（`1.0.0`）是公共依赖库，提供 BOM、基础工具及多套 Spring Boot 4 Starter。

`mugsun-skills` 是面向 AI 编程助手的公开工程规范技能集，不参与运行时。

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 用 Docker 在本机启动整套系统。
- [后端概述](/boot/) 了解 `mugsun-boot` 的内置模块与启动方式。
- [性能基准](/guide/benchmark) 查看五大数据库在千万级数据下的真实压测数据。
- [报表](/boot/features/report) 查看五个内置统计数据集的使用方式。

</div>
