# Docker deployment

Build `mugsun-pc` into a production-hardened non-root Nginx image (`uid 101`) shipping zero `.map` or `eval`, precompressed `.gz` assets, WebSocket `/api` proxying, and CSP headers.

To run the entire stack locally in minutes, the single Docker Compose command in [Getting started](/en/guide/getting-started) gets you running faster.

## Build and run

<div class="ms-steps">

### Build the image

::: code-group

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
docker build -t mugsun/pc:local .
```

```bash [Gitee (CN mirror)]
git clone https://gitee.com/mugsun/mugsun-pc.git && cd mugsun-pc
docker build -t mugsun/pc:local .
```

:::

The build sets the Node heap limit to 6144 MB by default; raise Docker memory if fewer than 8 GB are allocated.

### Start the container

```bash
docker run -d -p 8088:8080 \
  -e MUGSUN_API_UPSTREAM=http://<backend-host>:8080 \
  mugsun/pc:local
```

Point `MUGSUN_API_UPSTREAM` to the backend root URL without a trailing `/api`.

### Verify health

```bash
curl http://localhost:8088/healthz
```

An `ok` response confirms Nginx is ready. Open <http://localhost:8088> to see the login page.

</div>

::: details Common container build and proxy issues
- For `JavaScript heap out of memory`, check that the container has memory to spare, then raise the V8 old-space limit above 6144 MB.
- For example, pass `--build-arg NODE_MAX_OLD_SPACE=8192` and allow more memory than that in the container.
- For `OOMKilled`, raise the Docker or build container memory limit to leave room for non-heap memory and other processes.
- **`/healthz` returns `ok` but `/api` returns 502**: verify `MUGSUN_API_UPSTREAM` is reachable on the same Docker network and omits `/api`.
- **Container exits on `15-mugsun-gateway.sh`**: inspect `MUGSUN_GATEWAY_CIDRS` and `MUGSUN_CSP_*` for overly broad CIDRs (like `0.0.0.0/0`) or plain `http://` values.
:::

## Environment variables and build args

These runtime variables are read on container start so one image moves across environments without rebuilding:

