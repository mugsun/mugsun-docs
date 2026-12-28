---
title: Getting started
description: Launch mugsun 1.0.0 locally in 5 minutes with three Docker commands, or run from source to build your first module.
---

# Getting started

With Docker (Compose v2.17+), three commands launch the complete backend, admin console, PostgreSQL, and Redis in 5 minutes.

<div class="ms-steps">

### Clone and start the stack

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d
```

Pulls prebuilt multi-arch GHCR images with zero local compilation. Add `--build` when rebuilding from modified source code.

Checkpoint: `docker compose -f docker-compose.full.yml ps` shows all containers as `Up (healthy)`.

### Print the generated admin password

```bash
docker compose -f docker-compose.full.yml run --rm init show
```

Checkpoint: the terminal prints the generated password for `admin` and the URL `http://127.0.0.1:8088`.

### Sign in to the admin console

Open <http://127.0.0.1:8088>, sign in with `admin` and the printed password, then change it when prompted.

![Workbench shown after signing in](/screenshots/pc-workbench.png)

</div>

::: warning For local evaluation only
Before going public, follow [Production & go-live](/en/guide/production) to inject secrets and proxy rules, then verify [Security checklist](/en/boot/security-checklist).
:::

| Common need | How |
| --- | --- |
| Change port or allow LAN access | Set `MUGSUN_HTTP_PORT` (default `8088`) and `MUGSUN_HTTP_BIND=0.0.0.0` |
| Change timezone or wipe trial data | Set `MUGSUN_TZ`; run `docker compose -f docker-compose.full.yml down -v` |
| Switch to MySQL or a domestic DB | Add the target Maven profile from [Xinchuang & multi-DB](/en/guide/xinchuang) |
| Try the mobile library first | Open the [Live demo](/en/demo#ms-ui) directly in your browser |

::: details Stuck on startup? Check these three items first
- Slow or failing image pulls: configure registry mirrors or a proxy in Docker `daemon.json` and restart Docker.
- Port 5432 or 6379 already in use: export `MUGSUN_DB_PORT=55432 MUGSUN_REDIS_PORT=56379` before starting compose and the JAR.
- JAR exits immediately without `dev`: production startup guards block missing keys; see [Error reference](/en/guide/errors#startup).
:::

## Start from source {#local-development}

Prerequisites: JDK 21, Maven 3.9+, Docker, Node.js 22.13+, and pnpm 11.11+.

<div class="ms-steps">

### Start infrastructure and backend

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose up -d
./mvnw -pl mugsun-boot-server -am package -DskipTests
export MUGSUN_INIT_PASSWORD='<your initial password>'
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

Checkpoint: `curl http://localhost:8080/ping` returns `"code":200` and confirms the Virtual Thread runtime is up.

### Start the admin console {#start-the-admin-console}

```bash
cd .. && git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install && pnpm dev
```

Open <http://localhost:3006> and sign in with `admin` and the password you exported above.

### Send your first analytics event

Create an app under Tracking -> Apps to get an `appKey`, then install and trigger your first event:

::: code-group

```bash [pnpm]
pnpm add @mugsun/track-web
```

```bash [npm]
npm install @mugsun/track-web
```

:::

```ts
import { createTracker } from '@mugsun/track-web'

const tracker = createTracker({
  endpoint: 'http://localhost:8080',
  appKey: '<your appKey>',
})
tracker.track('hello_mugsun')
```

</div>

## Ship your first module in 10 minutes

<div class="ms-cards">

- [Your first API](/en/boot/tutorial/first-api) Add `GET /hello` in the backend and call it with a session token.
- [Your first CRUD](/en/boot/tutorial/first-crud) Create a table, CRUD endpoints, and permission codes end to end.
- [Error reference](/en/guide/errors) Look up HTTP, captcha, crypto, and startup errors in seconds.
- [Xinchuang & multi-DB](/en/guide/xinchuang) Switch cleanly to MySQL, openGauss, DM8, or KingbaseES.

</div>
