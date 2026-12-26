# mugsun-docs

[简体中文](./README.md) · [English](./README_EN.md)

[![Docs CI](https://github.com/mugsun/mugsun-docs/actions/workflows/docs-ci.yml/badge.svg?branch=main)](https://github.com/mugsun/mugsun-docs/actions/workflows/docs-ci.yml)
[![Deploy docs](https://github.com/mugsun/mugsun-docs/actions/workflows/deploy-docs.yml/badge.svg?branch=main)](https://github.com/mugsun/mugsun-docs/actions/workflows/deploy-docs.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

Source repository for the mugsun documentation site [docs.mugsun.com](https://docs.mugsun.com/en/), built with VitePress.

Chinese pages live at the root and English pages live under `en/`, kept one-for-one in sync.

## Local Preview

Requires Node.js 22 and pnpm 11.

```bash
git clone https://github.com/mugsun/mugsun-docs.git && cd mugsun-docs
pnpm install --frozen-lockfile
pnpm run docs:dev
```

Open <http://localhost:5173>. Do not pass `--host` when running the dev server locally.

## Structure

| Path | Contents |
| --- | --- |
| `guide/` | Introduction, getting started, architecture, benchmarks, FAQ and upgrade guides |
| `boot/` | Backend configuration, features, tutorials and deployment guides |
| `pc/` | Admin console development, UI checks and Docker deployment |
| `track/` | Browser analytics SDK installation, plugins, privacy and dashboards |
| `core/` `start/` `uniappx/` | Shared libraries, project generator and ms-ui uni-app x components |
| `en/` | English mirror of all sections above |
| `.vitepress/config/` | Site config (`zh.ts` for Chinese, `en.ts` for English, `llms.ts` for `llms.txt`) |
| `public/` | Images, H5 demos, benchmark charts and brand assets |
| `docs/STYLE.md` | Writing and visual guidelines |

## Build & Checks

Run a full production build locally before committing; VitePress fails on any internal dead link:

```bash
pnpm run docs:build
python3 scripts/check-doc-width.py --all
python3 scripts/check-workflows.py
```

Set `DOCS_BASE` to deploy under a sub-path (defaults to `/` for `docs.mugsun.com`). Preview built output with `pnpm run docs:preview`.

## Related Repositories

| Repository | Description |
| --- | --- |
| [mugsun-boot](https://github.com/mugsun/mugsun-boot) | Modular backend (`1.0.0`) |
| [mugsun-pc](https://github.com/mugsun/mugsun-pc) | Admin console (`1.0.0`) |
| [mugsun-track](https://github.com/mugsun/mugsun-track) | Browser analytics SDK (`@mugsun/track-web@1.0.0`) |
| [mugsun-core](https://github.com/mugsun/mugsun-core) | Shared backend libraries (`1.0.0`) |
| [mugsun-uniappx-ui](https://github.com/mugsun/mugsun-uniappx-ui) | uni-app x component library ms-ui (`1.0.0`) |

## Contributing & License

See [CONTRIBUTING.md](./CONTRIBUTING.md) before opening an issue or pull request.

MIT License — see [LICENSE](./LICENSE). The brand font license is at `public/brand/LICENSE-Saira-OFL.txt`.
