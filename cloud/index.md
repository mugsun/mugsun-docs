# 微服务版概述

微服务版把[单体版](/boot/)拆成网关和多个服务。业务代码仍是那一份。

进程、库、调用和故障时怎么处理，以[架构](/guide/architecture)为准。

本页只写怎么启动。接口路径与单体版相同，管理后台指向网关即可。

## 本地与 Docker 快速启动

本地开发只需 JDK 21 和 Docker，一条命令拉起 Nacos、数据库、Redis 和全部服务：

```bash
git clone https://github.com/mugsun/mugsun-cloud.git && cd mugsun-cloud
./dev.sh up
```

内存不够时可以只起下面四个进程。这是子集，全部进程见[架构](/guide/architecture)。

```bash
./dev.sh up system auth desk gateway
```

使用 Docker Compose 从源码构建并启动全套（含管理后台，入口 `http://localhost:8188`）：

```bash
docker compose -f deploy/docker/docker-compose.yml up -d --build
docker compose -f deploy/docker/docker-compose.yml run --rm init show
```

## 还没对齐的地方

代码和终态的差距、以及这次没跑的检查，写在[架构](/guide/architecture)的问题清单里。

## 下一步

<div class="ms-cards">

- [架构](/guide/architecture) 看进程、库、调用和故障时的行为。
- [网关与灰度](/cloud/gateway) 看动态路由、限流和灰度的开关。
- [部署与扩展](/cloud/deploy) 看内部调用、Helm 和单独的业务服务。

</div>
