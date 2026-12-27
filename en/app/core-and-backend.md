# Core & backend integration

`mugsun-app` consolidates high-frequency mobile logic under `core/`. Every module is imported by deep path so unused code is never bundled.

## Six core business primitives

| Module path | Key exports | Use case |
| --- | --- | --- |
| `core/hooks/useDict.ts` | `useDict`, `defineStaticDict`, `registerDictFetcher`, `createBootDictFetcher` | Two-layer dictionary cache, in-flight deduplication, tag themes and filter options |
| `core/hooks/useCountdown.ts` | `useCountdown`, `formatDuration` | `Date.now()` anchored countdown with `persistKey` recovery, immune to background drift |
| `core/hooks/useOptimistic.ts` | `useOptimistic` | Instant optimistic UI mutation, monotonic rollback guard and offline queue fallback |
| `core/hooks/useRealtime.ts` | `useRealtime`, `createUniSocketAdapter` | WebSocket with exponential backoff, offline pause/resume, heartbeat and send buffer |
| `core/utils/validator.ts` | `rules`, `validateValue`, `validateObject`, `isValidChinaIdCard` | Bilingual `<ms-form :rules>` factory including ISO 7064 Mod 11-2 ID card verification |
| `core/platform/native.ts` | `copyTextWithFeedback`, `scanQrCode`, `pickImages`, `downloadAndPreviewFile`, etc. (7 APIs) | Privacy-gated, permission-checked native bridge with HTTPS allowlist and Web fallback |

Alongside these six modules, `core/hooks/` ships `useRequest`, `useListPage`, `useFormGuard`, `useDraft`, `useAsyncAction`, `useUpload`, `useShare`, `useDeepLink`, `useEventBus`, `usePageLifecycle`, `useI18n`, `useNetwork`, `usePermission`, `useAppUpdate`, `useSubscribeMessage`, and `useFeatureFlag` — 20 hooks in total.

Bind file uploads to `<ms-upload :custom-request>` using `createMsUploadRequest()` from `core/http/upload-adapter.ts` to inherit auth headers, single-flight 401 refresh and upload progress automatically.

Extend `core/offline/queue.ts` for any domain action by registering a handler with `registerOfflineHandler(kind, fn)`.

## Five built-in `app-*` building blocks

`components/app-*` provides five reusable blocks verified across all five Vapor targets and composed automatically by the CLI scaffolds.

| Component | Purpose | Key props and slots |
| --- | --- | --- |
| `app-page` | Unified page shell (navbar, status states, tabbar, dev fab) | `routePath`, `title`, `status`, `beforeBack`, `#loading`, `#footer` |
| `app-hero-card` | Dual-layer `__sheen` hero card safe on Android Vapor | `tone` (`brand`/`obsidian`/`surface`), `eyebrow`, `title`, `badges`, `#action` |
| `app-metric-strip` | 2-to-4 column pure-Flex metric strip safe on 320px screens | `items`, `columns`, `dense`, `@select` |
| `app-filter-bar` | Debounced search bar + horizontal filter chips + count bar | `v-model`, `filters` (accepts `useDict.getOptions()`), `activeFilter`, `@search` |
| `app-section-card` | Section heading + elevated rounded card with skeleton state | `title`, `subtitle`, `actionText`, `padded`, `loading`, `#footer` |

## Switching backend adapters

Change `adapter` in `config/env.ts` to switch between `mock`, `rest`, and `mugsun-boot` without editing page code.

```ts
// config/env.ts
export const APP_ENV_DEFAULT = {
  adapter: 'mugsun-boot',
  baseUrl: 'https://api.example.com',
  uploadPath: '/system/file/upload',
}
```

New business modules call `getHttpClient()` directly or use `npm run gen:api` to generate typed clients without modifying `core/adapter/`.

## Live `mugsun-boot` API contract

`core/adapter/mugsun-boot.ts` implements authentication, business APIs and realtime channels against the real `mugsun-boot` controllers.

- Tokens are sent in `Authorization: <token>` without a `Bearer ` prefix, and Snowflake IDs are always typed as `string`.
- Activating the `mugsun-boot` adapter automatically registers `createBootDictFetcher()`, mapping `SysDict` fields and standard dictionary payloads.
- Login supports behavioral slider captcha, SMS verification login, forced password changes and pluggable SM2/SM4 encryption hooks.

| Capability | Endpoint | Bridge helper |
| --- | --- | --- |
| Password & SMS login | `POST /auth/login`, `POST /auth/sms-code`, `POST /auth/sms-login` | `getActiveAdapter()` |
| Password update & session | `POST /auth/update-password`, `GET /auth/info` | `getActiveAdapter()` |
| Dictionary fetch & batch preload | `GET /system/dict/dictionary?code=<type>`, `POST /system/dict/batch` | `createBootDictFetcher()` |
| File upload | `POST /system/file/upload` | `createMsUploadRequest()` |
| Realtime WebSocket channel | `WS /ws/message?token=<saToken>` (`ping`/`pong` heartbeat) | `createBootRealtimeOptions()` |
| Feedback & UGC report | `POST /system/feedback/submit` | `createBootFeedbackReporter()` |
| Analytics batch collect | `POST /track/collect` | `createBootTrackTransport()` |
| AI streaming chat & stop | `POST /system/ai/chat/stream`, `POST /system/ai/chat/stop` | `streamAiChat` / `stopAiChat` |

Run `npm run check:boot` to compare client paths against local `mugsun-boot` controller source and catch contract drift early.

## Next steps

<div class="ms-cards">

- [Production & store compliance](/en/app/production-compliance) Review payment, push, biometrics and five-platform store guardrails.
- [AI factory & CLI scaffolds](/en/app/ai-factory) Generate typed OpenAPI clients or full CRUD modules.
- [Backend overview](/en/boot/) Read the `mugsun-boot` documentation for permissions, tenancy and object storage.

</div>
