# Global search

Jump straight to users, departments, roles, and notices from the admin console top bar under strict tenant and data-scope isolation.

![Search suggestions for "Finance" showing matching department, role, and notice entries](/screenshots/features/search.png)

## What it does

- Query users, departments, roles, and announcements in one request, returning up to 5 suggestions per category.
- Group suggestions by entity type with frontend target routes so clicking navigates straight to the matching page.
- Parameterize and escape every `LIKE` pattern to prevent SQL injection.

| Type | Group label | Matched columns | Target route |
| --- | --- | --- | --- |
| `user` | User | `username` and `nickname` | `/system/user` |
| `dept` | Department | `dept_name` | `/system/dept` |
| `role` | Role | `role_name` | `/system/role` |
| `notice` | Notice | Titles of notices visible to the current user | `/system/notice` |

## Enable it

Global search starts automatically with the backend and admin console without extra setup.

## Use it

Click the top search bar or press its shortcut in the admin console and start typing to see grouped live suggestions.

Custom pages can call the suggestion endpoint directly (requires only a valid login via `@SaCheckLogin`):

```bash
curl -s "http://localhost:8080/system/search/suggest?keyword=adm" \
  -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"type":"user","typeName":"User","title":"Super Admin","subtitle":"Account admin","path":"/system/user"}],"msg":"Operation succeeded","dataType":null}
```

## Notes

- All four queries respect [multi-tenancy](/en/boot/tenant/) automatically; user suggestions also apply `@DataScope` row filtering per [data permissions](/en/boot/datascope/).
- User suggestions return only nickname and username—never phone numbers, ID cards, or secrets.
- Notice suggestions reuse the exact visibility rules of My Notices so scoped announcement titles cannot leak.

::: details Production pitfalls: 5-row per-type cap and data-scope visibility
- `GlobalSearchController` caps each category at `PER_TYPE_LIMIT = 5`. Broad keywords return only the top 5 rows per entity type—enter a more specific prefix for exact matches.
- If a non-admin user cannot find colleagues from another department, check their role's [data permissions](/en/boot/datascope/)—`@DataScope` filters user suggestions automatically.
- Because PII fields are intentionally excluded from search suggestions, use the permission-guarded User Management page whenever you need to filter by phone number or email.
:::

## Verify

Type `adm` in the top search bar or call `/system/search/suggest` with accounts holding different data scopes:

```bash
curl -s "http://localhost:8080/system/search/suggest?keyword=adm" -H "Authorization: $TOKEN"
```

Confirm results contain only records visible to that tenant and data scope, with no PII fields exposed.

## Next steps

<div class="ms-cards">

- [Data permissions](/en/boot/datascope/) See the row-level rules filtering user suggestions.
- [Multi-tenancy](/en/boot/tenant/) Learn how search results stay isolated per tenant.

</div>
