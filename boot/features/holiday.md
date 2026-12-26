# 节假日与工作日

维护法定节假日与调休补班日历，提供工作日判定、区间统计与顺延推算接口，供流程 SLA、定时任务和考勤计费调用。

## 能做什么

- 在「系统管理 → 节假日」里按年份维护法定节假日（`HOLIDAY`）和调休补班（`WORKDAY`）。
- 一键导入内置的 2025 和 2026 年法定节假日安排，已存在的日期不会重复写入。
- 在页面顶部「日期速查与顺延」里检查任意日期性质，并计算顺延或回退 N 个工作日后的日期。
- 按年份走 JetCache 两级缓存并同步多实例，修改任意日期后自动失效对应年份缓存。

## 启用

无需额外配置。基线迁移默认导入 2026 年法定节假日与调休补班记录到 `sys_holiday` 表。

日期判定优先级如下：数据库显式配置（`HOLIDAY` 或 `WORKDAY`）高于默认周末规则，未配置日期按周一至周五为工作日、周六日为休息日处理。

## 使用

在业务代码里注入 `HolidayService`：

```java
boolean workday = holidayService.isWorkday(LocalDate.of(2026, 10, 1));
LocalDate deadline = holidayService.addWorkdays(LocalDate.of(2026, 10, 1), 3);
```

也可以直接调用 HTTP 接口（登录后所有租户均可查询）：

| 接口 | 说明 |
| --- | --- |
| `GET /system/holiday/check?date=2026-10-01` | 查询单日类型与是否工作日 |
| `GET /system/holiday/calendar?year=2026&month=10` | 获取整年或单月逐日状态 |
| `GET /system/holiday/workdays?start=...&end=...` | 统计区间内工作日与休息日天数 |
| `GET /system/holiday/add-workdays?start=...&days=3` | 计算顺延或回退 N 个工作日后的日期 |
| `POST /system/holiday/init-year?year=2025` | 幂等导入内置年份安排 |

维护接口对应权限码：

| 权限码 | 说明 |
| --- | --- |
| `sys:holiday:list` | 查看节假日列表 |
| `sys:holiday:save` | 新增、编辑与导入年份 |
| `sys:holiday:remove` | 删除节假日配置 |

## 注意事项

- `sys_holiday` 表由 Flyway 单基线 `V1__baseline.sql` 维护，见[架构](/guide/architecture)。
- 查询接口面向所有登录用户开放，增删改和导入年份仅限平台超管操作。
- 区间统计一次最多跨越 3660 天，顺延或回退步长不超过 1000 个工作日。
- 删除某条日期配置后，该日立即恢复按默认周一至周五工作日规则判定。

## 验证

在「系统管理 → 节假日」顶部输入 `2026-10-01` 和天数 `3`，点「计算」。

结果应显示「法定节假日」和「国庆节」，顺延 3 个工作日为 `2026-10-10`（自动识别调休补班）。

查看已导入的数据量：

```sql
SELECT holiday_year, COUNT(*) AS total
FROM sys_holiday
WHERE is_deleted = 0
GROUP BY holiday_year
ORDER BY holiday_year;
```

## 下一步

<div class="ms-cards">

- [工作流](/boot/features/workflow) 结合工作日日历计算审批时限。
- [定时任务](/boot/features/job) 在定时任务执行前判断是否工作日。

</div>
