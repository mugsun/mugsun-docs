# Reports

Build multi-chart ECharts dashboards from allowlisted read-only datasets (`SystemAnalyticsPort`) with zero raw SQL input and zero `HttpSession` state.

![Report Preview dialog: pie chart of user statuses and bar chart of users per tenant](/screenshots/features/report.png)

## What it does

- Compose multi-chart reports (up to 12 charts per report) mixing pie, bar, and line views under Reports.
- Aggregate allowlisted datasets live with optional `keyword` and `limit` filters.
- Fetch an entire report bundle in one call (`GET /system/report/summary`) including definitions, series rows, totals, and max values.
- Export stateless CSV (UTF-8 BOM with formula-injection protection) or JSON files directly.

Five built-in read-only datasets registered in `LocalSystemAnalyticsPort`:

| Dataset key | Label | Category | Metric |
| --- | --- | --- | --- |
| `user_status` | User status | `org` | Active vs. disabled account counts |
| `tenant_user` | Users per tenant | `tenant` | Account distribution by tenant (platform super admin only) |
| `dept_user` | Users per department | `org` | Active member counts per department |
| `role_user` | Users per role | `security` | Assigned user counts per role |
| `user_growth_7d` | 7-day user growth | `growth` | Daily new account trend over the last 7 days |

## Enable it

Reports start automatically with the backend. Definitions live in `sys_report`.

## Use it

<div class="ms-steps">

### Create a report

Open System Settings → Reports, click **New**, and enter the report name and optional remark.

### Add charts

Add chart items, pick an allowlisted dataset key and chart type for each, and save.

### Preview and export

Click **Preview** in the list to render ECharts live, or call the summary and export endpoints.

</div>

List available allowlisted datasets and fetch a full report summary bundle:

```bash
curl -s http://localhost:8080/system/report/datasets -H "Authorization: $TOKEN"
curl -s "http://localhost:8080/system/report/summary?id=1" -H "Authorization: $TOKEN"
```

To expose new metrics, register them in `SystemAnalyticsPort` inside the module that owns the source tables instead of accepting ad-hoc SQL in controllers.

## Notes

- Reports execute only registered allowlisted datasets; arbitrary SQL input is never accepted.
- Report management and the `tenant_user` dataset are platform super admin only (`sys:report:list`, `sys:report:save`, `sys:report:remove`).
- CSV export prefixes cells starting with `=`, `+`, `-`, or `@` with a single quote to prevent formula injection.

::: details Production pitfalls: dataset allowlist checks, chart cap, and CSV safety
- On save, `SysReportController` validates every `dataset` key in the chart JSON against registered `SystemAnalyticsPort` keys and rejects unknown entries immediately.
- Each report caps at 12 charts and carries zero `HttpSession` state, so load-balanced clusters need no sticky sessions.
- `tenant_user` is guarded for platform super admin only; when registering new business datasets, query through MyBatis-Flex mappers so automatic tenant filtering stays intact.
- Exported CSV files include a UTF-8 BOM for clean Excel opening alongside automatic escaping of spreadsheet formula prefixes (`=`, `+`, `-`, `@`).
:::

## Verify

Preview a single dataset or export it as CSV (set `format=json` for JSON):

```bash
curl -s "http://localhost:8080/system/report/preview-dataset?key=user_status" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"name":"Enabled","key":"enabled","value":1}],"msg":"Operation succeeded","dataType":null}
```

```bash
curl -s "http://localhost:8080/system/report/export?key=user_status&format=csv" -H "Authorization: $TOKEN"
```

## Next steps

<div class="ms-cards">

- [Permissions & attachments](/en/boot/permissions) Understand permission checks and platform super admin scope.
- [Architecture](/en/guide/architecture) Review module boundaries and SPI ports.

</div>
