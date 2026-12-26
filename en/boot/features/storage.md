# Object storage

Switch attachments per tenant across local disk and seven S3-compatible providers with two-stage presigned uploads and strict upload guards.

![Storage Settings page: three storage configs with local disk enabled](/screenshots/features/storage.png)

## What it does

The backend registers 8 storage providers in `OssConstants`, switchable per tenant in the admin console.

| Category | Provider | Protocol and addressing style |
| --- | --- | --- |
| `local` | Local disk (LocalPlus) | Server directory read/write with signed `/file/**` access |
| `minio` | MinIO | S3v4 compatible, path-style by default (`pathStyle=1`) |
| `rustfs` | RustFS | Native S3v4 compatible, path-style by default (`pathStyle=1`) |
| `aliyun` | Aliyun OSS | Native Aliyun OSS client |
| `tencent` | Tencent COS | S3 compatible, virtual-host default, region auto-detected |
| `huawei` | Huawei OBS | S3 compatible, virtual-host default, region auto-detected |
| `qiniu` | Qiniu Kodo | S3 compatible, path-style default, region auto-detected |
| `s3` | AWS S3 and compatible | S3v4 compatible, path-style default, custom region supported |

- Register multiple configs per tenant with one active at a time; switching applies immediately to the next upload.
- Run **Probe** before enabling to test local write permission or remote TCP reachability.
- Offload upload bandwidth via two-stage presigned URLs directly to cloud object storage.
- Enforce extension allowlists, magic-byte inspection, rewritten MIME types, and traversal guards on every transfer.

## Enable it

When no database config is enabled, uploads fall back to the default local storage in `application.yml`:

```yaml
dromara:
  x-file-storage:
    default-platform: local-plus-1
    local-plus:
      - platform: local-plus-1
        enable-storage: true
        enable-access: true
        storage-path: /tmp/mugsun-files/
```

Three additional settings govern signed local links and SSRF protection for probes:

| Setting | Env / Default | Purpose |
| --- | --- | --- |
| `mugsun.file.local-access.sign-secret` | `MUGSUN_FILE_SIGN_SECRET` | HMAC secret for local private URLs, at least 32 characters |
| `mugsun.file.local-access.expire-seconds` | `300` | Expiry in seconds for signed local private links |
| `mugsun.oss.outbound.allow-hosts` | Empty list | Allowlisted private hosts for `/system/oss/probe` |

In `prod` with `enable-access: true`, a 32+ character signing secret is mandatory and must match across every instance.

## Use it

### Configure and enable a provider

<div class="ms-steps">

### Add a storage config

Open System Settings → Storage Settings and enter name, code, category, endpoint, credentials, and bucket.

### Run the probe

Click **Probe**. Local storage performs a write-and-delete test; remote storage validates the endpoint and checks TCP connectivity.

### Enable the config

Once the probe passes, click **Enable**. Other configs in the same tenant disable automatically and new uploads switch immediately.

</div>

### Two-stage presigned upload

For providers supporting presigned URLs, upload directly in three steps via `FileController`:

<div class="ms-flow ms-flow--3">

1. Call `POST /system/file/presigned-put` to obtain a PUT URL and one-time ticket.
2. Upload the bytes directly with `PUT` to the `tmp/` staging prefix using the signed headers.
3. Call `POST /system/file/create` to consume the ticket, copy to a final key, verify bytes, and register.

</div>

Step 1 — request a presigned PUT URL and one-time ticket (`accessLevel` defaults to `private`):

```bash
curl -s -X POST http://localhost:8080/system/file/presigned-put \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"filename":"report.pdf","fileSize":10240,"accessLevel":"private"}'
```

```json
{"code":200,"success":true,"data":{"supported":true,"url":"https://oss.example.com/bucket/tmp/<uuid>.pdf?...","headers":{"Content-Length":"10240","Content-Type":"application/pdf","Content-Disposition":"attachment"},"ticket":"<one-time-ticket>","expiresIn":900},"msg":"Operation succeeded","dataType":null}
```

Step 2 — `PUT` the exact bytes with the returned `headers`, then Step 3 — consume the ticket and finalize registration:

```bash
curl -s -X POST http://localhost:8080/system/file/create \
  -H "Authorization: $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"ticket":"<one-time-ticket>"}'
```

- Presigned signatures bind `Content-Length`, `Content-Type`, and `Content-Disposition: attachment`; altering any header invalidates the signature.
- Tickets live in Redis under `mugsun:oss:presigned:` for 900 seconds and are consumed atomically via `GETDEL`.
- The server copies the staged object to a fresh UUID key and verifies byte size, MIME type, and file-header magic bytes before inserting `sys_attach`.
- When the active provider does not support presigned URLs (such as `local`), the endpoint returns `supported: false` and the UI falls back to multipart upload.

### Path traversal and MIME safety

| Guard layer | Implementation | Enforcement |
| --- | --- | --- |
| Upload allowlist | `UploadPolicy` | Allows 19 safe extensions only, 20 MB max per file |
| Magic-byte check | `UploadPolicy` | Inspects the first 1024 bytes; rejects HTML/XML disguised as text |
| Stored name & MIME | `FileController` | Generates UUID filenames, overrides MIME from allowlist, forces `attachment` |
| Local path guard | `LocalFileAccessFilter` | Blocks `..`, `%`, `;`, `\`, and `//`; enforces signed URLs on private files |
| Probe SSRF guard | `OutboundUrlValidator` | Blocks private, loopback, and metadata IPs by default unless allowlisted |

For attachment upload limits, download rules, and permission codes, see [Permissions and attachments](/en/boot/permissions).

## Notes

- SecretKey is never returned in list or detail responses; leave it blank on edit to preserve the stored value.
- Endpoints for Huawei OBS, Tencent COS, and Qiniu Kodo must include the region segment or set `region` explicitly.
- Keep the `tmp/` staging prefix non-public, uncached by CDN, and covered by a 1-day bucket lifecycle rule.
- Signed download expiry for private cloud files is controlled by system parameter `oss.presigned-url-expire-seconds`.
- Storage configuration endpoints are restricted to the platform super admin.

::: details Production pitfalls: RustFS path-style, probe SSRF, and tmp/ cleanup
- Both `rustfs` and `minio` default to `pathStyle=1` (path-style addressing). Only set `pathStyle=0` if you configure wildcard virtual-host DNS; mismatches cause DNS failures or signature errors.
- `/system/oss/probe` runs `OutboundUrlValidator` and blocks private or loopback addresses by default. Add internal MinIO or RustFS hostnames to `mugsun.oss.outbound.allow-hosts`; cloud metadata IPs stay blocked unconditionally.
- Failed staging objects or old `tmp/` keys left after copy enter `PendingObjectCleaner` (Redis list `mugsun:oss:pending-delete`), which retries every 10 minutes up to 20 attempts and double-checks `sys_attach` so registered objects are never deleted.
- If a browser abandons an upload after `PUT` without calling `/system/file/create`, the backend never learns of the object—always configure a 1-day bucket lifecycle rule on `tmp/` as a safety net.
:::

## Verify

After enabling a storage config, check the active record in the database:

```sql
SELECT name, oss_code, category, bucket_name, status
FROM sys_oss
WHERE is_deleted = 0 AND status = 1;
```

At most one row per tenant is active. Upload a sample image and confirm it appears in the target bucket or directory.

## Next steps

<div class="ms-cards">

- [Permissions & attachments](/en/boot/permissions) Upload limits, download rules, and permission codes for attachments.
- [Security checklist](/en/boot/security-checklist) Verify keys, network rules, and attachment settings before launch.

</div>