| Variable | Default | Notes |
| --- | --- | --- |
| `MUGSUN_API_UPSTREAM` | `http://mugsun-boot:8080` | Backend root URL without `/api` |
| `MUGSUN_GATEWAY_CIDRS` | empty | Trusted front gateway subnets, see [Behind another gateway](#gateway) |
| `MUGSUN_CSP_MODE` | `report-only` | CSP `report-only` or `enforce`, see [CSP](/en/pc/csp) |
| `MUGSUN_CSP_REPORT_URI` | empty | Endpoint for CSP violation reports |
| `MUGSUN_CSP_TILE_HOSTS` | empty | Extra map tile hosts permitted by CSP |
| `MUGSUN_CSP_TRACK_HOSTS` | empty | Extra analytics hosts permitted by CSP |

These build arguments apply via `docker build --build-arg`:

| Build arg | Default | Notes |
| --- | --- | --- |
| `VITE_API_URL` | `/` | API base URL; `/` proxies same-origin through Nginx |
| `VITE_BASE_URL` | `/` | Public base path for pages and assets |
| `NODE_MAX_OLD_SPACE` | `6144` | Node heap limit during build (MB) |

- Set `VITE_API_URL` to a full backend origin only when hosting frontend and backend on different domains.
- The container's Nginx serves at `/`; when customizing `VITE_BASE_URL`, strip that prefix at your front gateway.

## Nginx security and caching

| Area | Behavior |
| --- | --- |
| User & port | Non-root user (`uid 101`), listening on container port `8080` |
| Bundle hardening | Zero `.map` files, zero `eval`, prefers precompressed `.gz` assets |
| API proxy | Proxies `/api/xxx` to `<backend>/xxx` with WebSocket support and 300s read timeout |
| Upload & routing | 50 MB max request body; SPA fallback to `index.html` |
| Cache & health | `/assets/` 1 year, `/cesiumStatic/` 1 day, `index.html` never cached; `/healthz` returns `ok` |
| Hidden files | Returns 404 for `/.` paths except `/.well-known/` |

Every page and asset response sends these security headers alongside [CSP](/en/pc/csp):

```http
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(self)
Cross-Origin-Opener-Policy: same-origin
```

The image does not emit HSTS; configure HSTS on the gateway terminating HTTPS.

## Client IP and front gateways

The backend rate-limits and writes audit records by client IP, so the proxy chain must preserve the true client address.

- Nginx overwrites `X-Forwarded-For` with the peer address, stripping any browser-spoofed header.
- Register the admin console container IP in `MUGSUN_OPENAPI_TRUSTED_PROXIES` on the backend; see [Open platform](/en/boot/open-api#client-ip-and-trusted-proxies).
- Without trusted proxy setup, every user appears as the Nginx IP and per-IP rate limits become site-wide.

### Behind another gateway {#gateway}

When a TLS gateway or load balancer sits in front of the admin console, list its subnets in `MUGSUN_GATEWAY_CIDRS`:

```bash
MUGSUN_GATEWAY_CIDRS=10.0.0.0/16,192.168.10.5/32
```

- Only requests arriving from these subnets have `X-Forwarded-For` and `X-Forwarded-Proto` honored.
- The gateway must append its observed peer IP as the rightmost entry; separate multiple subnets with commas or leave empty to trust none.

Container startup script `15-mugsun-gateway.sh` validates every entry and aborts startup on any invalid value:

| Rule | Accepted | Rejected |
| --- | --- | --- |
| IPv4 prefix length `>= /8` | `10.0.0.0/8` | `0.0.0.0/0` |
| IPv6 prefix length `>= /32` | `2001:db8::/32` | `::/0` |
| Valid IP / CIDR | `192.168.10.5` | `192.168.10.300` |

::: warning Keep CIDRs narrow
Any host inside trusted CIDRs can spoof client IPs, bypass rate limits and falsify audit logs. List only your gateway addresses.
:::

## Start it together with the backend {#compose}

`docker/compose.pc.yml` builds both the admin console and backend from source alongside PostgreSQL and Redis.

<div class="ms-steps">

### Clone the backend and frontend repos

Place `mugsun-boot` and `mugsun-pc` in the same parent folder; `mugsun-core 1.1.0` is resolved automatically from Maven Central.

::: code-group

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-boot.git
git clone https://github.com/mugsun/mugsun-pc.git
```

```bash [Gitee (CN mirror)]
git clone https://gitee.com/mugsun/mugsun-boot.git
git clone https://gitee.com/mugsun/mugsun-pc.git
```

:::

### Generate keys and passwords

```bash
cd mugsun-pc
../mugsun-boot/scripts/gen-keys.sh --all > docker/.env
for name in MUGSUN_DB_PASSWORD MUGSUN_POSTGRES_SUPER_PASSWORD MUGSUN_REDIS_PASSWORD; do
  echo "$name=$(openssl rand -hex 16)" >> docker/.env
done
```

`docker/.env` is excluded by `.gitignore` and `.dockerignore` and never enters images or commits.

### Build and start

```bash
docker compose -f docker/compose.pc.yml --env-file docker/.env up -d --build
```

### Sign in

Open <http://localhost:8088> and sign in as `admin` with `MUGSUN_INIT_PASSWORD` from `docker/.env`.

</div>

The Compose file contains zero default credentials; startup exits with an error if any variable below is missing:

| Variable | Purpose |
| --- | --- |
| `MUGSUN_DB_PASSWORD` | Application DB password for `mugsun` (shared by main and tracking DBs) |
| `MUGSUN_POSTGRES_SUPER_PASSWORD` | PostgreSQL superuser password |
| `MUGSUN_REDIS_PASSWORD` | Redis password |
| `MUGSUN_INIT_PASSWORD` | Initial `admin` account password |
| `MUGSUN_SM4_KEY` / `MUGSUN_API_KEY` | SM4-GCM field encryption key / API transport key |
| `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | SM2 transport key pair |
| `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | Audit hash-chain signing key pair |

See [Keys and encryption](/en/boot/crypto-keys) for formats and rotation; keep all keys persistent in production.

### Adjustable network and port variables

| Variable | Default | Notes |
| --- | --- | --- |
| `MUGSUN_PC_PORT` | `8088` | Published host port |
| `MUGSUN_FRONT_URL` | `http://localhost:8088` | Public console URL; update when changing port or domain |
| `MUGSUN_COMPOSE_SUBNET` | `172.30.88.0/24` | Container bridge subnet |
| `MUGSUN_PC_IP` | `172.30.88.10` | Fixed admin console IP automatically added to backend trusted proxies |
| `MUGSUN_COMPOSE_IP_RANGE` | `172.30.88.128/25` | Dynamic allocation range for sibling containers |

- Change the last three variables together if the subnet conflicts with your host network; see [SMS and mail](/en/boot/features/notify) for messaging channels.

::: warning Keep untrusted containers off this network
Containers attached to this bridge can bypass Nginx and reach the backend, PostgreSQL and Redis directly.
:::

## Next steps

<div class="ms-cards">

- [Content Security Policy (CSP)](/en/pc/csp) Audit in report-only mode before enabling enforcement.
- [Security & engineering quality](/en/guide/security) Explore full-stack defense layers and supply-chain gates.
- [Security checklist](/en/boot/security-checklist) Verify keys, trusted proxies and exposed ports before launch.
- [Local development](/en/pc/development) Run frontend and backend natively without Docker.

</div>
