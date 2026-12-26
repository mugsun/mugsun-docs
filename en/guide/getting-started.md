---
title: Getting started
description: Start mugsun 1.0.0 locally with three Docker commands, or run backend and console from source.
---

# Getting started

With Docker (Compose v2.17+), three commands launch the full platform, PostgreSQL, and Redis on your machine.

<div class="ms-steps">

### Clone and start

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d --build
```

Expected result: all containers reach `Up (healthy)`. The first run builds images locally.

### Print the initial password

```bash
docker compose -f docker-compose.full.yml run --rm init show
```

Expected result: the terminal prints the generated initial `admin` password and login URL.

### Sign in to the console

Open <http://127.0.0.1:8088>, sign in with `admin` and the printed password, then change it on first login.

![Workbench shown after signing in](/screenshots/pc-workbench.png)

</div>

::: warning For local evaluation only
Production deployments require explicit keys, an initial password, and trusted proxies. See [Configuration](/en/boot/configuration) and [Security checklist](/en/boot/security-checklist).
:::

| Need | How |
| --- | --- |
| Change port or bind LAN | Set `MUGSUN_HTTP_PORT` (default `8088`) and `MUGSUN_HTTP_BIND=0.0.0.0` |
| Change timezone or reset data | Set `MUGSUN_TZ`; run `docker compose -f docker-compose.full.yml down -v` |
| Switch to MySQL or domestic DB | See Maven profile commands in [Xinchuang & multi-DB](/en/guide/xinchuang) |
| Try the mobile library directly | Open the [Live demo](/en/demo#ms-ui) with zero local installation |

::: details Common blockers: registry mirrors, port conflicts, or startup guard
- If Docker Hub pulls fail, configure `registry-mirrors` or proxy settings in Docker `daemon.json` and restart Docker.
- If port 5432 or 6379 is busy, export `MUGSUN_DB_PORT=55432 MUGSUN_REDIS_PORT=56379` before running compose and the JAR.
- Running the JAR without `dev` activates production startup guards; see [Error reference](/en/guide/errors#startup).
:::

## Start from source {#local-development}

Prerequisites: JDK 21, Maven 3.9+, Docker, Node.js 22.13+, and pnpm 11.11+.

<div class="ms-steps">

### Start the backend

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose up -d
./mvnw -pl mugsun-boot-server -am package -DskipTests
export MUGSUN_INIT_PASSWORD='<your initial password>'
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

Verify with `curl http://localhost:8080/ping`.

### Start the admin console {#start-the-admin-console}

```bash
cd .. && git clone https://github.com/mugsun/mugsun-pc.git && cd mugsun-pc
pnpm install && pnpm dev
```

Open <http://localhost:3006> and sign in with `admin` and the password exported above.

### Send your first analytics event

Create an app under Tracking -> Apps to get an `appKey`, then install and initialize the SDK:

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

## Next steps

<div class="ms-cards">

- [Your first API](/en/boot/tutorial/first-api) Add `GET /hello` in the backend and call it with a token.
- [Error reference](/en/guide/errors) Look up HTTP, captcha, crypto, and startup errors in seconds.
- [Performance benchmarks](/en/guide/benchmark) Inspect 10M-row multi-DB results and reproduction scripts.
- [Xinchuang & multi-DB](/en/guide/xinchuang) Switch between PostgreSQL, MySQL, openGauss, DM8, and KingbaseES.

</div>
