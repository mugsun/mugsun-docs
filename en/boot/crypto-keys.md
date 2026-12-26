# Keys and encryption

`mugsun-boot` `1.0.0` uses GM/T cryptography (SM2, SM3, SM4-GCM) and concurrency-bounded Argon2id password hashing by default, with zero hard-coded fallback keys.

For production, run `scripts/gen-keys.sh` once to generate and inject your environment variables—SM4-GCM column encryption, HMAC-SM3 blind indexes, and transparent BCrypt upgrades activate automatically.

## Five key classes

| Key | Environment variable | Algorithm & purpose | When omitted |
| --- | --- | --- | --- |
| Column encryption key | `MUGSUN_SM4_KEY` | SM4-GCM for all encrypted database columns | Uses local dev file under `dev`; refuses startup elsewhere |
| Blind index key | `MUGSUN_SM4_INDEX_KEY` | HKDF-SM3 subkeys for HMAC-SM3 blind indexes | Optional; derives domain-separated subkeys from master key (WARN in `prod`) |
| API transport key | `MUGSUN_API_KEY` | SM4-GCM obfuscation for `@ApiEncrypt`/`@ApiDecrypt` | Auto-generated in `~/.mugsun/api-transport.key` and reused |
| SM2 transport keypair | `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | SM2 password encryption on login, register, password change | Ephemeral per boot with WARN; fails startup if `strict-keys=true` |
| Audit signing keypair | `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | SM2 signatures for `sys_oper_log` hash chain | Auto-generated in `~/.mugsun/audit-sign-sm2.key` and reused |

Auto-generated key files live in `~/.mugsun` (override via `mugsun.home` or `MUGSUN_HOME`). Logs record file paths only and never print key material.

`strict-keys` (`MUGSUN_STRICT_KEYS`) defaults to `true` in `prod`, blocking startup whenever `MUGSUN_SM4_KEY` or the SM2 transport keypair is missing.

## Generate keys

Use the bundled script to generate all GM/T keys at once (requires OpenSSL 1.1.1+ with SM2 support):

```bash
scripts/gen-keys.sh >> .env
# Add --all to also generate MUGSUN_INIT_PASSWORD and MUGSUN_FILE_SIGN_SECRET
scripts/gen-keys.sh --all >> .env
# Recommended in production: dedicated 32-byte blind index key
echo "MUGSUN_SM4_INDEX_KEY=$(openssl rand -hex 32)" >> .env
```

Never commit `.env` to Git; mount secret files or inject variables from your secret store in containers.

## Column encryption (SM4-GCM)

`1.0.0` removes all deterministic SM4-ECB writes: `Sm4Util.encrypt()` delegates to `encryptGcm()`, writing `gcm:<base64(12B-IV || ciphertext || 16B-Tag)>`.

Both `Sm4GcmTypeHandler` and `Sm4TypeHandler` write fresh random-IV SM4-GCM authenticated ciphertexts, preventing tampering and duplicate-value leakage.

On reads, `Sm4Util.decrypt()` transparently handles new `gcm:` ciphertexts, legacy SM4-ECB ciphertexts, and pre-encryption plaintext. Decryption failures fail closed (returning `null` and logging an error).

### Key format and startup self-check

After trimming whitespace, `MUGSUN_SM4_KEY` accepts 32-char hex (`openssl rand -hex 16`), standard padded base64 decoding to 16 bytes, or transitional 16-byte strings (with a warning).

Any other length fails startup immediately—no zero-padding or truncation.

At startup, `Sm4KeySelfCheck` samples up to 3 existing ciphertexts per encrypted column and aborts startup if any cannot be decrypted, logging only table, column, and primary key.

`mugsun.crypto.sm4-self-check=false` skips self-check only outside production; production always runs the check.

### All 16 tables and 20 encrypted columns

| Table | Encrypted columns | TypeHandler |
| --- | --- | --- |
| `sys_user` | `id_card` | `Sm4GcmTypeHandler` |
| `sys_user_mfa` | `secret` (TOTP secret) | `Sm4GcmTypeHandler` |
| `sys_tenant_datasource` | `ds_password` | `Sm4TypeHandler` (writes SM4-GCM) |
| `sys_notify_channel` | `secret` | `Sm4TypeHandler` (writes SM4-GCM) |
| `sys_oauth_client` | `client_secret` | `Sm4TypeHandler` (writes SM4-GCM) |
| `sys_api_key` | `secret_key` | `Sm4TypeHandler` (writes SM4-GCM) |
| `sys_oss` | `access_key`, `secret_key` | `Sm4TypeHandler` (writes SM4-GCM) |
| `sys_sms` | `access_key`, `secret_key` | `Sm4TypeHandler` (writes SM4-GCM) |
| `sys_gen_datasource` | `password` | `Sm4TypeHandler` (writes SM4-GCM) |
| `sys_job_server` | `app_password` | `Sm4TypeHandler` (writes SM4-GCM) |
| `ai_model` | `api_key`, `secret_key` | `Sm4TypeHandler` (writes SM4-GCM) |
| `ai_secret` | `secret_key` | `Sm4TypeHandler` (writes SM4-GCM) |
| `ai_datasource` | `password` | `Sm4TypeHandler` (writes SM4-GCM) |
| `ai_vector_store` | `password` | `Sm4TypeHandler` (writes SM4-GCM) |
| `ai_mcp_tool` | `api_key` | `Sm4TypeHandler` (writes SM4-GCM) |
| `gis_map_provider` | `api_key`, `secret` | `Sm4TypeHandler` (writes SM4-GCM) |

