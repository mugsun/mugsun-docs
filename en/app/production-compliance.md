# Production & store compliance

`mugsun-app` ships eight production and app-review modules plus automated pre-release checks covering all five target platforms.

## Eight production and compliance modules

| Module path | Capability | Key stability and review guardrails |
| --- | --- | --- |
| `core/hooks/useAppUpdate.ts` | Five-platform app updates & restart | Binds WeChat UpdateManager on launch and preserves pending restart after "Later"; App SemVer guard and safe store schemes; Web safe reload |
| `core/payment/index.ts` | Unified five-platform payment | Hard-blocks virtual goods on iOS WeChat Mini Program; enforces `apple_iap` on iOS App; order dedupe lock and backend status polling |
| `core/hooks/useSubscribeMessage.ts` | WeChat subscription messages | Auto-chunks requests into groups of 3; per-scene anti-harassment cooldown in storage; graceful `unsupported` on other platforms |
| `core/platform/push.ts` | Five-platform `uni-push 2.0` bridge | Strictly privacy-gated before collecting CID or listening; routes notification clicks via `openDeepLink`; desktop badge sync |
| `core/platform/biometric.ts` | Five-platform TEE biometrics | Privacy-gated SOTER support, enrollment and signed `challenge` verification; triggers fallback callback on Web or unenrolled devices |
| `core/platform/mp-weixin.ts` | WeChat Mini Program bridge | Caches menu button capsule rect; parses `detail.code` and `errno 1400001` quota exhaustion; detects Moments single-page mode (`scene === 1154`) |
| `core/hooks/useFeatureFlag.ts` | Remote config & review switches | Reactive L1 + persistent L2 storage to avoid cold-start flicker; precedence `overrides > remote > defaults` with live DevTools toggles |
| `core/security/content-guard.ts` | UGC pre-check, report & block | Local checks + pluggable `msgSecCheck` (fail-closed); `filterVisibleItems()` hides reported or blocked items immediately |

In addition, `core/observability/analytics.ts` tracks startup latency and privacy-gated events. `core/router/index.ts` records page views automatically, emits zero events before consent and redacts sensitive fields.

## Privacy compliance and review guardrails

- Cold launch executes zero-PII setup first; network listeners, push, analytics and device telemetry activate only after privacy consent.
- Users can inspect collection/SDK disclosures, toggle personalized recommendations, open OS permission settings or withdraw consent at any time.
- Account deletion and password change pages are built in as standard subpackage routes for Apple App Store, Android stores and HarmonyOS AppGallery.
- Every WebView and external link passes `core/security/url-guard.ts` strict `https://` allowlist validation, blocking `http://`, userinfo and malformed hosts.

## Four extension slots for native UTS plugins

Capabilities that require OS native SDKs beyond standard `uni.*` connect through four zero-coupling slots (for `mugsun-uniappx-sdk` or custom UTS plugins):

| Native capability | Extension slot in `mugsun-app` |
| --- | --- |
| Hardware secure storage (Keychain / Keystore / HUKS) | `core/storage/index.ts` → `setSecureStorageAdapter(adapter)` |
| SM2 login encryption & SM4-GCM payload encryption | `core/adapter/index.ts` → `configureAdapterRuntime({ encryptPassword, cryptoHook })` |
| Android APK installation & store deep-jump | `core/hooks/useAppUpdate.ts` → `registerStoreOpenHandler(handler)` |
| iOS Sign in with Apple native credential exchange | `subpackages/auth/login.uvue` (`#ifdef APP-IOS` entry) |

## Pre-submission release checks

Run the release blocker checks and mini-program budget check before submission, and walk through `RELEASE_CHECKLIST.md`.

```bash
npm run check:release
npm run check:mp-budget
npm run check:secrets
```

| Platform | Key store review checkpoints |
| --- | --- |
| iOS App Store | `PrivacyInfo.xcprivacy` manifest, opaque RGB `1024×1024` icon (no alpha), IAP for virtual goods, report/block for UGC |
| Android stores | Minimal permissions in `nativeResources`, disclosure lists, consent withdrawal flow, `ms-permission-banner` before OS prompts |
| HarmonyOS AppGallery | `.p12`/`.p7b` signing config, `harmony-configs` layered desktop icon and `startIcon`, `module.json5` permission reasons |
| WeChat Mini Program | Main package `< 2 MB`, privacy contract setup, subscription cooldown, Moments `1154` single-page guidance and zero missing components |

## Next steps

<div class="ms-cards">

- [AI factory & CLI scaffolds](/en/app/ai-factory) Automate compliant module creation with the planner and skills.
- [Core & backend integration](/en/app/core-and-backend) Review the built-in hooks and `mugsun-boot` endpoint map.
- [Backend security checklist](/en/boot/security-checklist) Verify backend security controls before launch.

</div>
