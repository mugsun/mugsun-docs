---
title: Live demo
description: Interact with the live ms-ui H5 demo in your browser, or run the full admin console locally with Docker.
---

# Live demo

Try the live `ms-ui` mobile demo right below with zero installation, or run three Docker commands to launch the complete 103-page admin console locally.

<div class="ms-cards">

- [Interactive mobile component demo](#ms-ui) Tap live `ms-ui` screens and switch dark/light themes with zero setup.
- [Run the admin console locally](#local) Three Docker commands start the backend, console, PostgreSQL, and Redis.
- [Deploy a read-only demo site](#readonly) Open your own deployment to visitors while rejecting all write requests.

</div>

## Interactive mobile component demo {#ms-ui}

Below is the live H5 build of `ms-ui` (`mugsun-uniappx-ui`), complete with preset page tabs, dark/light theme sync, and mobile QR preview.

<InlinePhoneDemo />

More ways to explore:

- Open any [component page](/en/uniappx/components/button); wide viewports dock a live phone preview synced to that component.
- Launch the <a href="/demo/index.html" target="_blank">full H5 demo project</a> in a new tab to browse every component and scene template.

## Run the admin console locally {#local}

There is no public hosted admin console yet. With Docker (Compose v2.17+), you can launch all 103 pages locally:

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d
docker compose -f docker-compose.full.yml run --rm init show
```

This pulls prebuilt GHCR multi-arch images by default with zero compilation; append `--build` to rebuild from source.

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
