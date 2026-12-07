# 微服务版概述

[mugsun-cloud](https://github.com/mugsun/mugsun-cloud) 是 mugsun 后端的微服务版。

它把单体版 [mugsun-boot](/boot/) 拆成网关和多个服务，业务代码仍保持同一份。

接口路径和返回格式与单体版一致，管理后台和埋点 SDK 指向网关地址即可直接使用。

## 和单体版有什么不同

| 对比项 | 单体版 | 微服务版 |
| --- | --- | --- |
| 仓库 | [mugsun-boot](/boot/) | [mugsun-cloud](https://github.com/mugsun/mugsun-cloud) |
| 进程 | 一个 JAR | 14 个进程：网关、登录、核心与运维服务、监控中心 |
| 运行时依赖 | PostgreSQL、Redis | PostgreSQL、Redis、Nacos（注册与配置中心） |
| 对外端口 | 后端 `8080` | 仅网关 `8080`（或经 Nginx 反代） |
| 启停模块 | 打包排除或配置开关 | 按需部署或不部署 `gis`、`track`、`ai` 服务 |
| 部署方式 | Docker Compose / 源码 | `./dev.sh`、Docker Compose、Kubernetes Helm |

两个版本共用同一套数据库表结构，数据库与 Redis 配置见[配置参考](/boot/configuration)。

## 14 个可独立运行进程

| 服务 | 端口 | 职责 |
| --- | --- | --- |
| `mugsun-cloud-gateway` | 8080 | 统一入口、转发、限流、灰度、动态路由、聚合文档 |
| `mugsun-cloud-auth` | 8100 | 登录、注册、验证码、第三方登录、OAuth2、在线用户 |
| `mugsun-cloud-system` | 8101 | 账号、角色、菜单、租户、数据权限等核心管理 |
| `mugsun-cloud-desk` | 8111 | 通知公告、首页工作台、手机端公告 |
| `mugsun-cloud-gis` | 8102 | 可选。GIS 图层与空间查询 |
| `mugsun-cloud-track` | 8103 | 可选。埋点上报与行为分析 |
| `mugsun-cloud-ai` | 8104 | 可选。大模型管理、RAG、工作流与 OpenAI 接口 |
| `mugsun-cloud-log` | 8105 | 六类系统日志查询与处理 |
| `mugsun-cloud-report` | 8106 | 报表定义与预览 |
| `mugsun-cloud-develop` | 8107 | 代码生成、数据建模与在线表单 |
| `mugsun-cloud-job` | 8108 | 定时任务管理与 PowerJob 执行器 |
| `mugsun-cloud-resource` | 8109 | 文件存储与短信通道 |
| `mugsun-cloud-flow` | 8110 | 审批流设计与办理（支持跨服务 AI 预审节点） |
| `mugsun-cloud-admin` | 8200 | 可选。Spring Boot Admin 实例监控 |

公共层 `mugsun-cloud-common` 与配置模块 `mugsun-cloud-config` 不单独运行。

业务代码由 `scripts/sync_from_boot.py` 从 `mugsun-boot` 原样同步到各模块 `src/boot/`。

## 本地与 Docker 快速启动

本地开发只需 JDK 21 和 Docker，一条命令拉起 Nacos、数据库、Redis 和全部服务：

```bash
git clone https://github.com/mugsun/mugsun-cloud.git && cd mugsun-cloud
./dev.sh up
```

内存紧张时可只拉起核心 4 个进程（约 1.3 GB）：

```bash
./dev.sh up system auth desk gateway
```

使用 Docker Compose 从源码构建并启动全套（含管理后台，入口 `http://localhost:8188`）：

```bash
docker compose -f deploy/docker/docker-compose.yml up -d --build
docker compose -f deploy/docker/docker-compose.yml run --rm init show
```

## 当前限制

- PowerJob 执行器仅在 `mugsun-cloud-job` 启动，埋点的三个 PowerJob 处理器暂不可用。
- 内部调用使用共享密钥 `MUGSUN_INNER_SECRET` 签名，不加密，服务端口须仅限内网可达。
- 只读演示模式（`demo` profile）以及 `gis`/`track`/`ai` 多实例尚未在微服务版单独验证。
- 审批流 AI 预审节点已通过内部接口打通，依赖 `mugsun-cloud-ai` 在线与密钥配置。

## 下一步

<div class="ms-cards">

- [网关与灰度](/cloud/gateway) 了解动态路由、限流、灰度发布与聚合文档。
- [部署与扩展](/cloud/deploy) 了解内部调用、可观测性、Helm 部署与独立业务服务开发。
- [后端概述](/boot/) 查看单体版与微服务版共用的全部业务能力。

</div>
