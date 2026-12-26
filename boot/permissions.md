# 权限与附件

请求进入后端会依次穿过 `multipart` 闸门、Sa-Token 注解或派生码校验，以及租户优先的附件隔离防线。

所有菜单与按钮权限都在管理后台「系统管理 → 角色管理」里点击「授权」统一分配。

![角色管理页：每个角色右侧是授权按钮](/screenshots/pc/system-roles.png)

## 权限模型

接口鉴权由 Sa-Token 驱动，菜单树、按钮权限码与用户信息均由后端统一下发，前端不另存权限副本。

| 机制 | 说明 |
| --- | --- |
| 注解鉴权 | `@SaCheckLogin` 要求登录，`@SaCheckPermission` 校验权限码，`@SaCheckRole` 校验角色，`@SaIgnore` 放行公开接口 |
| 租户优先 | 业务查询先过租户过滤；跨租户或无权访问统一按「不存在」返回，不泄漏数据是否存在 |
| 事务与踢下线 | 用户增删改与角色同步在同一事务完成；删除用户清理关联并在事务提交后强制会话下线 |

### 未声明权限的写接口 {#derived-code}

`/system/` 下未声明权限的写接口由 `PermissionGuardInterceptor` 自动派生权限码校验。

「未声明」指类和方法均无 `@SaCheckPermission`、`@SaCheckRole` 或 `@SaIgnore`。

派生规则为 `sys:<域>:<动作>`，域取 `/system/` 后第一段，动作按 `PermissionModules` 映射：

| 路径动作段 | 派生权限动作 |
| --- | --- |
| `submit`、`save`、`create`、`update`、`add` | `save` |
| `remove`、`delete` | `remove` |
| `status`、`enable`、`disable` | `edit` |
| `import` | `import` |
| `grant` | `grant` |
| 其他动词 | 原样保留 |

例如 `POST /system/demo/submit` 需 `sys:demo:save`。缺码返 403，通配 `*` 管理员通过。

只有两段的路径（如 `POST /system/demo`）无法派生，只要求登录。

工作台、站内信与流程办理等接口在 `PermissionModules.EXEMPT_PREFIXES` 中豁免。

## 附件权限码

附件由 `FileController` 管理，配套五个独立权限码：

| 权限码 | 名称 | 作用 |
| --- | --- | --- |
| `sys:file:list` | 附件列表 | 查看附件分页列表 |
| `sys:file:upload` | 上传附件 | 调用 `/system/file/upload`、`presigned-put` 与 `create` |
| `sys:file:manage` | 管理全部附件 | 下载或删除他人私有附件，及无上传者记录的历史私有附件 |
| `sys:file:public` | 上传公开附件 | 允许设为公开；无此权限时上传一律强制私有 |
| `sys:file:remove` | 删除附件 | 删除附件，且须为上传者本人或持有 `sys:file:manage` |

`manage`、`public`、`remove` 三项由基线迁移预置给管理员角色，新建业务角色如需上传须勾选「上传附件」。

### 谁能下载和删除

所有访问先按当前租户过滤，跨租户、不存在或无权访问统一返回 404：

| 操作 | 允许条件 |
| --- | --- |
| 下载 | 上传者本人、持有 `sys:file:manage`，或本租户内任意登录用户（仅限公开附件） |
| 删除 | 上传者本人或持有 `sys:file:manage`，同时持有 `sys:file:remove` |
| 设为公开 | 持有 `sys:file:public`；否则自动降级为私有 |

授权下载提供两个端点：

| 下载端点 | 行为 |
| --- | --- |
| `GET /system/file/download/{id}` | 返回云存储限时预签名地址或 `LocalFileUrlSigner` 短时 HMAC 签名地址 |
| `GET /system/file/download-stream/{id}` | 经后端流式透传文件字节，适合本地存储未开直出时使用 |

## 上传限制

### 文件类型和大小

通用上传由 `UploadPolicy` 统一拦截，后端支持 8 种对象存储与本地存储：

| 校验维度 | 规则 |
| --- | --- |
| 允许类型 | 图片（png/jpg/jpeg/gif/webp/bmp）、PDF、Office 文档、txt/csv/md、zip、mp4、mp3 |
| 拒绝类型 | `html`、`svg`、`js`、`xml` 等可执行或脚本化文件一律拒绝 |
| 文件头校验 | 校验扩展名与魔数，文本类禁止以 `<` 标签开头；只防改扩展名，不做完整性检测 |
| 大小上限 | 单文件不超过 20MB，超限在接收阶段截断并返回 400 |
| 存储与下载头 | 服务端生成随机 UUID 存储名并按白名单定 MIME，下载固定带 `Content-Disposition: attachment` 与 `X-Content-Type-Options: nosniff` |

