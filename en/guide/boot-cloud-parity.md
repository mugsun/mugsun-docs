---
title: Boot and Cloud architecture guardrails
description: Compare routes and access policies, run live contract tests, and check migrations, transactions, masking, RPC signatures, caching, and session isolation.
---

# Boot and Cloud architecture guardrails

When switching from [Boot](/en/boot/) to [Cloud](/en/cloud/), the admin console and mobile app keep the same API contracts. Each client must establish a new session.

Before switching, compare routes and policies in the source code, then verify responses from both running services.

## 1. Verify API and transaction behavior {#parity}

### Static checks

Run this command at the root of `mugsun-cloud`. The script looks for a sibling `mugsun-boot` checkout by default.

```bash
python3 -B scripts/check_boot_cloud_drift.py
```

The script compares the routes, access policies, and public paths it can resolve under `/auth/` and `/app/`. All three inventories show zero undeclared differences.

| Check | Matching entries |
| --- | --- |
| HTTP routes | 56/56 |
| Access policies | 57/57 |
| Public paths | 49/49 |

The full report also covers classes, services, and unresolved mappings. Those differences can still produce a `drift` result when all three inventories above match.

### Runtime parity

Use Node.js 22.15.0 or later at the root of `mugsun-app`. Use the service root for a direct connection and retain the required `/api` prefix behind a proxy.

```bash
npm run check:parity -- --boot "${BOOT_URL}" --cloud "${CLOUD_URL}" --strict
```

This command runs `scripts/e2e/boot-cloud-parity.mjs --strict`. The test account must be able to sign in to both backends. Missing or skipped required cases fail the run.

Let the runner sign in separately to obtain refresh credentials on each backend. An existing access token alone cannot exercise the five-way refresh race.

| Interface | What the runner checks |
| --- | --- |
| HTTP | Compare status codes, business codes, response shapes, and access decisions. Check user permissions, concurrent refresh, and logout. |
| WebSocket | Verify that a valid ticket opens a connection at `/ws/message` and that replaying it fails. |

If the proxy strips `/api`, clients connect to `/api/ws/message`. When changing the mobile `baseUrl`, update the HTTP and WebSocket addresses together.

### Database migrations and transactions

Both deployments use forward-only migrations. Append new versions and leave released scripts unchanged. The primary and tracking databases have separate version sequences.

| Deployment | Six primary database dialects | Tracking database (PostgreSQL and MySQL) |
| --- | --- | --- |
| Boot | `V21` | `T7` |
| Cloud | `V3` in each affected service | `T7` |

The six dialects are PostgreSQL, MySQL, Oracle, SQL Server, DM, and openGauss.

The `mugsun-starter-tx` module in [mugsun-core](/en/core/) provides `FlexTransactionSupport` to identify the active transaction.

It bridges the MyBatis-Flex `FlexTransactionManager` with Spring TX transaction synchronization.

Outbox writes share the transaction with the business change. An idempotent consumer also commits or rolls back its processing record together with its business writes.

## 2. Mask fields when writing JSON {#masking}

Writing a masked phone number back to an entity during a read can cause a nickname update to persist the mask. Both backends separate storage encryption from response masking.

| Boundary | Mechanism | Result |
| --- | --- | --- |
| ORM reads and writes | `Sm4GcmTypeHandler` encrypts on write and decrypts on read | The database stores ciphertext and business logic can use the original value. |
| JSON output | A Jackson 3 (`tools.jackson.*`) serializer processes `@MaskField` | Permissions determine the output. Serialization leaves the entity unchanged. |

The `phone`, `idCard`, and `email` fields are protected by default. Masking fails closed when permission to read plaintext is uncertain or a masking rule is missing.

- `ContactMask` handles contact details. Login logs mask phone numbers even when they serve as usernames.
- `NotifyRecordVO` masks phone numbers for SMS and email addresses for mail. It also replaces the same contact in message bodies and error details.

To verify this, read the profile and change the nickname with a low-privilege account, then check the original values with an authorized account. See [Security and engineering quality](/en/guide/security) for storage details.

