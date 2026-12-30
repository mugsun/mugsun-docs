---
title: 在线演示
description: 在浏览器直接体验只读管理后台（demo.mugsun.com）或 ms-ui H5 演示，也可用 Docker 在本机一键启动完整栈。
---

# 在线演示

不用搭任何环境，直接打开[公网只读管理后台](https://demo.mugsun.com)或在下方手机框体验 `ms-ui` 实时 H5；想体验完整读写功能，三条 Docker 命令即可在本机拉起。

<div class="ms-cards">

- [在线只读管理后台](#admin) 直接访问 `demo.mugsun.com`，用公开访客账号浏览全部功能模块。
- [移动端组件实时演示](#ms-ui) 直接在下方手机框点选组件与切换明暗主题，零安装体验。
- [本机一键启动管理后台](#local) 三条 Docker 命令启动完整后端、前端、PostgreSQL 与 Redis。
- [部署只读公开演示站](#readonly) 把自己的环境开放给访客浏览，自动拒绝一切写操作。

</div>

## 在线只读管理后台 {#admin}

公网只读演示站已上线，运行 `mugsun-boot`（`prod,demo`）、`mugsun-pc`、PostgreSQL 与 Redis：

- **访问地址**：<https://demo.mugsun.com>（国内已接阿里云 ESA 边缘加速）
- **访客账号**：`demo`
- **访客密码**：`MugsunDemo2026!`（登录页已预填，支持一键填入）

所有写操作经**应用层白名单 + PostgreSQL 只读账号**双层拦截，统一返回 `403 DEMO_READONLY`。

![登录后看到的工作台](/screenshots/pc-workbench.png)

## 移动端组件实时演示 {#ms-ui}

下方嵌入了 `ms-ui`（`mugsun-uniappx-ui`）编译生成的最新 H5 演示工程，支持预设页直达、明暗主题切换与手机扫码体验。

<InlinePhoneDemo />

更多体验方式：

- 浏览任意[组件文档页](/uniappx/components/button)，宽屏下右侧手机框自动定位到该组件的实时演示。
- 在新标签页打开<a href="/demo/index.html" target="_blank">完整 H5 演示工程</a>，按分组体验全部组件与场景模板。

## 本机一键启动管理后台 {#local}

演示站关闭了写入、上传与外部大模型调用。想体验完整增删改、上传、埋点与 AI 中心，用 Docker 在本机启动全部 103 页：

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml -f docker-compose.cn.yml up -d --build
docker compose -f docker-compose.full.yml run --rm init show
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d
docker compose -f docker-compose.full.yml run --rm init show
```

:::

默认拉取 GHCR 多架构预构建镜像免编译启动；如需从源码重建镜像，请追加 `--build`。

国内拉取慢时，`daemon.json` 无法加速 `ghcr.io`，详见[国内网络加速](/guide/getting-started#cn-mirrors)。

使用 ACR 镜像前请确认组织镜像已推送公开；否则可直接叠加 `docker-compose.cn.yml` 本地构建。

打开 <http://127.0.0.1:8088>，用 `admin` 和最后一条命令打印的口令登录。

![零位图左右分屏白标登录舞台](/screenshots/pc-login.png)

![登录后看到的 2:1 现代工作台](/screenshots/pc-workbench.png)

登录后推荐按以下顺序体验：

| 体验项 | 菜单入口 | 看点 |
| --- | --- | --- |
| 权限与审计 | 系统管理 | 菜单按钮授权、数据权限与操作日志哈希链验真 |
| 流程与代码生成 | 工作流 / 低代码 | 在线画审批流程、预览前后端与菜单 SQL 产物 |
| 地图与三维场景 | 地理信息 | 二维 OpenLayers 与三维 Cesium 切换、图层分析 |
| 自托管行为分析 | 埋点分析 | 后台自身已接入 SDK，点开几页即可看趋势与回放 |
| 模型与知识库 | AI 中心 | 大模型配置、知识库向量检索、应用画布与 MCP |

换端口、改时区或从源码启动调试见[快速开始](/guide/getting-started)。

## 部署只读公开演示站 {#readonly}

若要向团队或访客开放只读环境，可启用后端只读演示模式，所有增删改操作统一返回 `DEMO_READONLY`。

<div class="ms-flow ms-flow--3">

1. 在普通模式下准备好访客账号与演示数据。
2. 生成三个低权限只读数据库账号的口令。
3. 叠加 `docker-compose.demo.yml` 重新启动服务。

</div>

仓库 `deploy/demo/` 已内置一键部署套件，含 GHCR 预构建镜像拉取与 Caddy 2 自动 HTTPS。

完整命令、一键重置与放行规则见[只读演示模式](/boot/demo-mode)。

## 下一步

<div class="ms-cards">

- [快速开始](/guide/getting-started) 查看本机源码开发与常用端口覆盖参数。
- [生产部署与上线指南](/guide/production) 准备上公网前的拓扑、密钥脚本与检查清单。
- [ms-ui 文档](/uniappx/) 查看 137 个核心组件（共 151 篇实时交互文档页）与 9 套场景模板。
- [只读演示模式](/boot/demo-mode) 了解公开演示环境的安全隔离与维护方式。

</div>
