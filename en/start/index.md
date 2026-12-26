# Project generator

[mugsun-start](https://github.com/mugsun/mugsun-start) is the project generator for mugsun (`0.1.0-SNAPSHOT`), built on Spring Initializr.

After picking a project type and optional modules, it previews the directory layout and produces a downloadable archive.

::: warning In development — not live yet
`/starter.zip` currently outputs a generic Spring Boot skeleton and does not bundle mugsun `1.0.0` templates yet.

`start.mugsun.com` is not deployed yet. To run or build on mugsun today, clone `mugsun-boot` directly and follow [Getting started](/en/guide/getting-started).
:::

![Wizard UI](/readme/start-wizard-en.png)

The screenshot above shows the wizard running locally with built-in mock metadata.

## Recommended way to start today

To start a mugsun `1.0.0` project now, clone `mugsun-boot` and bring up the full stack with Docker Compose:

```bash
git clone https://github.com/mugsun/mugsun-boot.git && cd mugsun-boot
docker compose -f docker-compose.full.yml up -d --build
docker compose -f docker-compose.full.yml run --rm init show
```

See [Getting started](/en/guide/getting-started) for ports, credentials, and running from source.

## Run the generator locally

To try the generator source locally or contribute, run the server and wizard UI as follows.

<div class="ms-steps">

### Start the generator server

The server lives in `server/` (Spring Boot 3 + Spring Initializr) and requires JDK 21:

```bash
git clone https://github.com/mugsun/mugsun-start.git && cd mugsun-start/server
./mvnw spring-boot:run
```

It listens on port `8090` by default; override with `MUGSUN_START_PORT`.

### Download a skeleton archive

```bash
curl -o demo.zip 'http://localhost:8090/starter.zip?type=mugsun-backend'
```

### Start the wizard UI

The UI lives in `web/` (Vue 3 + Element Plus) and requires Node.js 22 and pnpm 11:

```bash
cd mugsun-start/web
pnpm install
pnpm dev
```

Open <http://localhost:3093>. By default the wizard uses built-in mock data and does not require the backend.

</div>

To connect the UI to your local server, put `VITE_API_BASE=http://localhost:8090` in `web/.env.local` and restart `pnpm dev`.

## Options and endpoints

| Option | Current values |
| --- | --- |
| Project type | `mugsun-backend` (backend only), `mugsun-fullstack` (backend + frontend) |
| Optional modules | `gis`, `track`, `ai` (core system & auth modules are always included) |
| Database | PostgreSQL only for now |

| Endpoint | Description |
| --- | --- |
| `GET /metadata/client` | Standard Initializr metadata (send `Accept: application/vnd.initializr.v2.2+json`) |
| `GET /api/v1/metadata` | Metadata used by the wizard UI |
| `POST /api/v1/preview` | Returns the generated file tree for selected options |
| `GET /starter.zip`, `POST /starter.zip` | Generates and downloads the archive (returns 429 + `Retry-After` over concurrency cap) |

::: details Build variables for the wizard UI
Running `pnpm build` requires setting one of the two variables below or the build fails:

| Variable | Description |
| --- | --- |
| `VITE_API_BASE` | Backend URL; use `/` for same-origin deployment or a full origin for cross-origin |
| `VITE_USE_MOCK` | Set to `1` to build a mock-data demo; takes precedence over `VITE_API_BASE` |

Both variables are baked in at build time (for example in `web/.env.production.local`) and require a rebuild after changes.
:::

## Current limitations

- Still at `0.1.0-SNAPSHOT`; `/starter.zip` produces a generic Spring Boot skeleton without mugsun code.
- No hosted instance exists yet; `start.mugsun.com` is not live.
- Only PostgreSQL is selectable; no Maven artifacts, npm packages, or Docker images are published.

## Next steps

<div class="ms-cards">

- [Getting started](/en/guide/getting-started) Launch the full mugsun `1.0.0` stack with Docker Compose.
- [Backend overview](/en/boot/) Inspect `mugsun-boot` modules and Maven build profiles.

</div>
