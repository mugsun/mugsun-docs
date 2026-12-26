# 单号规则

按日期模板与周期重置自动生成订单号和合同号，支持 Redis 原子自增与数据库行锁。

![单号规则页：每条规则一行，列出格式、周期和当前序号](/screenshots/features/serial-number.png)

## 能做什么

- 模板支持 `[yyyy]`、`[mm]`、`[dd]` 日期占位，以及 `[nnnnn]` 定宽序号占位。
- 支持不重置、按年、按月与按日四种周期策略。
- 支持配置初始序号值与每次递增的随机步长上限。
- 每次生成按规则与日期在 `sys_serial_number_record` 记录末值与累计数量。

内置两条示例规则：

| 规则编码 | 格式模板 | 重置周期 | 初始值 |
| --- | --- | --- | --- |
| `ORDER` | `DK[yyyy][mm][dd]NO[nnnnn]` | 按日重置 | `1000` |
| `CONTRACT` | `HT[yyyy][nnnnnn]` | 按年重置 | `1000` |

## 启用

单号规则随后端默认启用，默认经 `RedisSerialNumberGenerator` 做 Redis 原子自增。

无 Redis 或需随业务事务强一致时，在 `application.yml` 切换为数据库行锁：

```yaml
mugsun:
  serial-number:
    provider: db
```

## 使用

<div class="ms-steps">

### 维护规则模板

打开「系统管理 → 单号规则」，填写编码、名称、格式模板与重置周期后保存。

### 在业务代码取号

注入 `SerialNumberService`，按规则编码单次或批量生成单号：

```java
String orderNo = serialNumberService.generate("ORDER");
List<String> batch = serialNumberService.generate("ORDER", 10);
```

### 通过接口调试取号

也可调用 `POST /system/serial-number/generate?code=ORDER&count=2` 验证格式。

</div>

## 注意事项

- 单次批量生成上限为 `1000` 个（`SerialNumberService.MAX_COUNT`）。
- 权限码包含 `sys:serial:list`、`save`、`remove` 与 `generate`。
- 计数器键前缀为 `mugsun:serial:`；清缓存后会自动从数据库末值预热续接。

::: details 生产踩坑：Redis 与 DB 行锁选型、清缓存不重号与跳号预期
- `provider: redis` 靠 Lua 原子递增吞吐高，但事务回滚不会回收已发单号。
- `provider: db` 用 `SELECT ... FOR UPDATE` 加行锁，热点编码需评估锁等待。
- 在[缓存管理](./monitor)清 `mugsun:serial` 后会从库末值预热，绝不重号。
- 随机步长大于 0 会留空档防猜测；要求严格连续的编号请把随机步长设为 `0`。
:::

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
