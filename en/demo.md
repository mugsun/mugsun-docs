---
title: Live demo
description: Explore the live read-only admin demo (demo.mugsun.com) and interactive ms-ui H5 demo, or run the full stack locally with Docker.
---

# Live demo

Open the [public read-only admin console](https://demo.mugsun.com) or tap the live `ms-ui` mobile demo right below with zero setup. Run three Docker commands locally when you want full read/write and AI capabilities.

<div class="ms-cards">

- [Hosted read-only admin console](#admin) Visit `demo.mugsun.com` and browse with the public visitor account.
- [Interactive mobile component demo](#ms-ui) Tap live `ms-ui` screens and switch dark/light themes with zero setup.
- [Run the admin console locally](#local) Three Docker commands start the backend, console, PostgreSQL, and Redis.
- [Deploy a read-only demo site](#readonly) Open your own deployment to visitors while rejecting all write requests.

</div>

## Hosted read-only admin console {#admin}

A public read-only instance is live, running the real `mugsun-boot` (`prod,demo` profile), `mugsun-pc`, PostgreSQL, and Redis:

- **URL**: <https://demo.mugsun.com>
- **Visitor username**: `demo`
- **Visitor password**: `MugsunDemo2026!` (prefilled on the sign-in screen with a one-click fill button)

All mutations, uploads, AI calls, and OpenAPI routes are double-blocked by the application read-only filter and a least-privilege PostgreSQL role (`403 DEMO_READONLY`).

![Workbench shown after signing in](/screenshots/pc-workbench.png)

## Interactive mobile component demo {#ms-ui}

Below is the live H5 build of `ms-ui` (`mugsun-uniappx-ui`), complete with preset page tabs, dark/light theme sync, and mobile QR preview.

<InlinePhoneDemo />

More ways to explore:

- Open any [component page](/en/uniappx/components/button); wide viewports dock a live phone preview synced to that component.
- Launch the <a href="/demo/index.html" target="_blank">full H5 demo project</a> in a new tab to browse every component and scene template.

## Run the admin console locally {#local}

The public read-only demo disables writes, uploads, and external LLM calls. To test full read/write flows and the AI center across all 103 pages with Docker (Compose v2.17+):

::: code-group

```bash [GitHub]
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d
docker compose -f docker-compose.full.yml run --rm init show
```

```bash [Gitee (CN mirror)]
git clone https://gitee.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml -f docker-compose.cn.yml up -d --build
docker compose -f docker-compose.full.yml run --rm init show
```

:::

This pulls prebuilt GHCR multi-arch images by default with zero compilation; append `--build` to rebuild from source.

In mainland China, Docker `daemon.json` does not accelerate `ghcr.io`; see [China mainland mirror setup](/en/guide/getting-started#cn-mirrors).

Before pulling an Aliyun ACR image, verify the organization image is published and public; otherwise layer `docker-compose.cn.yml` to build locally with domestic mirrors.

Open <http://127.0.0.1:8088> and sign in with `admin` and the password printed by the last command.

![Zero-raster split-screen white-label login stage](/screenshots/pc-login.png)

![2:1 modern workbench shown after signing in](/screenshots/pc-workbench.png)

Recommended tour after signing in:

| Area | Menu | Highlights |
| --- | --- | --- |
| RBAC & audit | System settings | Menu/button grants, data scopes, and operation log hash-chain verify |
| Workflow & codegen | Workflow / Low-code | Visual approval designer, live preview of backend/frontend/SQL output |
| GIS & 3D scenes | GIS | 2D OpenLayers and 3D Cesium switching, layers, and spatial queries |
| Self-hosted analytics | Tracking | The console ships with the SDK enabled — browse a few pages to see live visits |
| Models & RAG | AI center | Model providers, knowledge base retrieval, app canvas, and MCP tools |

See [Getting started](/en/guide/getting-started) to customize ports, timezones, or run from source.

## Deploy a read-only demo site {#readonly}

To share a public preview without exposing mutations, enable the backend read-only demo mode so every write request returns `DEMO_READONLY`.

<div class="ms-flow ms-flow--3">

1. Prepare the visitor account and demo data in normal mode.
2. Generate passwords for the three low-privilege database accounts.
3. Restart with `docker-compose.demo.yml` layered on top.

</div>

The repo's `deploy/demo/` ships a turnkey kit with prebuilt GHCR image pulls, Caddy 2 auto-HTTPS, and one-command reset.

See [Read-only demo mode](/en/boot/demo-mode) for commands, allow-listed routes, and operational guardrails.

## Next steps

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Run from source or customize ports and timezones.
- [Production & go-live](/en/guide/production) Topology, secret generation, and interactive launch checklist.
- [ms-ui overview](/en/uniappx/) Browse 137 core components (151 interactive docs pages) and 9 scene guides.
- [Read-only demo mode](/en/boot/demo-mode) Configure a safe public demo environment.

</div>
