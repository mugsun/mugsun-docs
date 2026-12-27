# Getting started & branding

After cloning `mugsun-app`, mock mode runs the full authentication, compliance and DevTools flow in seconds without starting a backend.

## Prerequisites

- Node.js 22 or newer (for static gates, unit tests, scaffolds and the MCP server).
- HBuilderX 5.34 or newer (to compile and run uni-app x Vapor Mode projects).

## Clone and run self-checks

```bash
git clone https://github.com/mugsun/mugsun-app.git
cd mugsun-app
npm run check:all
npm run doctor
```

`npm run check:all` runs all 8 static gates and the full native test suite with zero npm dependencies, so `npm install` is not required.

Open the folder in HBuilderX and run on Web, WeChat Mini Program, iOS, Android or HarmonyOS.

## Export a standalone project

When starting a new app from the starter, use `init:app` to export a clean project with your app name, package settings and backend mode.

```bash
npm run init:app -- --out ../my-shop-app --name "My Shop" --adapter rest
```

Run `npm run init:app` with no flags for the interactive wizard. Export preserves `unpackage/res/icons/` icon assets automatically.

To strip optional units such as DevTools, preview and apply with `cleanup`:

```bash
npm run cleanup -- --list
npm run cleanup -- --unit devtools --dry-run
```

## One-command branding

Use `npm run brand` to update app names, primary brand color, theme preset, legal entity info and API base URL in one idempotent pass without touching `manifest.json`.

```bash
npm run brand -- \
  --name "PetJoy" \
  --name-en "PetJoy" \
  --primary "#10B981" \
  --company "PetJoy Tech" \
  --adapter mugsun-boot \
  --api "https://api.petjoy.com"
```

| Flag | Effect |
| --- | --- |
| `--name` / `--name-en` | Updates Chinese and English app display names and compliance strings |
| `--primary` | Sets the default custom primary color (strict `#RRGGBB` validation) |
| `--preset` | Switches built-in preset: `default`, `obsidian`, `wechat`, or `indigo` |
| `--company` / `--icp` / `--email` | Updates operator, ICP filing and support email in About and legal pages |
| `--share-url` | Configures the base share URL (`https://` enforced) |
| `--adapter` / `--api` | Switches backend adapter and updates environment URLs and host allowlist |
| `--dry-run` | Previews affected files without writing to disk |

## Generate five-platform icons

Prepare one `1024×1024` source image and run `gen:icons` to produce all platform icons and update icon slots in `manifest.json`.

```bash
npm run gen:icons -- --src ./brand-1024.png
npm run gen:icons -- --src ./brand-1024.png --dry-run
```

App `1024×1024` icons are exported as opaque RGB without an alpha channel to satisfy Apple App Store ITMS-90717 checks.

The command also outputs `static/logo.png`, `static/favicon.png` and HarmonyOS layered icon assets (`layered_image.json`).

## Manage addons and sync ms-ui

The starter includes `ms-ui`, `ms-kits` and `ms-webview` by default. The remaining 7 official addons install on demand to keep the mini-program main package lean.

```bash
npm run addon -- list
npm run addon -- add ms-chart,ms-markdown
npm run addon -- remove ms-chart
```

| Addon | Purpose |
| --- | --- |
| `ms-chart` | Zero-dependency Canvas 2D charts (line, bar, pie, etc.) |
| `ms-markdown` | Streaming Markdown rendering for AI chat and notices |
| `ms-editor` | Mobile rich-text and Markdown editor |
| `ms-camera` | Camera preview, photo capture and video recording |
| `ms-graph` | Graph and topology visualization |
| `ms-blur` | Cross-platform frosted glass blur container |
| `ms-svg` | Vector SVG rendering |
| `ms-webview` | Built-in WebView with HTTPS host allowlist (pre-installed) |

To upgrade components from upstream `mugsun-uniappx-ui` or verify local integrity against SHA-256 locks:

```bash
npm run sync:ui -- --verify
npm run check:ui
```

## Next steps

<div class="ms-cards">

- [Core & backend integration](/en/app/core-and-backend) Explore the built-in hooks, `app-*` blocks and `mugsun-boot` contract.
- [Production & store compliance](/en/app/production-compliance) Review payment, push, biometrics and store submission checklists.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Generate pages, tabs and full CRUD slices in one command.

</div>