## HMAC-SM3 blind index search

Because SM4-GCM produces randomized ciphertext on every write, exact and fuzzy lookups are powered by `BlindIndexService` and `@SearchableField` instead of ECB.

`SysUser` annotates both `phone` and `id_card` with `@SearchableField(exact = true, ngram = 3)`, and `BlindIndexEntityListener` populates two index columns automatically on write:

| Field | Exact column (64-hex HMAC-SM3) | Fuzzy 3-gram column (delimited 16-hex tokens) |
| --- | --- | --- |
| `sys_user.phone` | `phone_hash` | `phone_bidx` |
| `sys_user.id_card` | `id_card_hash` | `id_card_bidx` |

Key separation is enforced: `MUGSUN_SM4_INDEX_KEY` (at least 16 bytes; recommended `openssl rand -hex 32`) feeds HKDF-SM3 to derive separate `exactKey` and `ngramKey`.

Setting `MUGSUN_SM4_INDEX_KEY` equal to `MUGSUN_SM4_KEY` fails startup. When omitted, domain-separated HKDF-SM3 subkeys are derived from the master key with a warning in `prod`.

## Password hashing and TOTP MFA

Password storage runs through `KdfBoundedPasswordEncoder` (wired in `SecurityConfig`) using concurrency-bounded **Argon2id** as the primary encoder with transparent BCrypt migration:

| Mechanism | 1.0.0 default behavior |
| --- | --- |
| Primary algorithm | `{argon2}` with OWASP parameters: `salt=16B`, `hash=32B`, `p=1`, `m=19456KiB`, `t=2` |
| Concurrency guardrail | Fair `Semaphore(clamp(2 * CPU, 2, 16))` with 2s timeout, throwing `KdfBusyException` (HTTP 503) |
| Virtual-thread OOM protection | Caps concurrent 19MiB Argon2id evaluations under login bursts |
| Legacy BCrypt upgrade | `DelegatingPasswordEncoder` verifies `{bcrypt}` and prefixless `$2a$`, transparently re-hashing to `{argon2}` on login |
| Micrometer metrics | `mugsun.kdf.active.permits`, `mugsun.kdf.max.permits`, `mugsun.kdf.rejected.total` |

Multi-factor auth (`TotpService`) implements RFC 6238 in `sys_user_mfa`: `secret` is encrypted via `Sm4GcmTypeHandler` and one-time recovery codes are stored as Argon2id hashes.

## API transport key

