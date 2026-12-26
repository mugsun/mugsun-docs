# Object storage

Attachment storage is managed under Storage Settings on top of x-file-storage. The backend supports local disk and S3-compatible object stores with presigned uploads and upload safety checks.

![Storage Settings page: three storage configs with local disk enabled](/screenshots/features/storage.png)

## What it does

The backend defines 8 storage providers in `OssConstants`, switchable per tenant in the admin console.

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

- Register multiple configs per tenant and keep one active at a time; switching takes effect on the next upload.
- Use **Probe** before enabling to test local write permission or remote endpoint connectivity.
- Clients can upload directly to cloud storage through two-stage presigned URLs to offload backend bandwidth.
- Every upload and download enforces extension allowlists, magic-byte checks, safe MIME types, and traversal guards.

## Enable it

When no database config is active, uploads fall back to the default local storage in `application.yml`.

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

Two additional settings govern local signed access and probe SSRF protection.

| Setting | Env / Default | Purpose |
| --- | --- | --- |
| `mugsun.file.local-access.sign-secret` | `MUGSUN_FILE_SIGN_SECRET` | HMAC secret for local private URLs, at least 32 characters |
| `mugsun.file.local-access.expire-seconds` | `300` | Expiry in seconds for signed local private links |
| `mugsun.oss.outbound.allow-hosts` | Empty list | Allowlisted private hosts for `/system/oss/probe` |

When `enable-access: true` is used in `prod`, a 32+ character signing secret is required. Every instance in a multi-instance deployment must share the same secret.

## Use it

### Configure and enable a provider

<div class="ms-steps">

### Add a storage config

Open System Settings → Storage Settings and fill in name, code, category, endpoint, credentials, and bucket.

### Run the probe

Click **Probe**. Local storage performs a write-and-delete test; remote storage validates the endpoint and checks TCP connectivity.

### Enable the config

Once the probe passes, click **Enable**. Other configs in the same tenant are disabled automatically and new uploads use the active provider.

</div>

### Two-stage presigned upload

For cloud providers that support presigned URLs, clients upload directly via `FileController`.

<div class="ms-flow ms-flow--3">

1. Call `POST /system/file/presigned-put` to obtain a PUT URL and a one-time ticket.
2. Upload the file directly with `PUT` to the `tmp/` staging prefix using the signed headers.
3. Call `POST /system/file/create` to consume the ticket, copy to a final key, verify bytes, and register.

</div>

- Presigned requests bind `Content-Length`, `Content-Type`, and `Content-Disposition: attachment`.
- Tickets live in Redis under `mugsun:oss:presigned:` for 900 seconds and are consumed atomically with `GETDEL`.
- The backend copies the staged object to a new server-generated UUID key and verifies size, MIME type, and file-header magic bytes before registration.
- When the active provider does not support presigned URLs, the endpoint returns `supported: false` and the frontend falls back to multipart upload.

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

- SecretKey is never returned in list or detail responses; leave it blank on edit to keep the existing value.
- Endpoints for Huawei OBS, Tencent COS, and Qiniu Kodo must include the region segment or set `region` explicitly.
- Keep the `tmp/` staging prefix non-public, uncached by CDN, and covered by a 1-day bucket lifecycle rule.
- Signed download expiry for private cloud files is controlled by system parameter `oss.presigned-url-expire-seconds`.
- Storage configuration endpoints are restricted to the platform super admin.

::: details Troubleshooting: private MinIO or RustFS fails Probe
`/system/oss/probe` validates endpoints with `OutboundUrlValidator` and blocks private or loopback addresses by default.

Add internal MinIO or RustFS hostnames to `mugsun.oss.outbound.allow-hosts`. Cloud metadata addresses remain blocked in all cases.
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
