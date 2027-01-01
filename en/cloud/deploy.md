---
title: Microservices Deployment & Governance
description: Docker layered AOT images, minimal Kubernetes Helm profile, Nacos templates, MELT observability, and high-availability chaos benchmarks for mugsun-cloud.
---

# Microservices Deployment & Governance

This guide covers containerized builds, minimal Kubernetes deployment, key environment variables, and verified high-availability benchmarks for `mugsun-cloud`.

Cloud builds with JDK 25 and runs on Java 25.

Images use `jarmode=tools` for layered extraction and run as a non-root user (`uid=10001`).

The image build uses JDK 25 to generate the AOT cache at `/app/app.aot`. If the cache is not used, the entrypoint can fall back to an existing AppCDS archive.

In split deployments, the executable JARs for `auth`, `system`, `flow`, `resource`, and `log` use the `exec` classifier.

When launching these five services with `java -jar`, choose the `*-exec.jar` file, for example `mugsun-cloud-auth-exec.jar`.

The Cell topology replaces those five processes with `mugsun-cloud-cell.jar` on `8100`. The gateway stays separate on `8080`.

## One-command Docker Compose

Only Docker (Compose v2.17+) is required. The default command starts the 6 core services; add `--profile full` for all 10 services:

::: code-group

```bash [6 core services (default)]
git clone https://github.com/mugsun/mugsun-cloud.git && cd mugsun-cloud
docker compose -f deploy/docker/docker-compose.yml up -d --build
docker compose -f deploy/docker/docker-compose.yml run --rm init show
```

```bash [All 10 services (incl. GIS / Track / AI / SBA)]
docker compose -f deploy/docker/docker-compose.yml --profile full up -d --build
```

```bash [Combined Cell deployment]
docker compose -f deploy/docker/docker-compose.yml \
  -f deploy/docker/docker-compose.cell.yml up -d --build
```

```bash [China mirror acceleration]
docker compose -f deploy/docker/docker-compose.yml \
  -f deploy/docker/docker-compose.cn.yml up -d --build
```

:::

- Only `127.0.0.1:8188` (admin console) and `127.0.0.1:8200` (Spring Boot Admin) bind on localhost by default; all secrets are generated automatically on first boot.
- Earlier AppCDS images used a 51–87 MB `/app/app.jsa` archive. The six core services started in `65.94 s` on cold volumes (`-44.3%` vs. the legacy 14-service stack).
- Earlier AppCDS A/B results on the same host: `gateway` `5.263 s → 3.934 s` (`-25.3%`), `system` `13.736 s → 12.026 s` (`-12.4%`).

## Production Kubernetes (Helm)

The Helm chart under `deploy/k8s/helm/mugsun-cloud` ships two production profiles: standard Nacos mode and a minimal cloud-native Kubernetes profile.

### 1. Create the Kubernetes Secret

Never store passwords or keys in `values*.yaml`. Provision `mugsun-cloud-secrets` in your target namespace first:

```bash
kubectl create namespace mugsun
kubectl -n mugsun create secret generic mugsun-cloud-secrets \
  --from-literal=JDBC_USER='mugsun' \
  --from-literal=JDBC_PASSWORD='<strong-password>' \
  --from-literal=REDIS_PASSWORD='<strong-password>' \
  --from-literal=MUGSUN_INNER_SECRET="$(openssl rand -hex 32)" \
  --from-literal=MUGSUN_INIT_PASSWORD='<initial-admin-password>'
```

When multi-replica gateways enable Redis rate limiting or Cell token lookup, inject `MUGSUN_GATEWAY_RATE_LIMIT_REDIS_URI` in the same Secret.

### 2. Minimal Kubernetes Profile (`values-minimal-k8s.yaml`)

For Kubernetes teams that want zero extra middleware to operate, layer `values-minimal-k8s.yaml`:

```bash
helm upgrade --install mugsun deploy/k8s/helm/mugsun-cloud \
  -f deploy/k8s/helm/mugsun-cloud/values-minimal-k8s.yaml \
  -n mugsun --set ingress.host=admin.example.com
```

| Dimension | Standard Nacos Mode (default) | Minimal K8s Profile (`values-minimal-k8s.yaml`) |
| --- | --- | --- |
| Discovery & config | Nacos 3.x (hot dynamic routes, canary lanes, Cell rules) | `discovery.mode=k8s-dns` via K8s Service DNS, zero Nacos |
| Governance | Sentinel, SBA, and PowerJob enabled on demand | Sentinel/SBA/PowerJob off; Redis shared gateway rate-limit buckets |
| `system` topology | Single Deployment (`MUGSUN_SYSTEM_ROLE=all`) | Split `system-web` (HPA 2–10) and isolated `system-worker` (1 replica) |
| Log & partition cleanup | PowerJob or built-in scheduler | Native K8s `CronJob` at 03:00 daily invoking `/inner/log/clean` via HMAC |
| Resilience & Cells | Opt-in HPA/PDB and `cell.name` | HPA (70% CPU), PDB (`minAvailable: 1`), and `mugsun.io/cell` labels on by default |

Clusters in mainland China can layer `-f deploy/k8s/helm/mugsun-cloud/values-cn.yaml`. Validate manifests offline with `helm lint`.

## Key environment variables

Database, Redis, and GM/T crypto variables match `mugsun-boot` (see [Configuration](/en/boot/configuration)). Microservice-specific variables include:

