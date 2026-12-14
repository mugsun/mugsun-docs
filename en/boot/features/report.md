# Reports

Reports build charts from built-in datasets. The admin console renders them with ECharts; no report engine is involved.

![Report preview dialog: a pie chart of users by status and a bar chart of users per tenant](/screenshots/features/report.png)

## What it does

- Create reports under Reports. One report can hold several charts.
- Each chart picks a built-in dataset and a chart type.
- Preview a report, which fetches its data live.

Five statistics are registered. Keys and the cross-service rule are on the [architecture](/en/guide/architecture) page.

## Enable it

Reports start with the backend and need no extra configuration.

## Use it

1. Open System Settings → Reports, click New and enter a report name.
2. Add charts, pick a dataset and a chart type for each, and save.
3. Click Preview in the list.

A new statistic is registered by the service that owns the table. Do not add SQL in the controller.

## Notes

- A report can only reference a registered statistic. It cannot contain SQL.
- Preview only requires a login. `tenant_user` currently returns platform-wide counts.

## Verify

Fetch the users-by-status dataset:

```bash
curl -s "http://localhost:8080/system/report/preview-dataset?key=user_status" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"name":"启用","key":"enabled","value":1}],"msg":"操作成功","dataType":null}
```

The controller does not run the SQL below. `LocalSystemAnalyticsPort` does. For a platform-wide `user_status` query it matches:

```sql
SELECT status, count(*) FROM sys_user WHERE is_deleted = 0 GROUP BY status;
```

## Next steps

<div class="ms-cards">

- [Permissions & attachments](/en/boot/permissions) How endpoint permissions are checked, and who the platform super admin is.
- [Features](./) Back to the list of built-in features.

</div>
