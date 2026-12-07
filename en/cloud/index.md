# Microservice edition overview

[mugsun-cloud](https://github.com/mugsun/mugsun-cloud) is the microservice edition of the mugsun backend.

It splits [mugsun-boot](/en/boot/) into a gateway and dedicated services while keeping a single source of business code.

API paths and response shapes match the monolith, so the admin console and analytics SDK work by pointing to the gateway.

## How it differs from the monolith

| Item | Monolith | Microservice edition |
| --- | --- | --- |
| Repository | [mugsun-boot](/en/boot/) | [mugsun-cloud](https://github.com/mugsun/mugsun-cloud) |
| Processes | One JAR | 14 processes: gateway, auth, core/ops services, admin monitor |
| Runtime dependencies | PostgreSQL, Redis | PostgreSQL, Redis, Nacos (registry and config) |
| Public port | Backend `8080` | Gateway `8080` only (or behind Nginx) |
| Optional modules | Build profile or flag | Deploy or omit `gis`, `track`, `ai` services |
| Deployment | Docker Compose / source | `./dev.sh`, Docker Compose, Kubernetes Helm |

Both editions share the same database schema. See [Configuration](/en/boot/configuration) for shared settings.

## The 14 runnable processes

| Service | Port | Responsibility |
| --- | --- | --- |
| `mugsun-cloud-gateway` | 8080 | Single entry, routing, rate limit, canary, OpenAPI aggregation |
| `mugsun-cloud-auth` | 8100 | Login, register, captcha, social login, OAuth2, online users |
| `mugsun-cloud-system` | 8101 | Users, roles, menus, tenants, data scope, core admin |
| `mugsun-cloud-desk` | 8111 | Notices, workbench overview, mobile notice feed |
| `mugsun-cloud-gis` | 8102 | Optional. GIS layers and spatial queries |
| `mugsun-cloud-track` | 8103 | Optional. Event ingestion and analytics |
| `mugsun-cloud-ai` | 8104 | Optional. LLM management, RAG, workflows, OpenAI API |
| `mugsun-cloud-log` | 8105 | Query and manage six categories of logs |
| `mugsun-cloud-report` | 8106 | Report definitions and preview |
| `mugsun-cloud-develop` | 8107 | Code generator, data modeling, online forms |
| `mugsun-cloud-job` | 8108 | Scheduled jobs and PowerJob worker |
| `mugsun-cloud-resource` | 8109 | File storage and SMS gateway |
| `mugsun-cloud-flow` | 8110 | Approval workflows (with cross-service AI pre-check node) |
| `mugsun-cloud-admin` | 8200 | Optional. Spring Boot Admin instance monitor |

`mugsun-cloud-common` and `mugsun-cloud-config` are shared libraries and do not run standalone.

Business classes are synced from `mugsun-boot` into each module's `src/boot/` via `scripts/sync_from_boot.py`.

## Quick start (local & Docker)

Local development requires JDK 21 and Docker. One command starts Nacos, Postgres, Redis and all 14 processes:

```bash
git clone https://github.com/mugsun/mugsun-cloud.git && cd mugsun-cloud
./dev.sh up
```

To save memory, start only the 4 essential processes (~1.3 GB):

```bash
./dev.sh up system auth desk gateway
```

To build and launch the full Docker stack with the admin console at `http://localhost:8188`:

```bash
docker compose -f deploy/docker/docker-compose.yml up -d --build
docker compose -f deploy/docker/docker-compose.yml run --rm init show
```

## Current limits

- The PowerJob worker runs only in `mugsun-cloud-job`; the three analytics PowerJob processors are unavailable.
- Internal calls are HMAC-signed with `MUGSUN_INNER_SECRET` without transport encryption; restrict service ports to the private network.
- Read-only `demo` profile and multi-replica `gis`/`track`/`ai` have not been verified in microservice mode yet.
- The approval AI pre-check node is enabled via internal calls and requires `mugsun-cloud-ai` online with `MUGSUN_INNER_SECRET`.

## Next steps

<div class="ms-cards">

- [Gateway & canary](/en/cloud/gateway) Dynamic routes, rate limiting, lane canary and OpenAPI aggregation.
- [Deploy & extend](/en/cloud/deploy) Internal calls, observability, Helm charts and custom business services.
- [Backend overview](/en/boot/) Shared business features inherited from the monolith.

</div>
