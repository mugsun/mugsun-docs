# Dictionaries and parameters

Centralize option sets, colored UI tags, and dynamic runtime settings backed by JetCache two-level caching (`BOTH` + `syncLocal`) for instant cluster-wide updates.

![Dictionaries page: dictionary types with child items showing key, sort order, and colored tags](/screenshots/features/dict.png)

## What it does

| Page | Stored data | Scope | Table |
| --- | --- | --- | --- |
| Dictionaries | Dictionary types and child items | Platform-wide | `sys_dict` |
| Business Dictionaries | Tenant-specific option sets | Isolated per tenant | `sys_dict_biz` |
| Parameters | Key-value runtime parameters | Platform-wide | `sys_param` |

- Dictionary items carry optional tag colors rendered automatically in admin console tables.
- Both `DictService` and `ParamService` use JetCache two-level caching (`BOTH` + `syncLocal`) for immediate multi-instance invalidation.
- Business dictionaries keep tenant-specific enumerations isolated from platform defaults.
- Parameters whose keys contain sensitive keywords hide plaintext values across list, detail, and value APIs.

Seven built-in platform dictionaries:

| Code | Purpose |
| --- | --- |
| `user_status` | User status |
| `user_sex` | User gender |
| `login_result` | Login outcome |
| `notice_category` | Notice category |
| `feedback_status` | Feedback handling status |
| `flow_status` | Workflow instance status |
| `error_log_status` | Error log handling status |

## Enable it

Dictionaries and parameters work out of the box. Multi-instance invalidation broadcasts over `jetcache.remote.default.broadcastChannel` (default `mugsun`):

```yaml
jetcache:
  remote:
    default:
      type: redis.lettuce
      broadcastChannel: mugsun
```

## Use it

### Maintain a dictionary

1. Open System Settings → Dictionaries and click **Add Dictionary** to create a type with a code and name.
2. Click **Add Child** on that type row and fill in the label, key value, and optional tag color.
3. Store only the key value in business tables while rendering labels and colored tags in the UI.

### Use a dictionary in a page

Use `useDict` in the admin console to load dictionary items and `ArtDictTag` to render colored tags:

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

Dictionary keys return as strings, so cast numeric fields as shown above. `ArtDictTag` falls back to the raw value if no item matches, and concurrent requests in the same render frame coalesce into a single batch HTTP call.

Register new codes in `DICT_CODE` under `src/utils/constants/dict.ts`. Fetch tenant business dictionaries via `GET /system/dict-biz/dictionary?code=<code>`.

### Use a dictionary in the backend

Inject `DictService` to list items or translate a key into its label:

```java
List<SysDict> items = dictService.listItems("user_status");
String label = dictService.translate("user_status", "1");
```

`translate` returns the input unchanged when no item matches. Dictionary entries serialize as JSON under the `dict:item:v2:` prefix for safe cross-instance upgrades.

### Read and write parameters

Open System Settings → Parameters and click **Add Parameter** with a name, key, and value. Inject `ParamService` in backend code:

```java
String slowMs = paramService.getValue("monitor.access-log.slow-ms");
paramService.setValue("monitor.access-log.slow-ms", "1500");
```

Missing keys return `null` so callers provide defaults; `setValue` upserts the row and evicts both cache tiers immediately.

![Parameters page: one row per parameter with sensitive values shown as hidden](/screenshots/features/param.png)

Keys containing any of the keywords below never expose plaintext in list, detail, or `/system/param/value` responses; leave the value blank on edit to preserve it:

```text
password  secret  token  accesskey  apikey  security  auth
```

Keys such as `security.login.fail-max` are masked automatically.

## Notes

- Platform dictionaries and parameters are editable only by the platform super admin (read-only for other tenants); business dictionaries are managed per tenant.
- Write permissions are `sys:dict:save`, `sys:dict:remove`, `sys:param:save`, and `sys:param:remove`.
- Dictionary codes, item keys, and parameter keys are immutable after creation; sealed dictionaries or types with children cannot be deleted.
- Open browser tabs cache loaded dictionaries in Pinia until the page reloads.

::: details Production pitfalls: JetCache BOTH + syncLocal eviction and AOP self-calls
- When overriding `jetcache.remote.default` in environment configs, keep both `type` and `broadcastChannel`. Missing `broadcastChannel` breaks `syncLocal` invalidation across instances, leaving stale local values for up to 1 hour.
- Both `DictService` and `ParamService` wrap cache access in `TenantContext.ignore(...)` so platform-wide rows share one tenant-neutral key prefix (`-`) instead of caching per tenant and missing cross-tenant evictions.
- Both services invoke `@Cached` and `@CacheInvalidate` methods via an injected `ObjectProvider` self-proxy; calling annotated methods via `this` bypasses Spring AOP and skips caching/eviction altogether.
- Storing JSON strings under `dict:item:v2:` prevents `ClassCastException` during rolling upgrades when entity fields change.
:::

## Verify

Fetch a non-sensitive parameter value:

```bash
curl -s "http://localhost:8080/system/param/value?paramKey=monitor.access-log.slow-ms" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":"1000","msg":"Operation succeeded","dataType":null}
```

Inspect seeded items in SQL:

```sql
SELECT dict_key, dict_value, color
FROM sys_dict
WHERE code = 'user_status' AND parent_id <> 0 AND is_deleted = 0
ORDER BY sort;
```

## Next steps

<div class="ms-cards">

- [Import existing tables](/en/boot/codegen/import) Bind dictionary codes to columns so generated pages wire up `useDict` automatically.
- [Logs and auditing](./log) See the system parameters that control access log sampling and retention.
- [Tenants and plans](/en/boot/tenant/manage) Review platform-level endpoints and tenant read-only boundaries.
- [Your first cache](/en/boot/tutorial/first-cache) Learn how local caches and two-level JetCache broadcasts work.

</div>
