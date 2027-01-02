---
title: 快速开始
description: 用 Git 和 Docker Compose 在本机启动 mugsun 2.0.0，或从源码开发第一个业务模块。
---

# 快速开始

准备 **Git + Docker Compose**（v2.17+）。约 5 分钟即可在本机启动后端、管理后台、数据库和 Redis。

<div class="ms-steps">

### 克隆并启动整套环境

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml -f docker-compose.cn.yml up -d --build
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d
```

:::

默认拉取 GHCR 多架构预构建镜像，免本地编译；改源码后可加 `--build` 重新构建。

看到 `docker compose -f docker-compose.full.yml ps` 全为 `Up (healthy)` 即完成启动。

### 获取随机初始口令

```bash
docker compose -f docker-compose.full.yml run --rm init show
```

终端会打印 `admin` 账号的随机口令与访问地址 `http://127.0.0.1:8088`。

### 登录管理后台

浏览器打开 <http://127.0.0.1:8088>，用 `admin` 与上一步口令登录并按提示完成首次改密。

![登录后看到的工作台](/screenshots/pc-workbench.png)

</div>

::: warning 仅用于本机快速运行
正式上线请按[生产部署与上线](/guide/production)注入独立密钥与反代规则，并核对[安全清单](/boot/security-checklist)。
:::

| 常见调整 | 操作方式 |
| --- | --- |
| 换端口或局域网访问 | 设 `MUGSUN_HTTP_PORT`（默认 `8088`）与 `MUGSUN_HTTP_BIND=0.0.0.0` |
| 改时区 | 设置 `MUGSUN_TZ`，再用原来的 Compose 命令启动，保留数据卷 |
| 切换 MySQL 或国产库 | 按[信创与多数据库](/guide/xinchuang)追加对应 Maven Profile |
| 先看移动端组件效果 | 直接打开[在线演示](/demo#ms-ui)实时交互，无需装任何工具 |

::: details 危险操作：重置本地数据库并删除数据卷

**仅当你确定要清空本机数据且已备份时执行。** 这会停止服务并删除项目数据卷，改时区无需执行。

在 `mugsun-boot` 根目录执行，之后可重新运行上方的启动命令。

```bash
docker compose -f docker-compose.full.yml down -v
```

:::

::: details 启动卡住？先查这三项
- 国内拉取慢或超时：`daemon.json` 无法加速 `ghcr.io`，请按[国内网络加速](#cn-mirrors)配置。
- 本机 5432 / 6379 被占用：先导出 `MUGSUN_DB_PORT=55432 MUGSUN_REDIS_PORT=56379` 再启动。
- 源码 JAR 缺 `dev` 直接退出：生产守卫会拦截空密钥，详情见[报错速查](/guide/errors#startup)。
:::

## 国内网络加速 {#cn-mirrors}

按需选择。前两项在 `mugsun-boot` 根目录执行，第三项在前端项目中执行。

::: details Docker · 在 mugsun-boot 根目录构建

注意：Docker `daemon.json` 的 `registry-mirrors` 仅加速 Docker Hub，无法加速 `ghcr.io`。

使用 ACR 镜像前请确认组织镜像已推送公开；否则可直接叠加 `docker-compose.cn.yml` 本地构建。

```bash
docker compose -f docker-compose.full.yml -f docker-compose.cn.yml up -d --build
# 若组织阿里云 ACR 镜像已推送并公开，也可按需直接拉取：
# export MUGSUN_PG_IMAGE=registry.cn-beijing.aliyuncs.com/mugsun/postgis-pgvector:16-3.4
```

:::

::: details Maven · 在 mugsun-boot 根目录配置 Wrapper

已有 `~/.m2/settings.xml` 时请手动合并镜像配置。下面的命令会保留已有文件。

```bash
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
mkdir -p ~/.m2
cp -n .mvn/settings-cn.xml.example ~/.m2/settings.xml
```

:::

::: details pnpm · 在 mugsun-pc 根目录配置依赖和 Playwright

```bash
pnpm config set registry https://registry.npmmirror.com
export PLAYWRIGHT_DOWNLOAD_HOST=https://npmmirror.com/mirrors/playwright
```

:::

## 从源码启动 {#本地开发}

在运行 Compose 的终端先[设置数据库、Redis 和初始管理员口令](/guide/ai-workflow#boot)。后端也要在同一终端启动。

准备环境：JDK 25、Maven 3.9+、Docker、Node.js 22.13+ 与 pnpm 11.11+。

<div class="ms-steps">

### 启动依赖与后端

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
export MVNW_REPOURL=https://maven.aliyun.com/repository/public
MUGSUN_PG_IMAGE=registry.cn-beijing.aliyuncs.com/mugsun/postgis-pgvector:16-3.4 docker compose up -d --wait
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose up -d --wait
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

:::

执行 `curl http://localhost:8080/ping`，看到 `"code":200` 与 `mugsun-boot 运行中` 即成功。

### 启动管理后台 {#2-启动管理台}

::: code-group

```bash [Gitee（国内推荐）]
cd .. && git clone https://gitee.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm config set registry https://registry.npmmirror.com
pnpm install && pnpm dev
```

```bash [GitHub]
cd .. && git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install && pnpm dev
```

:::

打开 <http://localhost:3006>，用 `admin` 和上一步设置的口令登录。

### 上报第一条埋点

在「埋点分析 → 接入管理」新建应用获取 `appKey`，在业务页面安装并触发首条事件：

::: code-group

```bash [pnpm]
pnpm add @mugsun/track-web
```

```bash [npm]
npm install @mugsun/track-web
```

:::

```ts
import { createTracker } from '@mugsun/track-web'

const tracker = createTracker({
  endpoint: 'http://localhost:8080',
  appKey: '<你的 appKey>',
})
tracker.track('hello_mugsun')
```

</div>

## 10 分钟写出你的第一个业务模块

<div class="ms-cards">

- [第一个接口](/boot/tutorial/first-api) 在后端写一个 `GET /hello` 并带令牌跑通联调。
- [第一个 CRUD](/boot/tutorial/first-crud) 建表、写接口、挂权限码，完整跑通增删改查。
- [报错速查](/guide/errors) 遇到状态码或启动守卫报错，2 秒定位原因与修法。
- [信创与多数据库](/guide/xinchuang) 一条命令切换到 MySQL、openGauss、达梦或金仓。

</div>

## 可选：30 秒用 Mugsun Skills 让 AI 帮我规划第一个功能

习惯手动开发可以直接跳过。准备 Node.js 22.15+，在项目目录安装技能。

```bash
npx skills add mugsun/mugsun-skills
```

重载 AI 助手，发送这条提示词。确认方案后再按 [AI 开发指南](/guide/ai-workflow) 实施。

> 帮我规划采购单审批。员工提交，主管通过或退回，手机和后台都能查看进度。只给方案，不改代码，不执行命令。
