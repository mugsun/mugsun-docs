# Gateway & canary

`mugsun-cloud-gateway` is the single public entry point built on Spring Cloud Gateway (WebFlux).

It handles path routing, client IP sanitization, rate limiting, dynamic routes, lane canary and OpenAPI aggregation.

Authentication and permissions stay in each service. The gateway does not parse tokens and always blocks `/inner`.

## Key environment switches

| Variable | Default | Description |
| --- | --- | --- |
| `MUGSUN_OPENAPI_TRUSTED_PROXIES` | empty | Trusted reverse-proxy CIDRs for `X-Forwarded-*` headers |
| `MUGSUN_GATEWAY_DENY_IPS` | empty | Blocked client CIDRs (returns 403) |
| `MUGSUN_GATEWAY_ALLOW_IPS` | empty | Allowed client CIDRs when non-empty |
| `MUGSUN_GATEWAY_RESTRICTED_PATHS` | empty | Path prefixes restricted to `MUGSUN_GATEWAY_RESTRICTED_ALLOW_IPS` |
| `MUGSUN_GATEWAY_RATE_LIMIT` | empty | Default IP quota as `count/duration` (e.g. `600/60s`) |
| `MUGSUN_GATEWAY_RATE_LIMIT_PATHS` | empty | Per-prefix quotas (e.g. `/auth/login=20/60s,/track=unlimited`) |
| `MUGSUN_GATEWAY_RATE_LIMIT_STORE` | empty | Empty means unset: an in-process memory bucket. `REDIS` selects the shared bucket |
| `MUGSUN_GATEWAY_RATE_LIMIT_REDIS_URI` | empty | Required when the store is `REDIS`. If Redis is down, that attempt falls back to memory |
| `MUGSUN_GATEWAY_DYNAMIC_ROUTES` | `false` | Load live routes from Nacos `mugsun-gateway-routes.yaml` |
| `MUGSUN_GATEWAY_LANES` | `false` | Load live canary rules from Nacos `mugsun-gateway-lanes.yaml` |
| `MUGSUN_GATEWAY_API_DOCS` | `false` | Enable aggregated OpenAPI endpoints across services |

## Aggregated OpenAPI docs

API docs are disabled by default in production. For dev or test, set `MUGSUN_GATEWAY_API_DOCS=true` on the gateway and `SPRINGDOC_API_DOCS_ENABLED=true` on target services.

When enabled, the gateway exposes:

- `GET /v3/api-docs/swagger-config`: discovers registered backend services (excluding gateway and admin).
- `GET /v3/api-docs/{service}`: proxies OpenAPI JSON for discovered services only and rewrites `servers` to the gateway prefix.
- `GET /swagger-ui/swagger-initializer.js`: serves a relative `configUrl` so Swagger UI works both directly and behind `/api`.

## End-to-end canary (Lane)

Start canary instances with `MUGSUN_LANE=canary` so Nacos records the lane metadata.

Untagged traffic only reaches stable instances. Tagged traffic prefers matching lane instances and falls back to stable ones.

Rules support client IP, host and deterministic percentage hashing, and propagate `X-Mugsun-Lane` across internal service calls.

## Request tracing & W3C `traceparent`

The gateway assigns `X-Trace-Id` to every request and response so gateway access logs match backend logs.

When `X-Trace-Id` is absent and a valid W3C `traceparent` header is present, the gateway reuses its 32-hex trace ID.
