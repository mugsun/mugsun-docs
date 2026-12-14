# Deploy & extend

This page covers internal service calls, observability, Kubernetes Helm deployment and building custom business microservices.

## Internal calls & fallbacks

Service-to-service calls use `/inner/**` directly over the private network via `InnerClient` and are blocked at the gateway.

Each call propagates tenant context, canary lane and locale, with HMAC request/response signing using `MUGSUN_INNER_SECRET` and nonce replay protection.

Three protections are enabled by default in `mugsun-cloud-common`:

- Per-instance, per-endpoint, per-tenant circuit breaking (`InnerBreakers`).
- Endpoint and per-tenant concurrency gating (`InnerGate`).
- Deadline-propagated SQL query timeouts for both MyBatis and `JdbcTemplate` (`InnerQueryTimeout` and `InnerJdbcTimeoutPostProcessor`).

Callers can use `InnerClient.callOrFallback` or `callOrDefault` to degrade gracefully when a downstream service is offline, busy or circuit-open.

## Extending with custom microservices

There are seven contract modules under `mugsun-cloud-service-api` and `mugsun-cloud-ops-api`. Besides the four named in examples here, the set also includes `log-api`, `scope-api`, and `user-api`.

`examples/mugsun-cloud-biz-template` provides a standalone business service template:

- Depends on `mugsun-cloud-common` and `mugsun-cloud-system-api` to inherit Sa-Token auth and tenant isolation.
- Injects `SystemApiClient` to query non-sensitive user summaries and dictionary items with built-in fallbacks.
- Registers a dynamic route in Nacos to expose `/biz/**` without modifying gateway code.

## Observability (Prometheus + Grafana)

`deploy/observability/` ships a Prometheus and Grafana compose overlay with a prebuilt dashboard:

```bash
MUGSUN_GRAFANA_PASSWORD='<your-password>' \
  docker compose \
  -f deploy/docker/docker-compose.yml \
  -f deploy/observability/docker-compose.observability.yml \
  up -d
```

OpenTelemetry comes later. The trace id rules are on the [architecture](/en/guide/architecture) page.

An id that is not 32 hexadecimal characters is not written into `traceparent`, and no second chain is started for it (one request split across two log traces is harder to debug); `X-Trace-Id` is still forwarded as before. Once the entry filter has normalized the id to 32 hex, both are the same id.

### Monitor center direct token

Direct `/actuator` access to each business service must carry the `X-Mugsun-Monitor-Token` header (`mugsun.cloud.monitor.token`, env `MUGSUN_MONITOR_TOKEN`, at least 32 chars); the monitor center (Spring Boot Admin) uses the same token to read memory, threads, and log levels from every instance. Direct calls without the right token get 404; `health` itself answers liveness for anyone but returns no detail components without an identity. Gateway traffic still goes through login and permission checks.

In the bundled compose setup, `gen-secrets.sh` generates a 64-hex token on first boot into each service's secret file and the file the monitor center can read (the gateway volume; the gateway process does not read it). **Existing secret volumes are not backfilled with this line**: after upgrading, the monitor center's sensitive pages will be empty (`health` still works). To restore, add the same token line to both secret files and restart the containers, or rebuild all secrets with `down -v`. Outside the dev profile the monitor center refuses to start while its password is unset or still the public default `mugsun`.

CSRF is enabled on the admin UI (2026-12-14): the login page and SPA carry the token via the `XSRF-TOKEN` cookie plus a request header, and cross-site forged POSTs get 403. The only exemption is `POST /mcp` (the SBA 4.x UI's JSON-RPC client uses fetch without the header; that endpoint only accepts `application/json`, which cross-site forms cannot produce and preflight blocks anyway). Embedding still relies on disabled `X-Frame-Options`; clickjacking exposure is mitigated by the password guard and the port binding localhost by default. Direct instance access from the admin server uses the monitor token above, not the browser session.

Inner-call secrets (2026-12-14 hardening): services may keep using the shared `MUGSUN_INNER_SECRET` (at least 32 chars). On top of that, `mugsun.cloud.inner.caller-secrets.<service>` gives an individual caller its own secret — a caller with one is verified only against its own secret, so the shared secret can no longer impersonate it. `mugsun.cloud.inner.allowed-callers` is a strict allowlist: once any entry exists, unlisted inner paths are denied; with no entries, any verified caller passes (a startup warning says so — whitelist the sensitive paths such as param upsert, password records, log cleaning, tenant purge, and batch attach deletes). The todo query (`/inner/flow/app/todos`) additionally requires a per-caller secret or a whitelist entry for that path.

## Kubernetes (Helm) deployment

Production clusters can deploy via the Helm chart in `deploy/k8s/helm/mugsun-cloud`, injecting all secrets from `existingSecret`:

```bash
helm upgrade --install mugsun deploy/k8s/helm/mugsun-cloud \
  -n mugsun \
  --set external.nacosAddr=nacos.infra.svc.cluster.local:8848 \
  --set external.jdbcUrl=jdbc:postgresql://pg.infra.svc.cluster.local:5432/mugsun \
  --set external.redisHost=redis.infra.svc.cluster.local \
  --set ingress.host=admin.example.com
```

The chart includes rolling updates, non-root security contexts, readiness/liveness probes, HPA, PDB and per-service `enabled` flags.

## Monolith vs microservice parity check

Use `scripts/boot_cloud_parity.py` to compare HTTP status codes, response codes and payload structures across both editions for the same request set.
