# Permissions & attachments

Every inbound request passes through three consecutive gates: the `multipart` path allowlist, Sa-Token annotation or derived-code authorization, and tenant-first attachment isolation.

Assign menus and button permissions centrally under **System Management -> Roles** in the admin console by clicking **Authorize** on any role.

![Roles page in the admin console showing the Authorize button on each role row](/screenshots/pc/system-roles.png)

## Permission model

Authorization is powered by Sa-Token. Menu trees, button permission codes, and user profiles are issued by the backend so the admin console never stores a separate copy.

| Mechanism | Behavior |
| --- | --- |
| Annotation guards | `@SaCheckLogin` requires a session, `@SaCheckPermission` checks codes, `@SaCheckRole` checks roles, and `@SaIgnore` opens public routes |
| Tenant first | Business queries apply tenant filtering before permissions; cross-tenant or unauthorized lookups return not-found without leaking existence |
| Transactional sync | User mutations and role updates run in one transaction; deleting a user clears links and kicks out active sessions after commit |

### Write endpoints without explicit permissions {#derived-code}

Any `POST`, `PUT`, or `DELETE` handler under `/system/` that declares none of `@SaCheckPermission`, `@SaCheckRole`, or `@SaIgnore` is checked by `PermissionGuardInterceptor` using a derived code.

Derived codes follow `sys:<domain>:<action>`, where domain is the first segment after `/system/` and action is mapped by `PermissionModules`:

| Path action segment | Derived permission action |
| --- | --- |
| `submit`, `save`, `create`, `update`, `add` | `save` |
| `remove`, `delete` | `remove` |
| `status`, `enable`, `disable` | `edit` |
| `import` | `import` |
| `grant` | `grant` |
| Any other verb | Kept as-is |

For example, `POST /system/demo/submit` requires `sys:demo:save`. Callers lacking the code receive 403, while admins holding `*` pass automatically.

Two-segment paths such as `POST /system/demo` cannot derive an action and require only login. Personal and shared write routes (workbench, personal messages, workflow task actions) are listed in `PermissionModules.EXEMPT_PREFIXES`.

## Attachment permission codes

Attachments are handled by `FileController` with five dedicated permission codes:

| Permission code | Name | Purpose |
| --- | --- | --- |
| `sys:file:list` | Attachment list | View paginated attachment records |
| `sys:file:upload` | Upload attachment | Call `/system/file/upload`, `presigned-put`, and `create` |
| `sys:file:manage` | Manage all attachments | Download or delete other users' private files and legacy private files without an uploader |
| `sys:file:public` | Upload public attachment | Allow setting `accessLevel=public`; without it, uploads are forced to private |
| `sys:file:remove` | Delete attachment | Delete an attachment (must also be the uploader or hold `sys:file:manage`) |

Baseline migrations pre-grant `manage`, `public`, and `remove` to the admin role. New business roles that need upload access must be granted **Upload attachment**.

### Who can download and delete

All checks apply tenant isolation first; cross-tenant, missing, or unauthorized IDs always return 404:

| Action | Allowed callers |
| --- | --- |
| Download | Uploader, holder of `sys:file:manage`, or any signed-in user in the same tenant (public files only) |
| Delete | Uploader or holder of `sys:file:manage`, AND holder of `sys:file:remove` |
| Upload as public | Holder of `sys:file:public`; otherwise automatically downgraded to private |

Authorized downloads offer two endpoints:

| Download endpoint | Behavior |
| --- | --- |
| `GET /system/file/download/{id}` | Returns a short-lived cloud presigned URL or an HMAC-signed local URL from `LocalFileUrlSigner` |
| `GET /system/file/download-stream/{id}` | Streams bytes through the backend when direct local file serving is disabled |

## Upload limits

### File types and size

General uploads are checked by `UploadPolicy` across all 8 supported storage providers:

| Dimension | Rule |
| --- | --- |
| Allowed types | Images (png/jpg/jpeg/gif/webp/bmp), PDF, Office documents, txt/csv/md, zip, mp4, mp3 |
| Blocked types | Active or scriptable types (`html`, `svg`, `js`, `xml`, etc.) are always rejected |
| Magic-byte check | Verifies extension and file header bytes (text files cannot start with `<`); guards against renamed extensions, not full integrity |
| Size limit | 20 MB per file; oversized uploads are cut off during streaming with HTTP 400 |
| Storage & headers | Server assigns a random UUID filename and allowlisted MIME; downloads always emit `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff` |

