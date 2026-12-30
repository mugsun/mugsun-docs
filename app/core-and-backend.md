# 核心能力与后端对接

`mugsun-app` 将移动端高频基础能力收口在 `core/` 目录，全部按深路径导入，不建桶文件。

## 常用核心 Hooks

`core/hooks/` 包含 20 个 Hook 文件，下表列出其中 11 个。

| 文件路径 | 主要导出 | 职责 |
| --- | --- | --- |
| `useAppUpdate.ts` | `useAppUpdate`、`initMiniProgramUpdateWatcher`、`validateUpdateUrl` | 小程序更新监听、版本检查与安全跳转 |
| `useAsyncAction.ts` | 异步动作封装 | 防重复提交与加载态管理 |
| `useDeepLink.ts` | 深链解析与跳转 | 自定义 Scheme 解析与安全路由跳转 |
| `useDraft.ts` | 表单草稿持久化 | 页面输入自动暂存与恢复 |
| `useEventBus.ts` | `emitAppEvent`、`onAppEvent` | 跨组件轻量事件总线（如全局 Snackbar） |
| `useI18n.ts` | `useI18n` | 中英双语读取与 `uni.setLocale` 同步 |
| `useListPage.ts` | 分页列表状态管理 | 下拉刷新、触底加载与状态切换 |
| `useNetwork.ts` | 网络状态监听 | 在线/离线检测与状态订阅 |
| `usePageLifecycle.ts` | 页面生命周期封装 | 统一 `onLoad`/`onPageShow`/`onBackPress` |
| `usePermission.ts` | 权限判定辅助 | 基于用户角色与权限码判断显隐 |
| `useUpload.ts` | 文件上传辅助 | 图片选择与上传进度管理 |

## 其他核心模块

| 目录或文件 | 作用 |
| --- | --- |
| `core/http/index.ts` | `createHttpClient`、并发 Loading 引用计数、401 单飞刷新与 GET 去重 |
| `core/http/sse.ts` | `createSseStream`、`createMockSseStream`、UTF-8 分片解码与真实 `abort()` |
| `core/http/fault.ts` | 开发期故障注入器（弱网延迟、下次 `401`/`500`、模拟断网） |
| `core/offline/queue.ts` | `enqueueOfflineMutation`、`drainOfflineQueue`、`useOfflineQueue` 离线乐观队列 |
| `core/storage/index.ts` | 命名空间前缀隔离、Schema 版本迁移、TTL 过期、配额驱逐与安全存储插槽 |
| `core/store/{app,auth,setting}.ts` | 全局应用态、认证会话态与外观/隐私/语言设置状态 |
| `core/router/index.ts` | 强类型路由封装（基于 `config/routes.ts` 单一真源） |
| `core/utils/{canonical,format,plain}.ts` | ID 归一化、时间格式化与 Proxy 剥离等纯函数 |

离线队列 `core/offline/queue.ts` 支持 `feed:like`、`feed:bookmark` 与站内信/公告已读四类操作。

恢复联网后自动幂等回放并支持翻转抵消与指数退避重试；遇 `401` 立即暂停保留队列。

## 统一页面壳组件

`components/app-page/app-page.uvue` 是主包内唯一的共用页面壳组件，基于 `ms-page` v2 封装。

- 统一托管导航栏、四态（`ready`/`loading`/`empty`/`error`）、骨架屏与页级错误边界。
- 挂载 `ms-tabbar`、`ms-feedback-host`、隐私弹窗（`ms-privacy-modal`）与 `ms-snackbar`。
- 集成 `msBrandVars()` 任意品牌主色与亮暗主题类，宽屏下自动居中限宽。
- Android 端按页面活跃态挂载 `ms-permission-banner`；开发态显示侧边调试入口。
- 暴露 `activateFeedbackHost`、`setPageActive` 与 `openPrivacy` 等方法。
- 支持 `handlePrivacyBackPress`、`handleBackPress` 与 `scrollToTop` 调用。
- 提供 `#navbar-right`、`#header`、`#loading`、`#footer`、`#overlay` 与默认插槽。

## 切换后端适配器与 HTTP 客户端

在 `config/env.ts` 修改 `adapter` 即可在 `mock`、`rest` 与 `mugsun-boot` 间切换。

业务接口通过 `getHttpClient()` 或 `getActiveAdapter()` 发起，不直接调用 `uni.request`。

## 对接 mugsun-boot 真实契约

`core/adapter/mugsun-boot.ts` 按 `mugsun-boot` 移动端 Controller（`/app/*`）实现对接：

- 请求头使用裸 `Authorization: <token>`，不加 `Bearer ` 前缀；租户场景附加 `X-Tenant-Id`。
- 严格解包 `R<T>`（`code == 200 && success !== false`），并识别限流 `40012`。
- 所有雪花 ID 出口经 `normalizeId()` 统一转为 `string`。
- 滑块验证 `moveX` 按底图原始宽度换算，轨迹经 `throttleCaptchaTracks()` 采样上限 `120` 点。

| 能力 | 接口路径 | 对应适配器方法 |
| --- | --- | --- |
| 滑块验证码生成与校验 | `GET /app/captcha/generate`、`POST /app/captcha/check` | `getCaptcha` / `verifyCaptcha` |
| SM2 公钥获取 | `GET /app/auth/sm2-public-key` | `login`（开启国密时自动调用） |
| 登录 / 二次验证 / 刷新 / 退出 | `POST /app/auth/login`、`/app/auth/two-factor`、`/app/auth/refresh`、`/app/auth/logout` | `login` / `verifyTwoFactor` / `logout` |
| 当前会话与首页聚合 | `GET /app/auth/me`、`GET /app/home` | `getProfile` / `getHome`（支持 SWR 缓存） |
| 待办列表与详情 | `GET /app/todos`、`GET /app/todos/{taskId}` | `getTodos` / `getDetail(id, 'todo')` |
| 站内信列表 / 详情 / 标已读 | `GET /app/inbox/messages`、`/{id}`、`POST /{messageId}/read` | `getMessages` / `getDetail` / `markMessageRead` |
| 公告列表 / 详情 / 标已读 | `GET /app/inbox/notices`、`/{id}`、`POST /{id}/read` | `getNotices` / `getDetail` / `markNoticeRead` |

SSE 流式对话默认关闭，在 `config/env.ts` 配置 `aiStreamPath` 后由 `createSseStream()` 接管。

点赞、收藏、短信登录、微信登录、改密与注销在默认适配器中返回 `501`，按实际后端扩展。

运行 `npm run check:boot` 可自动将适配器路径与本地 `mugsun-boot` 源码比对，防止接口漂移。

## 下一步

<div class="ms-cards">

- [生产能力与上架过审](/app/production-compliance) 查看合规配置、安全边界与提审检查项。
- [AI 工厂与脚手架](/app/ai-factory) 使用代码生成器与 MCP 工具加速业务开发。
- [后端接口概览](/boot/) 查阅 `mugsun-boot` 服务端权限、多租户与对象存储说明。

</div>
