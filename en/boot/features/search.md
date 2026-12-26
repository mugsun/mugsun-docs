# Global search

Beyond matching menu names, the admin console top search bar calls `GlobalSearchController` to suggest live business records under strict tenant and data-scope isolation.

![Search suggestions for "Finance" showing matching department, role, and notice entries](/screenshots/features/search.png)

## What it does

- Search users, departments, roles, and announcements in one query, returning up to 5 suggestions per category.
- Group results by entity type with target frontend routes so clicking jumps straight to the module.
- Parameterize every `LIKE` filter to prevent SQL injection.

| Type | Group label | Matched columns | Target route |
| --- | --- | --- | --- |
| `user` | User | `username` and `nickname` | `/system/user` |
| `dept` | Department | `dept_name` | `/system/dept` |
| `role` | Role | `role_name` | `/system/role` |
| `notice` | Notice | Titles of notices visible to the current user | `/system/notice` |

## Enable it

Global search starts automatically with the backend and admin console without extra setup.

## Use it

Click the top search bar or press its shortcut in the admin console and type a keyword.

The backend endpoint is `GET /system/search/suggest?keyword=<term>`, requiring only an authenticated session (`@SaCheckLogin`).

## Notes

- All four queries respect [multi-tenancy](/en/boot/tenant/) automatically; user queries additionally apply `@DataScope` row filtering per [data permissions](/en/boot/datascope/).
- User suggestions only expose nickname and username—never phone numbers, ID cards, or secrets.
- Notice suggestions enforce the same visibility scope as My Notices so scoped announcement titles cannot leak.

## Verify

Type `adm` in the search bar or call the suggestion endpoint directly:

```bash
curl -s "http://localhost:8080/system/search/suggest?keyword=adm" -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"type":"user","typeName":"User","title":"Super Admin","subtitle":"Account admin","path":"/system/user"}],"msg":"Operation succeeded","dataType":null}
```

## Next steps

<div class="ms-cards">

- [Data permissions](/en/boot/datascope/) See the row-level rules filtering user suggestions.
- [Multi-tenancy](/en/boot/tenant/) Learn how search results stay isolated per tenant.

</div>