### How oversized requests are rejected

The backend sets `server.tomcat.max-swallow-size: 32MB` (above `max-request-size: 21MB`) so direct-to-Tomcat oversized uploads reliably receive HTTP 400 instead of a dropped socket.

Payloads above 32 MB are disconnected early to protect bandwidth. Keep `server.tomcat.connection-timeout` at its default or lower.

In production, set `client_max_body_size 21m` (or equivalent) on your reverse proxy as the first gate.

## Direct upload from the browser

When the active object storage supports presigned URLs, browsers upload directly to storage without streaming bytes through the backend:

<div class="ms-steps">

### Request a presigned URL

Call `POST /system/file/presigned-put` with `filename`, `fileSize` (bytes), and optional `accessLevel`.

On success, the endpoint returns `uploadUrl`, `headers`, and a one-time Redis `ticket` valid for 15 minutes. Providers that do not support presigning (such as local storage) return `supported: false` so the client falls back to `/system/file/upload`.

### Upload the file

Send a `PUT` request to `uploadUrl` with the returned `headers` untouched.

The signature binds `Content-Length`, `Content-Type`, and `Content-Disposition: attachment`. Altering any of them invalidates the signature.

### Register the attachment

Call `POST /system/file/create` with the `ticket`. The server atomically consumes the ticket via Redis `GETDEL`, verifies the object, and returns the saved attachment record.

</div>

### Server verification and staging cleanup

Presigned URLs target only the private `tmp/` staging prefix, never `public/` or `private/`.

During registration, the server copies the staged object to a fresh random key unknown to the client, then verifies size, Content-Type, and magic bytes on that final key—eliminating check-then-overwrite races.

::: details PendingObjectCleaner queue and safety guards
- Immediately after copying, the staged object is deleted and a delayed cleanup is scheduled after signature expiry (16 minutes) to sweep any repeat `PUT` uploads.
- Failed deletions enter a Redis queue retried every 10 minutes under a distributed lock by `PendingObjectCleaner`, logging an error for manual intervention after 20 failures.
- If DB registration throws, the new random key is checked against `sys_attach` after a 60-second delay; registered objects are never deleted, and persistent DB lookup failures emit a summary error after 144 rounds (~1 day).
- Even though local storage does not issue presigned URLs, the scheduled sweep removes any files in local `tmp/` older than 1 day.
:::

### Deployment: staging prefix `tmp/`

`tmp/` is strictly a transit area. Never expose `tmp/` for public read or CDN origin (expose only `public/`), and configure a 1-day lifecycle rule as a crash-recovery fallback:

| Provider | 1-day expiration rule |
| --- | --- |
| S3 / RustFS | Lifecycle rule with prefix `tmp/` and Expiration Days = 1 |
| Aliyun OSS | Lifecycle rule expiring objects under prefix `tmp/` after 1 day |
| Tencent COS | Lifecycle rule deleting objects under prefix `tmp/` after 1 day |
| MinIO | `mc ilm rule add --prefix "tmp/" --expire-days 1 <alias>/<bucket>` |

When a storage `basePath` is configured, set the lifecycle prefix to `<basePath>tmp/`.

## Multipart allowlist {#anonymous-multipart-requests}

`MultipartAuthFilter` runs at `Ordered.HIGHEST_PRECEDENCE`, inspecting only the request line and headers before the servlet container parses multipart bodies.

Only the 7 exact paths in `MultipartGuardProperties.DEFAULT_ALLOWED_PATHS` accept `multipart/*`; all other paths receive HTTP 415:

| Allowed path | Purpose |
| --- | --- |
| `/system/file/upload` | General attachment upload |
| `/auth/avatar/upload` | User avatar upload |
| `/system/richtext/image/upload` | Rich-text editor image upload |
| `/system/user/import` | Bulk user import |
| `/system/region/import` | Administrative region import |
| `/system/track/sourcemap/upload` | Analytics SourceMap upload |
| `/system/ai/knowledge/asset/upload-file` | AI knowledge base file upload |

Allowlisted paths without a valid active session token return HTTP 401 (including expired or kicked sessions). Matching enforces:

- All `multipart/*` content types (case-insensitive); exact match against raw URI (trailing slashes, matrix `;` params, percent-encoding variants, or double slashes return 415).
- Tokens are read only from the `Authorization` header or matching Cookie; query-string tokens return 401.
- Rejected requests never parse body streams or write temp files, and respond with `Connection: close`.

