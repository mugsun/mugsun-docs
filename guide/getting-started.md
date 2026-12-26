---
title: 快速开始
description: 三条 Docker 命令在本机启动 mugsun 1.0.0，或按源码步骤启动开发环境。
---

# 快速开始

只需 Docker（Compose v2.17+），三条命令即可在本机启动完整系统与数据库。

<div class="ms-steps">

### 克隆并启动

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d --build
```

预期结果：所有容器进入 `Up (healthy)` 状态，首次构建需等待镜像完成。

### 查看初始口令

```bash
docker compose -f docker-compose.full.yml run --rm init show
```

预期结果：终端打印 `admin` 的随机初始口令与访问地址。

### 登录管理后台

打开 <http://127.0.0.1:8088>，用 `admin` 和上一步口令登录并完成首次改密。

![登录后看到的工作台](/screenshots/pc-workbench.png)

</div>

::: warning 仅限本机试用
生产部署须注入独立密钥、初始口令与可信代理，见[配置参考](/boot/configuration)与[安全清单](/boot/security-checklist)。
:::

| 场景 | 做法 |
| --- | --- |
| 换端口或允许局域网访问 | 设 `MUGSUN_HTTP_PORT`（默认 `8088`）与 `MUGSUN_HTTP_BIND=0.0.0.0` |
| 改时区或清理试用卷 | 设 `MUGSUN_TZ`；执行 `docker compose -f docker-compose.full.yml down -v` |
| 切换 MySQL 或国产数据库 | 查看[信创与多数据库](/guide/xinchuang)的 Maven Profile 打包命令 |
| 直接试用移动端组件库 | 打开[在线演示](/demo#ms-ui)直接交互，无需安装任何环境 |

::: details 常见卡点：镜像拉取失败或端口冲突
- 拉不到 Docker Hub 镜像时，在 Docker `daemon.json` 配置镜像加速或代理后重启服务。
- 本机 5432 或 6379 被占用时，导出 `MUGSUN_DB_PORT=55432 MUGSUN_REDIS_PORT=56379` 后再启动。
- 不带 `dev` profile 启动源码 JAR 时会被生产守卫拦截，见[报错速查](/guide/errors#startup)。
:::

## 从源码启动 {#本地开发}

环境要求：JDK 21、Maven 3.9+、Docker、Node.js 22.13+ 与 pnpm 11.11+。

<div class="ms-steps">

### 启动后端

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose up -d
./mvnw -pl mugsun-boot-server -am package -DskipTests
export MUGSUN_INIT_PASSWORD='<自定义初始口令>'
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

执行 `curl http://localhost:8080/ping` 返回正常即启动成功。

### 启动管理后台 {#2-启动管理台}

```bash
cd .. && git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install && pnpm dev
```

浏览器打开 <http://localhost:3006>，用 `admin` 与上一步设置的口令登录。

### 上报第一条埋点

在「埋点分析 → 接入管理」新建应用获取 `appKey`，在业务页面安装并调用 SDK：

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

## 下一步

<div class="ms-cards">

- [第一个接口](/boot/tutorial/first-api) 在后端新增 `GET /hello` 并带令牌联调。
- [报错速查](/guide/errors) 按状态码或报错原文 2 秒定位原因与解法。
- [性能压测基准](/guide/benchmark) 查看五大数据库千万级压测实证与复现脚本。
- [信创与多数据库](/guide/xinchuang) 切换 MySQL、openGauss、达梦或金仓数据库。

</div>