`MUGSUN_API_KEY` encrypts `@ApiDecrypt` and `@ApiEncrypt` endpoints using SM4-GCM. See [Encrypt an endpoint's request and response](/en/core/#encrypt-an-endpoint-s-request-and-response).

### Auto-generation and containers

When `MUGSUN_API_KEY` is omitted, first startup generates a 16-byte key with `SecureRandom`, saves it to `~/.mugsun/api-transport.key` (dir `700`, file `600`), and reuses it across restarts.

Writes use atomic rename and reject symlinks; configuring removed legacy default values fails startup.

::: warning Configure explicitly or mount a volume in containers and clusters
Containers without a persisted `~/.mugsun` (`MUGSUN_HOME`) volume rotate keys on every restart, and multi-instance nodes generate mismatched keys—always inject `MUGSUN_API_KEY`.
:::

### Key format {#api-key-format}

Accepts 32-char hex or standard padded base64 decoding to 16 bytes, with no padding or truncation. Ciphertext format is `base64(12B-IV || ciphertext || 16B-Tag)`.

### How the frontend gets the key

After login, the admin console calls `GET /crypto/bootstrap` (`CryptoBootstrapController`), receiving `algorithm: "SM4-GCM"` and `keyHex`:

- Requires an authenticated tenant session and is rate-limited per user (default 30/min via `mugsun.crypto.bootstrap.per-user-per-minute`).
- Sends `Cache-Control: no-store` and never exposes column encryption keys, blind index keys, SM2 private keys, or audit signing keys.
- Under `dev`/`test`/`local`, the backend can sync `VITE_CRYPTO_API_KEY` into `mugsun-pc/.env.local` (requires `.gitignore` coverage; disable via `mugsun.crypto.pc-env-local.enabled=false`).

::: danger Obfuscation only — does not replace HTTPS
Because the symmetric key is sent to browsers, it is not secret from clients and does not stop replay attacks. Always serve production over HTTPS and never reuse this key for database encryption.
:::

## SM2 transport keypair

`MUGSUN_SM2_PRIVATE_KEY` (64-char hex) and `MUGSUN_SM2_PUBLIC_KEY` (130-char hex starting with `04`) encrypt passwords on login, registration, and password changes.

When empty, an ephemeral pair is generated per boot with a warning; `strict-keys=true` refuses startup. See [When SM-series crypto is off](/en/boot/configuration#when-sm-series-crypto-is-off).

## Audit signing key pair

`MUGSUN_SIGN_PRIVATE_KEY` and `MUGSUN_SIGN_PUBLIC_KEY` sign the tamper-evident operation audit hash chain and are never served over any endpoint.

When omitted, a pair is persisted to `~/.mugsun/audit-sign-sm2.key`. Containers without persistent volumes and multi-instance clusters must inject these env vars so historical audit signatures remain verifiable.

## Local development

Start with the `dev` profile (`mvn spring-boot:run` activates it automatically; `java -jar` requires `--spring.profiles.active=dev`):

- When `MUGSUN_SM4_KEY` is omitted, a local key is generated and reused at `${user.home}/.mugsun/dev-sm4.key` (override via `MUGSUN_SM4_LOCAL_KEY_FILE`; deleting it makes existing local ciphertexts unreadable).
- The local key file is ignored when `MUGSUN_STRICT_KEYS=true`.
- API transport and audit signing keys persist under `~/.mugsun`; configuring a fixed local SM2 pair avoids stale browser public keys across restarts.

## Rotate keys or migrate legacy data {#migrate}

To rotate `MUGSUN_SM4_KEY` or re-encrypt legacy plaintext / SM4-ECB rows into SM4-GCM under a new key, stop the app and run `com.mugsun.boot.common.crypto.Sm4KeyMigrationTool`.

The tool covers 19 encrypted columns across 15 tables (re-bind or verify `sys_user_mfa.secret` separately). All credentials are read exclusively from environment variables:

| Environment variable | Description |
| --- | --- |
| `MUGSUN_SM4_OLD_KEY` | Previous column encryption key |
| `MUGSUN_SM4_OLD_KEY_LEGACY_PADDED` | Set `true` only if migrating from legacy zero-padded/truncated keys |
| `MUGSUN_SM4_NEW_KEY` | New column encryption key (recommended `openssl rand -hex 16`) |
| `MUGSUN_MIGRATE_JDBC_URL`, `MUGSUN_MIGRATE_DB_USER`, `MUGSUN_MIGRATE_DB_PASSWORD` | Target database connection |

<div class="ms-steps">

### Back up the database and stop the service

Stop all backend instances and take a verified backup of the main database and any dedicated tenant databases.

### Run dry-run first

Dry-run writes nothing and reports total rows, rows to re-encrypt, rows already on the new key, legacy plaintext, and unreadable IDs:

```bash
java -cp mugsun-boot.jar \
  -Dloader.main=com.mugsun.boot.common.crypto.Sm4KeyMigrationTool \
  org.springframework.boot.loader.launch.PropertiesLauncher --dry-run
```

### Apply in a single transaction

Once unreadable count is `0` across all columns and the backup is verified, re-run with `--apply` (any failure rolls back the entire transaction):

```bash
java -cp mugsun-boot.jar \
  -Dloader.main=com.mugsun.boot.common.crypto.Sm4KeyMigrationTool \
  org.springframework.boot.loader.launch.PropertiesLauncher --apply
```

### Switch key and verify

Start the service with the new `MUGSUN_SM4_KEY`, verify startup self-check passes with zero decryption errors, then rotate stored third-party credentials.

</div>

::: details Container command and multi-tenant notes
In Docker, pass a temporary `--env-file` and delete it immediately afterwards:

```bash
docker run --rm --env-file migrate.env --entrypoint java <image> \
  -cp /app/app.jar \
  -Dloader.main=com.mugsun.boot.common.crypto.Sm4KeyMigrationTool \
  org.springframework.boot.loader.launch.PropertiesLauncher --dry-run
```

Run the tool once per dedicated tenant database (`sys_tenant_datasource`) or dedicated schema (with `currentSchema` set in the JDBC URL).
:::

## Next steps

<div class="ms-cards">

- [Configuration](/en/boot/configuration) Full environment variable reference and startup guards.
- [Security checklist](/en/boot/security-checklist) Read-only pre-launch checks and live compliance report.
- [Security & quality](/en/guide/security) Four-layer defense-in-depth, mutation testing, and supply-chain gates.

</div>
