# Getting started & initialization

After cloning `mugsun-app`, the default `mock` adapter runs the full flow without starting a backend.

## Prerequisites

- Node.js 22.15 or newer (for gates, unit tests, scaffolds and the MCP server).
- HBuilderX 5.33 or newer (5.39+ recommended to compile and run Vapor Mode projects).

## Clone and run self-checks

```bash
# mugsun-app is currently private; after obtaining the project, run checks inside it
cd mugsun-app
npm run doctor
npm run check:all
```

`npm run check:all` has zero third-party npm dependencies, so `npm install` is not required.

It runs all 7 static gates followed by the native `tests/*.test.mjs` test suite.

Open the repository root in HBuilderX and run directly on Web, WeChat Mini Program, iOS or Android.

## Switch backend adapters

Copy `config/env.local.example.ts` to `config/env.local.ts` (already ignored by `.gitignore`).

You can also edit `adapter` and the matching base URL in `config/env.ts`:

- `mock`: Default mode with built-in offline fixtures and streaming mock AI replies.
- `rest`: Standard REST backend configured through `restBaseUrl`.
- `mugsun-boot`: Connects to `mugsun-boot` mobile endpoints via `bootBaseUrl`.

On WeChat Mini Program, `uni.getAccountInfoSync().miniProgram.envVersion` maps environments automatically.

`develop`, `trial` and `release` map to `dev`, `staging` and `prod`.

## Initialize a standalone project

When starting a new app from the template, run `npm run init:app` interactively or pass flags:

```bash
npm run init:app -- \
  --name "My App" \
  --slug my-app \
  --adapter mugsun-boot \
  --prod-url https://api.example.com \
  --appid __UNI__YOURID \
  --mp-appid wxYOURREALAPPID \
  --harmony-bundle com.yourcompany.yourapp \
  --company "Your Company Ltd." \
  --icp "ICP-XXXXXXXX-1A" \
  --email "support@example.com" \
  --clean-demo \
  --dry-run
```

| Flag | Effect |
| --- | --- |
| `--name` / `--slug` | Updates app display name and package slug (`manifest.json` and `package.json`) |
| `--adapter` | Selects backend adapter: `mock`, `rest` or `mugsun-boot` |
| `--prod-url` / `--staging-url` / `--dev-url` | Sets per-environment base URLs (`--base-url` also supported) |
| `--appid` / `--mp-appid` | Writes the uni-app AppID and WeChat Mini Program AppID |
| `--harmony-bundle` | Writes local `harmony-configs/AppScope/app.json5` bundle name |
| `--company` / `--icp` / `--email` | Updates operator, ICP filing and contact email in `config/compliance.ts` |
| `--clean-demo` | Removes template demo data and sample content |
| `--dry-run` | Previews affected files without writing to disk |

Updates are scoped to `PROD_CONFIG`, `STAGING_CONFIG` and `DEV_CONFIG` without overwriting local dev URLs.

## Sync UI library and verify integrity lock

The repository vendors `ms-ui` (`2.1.0`), `ms-kits` (`2.0.0`) and `ms-markdown` (`2.0.0`).

`uni_modules/.ms-ui-sync.json` tracks SHA-256 hashes for 363 files to prevent unintended edits.

```bash
# Offline SHA-256 lock check (included in check:all)
npm run check:ui

# Verify or preview sync from upstream (prefers sibling repo, falls back to GitHub)
npm run sync:ui -- --verify
npm run sync:ui -- --ref main --dry-run
```

`sync-ui.mjs` supports `--source`, `--ref`, `--remote`, `--check`, `--offline`, `--verify` and `--dry-run`.

## Multi-platform E2E regression

Regression scripts for Web and native Vapor targets live in `scripts/e2e/`:

```bash
# Web (Chrome) regression (start HBuilderX Web preview first)
node scripts/e2e/web-e2e.mjs --url http://localhost:5173 --out ./unpackage/e2e-web

# Android device / iOS simulator 17-page patrol (with HBuilderX vapor devtools)
node scripts/e2e/native-vapor-e2e.mjs --platform android --serial <adbSerial> --port <devtoolsPort>
node scripts/e2e/native-vapor-e2e.mjs --platform ios --port <devtoolsPort>
```

## Next steps

<div class="ms-cards">

- [Core & backend integration](/en/app/core-and-backend) Explore the 11 hooks, offline queue and `mugsun-boot` contract.
- [Production & store compliance](/en/app/production-compliance) Review compliance config, security helpers and release gates.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Use the 10-tool MCP server and 3 zero-dependency generators.

</div>