| Variable | Default | Description |
| --- | --- | --- |
| `MUGSUN_NACOS_ADDR` | `127.0.0.1:8848` | Nacos registry and config server address |
| `MUGSUN_CONFIG_CENTER` | enabled | Set `false` to skip loading configs from Nacos |
| `MUGSUN_INNER_SECRET` | empty | Shared HMAC-SHA256 secret (≥32 chars) for `/inner/**` RPC (not set on gateway) |
| `MUGSUN_INNER_STRICT_ALLOWLIST` | `true` | Enforces strict caller allow-lists on internal RPC endpoints |
| `MUGSUN_SYSTEM_ROLE` | `all` | Runtime role for `mugsun-system`: `all`, `web`, or `worker` |
| `MUGSUN_CELL` | `shared` | Cell tag for service instances (exported as Nacos metadata `cell`) |
| `MUGSUN_LANE` | empty | Canary lane tag (e.g. `canary`) |
| `MUGSUN_GATEWAY_DYNAMIC_ROUTES` | `false` | Watches Nacos `mugsun-gateway-routes.yaml` for live route updates |
| `MUGSUN_GATEWAY_LANES` | `false` | Watches Nacos `mugsun-gateway-lanes.yaml` for canary rules |
| `MUGSUN_GATEWAY_CELLS` | `false` | Watches Nacos `mugsun-gateway-cells.yaml` for tenant Cell routing |
| `MUGSUN_GATEWAY_CELLS_DEFAULT` | `shared` | Fallback Cell name when a tenant matches no explicit rule or shard |
| `MUGSUN_GATEWAY_RATE_LIMIT_STORE` | `MEMORY` | Gateway rate-limit backend: `MEMORY` (single) or `REDIS` (multi-replica) |
| `MUGSUN_GATEWAY_RATE_LIMIT_REDIS_URI` | empty | Redis URI for gateway shared rate-limit buckets and Cell token lookup |
| `MUGSUN_GATEWAY_WS_ALLOWED_ORIGINS` | empty | Allowed `Origin` allow-list for gateway WebSocket handshakes |
| `MUGSUN_GATEWAY_API_DOCS` | `false` | Aggregates online service OpenAPI specs at `/v3/api-docs/merged` |

Secret-free Nacos configuration templates live in `deploy/nacos/` and can be seeded idempotently via `nacos-init config seed /seed`.

## MELT observability and governance stack

Observability files live in `deploy/observability/`. Two optional Compose overlays are included:

- `deploy/docker/docker-compose.sentinel.yml`
- `deploy/docker/docker-compose.seata.yml`

| Component | Integration | Verified Capability |
| --- | --- | --- |
| Prometheus + Alerts | Docker `dns_sd_configs` per-replica scraping | `percentiles-histogram` P95/P99 metrics; auto-fires alerts on replica down & lane rollback |
| Tempo + OTel | `mugsun-starter-trace` `2.0.0` OTLP HTTP bridge | Full 27-span distributed trace waterfalls across gateway and 6 domain services |
| Loki + Grafana | `MUGSUN_LOG_FORMAT=json` (ECS JSON) | 3 pre-wired datasources linking cross-service logs and traces by `traceId` |
| Sentinel Dashboard | Nacos hot push `mugsun-gateway-sentinel-flow.json` | Automatic app/instance registration; instant 429 throttling and recovery on rule removal |
| Governance Console | `mugsun-pc` `/system/cloud` dashboard | Live health, JVM/HikariCP metrics, runtime log levels, Outbox stats, and DLQ replay |

## High-availability, chaos, and load benchmarks

All figures below were measured on live multi-replica clusters (`system×2`, `auth×2`, `flow×2`) backed by 8 isolated databases:

| Verification Scenario | Measured Result |
| --- | --- |
| Process consolidation & idle RAM | 14 JVMs (7,050 MiB) → 6 core JVMs (2,957 MiB, `-58.1%`) / 10 full JVMs (4,796 MiB, `-32.0%`) |
| 1.86M-row EXPLAIN across 14 queries | 14/14 zero `Seq Scan` (`< 26 ms`); keyset seek `0.198 ms` (`127×` faster than deep OFFSET) |
| Live PG 16 standby crash failover | `168/168` HTTP 200 (`0` HTTP 500) under 4 concurrent readers; eviction `2.41 s`; ~`3 s` recovery |
| Under-load `SIGKILL` / `SIGTERM` chaos | `SIGKILL`: `0.055%` transient 502, `44 ms` failover, `21.4 s` self-heal; `SIGTERM`: `2,316` reqs `0` errors |
| k6 150 VU stress & 10-min soak | 150 VU: `133,100` reqs at `443.3 QPS` (`0%` err); 10m soak: `187,585` reqs at `312.6 QPS` flat RSS |
| Cell isolation & RBAC contract | VIP strict Cell with 0 instances: `10/10` HTTP 503 (`0` leaks to `shared`); RBAC contract `12/12` PASS |
| Build & mutation gates | 25/25 modules green, SpotBugs 0 bugs, 100% PITest kill rate on `rpc`, `common`, and `gateway` |

## Next steps

<div class="ms-cards">

- [Microservices Overview](/en/cloud/) Review the 6 core + 4 optional topology, Outbox, and Cell architecture.
- [Production Deployment](/en/guide/production) Secret generation, reverse proxy headers, and go-live checklist.
- [Xinchuang & Multi-DB](/en/guide/xinchuang) Strict-ACID templates for PostgreSQL, openGauss, DM8, and KingbaseES.
- [Security & Quality](/en/guide/security) GM/T crypto, per-tenant audit chains, and supply-chain verification.

</div>
