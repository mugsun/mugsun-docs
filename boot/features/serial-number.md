# 单号规则

单号规则按自定义格式生成订单号与合同号等业务编号，支持按年、月、日重置计数，并可切换 Redis 自增或数据库行锁生成。

![单号规则页：每条规则一行，列出格式、周期和当前序号](/screenshots/features/serial-number.png)

## 能做什么

- 模板支持 `[yyyy]`、`[mm]`、`[dd]` 日期占位，以及 `[nnnnn]` 序号占位（`n` 的位数即序号宽度）。
- 支持不重置、按年、按月与按日四种周期策略。
- 支持配置初始序号值与每次递增的随机步长上限。
- 每次生成都会按规则与日期在 `sys_serial_number_record` 中记录末值与累计数量。

内置两条示例规则：

| 规则编码 | 格式模板 | 重置周期 | 初始值 |
| --- | --- | --- | --- |
| `ORDER` | `DK[yyyy][mm][dd]NO[nnnnn]` | 按日重置 | `1000` |
| `CONTRACT` | `HT[yyyy][nnnnnn]` | 按年重置 | `1000` |

## 启用

单号规则随后端默认启用，默认经 `RedisSerialNumberGenerator` 做 Redis 原子自增。

无 Redis 或需事务强一致时，可在 `application.yml` 切换为数据库行锁：

```yaml
mugsun:
  serial-number:
    provider: db
```

## 使用

1. 打开「系统管理 → 单号规则」，新增规则并填写编码、名称、格式模板与重置周期。
2. 业务代码注入 `SerialNumberService`，调 `generate("ORDER")` 取单号或传参批量取号。
3. 也可通过 `POST /system/serial-number/generate?code=ORDER&count=2` 直接生成。

## 注意事项

- 单次批量生成上限为 `1000` 个（由 `SerialNumberService.MAX_COUNT` 限制）。
- 权限码包含 `sys:serial:list`、`save`、`remove` 与 `generate`。
- 计数器键以 `mugsun:serial` 开头；在[缓存管理](./monitor)清掉后会自动从数据库末值续接，不重号。

## 验证

用内置 `ORDER` 规则连续生成两个订单号：

```bash
curl -s -X POST "http://localhost:8080/system/serial-number/generate?code=ORDER&count=2" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":["DK20261226NO01001","DK20261226NO01002"],"msg":"已生成 2 个单号。列表里的当前序号会跟着更新","dataType":null}
```

在数据库核对末值与累计生成数：

```sql
SELECT serial_code, record_date, last_number, gen_count
FROM sys_serial_number_record
WHERE is_deleted = 0
ORDER BY create_time DESC;
```

## 下一步

<div class="ms-cards">

- [配置参考](/boot/configuration) 查看单号生成策略与其他后端运行配置。
- [服务监控与缓存管理](./monitor) 查看和清理 `mugsun:serial` 缓存计数键。

</div>