### 超限请求怎样被拒绝

后端设置 `server.tomcat.max-swallow-size: 32MB`，大于 21MB 的请求上限。

这样直连 Tomcat 的超限上传也能稳定收到 400 响应，不会被提前断连。

超过 32MB 的请求会提前断开作为带宽保护，`server.tomcat.connection-timeout` 请保持默认或更短。

生产环境务必在反向代理配置 `client_max_body_size 21m`（或等效上限）作为第一道闸门。

## 前端直传

对象存储支持预签名时，浏览器可直接上传至云存储，不经后端中转字节流：

<div class="ms-steps">

### 申请直传地址

调 `POST /system/file/presigned-put`，传 `filename`、`fileSize` 及 `accessLevel`。

校验通过后返回 `uploadUrl`、`headers` 和 15 分钟一次性 Redis 凭证 `ticket`。

本地存储等不支持直传的平台返回 `supported: false`，前端改用 `/system/file/upload`。

### 上传文件

使用 `PUT` 向 `uploadUrl` 上传文件，并原样附带返回的 `headers`。

签名绑定大小、类型与 `Content-Disposition: attachment`，改任一项即失效。

### 登记附件

调 `POST /system/file/create` 提交 `ticket`，服务端经 `GETDEL` 消费并回验登记。

</div>

### 服务端回验与暂存清理

直传 URL 只签发到私有暂存前缀 `tmp/`，不会直写 `public/` 或 `private/`。

登记时服务端先将暂存对象服务端复制到随机新 key，再对新 key 执行 HEAD 大小/类型核对与文件头魔数回验，彻底消除「先检后改」竞态。

::: details 查看 PendingObjectCleaner 清理队列与护栏细节
- 复制完成后立即删除暂存对象，并排入一条签名过期后（16 分钟）的延迟删除任务，清理有效期内重复 PUT 的残留。
- 删除失败的对象入 Redis 队列，由 `PendingObjectCleaner` 每 10 分钟加锁重试。
- 连续失败 20 次后输出 error 日志，交由运维人工清理。
- 登记落库抛异常时，新 key 延迟 60 秒入队复查 `sys_attach`，已登记绝不删除。
- 查表连续失败满 144 轮（约 1 天）输出汇总 error 告警，条目仍保留不删。
- 本地存储虽不签直传，定时任务仍会兜底清理本地 `tmp/` 下超过 1 天的文件。
:::

### 部署：暂存前缀 `tmp/`

`tmp/` 仅为直传中转区，部署对象存储时须关闭 `tmp/` 公开读与 CDN 回源（只放开 `public/`）。

同时配置 1 天自动过期生命周期作为宕机兜底：

| 存储平台 | 1 天自动清理规则 |
| --- | --- |
| S3 / RustFS | Lifecycle 规则，Prefix 填 `tmp/`，Expiration Days = 1 |
| 阿里云 OSS | 生命周期规则，按前缀 `tmp/` 设置 1 天后过期删除 |
| 腾讯云 COS | 生命周期规则，指定前缀 `tmp/`，1 天后删除文件 |
| MinIO | `mc ilm rule add --prefix "tmp/" --expire-days 1 <alias>/<bucket>` |

若配置了存储 `basePath`，前缀应写为 `<basePath>tmp/`。

## multipart 请求白名单 {#未登录的-multipart-请求}

`MultipartAuthFilter` 排在最高优先级，在解析表单前仅按请求行与请求头拦截上传。

默认仅 `MultipartGuardProperties` 中 7 条精确路径接受 `multipart/*`，其余返 415：

| 允许路径 | 用途 |
| --- | --- |
| `/system/file/upload` | 通用附件上传 |
| `/auth/avatar/upload` | 个人头像上传 |
| `/system/richtext/image/upload` | 富文本图片上传 |
| `/system/user/import` | 用户批量导入 |
| `/system/region/import` | 行政区划导入 |
| `/system/track/sourcemap/upload` | 埋点 SourceMap 上传 |
| `/system/ai/knowledge/asset/upload-file` | AI 知识库文档上传 |

命中白名单但未携带有效登录令牌返回 401（含过期或被踢会话）。判定严格遵守以下规则：

- 覆盖所有 `multipart/*`（大小写不敏感）；路径精确比对原始 URI，末尾斜杠、分号参数、编码变体与双斜杠均返 415。
- 令牌仅从 `Authorization` 请求头或同名 Cookie 读取，URL 参数传令牌一律返回 401。
- 被拒请求不读流、不写临时盘文件，并附带 `Connection: close` 响应头。