::: warning Reverse proxy and client notes
Within `server.tomcat.max-swallow-size`, Tomcat may still drain the rejected body, so enforce a ~21 MB body limit at the reverse proxy. Clients should confirm login status before uploading; unauthenticated callers may see a closed connection instead of 401.
:::

### Adding a new upload endpoint

When adding a custom upload endpoint, list all 7 default paths together with your new path under `mugsun.security.multipart.allowed-paths`:

```yaml
mugsun:
  security:
    multipart:
      allowed-paths:
        - /system/file/upload
        - /auth/avatar/upload
        - /system/richtext/image/upload
        - /system/user/import
        - /system/region/import
        - /system/track/sourcemap/upload
        - /system/ai/knowledge/asset/upload-file
        - /system/demo/upload
```

Entries must be exact `servletPath` values without `context-path`. Blank entries, wildcards `*`, `..`, `;`, or path variables `{}` fail startup immediately. At startup, `MultipartEndpointAudit` scans multipart handlers and logs a `WARN` for any missing path.

## Form, workflow and platform write endpoints

Selected sensitive write endpoints enforce dedicated permission codes and platform superadmin (`000000` + `admin`) checks on top of path guards:

| Endpoint | Permission requirement | Notes |
| --- | --- | --- |
| `POST /system/form/submit`, `/remove` | `sys:form:save`, `sys:form:remove` | Form designer save and delete |
| `POST /system/flow/deploy` | `sys:flow:deploy` | Deploy sample workflow |
| `POST /system/flow/design`, `/design-graph` | `sys:flow:design`, `sys:flow:design-graph` | Workflow definition design |
| `POST /system/flow/definition/publish/{id}`, `unpublish/{id}` | `sys:flow:definition` | Publish and unpublish workflow |
| `POST /system/rule/tenant-init` | `sys:rule:tenant-init` + platform superadmin | Rule-engine demo chain |
| Tenant, plan, datasource write endpoints | `sys:tenant:*`, `sys:tenant-package:*`, `sys:tenant-datasource:*` + platform superadmin | Dual-layer platform guard |

## Export and import permission codes

Export, import, and template downloads require dedicated codes (`module:resource:export|import`); list access (`*:list`) alone does not permit bulk export:

| Endpoint | Permission code | Data scope |
| --- | --- | --- |
| `GET /system/user/export` | `sys:user:export` | Tenant isolation + role data scope; phone follows field masking; ID card excluded |
| `GET /system/user/import-template` | `sys:user:import` | Header and one sample row only |
| `POST /system/user/import` | `sys:user:import` | Imports into current tenant |
| `GET /system/region/export` | `sys:region:export` | Global region data (superadmin only) |
| `GET /system/region/template`, `POST /system/region/import` | `sys:region:import` | Global region data |
| `GET /system/ai/*/export`, `POST /system/ai/app/import` | Module-specific AI export/import codes | See AI module docs |

All export and import actions write operation audit logs. For upgrade auto-grants from older versions, see [Upgrade guide](/en/boot/upgrade#perm-codes).

## Avatars

Avatars do not require `sys:file:public` and are served through `AvatarUploadController`:

| Endpoint | Auth | Notes |
| --- | --- | --- |
| `POST /auth/avatar/upload` | Login | `multipart/form-data` field `file`; updates the caller's avatar in one transaction and returns `data.url` |
| `GET /auth/avatar/raw/{id}` | Anonymous (`@SaIgnore`) | Serves only `public/avatar/` files with `Cache-Control: public, max-age=86400`, independent of storage backend |
| `POST /auth/update-avatar` | Login | Binds an existing public attachment uploaded by the same user in the same tenant; external URLs rejected |

Avatars accept `png`, `jpg`/`jpeg`, `gif`, and `webp` up to 2 MB (extension, MIME, and header verified; `svg` rejected).

```bash
curl -X POST http://localhost:8080/auth/avatar/upload \
  -H "Authorization: <token from sign-in>" \
  -F "file=@avatar.png"
```

The **Profile** page in the admin console uploads via `/auth/avatar/upload`. Add the `/api` prefix when routing through a reverse proxy.

## Next steps

<div class="ms-cards">

- [Data permissions](/en/boot/datascope/) Filter rows by department or owner beyond function permissions.
- [Open API](/en/boot/open-api) Expose OAuth2 endpoints, API keys, and the authenticated MCP Server.
- [Security checklist](/en/boot/security-checklist) Review permissions, uploads, and proxy settings before launch.

</div>
