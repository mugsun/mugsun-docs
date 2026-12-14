# Holidays and workdays

Maintain statutory holidays and adjusted workdays, with APIs to check dates, count workdays in a range and offset by N workdays for workflow SLAs, scheduled jobs and billing.

## What it does

- Maintain statutory holidays (`HOLIDAY`) and adjusted workdays (`WORKDAY`) by year under System Settings → Holidays.
- Import built-in 2025 and 2026 statutory holiday presets in one click without overwriting existing dates.
- Check any date and calculate an offset of N workdays from the Quick Check & Offset bar at the top of the page.
- Cache rules per year in JetCache two-level cache with cross-instance sync; saving or deleting a row invalidates that year automatically.

## Enable it

No extra configuration is required. The baseline migration seeds 2026 statutory holidays and adjusted workdays into `sys_holiday`.

Explicit database rules (`HOLIDAY` or `WORKDAY`) take precedence over the default weekend rule. Unconfigured dates treat Monday through Friday as workdays and weekends as days off.

## Use it

Inject `HolidayService` in backend code:

```java
boolean workday = holidayService.isWorkday(LocalDate.of(2026, 10, 1));
LocalDate deadline = holidayService.addWorkdays(LocalDate.of(2026, 10, 1), 3);
```

Or call the HTTP endpoints directly (read endpoints are available to any signed-in tenant user):

| Endpoint | Purpose |
| --- | --- |
| `GET /system/holiday/check?date=2026-10-01` | Check day type and whether it is a workday |
| `GET /system/holiday/calendar?year=2026&month=10` | List daily statuses for a full year or month |
| `GET /system/holiday/workdays?start=...&end=...` | Count workdays and non-workdays in a date range |
| `GET /system/holiday/add-workdays?start=...&days=3` | Compute the date after offsetting by N workdays |
| `POST /system/holiday/init-year?year=2025` | Idempotently import a built-in year preset |

Management endpoints use `sys:holiday:list`, `sys:holiday:save` and `sys:holiday:remove`.

## Notes

- The table is created by the Flyway baseline. `HolidaySchemaRunner` also creates it at startup. See [architecture](/en/guide/architecture).
- Read endpoints are open to all signed-in users; creating, editing, deleting and importing presets are limited to the platform super admin.
- Range counts span at most 3,660 days, and workday offsets are capped at 1,000 workdays.
- Deleting a date entry reverts that date to the standard weekday rule immediately.

## Verify

Under System Settings → Holidays, enter `2026-10-01` and offset `3` in the Quick Check & Offset bar, then click Check. It returns Holiday and resolves +3 workdays to `2026-10-10` (counting the adjusted workday).

Check the seeded rows in the database:

```sql
SELECT holiday_year, COUNT(*) AS total
FROM sys_holiday
WHERE is_deleted = 0
GROUP BY holiday_year
ORDER BY holiday_year;
```

## Next steps

<div class="ms-cards">

- [Workflow](/en/boot/features/workflow) Combine the workday calendar with approval deadlines.
- [Scheduled tasks](/en/boot/features/job) Check whether a run date is a workday before executing jobs.

</div>
