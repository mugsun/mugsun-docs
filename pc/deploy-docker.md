# Docker 部署

将 `mugsun-pc` 构建为非 root Nginx 镜像（`uid 101`），产物零 `.map` 与 `eval`。

镜像内置 `/api` 与 WebSocket 代理、`.gz` 预压缩及 CSP 响应头。

如果只想先在本机跑起整套系统，直接用[快速开始](/guide/getting-started)的一键 Docker Compose 命令更省事。

## 构建并运行

<div class="ms-steps">

### 构建镜像

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-pc.git && cd mugsun-pc
docker build -t mugsun/pc:local .
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
docker build -t mugsun/pc:local .
```

:::

构建时 Node 堆内存上限默认 6144MB；Docker 可用内存不足 8GB 时请先调高配额。

### 启动容器

```bash
docker run -d -p 8088:8080 \
  -e MUGSUN_API_UPSTREAM=http://<后端地址>:8080 \
  mugsun/pc:local
```

`MUGSUN_API_UPSTREAM` 填写后端根地址，不要附加 `/api` 后缀。

### 核对健康检查

```bash
curl http://localhost:8088/healthz
```

返回 `ok` 表示容器就绪；浏览器打开 <http://localhost:8088> 应直接显示登录页。

</div>

::: details 常见容器构建与转发卡点
- 若 V8 报 `JavaScript heap out of memory`，先确认容器有余量，再提高老生代上限（默认 6144 MB）。
- 例如，构建时传入 `--build-arg NODE_MAX_OLD_SPACE=8192`，并确保容器可用内存高于该值。
- 若容器因内存不足被终止（`OOMKilled`），提高 Docker 或构建容器的内存配额，为堆外内存和其他进程留出空间。
- `/healthz` 返回 `ok` 但 `/api` 报 502：核对 `MUGSUN_API_UPSTREAM` 与后端同网且未加 `/api`。
- 启动报 `15-mugsun-gateway.sh` 错误：检查网关网段与 CSP 地址是否用了宽网段或 `http://`。
:::

## 环境变量与构建参数

