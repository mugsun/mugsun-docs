# Core & backend integration

`mugsun-app` consolidates reusable mobile primitives under `core/`. Modules are imported by deep path with no barrel files.

## Common core hooks

The table covers 11 of the 20 hook files in `core/hooks/`.

| File path | Key exports | Responsibility |
| --- | --- | --- |
| `useAppUpdate.ts` | `useAppUpdate`, `initMiniProgramUpdateWatcher`, `validateUpdateUrl` | Mini-program update watcher, version check and safe URL opening |
| `useAsyncAction.ts` | Async action wrapper | Duplicate-submit guard and loading state |
| `useDeepLink.ts` | Deep-link parser and navigator | Custom scheme parsing and guarded route navigation |
| `useDraft.ts` | Form draft persistence | Automatic input autosave and restoration |
| `useEventBus.ts` | `emitAppEvent`, `onAppEvent` | Lightweight cross-component bus (e.g. global Snackbar) |
| `useI18n.ts` | `useI18n` | Bilingual lookup synchronized with `uni.setLocale` |
| `useListPage.ts` | Paginated list state | Pull-to-refresh, infinite scroll and view states |
| `useNetwork.ts` | Network status watcher | Online/offline detection and subscriptions |
| `usePageLifecycle.ts` | Page lifecycle helper | Unified `onLoad`/`onPageShow`/`onBackPress` handling |
| `usePermission.ts` | Permission helper | Role and permission-code visibility checks |
| `useUpload.ts` | Upload helper | Image picking and upload progress tracking |

## Other core modules

| Path | Responsibility |
| --- | --- |
| `core/http/index.ts` | `createHttpClient`, ref-counted loading, single-flight 401 refresh and GET dedupe |
| `core/http/sse.ts` | `createSseStream`, `createMockSseStream`, chunked UTF-8 decoding and real `abort()` |
| `core/http/fault.ts` | Dev fault injector (slow latency, next `401`/`500`, simulated offline) |
| `core/offline/queue.ts` | `enqueueOfflineMutation`, `drainOfflineQueue`, `useOfflineQueue` optimistic queue |
| `core/storage/index.ts` | Namespaced prefix, schema versioning, TTL, quota eviction and secure-storage slot |
| `core/store/{app,auth,setting}.ts` | App state, auth session state and appearance/privacy/locale settings |
| `core/router/index.ts` | Typed router wrapper backed by `config/routes.ts` |
| `core/utils/{canonical,format,plain}.ts` | Pure helpers for ID normalization, formatting and Proxy stripping |

`core/offline/queue.ts` handles four mutation kinds: `feed:like`, `feed:bookmark`, message-read and notice-read.

On reconnect it replays idempotently with toggle cancellation and exponential backoff, pausing on `401` to preserve items.

## Shared page shell component

`components/app-page/app-page.uvue` is the single shared page shell in the main package, built on `ms-page` v2.

- Manages navbar, four view states (`ready`/`loading`/`empty`/`error`), skeleton loading and page error boundaries.
- Mounts `ms-tabbar`, `ms-feedback-host`, `ms-privacy-modal` and `ms-snackbar`.
- Applies `msBrandVars()` custom brand colors, light/dark theme classes and centered wide-screen max width.
- Mounts `ms-permission-banner` on active Android pages and the side dev-inspector trigger in dev mode.
- Exposes `activateFeedbackHost`, `setPageActive`, `handlePrivacyBackPress`, `handleBackPress`, `openPrivacy` and `scrollToTop`.
- Provides `#navbar-right`, `#header`, `#loading`, `#footer`, `#overlay` and default slots.

## Switching adapters and HTTP client

Change `adapter` in `config/env.ts` to switch between `mock`, `rest` and `mugsun-boot`.

API modules call `getHttpClient()` or `getActiveAdapter()` instead of calling `await uni.request(...)` directly.

## Live `mugsun-boot` API contract

`core/adapter/mugsun-boot.ts` matches the `mugsun-boot` mobile controllers under `/app/*`:

- Sends bare `Authorization: <token>` without a `Bearer ` prefix, plus optional `X-Tenant-Id`.
- Unwraps `R<T>` strictly (`code == 200 && success !== false`), handling rate-limit `40012` and forced password changes.
- Normalizes every Snowflake ID to `string` via `normalizeId()`.
- Scales slider `moveX` to natural image width and throttles tracks to at most `120` points via `throttleCaptchaTracks()`.

| Capability | Endpoint | Adapter method |
| --- | --- | --- |
| Captcha generate & verify | `GET /app/captcha/generate`, `POST /app/captcha/check` | `getCaptcha` / `verifyCaptcha` |
| SM2 public key | `GET /app/auth/sm2-public-key` | `login` (when SM2 is enabled) |
| Login / 2FA / refresh / logout | `POST /app/auth/login`, `/app/auth/two-factor`, `/app/auth/refresh`, `/app/auth/logout` | `login` / `verifyTwoFactor` / `logout` |
| Session & home summary | `GET /app/auth/me`, `GET /app/home` | `getProfile` / `getHome` (with SWR cache) |
| Todo list & detail | `GET /app/todos`, `GET /app/todos/{taskId}` | `getTodos` / `getDetail(id, 'todo')` |
| Messages list / detail / read | `GET /app/inbox/messages`, `/{id}`, `POST /{messageId}/read` | `getMessages` / `getDetail` / `markMessageRead` |
| Notices list / detail / read | `GET /app/inbox/notices`, `/{id}`, `POST /{id}/read` | `getNotices` / `getDetail` / `markNoticeRead` |

SSE chat streaming is disabled by default; set `aiStreamPath` in `config/env.ts` to enable `createSseStream()`.

Like, bookmark, SMS login, WeChat login, password change and account deletion return `501` until wired to your backend.

Run `npm run check:boot` to compare adapter paths against local `mugsun-boot` source and prevent contract drift.

## Next steps

<div class="ms-cards">

- [Production & store compliance](/en/app/production-compliance) Review compliance config, security guards and release gates.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Speed up feature delivery with generators and MCP tools.
- [Backend overview](/en/boot/) Read the `mugsun-boot` docs for RBAC, tenancy and storage.

</div>
