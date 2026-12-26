# 项目生成器

[mugsun-start](https://github.com/mugsun/mugsun-start) 是 mugsun 的项目生成器（`0.1.0-SNAPSHOT`），基于 Spring Initializr。

选择工程类型和可选模块后，服务可预览目录树并生成工程压缩包。

::: warning 仍在开发中，尚未上线
`/starter.zip` 当前只输出通用 Spring Boot 骨架，尚未接入 mugsun `1.0.0` 业务模板。

`start.mugsun.com` 尚未部署。现在试用或基于 mugsun 开发，请直接克隆 `mugsun-boot` 并按[快速开始](/guide/getting-started)运行。
:::

![向导页面](/readme/start-wizard.png)

上图为向导页面在本机运行的界面，当前选项展示依赖前端内置模拟数据。

## 推荐替代方式

现在搭建 mugsun `1.0.0` 工程，直接拉取 `mugsun-boot` 仓库并用 Docker Compose 启动整套环境：

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d --build
docker compose -f docker-compose.full.yml run --rm init show
```

完整说明、端口与本地源码启动命令见[快速开始](/guide/getting-started)。

## 在本机试用生成器

想提前体验生成器源码或参与贡献，可按以下步骤在本机运行前后端。

<div class="ms-steps">

### 启动生成服务

后端位于 `server/` 目录（Spring Boot 3 + Spring Initializr），要求 JDK 21：

```bash
git clone https://github.com/mugsun/mugsun-start.git && cd mugsun-start/server
./mvnw spring-boot:run
```

服务默认监听 `8090` 端口，可通过环境变量 `MUGSUN_START_PORT` 修改。

### 下载骨架压缩包

```bash
curl -o demo.zip 'http://localhost:8090/starter.zip?type=mugsun-backend'
```

### 启动向导页面

向导页面位于 `web/` 目录（Vue 3 + Element Plus），要求 Node.js 22 和 pnpm 11：

```bash
cd mugsun-start/web
pnpm install
pnpm dev
```

打开 <http://localhost:3093> 即可预览向导界面。此时使用内置模拟数据，无需启动后端。

</div>

连接本机生成服务时，在 `web/.env.local` 写入 `VITE_API_BASE=http://localhost:8090` 并重启 `pnpm dev`。

## 支持的选项与接口

| 选项 | 当前取值 |
| --- | --- |
| 工程类型 | `mugsun-backend`（仅后端）、`mugsun-fullstack`（前后端） |
| 可选模块 | `gis`、`track`、`ai`（系统管理与认证常驻，无法剔除） |
| 数据库 | 当前仅列出 PostgreSQL |

| 接口 | 说明 |
| --- | --- |
| `GET /metadata/client` | 标准 Initializr 元数据（须带 `Accept: application/vnd.initializr.v2.2+json`） |
| `GET /api/v1/metadata` | 向导页面使用的元数据 |
| `POST /api/v1/preview` | 按所选参数返回工程目录树 |
| `GET /starter.zip`、`POST /starter.zip` | 生成并下载工程压缩包（超出并发上限返回 429 与 `Retry-After`） |

::: details 构建向导页面的环境变量
执行 `pnpm build` 时必须显式配置下面二选一，否则构建直接失败：

| 变量 | 说明 |
| --- | --- |
| `VITE_API_BASE` | 后端地址，同源部署设 `/`，跨域填完整地址 |
| `VITE_USE_MOCK` | 设为 `1` 时构建内置模拟数据的演示版，优先于 `VITE_API_BASE` |

两项变量在构建期注入产物，可在 `web/.env.production.local` 配置，修改后需重新构建。
:::

## 目前的限制

- 当前版本号为 `0.1.0-SNAPSHOT`，`/starter.zip` 仅生成通用 Spring Boot 骨架，不含 mugsun 业务代码。
- 没有线上部署站点，`start.mugsun.com` 暂不可访问。
- 尚未开放多数据库方言选择，不发布 Maven 构件、npm 包或 Docker 镜像。

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 使用 Docker Compose 启动完整的 mugsun `1.0.0`。
- [后端概述](/boot/) 了解 `mugsun-boot` 的模块结构与打包 Profile。

</div>
