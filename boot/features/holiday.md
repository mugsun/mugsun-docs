# 节假日与工作日

节假日与工作日模块维护法定节假日和调休补班日历，提供工作日判定、区间统计与顺延推算接口，适合流程 SLA、定时任务与考勤计费调用。

## 能做什么

- 在「系统管理 → 节假日」按年份维护法定节假日（`HOLIDAY`）与调休补班（`WORKDAY`）。
- 支持幂等导入内置的 2025 与 2026 年法定节假日安排（`HolidayBuiltinPresets`），已手工维护的日期不会覆盖。
- 页面顶部提供「日期速查与顺延」工具，即时检查日期性质并计算顺延或回退 N 个工作日后的日期。
- `HolidayYearCache` 按年份使用 JetCache 两级缓存并广播失效，修改任意日期后全集群实时生效。

## 启用

无需额外配置，随后端默认启用。单基线迁移 `V1__baseline.sql` 默认初始化 2026 年法定节假日与补班数据至 `sys_holiday`。

日期判定优先级固定为：数据库显式配置（`HOLIDAY` 或 `WORKDAY`）高于默认周末规则；未配置日期按周一至周五工作日、周六日休息日处理。

## 使用

业务代码注入 `HolidayService` 直接调用：

```java
boolean workday = holidayService.isWorkday(LocalDate.of(2026, 10, 1));
LocalDate deadline = holidayService.addWorkdays(LocalDate.of(2026, 10, 1), 3);
```

也可直接调用 HTTP 接口（查询接口对所有登录用户开放）：

| 接口 | 说明 |
| --- | --- |
| `GET /system/holiday/check?date=2026-10-01` | 查询单日类型与是否工作日 |
| `GET /system/holiday/calendar?year=2026&month=10` | 获取整年或单月逐日状态 |
| `GET /system/holiday/workdays?start=...&end=...` | 统计区间内工作日、休息日与法定节假日天数 |
| `GET /system/holiday/add-workdays?start=...&days=3` | 计算顺延或回退 N 个工作日后的目标日期 |
| `GET /system/holiday/preset-years` | 查看内置支持一键导入的年份列表 |
| `POST /system/holiday/init-year?year=2025` | 幂等导入指定年份内置安排 |

维护接口对应权限码：

| 权限码 | 说明 |
| --- | --- |
| `sys:holiday:list` | 查看节假日管理列表 |
| `sys:holiday:save` | 新增、编辑配置与导入内置年份 |
| `sys:holiday:remove` | 删除节假日配置 |

## 注意事项

- 查询接口面向全部已登录租户开放，维护与导入年份接口仅限平台超管操作。
- 区间统计一次最多跨越 3660 天（约 10 年），顺延或回退偏移量范围为 `-1000` 至 `1000`。
- 传入偏移量 `0` 时，若基准日为非工作日则自动顺延至下一个工作日。
- 删除某日配置后，该日立即恢复按周一至周五默认规则判定。

## 验证

在「系统管理 → 节假日」顶部输入日期 `2026-10-01` 与顺延天数 `3` 并点击「计算」。

结果应识别为「法定节假日（国庆节）」，且顺延 3 个工作日为 `2026-10-10`（自动识别国庆调休补班）。查看已入库年份数量：

```sql
SELECT holiday_year, COUNT(*) AS total
FROM sys_holiday
WHERE is_deleted = 0
GROUP BY holiday_year
ORDER BY holiday_year;
```

## 下一步

<div class="ms-cards">

- [工作流](./workflow) 结合工作日日历计算审批节点 SLA 时限。
- [定时任务](./job) 在处理器执行前调用 `HolidayService.isWorkday` 判断是否跳过节假日。

</div>