下表变量在容器启动时动态注入，切换环境无需重打镜像：

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `MUGSUN_API_UPSTREAM` | `http://mugsun-boot:8080` | 后端地址，不带 `/api` |
| `MUGSUN_GATEWAY_CIDRS` | 空 | 前置网关网段，见[前面还有一层网关](#gateway) |
| `MUGSUN_CSP_MODE` | `report-only` | CSP 仅报告或拦截，见 [CSP](/pc/csp) |
| `MUGSUN_CSP_REPORT_URI` | 空 | CSP 违规报告收集地址 |
| `MUGSUN_CSP_TILE_HOSTS` | 空 | CSP 额外放行的地图瓦片域名 |
| `MUGSUN_CSP_TRACK_HOSTS` | 空 | CSP 额外放行的埋点上报域名 |

下表参数在 `docker build --build-arg` 时生效：

| 构建参数 | 默认 | 说明 |
| --- | --- | --- |
| `VITE_API_URL` | `/` | 接口前缀，`/` 表示同源由 Nginx 转发 |
| `VITE_BASE_URL` | `/` | 页面与静态资源基础路径 |
| `NODE_MAX_OLD_SPACE` | `6144` | 构建期 Node 堆内存上限（MB） |

- 仅当管理后台与后端分域部署时，才将 `VITE_API_URL` 设为后端完整地址。
- 容器内 Nginx 固定在根路径提供服务；改了 `VITE_BASE_URL` 时须由前置网关先剥离前缀。

## Nginx 安全与缓存行为

| 项目 | 行为 |
| --- | --- |
| 运行身份 | 非 root 用户（`uid 101`），容器内监听 `8080` |
| 产物加固 | 零 `.map` 源码映射、零 `eval`，优先发送构建期 `.gz` 预压缩文件 |
| 接口转发 | `/api/xxx` 转为 `<后端>/xxx`，支持 WebSocket，读超时 300 秒 |
| 上传与路由 | 请求体上限 50MB，未知路径回退 `index.html` |
| 缓存与探活 | `/assets/` 缓存 1 年，`/cesiumStatic/` 1 天，`index.html` 禁缓存；`/healthz` 返回 `ok` |
| 隐藏文件 | `/.` 开头路径返回 404，`/.well-known/` 除外 |

所有页面与静态资源响应均自动下发以下安全响应头及 [CSP](/pc/csp)：

```http
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(self)
Cross-Origin-Opener-Policy: same-origin
```

镜像不主动下发 HSTS 响应头，请在终结 HTTPS 的前置网关上统一配置。

## 客户端 IP 与前置网关

后端按真实客户端 IP 限流并记入审计日志，转发链路必须确保 IP 真实且不可伪造。

- Nginx 转发时用对端地址覆盖 `X-Forwarded-For`，浏览器自带的伪造头不会透传到后端。
- 须将管理后台容器 IP 写入后端 `MUGSUN_OPENAPI_TRUSTED_PROXIES`，写法见[开放平台](/boot/open-api#客户端-ip-与可信代理)。
- 未配置可信代理时，所有请求在后端看来都是 Nginx IP，按 IP 限流会退化为全站共用。

### 前面还有一层网关 {#gateway}

管理后台前还有 TLS 网关或负载均衡时，将网关网段写入 `MUGSUN_GATEWAY_CIDRS`：

```bash
MUGSUN_GATEWAY_CIDRS=10.0.0.0/16,192.168.10.5/32
```

- 仅来自这些网段的请求，Nginx 才信任其 `X-Forwarded-For` 与 `X-Forwarded-Proto`。
- 网关须保证 `X-Forwarded-For` 最末项为其直连对端地址；多个网段用逗号分隔，留空表示不信任任何前置代理。

容器启动脚本 `15-mugsun-gateway.sh` 会逐项校验该变量，任一项不合格即拒绝启动：

| 校验规则 | 合法示例 | 拒绝示例 |
| --- | --- | --- |
| IPv4 前缀不短于 `/8` | `10.0.0.0/8` | `0.0.0.0/0` |
| IPv6 前缀不短于 `/32` | `2001:db8::/32` | `::/0` |
| 地址合法 | `192.168.10.5` | `192.168.10.300` |

::: warning 网段切勿填宽
网段内任意主机均可伪造客户端 IP 绕过限流并污染审计日志，请仅填入网关自身地址。
:::

## 和后端一起启动 {#compose}

`docker/compose.pc.yml` 从源码构建管理后台与后端，并拉起 PostgreSQL 与 Redis。

<div class="ms-steps">

### 克隆前后端仓库

将 `mugsun-boot` 与 `mugsun-pc` 放在同一父目录。`mugsun-core 2.0.0` 构建时由 Maven Central 拉取。

::: code-group

```bash [Gitee（国内推荐）]
git clone https://gitee.com/mugsun/mugsun-boot.git
git clone https://gitee.com/mugsun/mugsun-pc.git
```

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-boot.git
git clone https://github.com/mugsun/mugsun-pc.git
```

:::

### 生成密钥与口令

```bash
cd mugsun-pc
../mugsun-boot/scripts/gen-keys.sh --all > docker/.env
for name in MUGSUN_DB_PASSWORD MUGSUN_POSTGRES_SUPER_PASSWORD MUGSUN_REDIS_PASSWORD; do
  echo "$name=$(openssl rand -hex 16)" >> docker/.env
done
```

`docker/.env` 已被 `.gitignore` 与 `.dockerignore` 排除，不会进入仓库或镜像。

### 构建并启动

```bash
docker compose -f docker/compose.pc.yml --env-file docker/.env up -d --build
```

### 打开登录页

访问 <http://localhost:8088>，用 `admin` 和 `docker/.env` 中的 `MUGSUN_INIT_PASSWORD` 登录。

</div>

Compose 文件不内置任何默认密钥或口令，缺少下表任意变量时启动即报错退出：

| 变量 | 用途 |
| --- | --- |
| `MUGSUN_DB_PASSWORD` | 应用账号 `mugsun` 数据库口令（主库与埋点库共用） |
| `MUGSUN_POSTGRES_SUPER_PASSWORD` | PostgreSQL 超级用户口令 |
| `MUGSUN_REDIS_PASSWORD` | Redis 口令 |
| `MUGSUN_INIT_PASSWORD` | 管理员 `admin` 初始口令 |
| `MUGSUN_SM4_KEY` / `MUGSUN_API_KEY` | 字段 SM4-GCM 加密密钥 / 接口传输密钥 |
| `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | SM2 传输密钥对 |
| `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | 审计哈希链签名密钥对 |

四类密钥的格式与轮换方式见[密钥与加密](/boot/crypto-keys)，生产环境须固定持久化。

### 可调整的网络与端口变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `MUGSUN_PC_PORT` | `8088` | 宿主机映射端口 |
| `MUGSUN_FRONT_URL` | `http://localhost:8088` | 外部访问地址，改端口或域名须同步修改 |
| `MUGSUN_COMPOSE_SUBNET` | `172.30.88.0/24` | 容器子网网段 |
| `MUGSUN_PC_IP` | `172.30.88.10` | 管理后台容器固定 IP，自动注入后端可信代理 |
| `MUGSUN_COMPOSE_IP_RANGE` | `172.30.88.128/25` | 其余容器动态分配 IP 范围 |

- 子网与宿主机冲突时，请同时调整后三个变量；邮件与短信通道见[短信与邮件](/boot/features/notify)。

::: warning 隔离容器网络
同一网络内的容器可绕过 Nginx 直连后端、数据库与 Redis，请勿接入不可信容器。
:::

## 下一步

<div class="ms-cards">

- [内容安全策略（CSP）](/pc/csp) 先用只报告模式巡检，再切到严格拦截模式。
- [安全与工程质量](/guide/security) 查看前后端纵深防御与供应链门禁。
- [安全清单](/boot/security-checklist) 上线前逐项核对密钥、可信代理与端口暴露。
- [本地开发](/pc/development) 不经 Docker，直接在本机启动前后端联调。

</div>
