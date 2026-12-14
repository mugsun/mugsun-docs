# Microservice edition overview

The microservice edition splits the [monolith](/en/boot/) into a gateway and several services. The business code is still that one copy.

Processes, databases, calls, and failure behavior are defined on the [architecture](/en/guide/architecture) page.

This page only explains how to start it. API paths match the monolith. Point the admin console at the gateway.

## Quick start (local & Docker)

Local development requires JDK 21 and Docker. One command starts Nacos, Postgres, Redis and all 14 processes:

```bash
git clone https://github.com/mugsun/mugsun-cloud.git && cd mugsun-cloud
./dev.sh up
```

To use less memory, start only the four processes below. That is a subset. The full list is on the [architecture](/en/guide/architecture) page.

```bash
./dev.sh up system auth desk gateway
```

To build and launch the full Docker stack with the admin console at `http://localhost:8188`:

```bash
docker compose -f deploy/docker/docker-compose.yml up -d --build
docker compose -f deploy/docker/docker-compose.yml run --rm init show
```

## Gaps

Gaps between the code and the target, and checks that were not re-run, are on the [architecture](/en/guide/architecture) page.

## Next steps

<div class="ms-cards">

- [Architecture](/en/guide/architecture) Processes, databases, calls, and what happens on failure.
- [Gateway and canary](/en/cloud/gateway) Routing, rate limit, and lane switches.
- [Deploy and extend](/en/cloud/deploy) Internal calls, Helm, and a separate business service.

</div>
