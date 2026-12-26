# Features

Browse all 16 built-in backend modules by use case; every page includes production config, working recipes, and verification steps.

## Workflow and forms

<div class="ms-cards">

- [Workflow](./workflow) Visual multi-level approvals on Warm-Flow with AI pre-check and control nodes.
- [Forms](./form) Drag-and-drop custom forms and zero-code online CRUD over imported tables.
- [Rule chains](./rule) Orchestrate sequential or parallel business steps with LiteFlow EL chains.

</div>

## Jobs and data

<div class="ms-cards">

- [Scheduled tasks](./job) Manage PowerJob tasks, trigger runs on demand, and inspect instance status.
- [Reports](./report) Build charts from allowlisted datasets with bundled summaries and CSV/JSON export.
- [Object storage](./storage) Switch among 8 providers (local, MinIO, RustFS, and cloud S3 stores) with presigned uploads.
- [Holidays and workdays](./holiday) Maintain statutory holidays and adjusted workdays for SLA and scheduling math.
- [Serial numbers](./serial-number) Generate date-based business numbers via Redis increments or database locks.
- [Logs and auditing](./log) Six log types with an SM3 hash chain and SM2 tamper-evident signatures.
- [Dictionaries and parameters](./dict) Two-level JetCache dictionaries and parameters synced across instances.

</div>

## Messaging and search

<div class="ms-cards">

- [SMS and mail](./notify) Six SMS vendors, SMTP templates, and unified multi-channel delivery with retries.
- [Messages and announcements](./message) In-app messages and scoped notices pushed over ticket-authenticated WebSockets.
- [Global search](./search) Top-bar suggestions across users, departments, roles, and notices with tenant and data-scope guards.

</div>

## Security and operations

<div class="ms-cards">

- [Online sessions and login clients](./session) Rotating dual tokens, session kickout, RFC 6238 TOTP MFA, and bounded Argon2id.
- [Server monitor and cache](./monitor) Actuator and Prometheus metrics, database Markdown docs, and allowlisted Redis cache control.
- [Dynamic rate limiting](./rate-limit) Bucket4j dynamic quotas across four dimensions synced over Redis Pub/Sub.

</div>

## Features covered in other sections

| Feature | Summary | Docs |
| --- | --- | --- |
| Multi-tenancy | Row-level, dedicated-schema, and dedicated-database isolation modes | [Multi-tenancy](/en/boot/tenant/) |
| Data permissions | Filter rows by department, subtree, self, or custom rules | [Data permissions](/en/boot/datascope/) |
| Code generation | Generate backend and frontend modules from database tables | [Code generation](/en/boot/codegen/) |
| Open platform | API Keys, OAuth2, request signing, and IP allowlists | [Open API](/en/boot/open-api) |
| Behavioral captcha | Slider, rotate, click, and jigsaw challenges | [Behavioral captcha](/en/boot/captcha) |
| GIS and maps | Basemaps, map workbench, and spatial analysis | [GIS & maps](/en/pc/gis) |
| Tracking | Page views, events, performance, and session replay | [Tracking overview](/en/track/) |
| AI | Models, chat, knowledge bases, app orchestration, and MCP server | [AI Center](/en/pc/ai-center), [Designers](/en/pc/designer) |

GIS, Tracking, and AI are optional modules that can be excluded at build time; see [Backend overview](/en/boot/).

## Menu access boundary

Most System Settings pages in this section are restricted to the platform super admin; see [Tenants and plans](/en/boot/tenant/manage).

Sign in as the platform super admin in the admin console to access all configuration and operations views.

::: details Quick chooser: picking between similar modules
- Choose [Workflow](./workflow) for human approvals, rejections, CC, or AI pre-checks; choose [Rule chains](./rule) for synchronous backend orchestration.
- Choose [Scheduled tasks](./job) when ops teams manage schedules and inspect run history; use Spring `@Scheduled` for lightweight internal ticks.
- Use Form Designer for ad-hoc submissions or workflow node forms, and Online Forms for zero-code CRUD over existing business tables (both under [Forms](./form)).
:::
