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

API contract modules live under `mugsun-cloud-service-api` and `mugsun-cloud-ops-api` (`system-api`, `desk-api`, `resource-api`, `flow-api`).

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

For distributed tracing, attach `opentelemetry-javaagent.jar` via `MUGSUN_JAVA_OPTS`; traces align with the gateway's `traceparent` extraction.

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
