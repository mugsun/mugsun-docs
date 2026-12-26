# Serial numbers

Serial number rules generate formatted business codes such as order and contract numbers, with configurable yearly, monthly, or daily resets backed by Redis increments or database row locks.

![Serial Numbers page: one row per rule showing pattern, reset cycle, and current sequence](/screenshots/features/serial-number.png)

## What it does

- Compose patterns using `[yyyy]`, `[mm]`, and `[dd]` date tokens plus `[nnnnn]` sequence tokens (number of `n`s defines zero-padding width).
- Choose among never, yearly, monthly, or daily reset cycles.
- Configure an initial sequence value and an optional random step ceiling per increment.
- Persist the latest number and generation count per rule and date in `sys_serial_number_record`.

Two built-in sample rules:

| Code | Pattern | Reset cycle | Initial value |
| --- | --- | --- | --- |
| `ORDER` | `DK[yyyy][mm][dd]NO[nnnnn]` | Daily | `1000` |
| `CONTRACT` | `HT[yyyy][nnnnnn]` | Yearly | `1000` |

## Enable it

Serial numbers start automatically with the backend. Sequences default to `RedisSerialNumberGenerator` (Redis atomic increment); switch to `DbSerialNumberGenerator` (database row lock) in `application.yml` when needed:

```yaml
mugsun:
  serial-number:
    provider: db
```

## Use it

1. Open System Settings → Serial Numbers and create a rule with code, name, pattern, and reset cycle.
2. Inject `SerialNumberService` in backend code and call `generate("ORDER")` or `generate("ORDER", 10)` for batches.
3. Or call `POST /system/serial-number/generate?code=ORDER&count=2` over HTTP.

## Notes

- A single batch generates at most `1000` numbers (`SerialNumberService.MAX_COUNT`).
- Permissions are `sys:serial:list`, `sys:serial:save`, `sys:serial:remove`, and `sys:serial:generate`.
- Redis counters live under `mugsun:serial`; clearing them in [Cache Management](./monitor) resumes safely from `sys_serial_number_record` without issuing duplicates.

## Verify

Generate two order numbers using the built-in `ORDER` rule:

```bash
curl -s -X POST "http://localhost:8080/system/serial-number/generate?code=ORDER&count=2" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":["DK20261226NO01001","DK20261226NO01002"],"msg":"Generated 2 serial numbers","dataType":null}
```

Confirm the updated sequence record in SQL:

```sql
SELECT serial_code, record_date, last_number, gen_count
FROM sys_serial_number_record
WHERE is_deleted = 0
ORDER BY create_time DESC;
```

## Next steps

<div class="ms-cards">

- [Configuration](/en/boot/configuration) Full reference for sequence providers and runtime toggles.
- [Server monitor and cache](./monitor) Inspect or reset `mugsun:serial` Redis counters safely.

</div>