::: warning 反向代理与客户端须知
在 `max-swallow-size` 以内，容器仍可能读完请求体再丢弃，务必在反代设 21MB 上限。

客户端上传前应确认已登录，否则未登录时可能直接看到连接关闭而非 401。
:::

### 新增上传接口

扩展自定义上传端点时，须在 `mugsun.security.multipart.allowed-paths` 中连同默认 7 条整体配置：

```yaml
mugsun:
  security:
    multipart:
      allowed-paths:
        - /system/file/upload
        - /auth/avatar/upload
        - /system/richtext/image/upload
        - /system/user/import
        - /system/region/import
        - /system/track/sourcemap/upload
        - /system/ai/knowledge/asset/upload-file
        - /system/demo/upload
```

条目只接受精确 `servletPath`（不含 `context-path`），含空白、通配符或路径变量将阻断启动。

启动时 `MultipartEndpointAudit` 会扫描文件接口，并对漏配路径输出 WARN 日志。

## 表单、流程与平台写接口

部分核心写接口在路径拦截之外叠加独立权限码或平台超管（`000000` + `admin`）门控：

| 接口 | 权限要求 | 说明 |
| --- | --- | --- |
| `POST /system/form/submit`、`/remove` | `sys:form:save`、`sys:form:remove` | 表单设计保存与删除 |
| `POST /system/flow/deploy` | `sys:flow:deploy` | 部署示例流程 |
| `POST /system/flow/design`、`/design-graph` | `sys:flow:design`、`sys:flow:design-graph` | 流程定义设计 |
| `POST /system/flow/definition/publish/{id}`、`unpublish/{id}` | `sys:flow:definition` | 发布与下线流程 |
| `POST /system/rule/tenant-init` | `sys:rule:tenant-init` + 平台超管 | 规则引擎演示编排 |
| 租户、套餐、租户数据源写接口 | `sys:tenant:*`、`sys:tenant-package:*`、`sys:tenant-datasource:*` + 平台超管 | 平台级资源双层门控 |

## 导出与导入权限码

导出、导入与模板下载使用独立权限码（`模块:资源:export|import`），仅持 `*:list` 列表权不能整表导出：

| 接口 | 权限码 | 数据范围 |
| --- | --- | --- |
| `GET /system/user/export` | `sys:user:export` | 租户隔离 + 角色数据权限，手机号按脱敏权限输出，不含身份证号 |
| `GET /system/user/import-template` | `sys:user:import` | 仅表头与一行示例 |
| `POST /system/user/import` | `sys:user:import` | 写入当前租户 |
| `GET /system/region/export` | `sys:region:export` | 全局行政区划数据（仅超级管理员） |
| `GET /system/region/template`、`POST /system/region/import` | `sys:region:import` | 全局数据 |
| `GET /system/ai/*/export`、`POST /system/ai/app/import` | AI 模块导出与导入码 | 见 AI 模块文档 |

所有导出与导入操作均自动写入操作审计日志；旧版本升级补授规则见[升级指南](/boot/upgrade#perm-codes)。

## 头像

头像上传不要求 `sys:file:public`，由 `AvatarUploadController` 提供独立端点：

| 端点 | 鉴权 | 说明 |
| --- | --- | --- |
| `POST /auth/avatar/upload` | 登录 | `multipart/form-data` 字段 `file`，上传后同事务更新本人头像并返回 `data.url` |
| `GET /auth/avatar/raw/{id}` | 匿名（`@SaIgnore`） | 仅输出 `public/avatar/` 公开头像，带 `Cache-Control: public, max-age=86400`，与底层存储无关 |
| `POST /auth/update-avatar` | 登录 | 绑定本人本租户已上传公开附件为头像，外链一律拒绝 |

头像仅接受 2MB 以内的常见位图（`png`/`jpg`/`gif`/`webp`），核验文件头并拒绝 `svg`。

```bash
curl -X POST http://localhost:8080/auth/avatar/upload \
  -H "Authorization: <登录后获得的 token>" \
  -F "file=@avatar.png"
```

管理后台「个人中心」的头像上传直接调用 `/auth/avatar/upload`；经反向代理访问时按需加 `/api` 前缀。

## 下一步

<div class="ms-cards">

- [数据权限](/boot/datascope/) 在功能权限之外，按部门与本人过滤行级数据。
- [开放平台](/boot/open-api) 使用 OAuth2、API 密钥与 MCP Server 对外开放接口。
- [安全清单](/boot/security-checklist) 上线前逐项核对权限、上传与代理安全项。

</div>
