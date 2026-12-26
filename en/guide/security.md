---
title: Security & Engineering Quality
description: GM/T cryptography, authentication, three-mode multi-tenancy, MLPS 2.0 Level 3 checks, mutation testing, and supply-chain gates in mugsun 1.0.0.
---

# Security & Engineering Quality

mugsun 1.0.0 is built fail-closed by default, backed by runtime security guards and automated CI quality gates.

<SecurityDefenseDiagram />

The tables below summarize every security control and engineering gate verified in source and CI.

## GM/T Cryptography and Data Encryption

All platform cryptography follows Chinese GM/T standards via BouncyCastle and Hutool, standardized on SM2, SM3, and SM4-GCM.

| Scope | Algorithm & Implementation | Protection Details |
| --- | --- | --- |
| Password & transport | SM2 (`Sm2Util`, `GmCryptoConfig`) | Encrypts login, reset, and registration secrets; `prod` fails closed if missing |
| DB columns & API payloads | SM4-GCM (`Sm4Util`, `Sm4GcmTypeHandler`) | Authenticated encryption (12B IV + 16B Tag) on all encrypted columns; reads legacy data cleanly |
| Encrypted search index | HMAC-SM3 (`BlindIndexService`) | `@SearchableField` enables exact and 3-gram search on encrypted `phone` and `id_card` |
| Digest | SM3 (`GmDigestUtil`) | Default digest for audit chains; falls back to SHA-256 only when `gm-enabled=false` |
| Password hashing | Argon2id (`KdfBoundedPasswordEncoder`) | OWASP parameters with fair semaphore bounding Virtual Thread memory; auto-upgrades legacy BCrypt |

See [Keys and encryption](/en/boot/crypto-keys) for key generation scripts, environment formats, and key rotation.

## Authentication, Permissions, and Multi-Tenancy

Every authorization and isolation check is enforced server-side; the console renders strictly from backend responses.

| Defense Layer | Mechanism | Guide |
| --- | --- | --- |
| Session & login defense | Sa-Token, behavioral captcha, `LoginLockService`, `PlaintextPasswordTlsGate` | [Sessions & clients](/en/boot/features/session) |
| Multi-factor auth (MFA) | RFC 6238 TOTP (`TotpService`), SM4-GCM secrets, Argon2id recovery codes | [Sessions & clients](/en/boot/features/session) |
| RBAC & API scope | `@SaCheckPermission`, `@SaCheckRole`, and `sys_api_scope` path allow-list | [Permissions](/en/boot/permissions) |
| Row-level data scope | Six `@DataScope` rules; missing dept or role fails closed with zero rows | [Data permissions](/en/boot/datascope/) |
| Three-mode multi-tenancy | Row-level `tenant_id`, dedicated schema, and dedicated database modes | [Multi-tenancy](/en/boot/tenant/) |
| Open API & MCP | OAuth2 (with PKCE), API Key HMAC signing, replay guard, `McpAuthFilter` | [Open API](/en/boot/open-api) |
| Outbound & rate limits | `OutboundUrlValidator` SSRF guard and Redis-synced Bucket4j limits | [Dynamic rate limiting](/en/boot/features/rate-limit) |

## Tamper-Evident Audit Chain and MLPS 2.0 Level 3

`OperationLogService` chains operation logs on write, locking the chain head per transaction across instances to prevent forks.

- Each row stores `record_hash = SM3(fields || prev_hash)` signed by a dedicated SM2 audit keypair.
- The admin console provides one-click chain verification that pinpoints the first tampered ID (166/166 verified on MySQL 8.4).
- `SecurityComplianceService` runs live self-checks mapped to MLPS 2.0 Level 3 (GB/T 22239-2019).

Live checks verify `ProdHardeningGuard`, Argon2id, SM4-GCM, TOTP MFA, SSRF protection, and audit hash-chain integrity.

::: tip Pre-production verification
Run through the interactive [Security checklist](/en/boot/security-checklist) before exposing any instance publicly.
:::

## Engineering Rigor and Supply-Chain Gates

Every security and reliability claim is continuously enforced by automated tests, SAST, and OIDC artifact attestation.

| Gate | Tooling & Threshold | Verified Evidence |
| --- | --- | --- |
| Backend tests | JUnit 5 + jqwik property-based tests | 364 test classes, 1,465+ tests CI-green |
| Backend mutation testing | PITest (13 core security classes) | **100%** mutation coverage and **100%** test strength |
| Frontend mutation testing | StrykerJS (`http/error.ts`, `http/lang.ts`) | **90%** break threshold (95% high), 871 unit tests |
| Static security analysis | SpotBugs + FindSecBugs + Semgrep SAST | `failOnError=true`, zero findings |
| Vulnerability & secret scan | Trivy + OSV-Scanner + Gitleaks | 0 Critical CVEs, 0 hardcoded secrets |
| Supply-chain provenance | CycloneDX SBOM + Sigstore OIDC Attestation | Signed artifacts produced in CI |
| Real-UI browser E2E | Headless Chrome Playwright (zero bypass) | **103 / 103** routes passing, 978 trusted clicks, 6/6 anti-cheat traps |
| Console hardening | Non-root Nginx (`uid=101`) + CSP E2E | 0 `.map` files and 0 `eval` calls in `dist` |
| Health patrol | Automated `HEALTH_BOARD` | `P0 = 0`, `P1 = 0`, `P2 = 0` |

## Next steps

<div class="ms-cards">

- [Security checklist](/en/boot/security-checklist) Execute read-only verification commands with saved checkboxes.
- [Keys and encryption](/en/boot/crypto-keys) Configure SM2, SM4-GCM, blind indexes, and Argon2id.
- [Performance benchmarks](/en/guide/benchmark) See 10M-row performance with full security enabled.
- [Xinchuang & multi-DB](/en/guide/xinchuang) See how GM/T crypto pairs with domestic OS, JDK, and databases.

</div>
