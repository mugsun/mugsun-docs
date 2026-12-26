# 预览和下载产物

配置完字段后，在「系统管理 → 代码生成」在线分页审查全部生成源码，确认无误再下载 zip 放入前后端仓库。

产物自带 Spring Boot 4 注解、MyBatis-Flex 查询、Vue 3 + Element Plus 视图与菜单授权 SQL。

![代码预览弹窗：每个生成的文件一个页签，当前显示实体类](/screenshots/codegen/gen-preview.png)

## 产物清单

`GenRenderService` 用 Enjoy 模板渲染全栈代码，路径以 `mugsun-boot/` 和 `mugsun-pc/` 开头。

打包过程内置 Zip Slip 路径穿越校验，确保解压安全。

以模块 `system`、实体 `ProductComment` 为例：

| 产物类别 | zip 内相对路径 |
| --- | --- |
| 后端实体（`BaseEntity`） | `mugsun-boot/src/main/java/com/mugsun/boot/system/entity/ProductComment.java` |
| MyBatis-Flex Mapper | `mugsun-boot/src/main/java/com/mugsun/boot/system/mapper/ProductCommentMapper.java` |
| 控制器（带鉴权与审计） | `mugsun-boot/src/main/java/com/mugsun/boot/system/controller/ProductCommentController.java` |
| Vue 3 + Element Plus 列表页 | `mugsun-pc/src/views/system/productcomment/index.vue` |
| TypeScript 接口与类型 | `mugsun-pc/src/api/system/productcomment/index.ts`、`type.ts` |
| 菜单与按钮 SQL | `sql/product_comment_menu.sql` |

选择主子表模板时，还会额外生成子表实体、子表 Mapper 与主子级联 `Service`。

::: warning 后端文件放入子模块目录
`mugsun-boot` 是多模块工程，核心源码在 `mugsun-boot/mugsun-boot-core/src/main/java/` 下。

解压 zip 后请将后端文件移入对应模块的同名包目录，否则不会被编译。
:::

## 生成的接口与注解

控制器默认映射 `/{模块}/{业务名}`（如 `/system/productcomment`），类上标注 `@SaCheckLogin`：

| 接口 | 权限码与内置护栏 | 说明 |
| --- | --- | --- |
| `GET /page` | `@SaCheckPermission("{模块}:{业务}:list")` + `PageBounds` | 分页查询，自动限页大小 |
| `GET /detail?id=` | `@SaCheckPermission("{模块}:{业务}:list")` | 查询单条详情（主子表含子行） |
| `GET /tree?parentId=` | `@SaCheckPermission("{模块}:{业务}:list")` | 树表模板专有，懒加载子节点并计算 `hasChildren` |
| `POST /submit` | `@SaCheckPermission("{模块}:{业务}:save")` + `@RepeatSubmit` + `@OperationLog` | 新增或修改，自动调用 `sanitizeForInsert/Update` |
| `POST /remove` | `@SaCheckPermission("{模块}:{业务}:remove")` + `@RepeatSubmit` + `@OperationLog` | 批量删除，带 `@Transactional` 与批量上限校验 |

需要按部门或本人进一步过滤数据行时，可按[在接口上启用数据权限](/boot/datascope/annotation)在查询方法上追加 `@DataScope` 并登记受控表。

## 集成上线

<div class="ms-steps">

### 解压并归位源码

将 `mugsun-gen-<tableId>.zip` 解压到两仓库所在目录。

然后把后端 Java 文件移入 `mugsun-boot-core` 的同名包路径下。

### 构建后端与前端

重新构建启动 `mugsun-boot` 与 `mugsun-pc`，确认编译与类型检查通过。

### 执行菜单 SQL 并授权

执行 `sql/<table>_menu.sql`（内置 `list`、`save`、`remove` 权限码，可按需调整 `parent_id`）。

再到管理后台「角色管理」为目标角色勾选新菜单和按钮。

</div>

## 验证

点击「预览」，弹窗按后端源码、前端视图与接口类型以及菜单 SQL 分页展示产物。

确认无误后点击「下载 zip」保存压缩包。

::: details 落地后的 4 步核对清单
- 后端归位：Java 文件放入 `mugsun-boot-core/src/main/java/...`，用 `./mvnw compile` 验证。
- 前端归位：`.vue` 与 `.ts` 移入 `mugsun-pc/src/` 对应目录，在前端执行 `pnpm typecheck`。
- 菜单可见：执行 `sql/<table>_menu.sql` 后，若侧边栏未立即出现，在「角色管理」重新勾选授权并刷新页面。
- 叠加数据权限：如需按部门或本人过滤，在生成的 `GET /page` 加 `@DataScope` 并登记受控表。
:::

## 下一步

<div class="ms-cards">

- [第一个 CRUD](/boot/tutorial/first-crud) 对照手写示例，了解生成代码各层的职责。
- [在接口上启用](/boot/datascope/annotation) 为生成出来的分页接口叠加 `@DataScope` 数据权限。

</div>
