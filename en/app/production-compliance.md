# Production & store compliance

`mugsun-app` ships bilingual offline compliance config, security guards, observability buffers and release gates.

Platform status: Web, WeChat Mini Program build, iOS simulator and Android device are verified; HarmonyOS awaits device QA.

## Built-in compliance and security modules

| Module path | Capability | Key guardrails |
| --- | --- | --- |
| `config/compliance.ts` | Single source for app name, operator, ICP and disclosures | Bilingual offline Terms, Privacy Policy, personal-info list and third-party SDK list |
| `core/security/url-guard.ts` | `validateExternalUrl()` WebView and link allowlist | Allows `https://` only; rejects backslashes, control chars, whitespace, userinfo (`@`) and disallowed ports |
| `core/security/mask.ts` | `maskPhone`, `maskIdCard`, `maskToken`, `redactSensitive` | Redacts credentials, phone numbers, ID cards and URL params with `WeakSet` cycle protection |
| `core/observability/index.ts` | Global error and slow-request ring buffer | Normalizes `UniError`, keeps 20 breadcrumbs and 30 devtool entries, exposes `setTelemetryReporter` |
| `core/hooks/useAppUpdate.ts` | `useAppUpdate`, `initMiniProgramUpdateWatcher` | WeChat update listener plus pluggable `setAppVersionChecker` and `setAppUpdateOpener` |
| `core/storage/index.ts` | Tiered storage and secure-storage slot | Suppresses plaintext events for sensitive keys; accepts `setSecureStorageAdapter()` |
| `core/adapter/index.ts` | `configureAdapterRuntime()` crypto hooks | Extension slots for `encryptPassword` (SM2) and `cryptoHook` (SM4-GCM) |

## Privacy compliance guardrails

- Consent-first initialization: no device info reads or silent telemetry before privacy consent.
- `refreshRuntimeAppVersion()` runs only after consent, never reading `uni.getAppBaseInfo()` at module top level.
- `app-page.uvue` hosts the privacy modal and automatically listens to `onNeedPrivacyAuthorization` on WeChat Mini Program.
- Leaving external legal URLs blank uses local offline pages, avoiding pre-consent WebViews and mini-program domain blocks.
- Built-in settings subpackages include `privacy-center`, `account-delete`, `change-password` and `about`.

## Native resource and HarmonyOS templates

- `nativeResources/ios/Info.plist` and `PrivacyInfo.xcprivacy`: permission descriptions and privacy manifest templates.
- `nativeResources/android/AndroidManifest.xml`: minimal permission baseline template (`allowBackup="false"`).
- `harmony-configs/AppScope/app.example.json5` and `build-profile.example.json5`: bundle ID and signing templates.

Never commit HarmonyOS signing keys (`.p12`/`.p7b`) or local `build-profile.json5`; `check:secrets` blocks them.

HBuilderX overwrites `harmony-configs/` whole files rather than merging JSON, so copy generated `module.json5` before adding permissions.

## Pre-submission release gates

Review `RELEASE_CHECKLIST.md` before submission and run these zero-dependency checks:

```bash
npm run check:release
npm run check:mp-budget
npm run check:secrets
```

| Command | Purpose |
| --- | --- |
| `npm run check:release` | Store mode: blocks placeholder AppIDs, `example.com` URLs, `com.example.*` bundles and empty manifests |
| `npm run check:release:template` | Template CI mode: checks structural integrity and logs `[TEMPLATE-TODO]` for placeholders |
| `npm run check:mp-budget` | Enforces `< 2 MB` main/subpackage and `< 20 MB` total size with Top 10 diagnostics |
| `npm run check:secrets` | Scans for leaked keys, certificates and sensitive config files |

| Platform | Key submission checkpoints |
| --- | --- |
| Apple App Store | Complete `PrivacyInfo.xcprivacy`, opaque RGB `1024×1024` icon (no alpha), account deletion and guest browsing |
| China Android stores | Gate third-party SDKs behind consent, align disclosure lists and ICP entity info |
| HarmonyOS AppGallery | Replace `com.example.*`, configure release signing and layered icons, verify on real device |
| WeChat Mini Program | Configure HTTPS domains and privacy contract; keep main package `< 2 MB` with `lazyCodeLoading` |
| H5 Web | Do not add `user-scalable=no` in `index.html`; serve production over HTTPS |

## Next steps

<div class="ms-cards">

- [AI factory & CLI scaffolds](/en/app/ai-factory) Generate compliant pages with MCP tools and scaffolds.
- [Core & backend integration](/en/app/core-and-backend) Inspect core hooks and the `mugsun-boot` endpoint map.
- [Backend security checklist](/en/boot/security-checklist) Verify server-side security controls before launch.

</div>
