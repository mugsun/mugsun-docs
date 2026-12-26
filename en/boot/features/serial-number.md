# Serial numbers

Generate formatted order, contract, and ticket numbers with daily, monthly, or yearly resets backed by atomic Redis increments or database row locks.

![Serial Numbers page: one row per rule showing pattern, reset cycle, and current sequence](/screenshots/features/serial-number.png)

## What it does

- Compose patterns using `[yyyy]`, `[mm]`, and `[dd]` date tokens plus `[nnnnn]` zero-padded sequence tokens (number of `n`s sets digit width).
- Choose among never, yearly, monthly, or daily reset cycles.
- Configure an initial sequence value and an optional random step ceiling per increment.
- Persist the latest number and cumulative count per rule and date in `sys_serial_number_record`.

Two built-in sample rules:

| Code | Pattern | Reset cycle | Initial value |
| --- | --- | --- | --- |
| `ORDER` | `DK[yyyy][mm][dd]NO[nnnnn]` | Daily | `1000` |
| `CONTRACT` | `HT[yyyy][nnnnnn]` | Yearly | `1000` |

## Enable it

Serial numbers start automatically with the backend using `RedisSerialNumberGenerator` (atomic Redis Lua increments). Switch to `DbSerialNumberGenerator` (database row lock) in `application.yml` when needed:

```yaml
mugsun:
  serial-number:
    provider: db
```

## Use it

<div class="ms-steps">

### Define a rule pattern

Open System Settings → Serial Numbers and create a rule with code, name, pattern, and reset cycle.

### Generate numbers in Java

Inject `SerialNumberService` to mint one number or a batch:

```java
String orderNo = serialNumberService.generate("ORDER");
List<String> batch = serialNumberService.generate("ORDER", 10);
```

### Test via HTTP

Call `POST /system/serial-number/generate?code=ORDER&count=2` to verify formatting and sequence advancement.

</div>

## Notes

- Each batch generates at most `1000` numbers (`SerialNumberService.MAX_COUNT`).
- Permissions are `sys:serial:list`, `sys:serial:save`, `sys:serial:remove`, and `sys:serial:generate`.
- Redis counters live under `mugsun:serial:`; evicting them in [Cache Management](./monitor) safely warms up from the database without issuing duplicates.

::: details Production pitfalls: Redis vs DB lock, safe cache eviction, and sequence gaps
- `provider: redis` delivers high concurrency via atomic Lua scripts, but numbers allocated before a rolled-back business transaction are not reclaimed—expect small gaps under rollback.
- `provider: db` serializes generation inside a transaction with `SELECT ... FOR UPDATE`; use it when you lack Redis or need strict transaction coupling, and watch lock contention on hot rule codes.
- Clearing `mugsun:serial` in [Cache Management](./monitor) is safe: `RedisSerialNumberGenerator` warms the counter back up from the persisted database tail before incrementing.
- Setting a non-zero random step intentionally introduces gaps to obscure business volume; keep random step at `0` for accounting or invoice series that require contiguous numbers.
:::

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
