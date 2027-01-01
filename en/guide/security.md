---
title: Security & Engineering Quality
description: Why and how mugsun 1.0.0 enforces GM/T encryption, bounded Argon2id, three-mode tenancy, tamper-evident audit chains, MLPS 2.0 Level 3 checks, and 100% mutation gates.
---

# Security & Engineering Quality

Bolting security onto an admin platform right before launch almost always leaves gaps — weak default passwords, unauthenticated encryption, or missing tenant filters.

mugsun 1.0.0 is engineered fail-closed from startup guards to CI release gates, so unsafe defaults never reach production silently.

<SecurityDefenseDiagram />

## GM/T Cryptography and Data Encryption

Database column encryption usually forces an ugly trade-off: deterministic ECB leaks repeated values, while randomized ciphertexts break search on phone numbers and ID cards.

mugsun 1.0.0 standardizes on GM/T cryptography (via BouncyCastle and Hutool), writing authenticated SM4-GCM ciphertexts on every encrypted column and pairing searchable fields with HMAC-SM3 blind indexes.

Password hashing uses concurrency-bounded Argon2id so credential-stuffing spikes cannot exhaust memory under Java 25 Virtual Threads.

| Scope | Algorithm & Implementation | Protection Details |
| --- | --- | --- |
| Password & transport | SM2 (`Sm2Util`, `GmCryptoConfig`) | Encrypts login, reset, and registration secrets; `prod` fails closed if missing |
| DB columns & API payloads | SM4-GCM (`Sm4Util`, `Sm4GcmTypeHandler`) | Authenticated encryption (12B IV + 16B Tag) on all encrypted columns; reads legacy data cleanly |
| Encrypted search index | HMAC-SM3 (`BlindIndexService`) | `@SearchableField` enables exact and 3-gram search on encrypted `phone` and `id_card` |
| Digest | SM3 (`GmDigestUtil`) | Default digest for audit chains; falls back to SHA-256 only when `gm-enabled=false` |
| Password hashing | Argon2id (`KdfBoundedPasswordEncoder`) | OWASP parameters with fair semaphore bounding Virtual Thread memory; auto-upgrades legacy BCrypt |

See [Keys and encryption](/en/boot/crypto-keys) for key generation scripts, environment formats, and key rotation.

## Authentication, Permissions, and Multi-Tenancy

SaaS products often start on shared tables for cost efficiency, then graduate regulated customers to dedicated schemas or isolated databases — mugsun supports all three modes under the same business code.

Every permission, tenant context, and `@DataScope` check runs fail-closed on the backend: missing context denies the query rather than leaking cross-tenant rows.

<AuthFlowDiagram />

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

Plain audit tables can be silently edited by anyone with database access. `OperationLogService` chains every operation log entry on write so tampering is immediately detectable:

![Operation log hash-chain verification dialog checking SM3 hashes and SM2 signatures](/screenshots/features/log-oper-verify.png)

- Each row records `record_hash = SM3(fields || prev_hash)` signed with a dedicated SM2 audit keypair.
- Six-dialect `V19` adds `sys_oper_log_tenant_chain`, giving each tenant an independent row lock, chain head, and truncation anchor to remove global single-row lock contention.
- Verification supports both global and per-tenant integrity checks while preserving tenant anchors across PostgreSQL monthly partition drops.
- `SecurityComplianceService` exposes live compliance checks mapped to MLPS 2.0 Level 3 (GB/T 22239-2019).

The microservices edition adds Zero-Trust 2.0 controls: mutual HMAC-SHA256 + Nonce replay defense on `/inner/**`, gateway WebSocket `Origin`/ticket pre-upgrade guards, and strict Cell isolation.

Live checks verify `ProdHardeningGuard`, Argon2id, SM4-GCM, TOTP MFA, SSRF protection, and audit hash-chain integrity.

::: tip Pre-production verification
Run through the interactive [Security checklist](/en/boot/security-checklist) before exposing any instance publicly.
:::

## Engineering Rigor and Supply-Chain Gates

High line coverage alone is easy to game with weak assertions. To guarantee security code genuinely fails when mutated, mugsun enforces **100% PITest mutation coverage** across 13 core security classes alongside zero-bypass real-UI browser E2E and OIDC provenance:

| Gate | Tooling & Threshold | Verified Evidence |
| --- | --- | --- |
| Backend tests | JUnit 5 + jqwik property-based tests | `mugsun-boot` 2,043 tests & `mugsun-cloud` 1,622 tests CI-green |
| Backend mutation testing | PITest (core security + gateway/RPC/common) | **100%** mutation coverage (`boot` 551/551, `cloud` 424/424) |
| Frontend mutation testing | StrykerJS (`http/*`, `modules/cloud/api.ts`) | **90%** break threshold (`94.64%` measured), 3083 unit tests in the last reported run, 218 test files now |
| Static security analysis | SpotBugs + FindSecBugs + Semgrep SAST | `failOnError=true`, zero findings |
| Vulnerability & secret scan | Trivy + OSV-Scanner + Gitleaks | 0 Critical CVEs, 0 hardcoded secrets |
| Supply-chain provenance | CycloneDX SBOM + Sigstore OIDC Attestation | Signed artifacts produced in CI |
| Real-UI browser E2E | Headless Chrome Playwright (zero bypass) | **103 / 103** routes passing, 978 trusted clicks, 6/6 anti-cheat traps |
| Console hardening | Non-root Nginx (`uid=101`) + CSP E2E | 0 `.map` files and 0 `eval` calls in `dist` |
| Health patrol | Automated `HEALTH_BOARD` | `P0 = 0`, `P1 = 0`, `P2 = 0` |

## Next steps

<div class="ms-cards">

- [Production & go-live](/en/guide/production) Production topology, key generation, health probes, and launch checklist.
- [Security checklist](/en/boot/security-checklist) Execute read-only verification commands with saved checkboxes.
- [Keys and encryption](/en/boot/crypto-keys) Configure SM2, SM4-GCM, blind indexes, and Argon2id.
- [Xinchuang & multi-DB](/en/guide/xinchuang) See how GM/T crypto pairs with domestic OS, JDK, and databases.

</div>
