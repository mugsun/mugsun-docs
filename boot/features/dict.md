# 字典与参数

统一管理业务枚举标签与动态运行参数，经 JetCache 两级缓存实现全集群即时同步。

![字典管理页：字典类型下面列出字典项，每项有键值、排序和带颜色的标签](/screenshots/features/dict.png)

## 能做什么

| 页面 | 存储内容 | 作用范围 | 数据表 |
| --- | --- | --- | --- |
| 字典管理 | 字典类型与下级字典项 | 全平台共用 | `sys_dict` |
| 业务字典 | 结构一致的自定义字典 | 各租户独立维护 | `sys_dict_biz` |
| 参数管理 | 键值对系统参数 | 全平台共用 | `sys_param` |

- 字典项支持标签颜色，管理后台列表自动按颜色渲染标签。
- `DictService` 与 `ParamService` 走 JetCache 两级缓存（`BOTH` + `syncLocal`）。
- 业务字典按租户独立维护，避免不同租户的业务枚举互相覆盖。
- 含敏感关键词的参数键在列表、详情与取值接口中均隐藏原值。

内置七个系统字典：

| 编码 | 名称 |
| --- | --- |
| `user_status` | 用户状态 |
| `user_sex` | 用户性别 |
| `login_result` | 登录结果 |
| `notice_category` | 通知公告分类 |
| `feedback_status` | 反馈处理状态 |
| `flow_status` | 流程实例状态 |
| `error_log_status` | 错误日志处理状态 |

## 启用

字典与参数随后端默认启用，无需额外配置。

多实例集群经 `jetcache.remote.default.broadcastChannel`（默认 `mugsun`）广播失效：

```yaml
jetcache:
  remote:
    default:
      type: redis.lettuce
      broadcastChannel: mugsun
```

## 使用

### 维护字典

1. 打开「系统管理 → 字典管理」，点「新增字典」创建类型并填编码与名称。
2. 在该类型行点「新增下级」，填字典名称、键值与可选标签颜色。
3. 业务表只存字典键值，页面展示名称与颜色标签。

### 在页面里用字典

管理后台用 `useDict` 批量拉取字典项，用 `ArtDictTag` 渲染彩色标签：

```ts
import { useDict } from '@/hooks'
import { DICT_CODE } from '@/utils/constants'
import ArtDictTag from '@/components/core/base/art-dict-tag/index.vue'

const { user_sex: sexOptions } = useDict(DICT_CODE.USER_SEX)
```

```vue
<ElSelect v-model="formData.sex">
  <ElOption
    v-for="opt in sexOptions"
    :key="opt.dictKey"
    :label="opt.dictValue"
    :value="Number(opt.dictKey)"
  />
</ElSelect>

<ArtDictTag :code="DICT_CODE.USER_STATUS" :value="row.status" />
```

字典键值返回字符串，数字型字段需按上例强转；`ArtDictTag` 未命中回显原值。

同一帧内多个组件请求字典会自动合并为一次批量调用。

新增编码建议登记到 `src/utils/constants/dict.ts` 的 `DICT_CODE`。

业务字典可调用 `GET /system/dict-biz/dictionary?code=<编码>` 读取。

### 在后端用字典

注入 `DictService` 查询字典项或将键值翻译为展示名称：

```java
List<SysDict> items = dictService.listItems("user_status");
String label = dictService.translate("user_status", "1");
```

`translate` 未命中时原样返回输入值。字典按 `dict:item:v2:` 前缀存 JSON 字符串。

### 读写参数

打开「系统管理 → 参数管理」，点「新增参数」填写名称、参数键和参数值。

后端注入 `ParamService` 读写参数：

```java
String slowMs = paramService.getValue("monitor.access-log.slow-ms");
paramService.setValue("monitor.access-log.slow-ms", "1500");
```

参数不存在时返回 `null`，由调用方给默认值；`setValue` 写库后自动失效缓存。

![参数管理页：每个参数一行，其中一行的参数值显示为已隐藏](/screenshots/features/param.png)

参数键含以下关键词时，列表、详情和 `/system/param/value` 均隐藏原值：

```text
password  secret  token  accesskey  apikey  security  auth
```

例如 `security.login.fail-max` 会自动隐藏，编辑时留空表示沿用原值。

## 注意事项

- 系统字典与参数仅平台超管可改，其余租户只读；业务字典按租户独立维护。
- 字典写权限为 `sys:dict:save` 与 `sys:dict:remove`。
- 参数写权限为 `sys:param:save` 与 `sys:param:remove`。
- 字典编码、键值与参数键创建后不可改；已封存或含下级的字典不可删。
- 已打开的浏览器页面会在 Pinia 缓存字典项，后台改完刷新页面即可更新。

::: details 生产踩坑：JetCache 两级缓存同步、广播频道与代理自调用
- 覆盖 `jetcache.remote.default` 须保留 `type` 与 `broadcastChannel`。
- 漏配 `broadcastChannel` 会让多实例退化为本地 TTL 过期（最长 1 小时）。
- `DictService` 与 `ParamService` 用 `TenantContext.ignore` 固定全局缓存键。
- 二者经 `ObjectProvider` 自调用代理，避免同类裸调导致 `@Cached` 失效。
- 字典按 `dict:item:v2:` 存 JSON 文本，滚动升级不抛 `ClassCastException`。
:::

## 验证

读取单个非敏感参数的值：

```bash
curl -s "http://localhost:8080/system/param/value?paramKey=monitor.access-log.slow-ms" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":"1000","msg":"操作成功","dataType":null}
```

在数据库核对内置字典项：

```sql
SELECT dict_key, dict_value, color
FROM sys_dict
WHERE code = 'user_status' AND parent_id <> 0 AND is_deleted = 0
ORDER BY sort;
```

## 下一步

<div class="ms-cards">

- [导入已有表](/boot/codegen/import) 为字段绑定字典编码后，生成的页面自动接入 `useDict`。
- [日志与审计](./log) 查看访问日志采样率与保留天数对应的系统参数。
- [租户与套餐](/boot/tenant/manage) 了解平台级配置与租户只读边界。
- [第一个缓存](/boot/tutorial/first-cache) 了解本地缓存与 JetCache 两级缓存广播机制。

</div>
