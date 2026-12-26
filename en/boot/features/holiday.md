# Holidays and workdays

Maintain statutory holidays and adjusted workdays for accurate SLA deadlines, scheduled-job skipping, and business-day calculations.

## What it does

- Maintain statutory holidays (`HOLIDAY`) and adjusted workdays (`WORKDAY`) by year under System Settings → Holidays.
- Idempotently import built-in 2025 and 2026 holiday schedules (`HolidayBuiltinPresets`) without overwriting manual overrides.
- Check any date and compute forward or backward business-day offsets from the page header calculator.
- Cache rules per year via two-level JetCache (`HolidayYearCache`) with automatic cluster-wide invalidation on updates.

## Enable it

Enabled by default with zero setup. The single-baseline migration `V1__baseline.sql` seeds 2026 statutory holidays and adjusted workdays into `sys_holiday`.

Resolution precedence is fixed: explicit database entries (`HOLIDAY` or `WORKDAY`) override default weekend rules; unconfigured dates treat Monday–Friday as workdays and Saturday–Sunday as weekends.

## Use it

Inject `HolidayService` in backend services to skip holidays in scheduled processors or compute workflow SLA deadlines:

```java
// Inside a scheduled job processor: skip non-workdays cleanly
if (!holidayService.isWorkday(LocalDate.now())) {
	return new ProcessResult(true, "Skipped on non-workday");
}

// Workflow SLA: advance 3 workdays from 2026-10-01
LocalDate deadline = holidayService.addWorkdays(LocalDate.of(2026, 10, 1), 3);
```

Or call the HTTP endpoints directly (query endpoints are open to all signed-in users):

```bash
curl -s "http://localhost:8080/system/holiday/add-workdays?start=2026-10-01&days=3" \
  -H "Authorization: $TOKEN"
```

| Endpoint | Purpose |
| --- | --- |
| `GET /system/holiday/check?date=2026-10-01` | Inspect day type and workday status for a date |
| `GET /system/holiday/calendar?year=2026&month=10` | Fetch day-by-day status for a full year or single month |
| `GET /system/holiday/workdays?start=...&end=...` | Count workdays, rest days, and statutory holidays in a range |
| `GET /system/holiday/add-workdays?start=...&days=3` | Compute the date offset by positive or negative workdays |
| `GET /system/holiday/preset-years` | List years available for built-in preset import |
| `POST /system/holiday/init-year?year=2025` | Idempotently import a built-in year schedule |

Management permissions:

| Permission code | Scope |
| --- | --- |
| `sys:holiday:list` | List configured holiday entries |
| `sys:holiday:save` | Create, update, and import preset years |
| `sys:holiday:remove` | Delete holiday overrides |

## Notes

- Query endpoints are available to every signed-in tenant; create, edit, delete, and import endpoints are platform super admin only.
- Range counting spans at most 3,660 days (~10 years) per request; offsets accept `-1000` to `1000` workdays.
- Passing offset `0` advances to the next workday when the base date falls on a rest day.
- Deleting a date entry immediately reverts that date to the default weekday/weekend rule.

::: details Production pitfalls: zero-offset roll-forward, upcoming years, and cache layering
- `addWorkdays(date, 0)` rolls forward to the next workday whenever `date` is a weekend or statutory holiday. Guard `days == 0` explicitly if your business logic expects the input date unchanged.
- Remember to load the next year's holiday schedule once announced; cross-year SLA math falls back to standard Mon–Fri rules for years without database entries.
- `POST /system/holiday/init-year` inserts only missing dates and never overwrites custom entries, making re-runs safe and idempotent.
- `HolidayYearCache` already caches full years in two-level JetCache with cluster invalidation—avoid wrapping it in an extra unmanaged in-memory map.
:::

## Verify

Enter `2026-10-01` and offset `3` in the header calculator under System Settings → Holidays and click **Calculate**, or query the API directly:

```bash
curl -s "http://localhost:8080/system/holiday/check?date=2026-10-01" -H "Authorization: $TOKEN"
```

It identifies National Day (statutory holiday) and computes `2026-10-10` for +3 workdays (accounting for the adjusted workday). Check seeded counts in SQL:

```sql
SELECT holiday_year, COUNT(*) AS total
FROM sys_holiday
WHERE is_deleted = 0
GROUP BY holiday_year
ORDER BY holiday_year;
```

## Next steps

<div class="ms-cards">

- [Workflow](./workflow) Pair workday offsets with approval SLA deadlines.
- [Scheduled tasks](./job) Call `HolidayService.isWorkday` inside processors to skip holidays.

</div>