## 3. Check route policies and internal RPC signatures {#policy}

### Web access and tenant isolation

Boot and Cloud agree on all Web `/auth/**` policies in the comparison (16/16).

`EndpointSecurityPolicies` defines access conditions by HTTP method and path.

`LoginPublicPaths` exempts only explicitly listed routes from login. `TenantGuardInterceptor` covers all three path groups below.

| Path group | Example | Check |
| --- | --- | --- |
| `/auth/**` | `GET /auth/info` | Verify the Web session and tenant. |
| `/system/**` | `/system/user/page` | Check the tenant for the administrative operation. |
| `/app/**` | `GET /app/auth/me` | Verify the mobile session and tenant. |

A login exemption can still require a separate check. For example, `POST /app/auth/refresh` must validate the refresh credential.

### Internal Cloud RPC

`InnerRequestFilter` signs all `2xx` responses and `422` responses marked as business errors. The signature covers the status code and body, including the empty body of a `204` response.

The caller's `MugsunZeroTrustSigningInterceptor` verifies the signature before deserialization. A missing or invalid required signature fails the call immediately.

## 4. Bound local caches and propagate invalidations {#cache}

`BoundedLocalCache` in `mugsun-core` uses Caffeine for the in-process L1 cache. A size limit bounds the number of keys and a TTL limits their lifetime.

For example, keying dictionary entries by tenant and dictionary code isolates identically named entries across tenants. Expiration in Redis alone cannot bound the in-process cache.

In multi-instance deployments, Redis Pub/Sub broadcasts invalidations. Other instances evict the corresponding local entries on receipt.

Both Boot and Cloud run `NoUnboundedCacheMapTest` in CI to catch newly introduced unbounded cache maps.

To verify eviction, insert more distinct keys than the capacity allows and check the size after eviction. Update data from another instance and confirm the local entry is invalidated and reloaded.

## 5. Manage session resources with SessionScope {#session}

`mugsun-pc` and `mugsun-app` capture the current `SessionScope` when an asynchronous operation starts. After a session change, old tasks cannot write results into the new session.

| Client | Scope identifiers | Managed resources |
| --- | --- | --- |
| [Admin console](/en/pc/) | `epoch`, `tenantId` | KeepAlive, HTTP cancellation and caches, idle detection, cross-tab synchronization |
| [Mobile app](/en/app/) | `sessionVersion`, `tenantId`, `origin` | Authentication, HTTP refresh and caches, queues, drafts, dictionaries |

The admin console cancels requests with `AbortController`. The mobile app registers cancellation callbacks with `onAbort`. Both use `registerDisposer` for cleanup.

Tasks that cannot be canceled write results only when `isCurrent()` returns true. Normal token rotation preserves the current scope.

Switch to Cloud before a Boot refresh request returns. Even if both backends use the same tenant ID, the stale response must never restore the login or send queued operations to the new address.

## 6. Extract shared domain contracts in stages (RFC) {#domain}

Boot and Cloud currently maintain `com.mugsun.boot.*` and `com.mugsun.cloud.*` separately.

The proposal extracts pure Java modules under `com.mugsun.domain.*` one domain at a time.

1. **Capture current behavior.** Choose one domain and record requests, expected responses, and error codes for denied requests. Run the same contract tests independently against both backends.
2. **Extract stable types.** Move value objects, DTOs, and error codes. Keep separate mappers and compare JSON fields, null handling, and error semantics.
3. **Share policy descriptors.** Version access policy descriptors alongside parity fixtures. Adapt each backend separately and remove duplicate definitions only after static checks and live comparisons pass.

Shared modules must remain independent of Boot entities, ORM, the Cloud gateway, RPC, and service discovery. Keep fixtures in test dependencies and leave deployment and storage to each backend's adapters.

Migrate one domain at a time. If a contract diverges, keep the original adapter and roll back the module version. See [Architecture](/en/guide/architecture) for deployment boundaries.
