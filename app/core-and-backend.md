# 核心能力与后端对接

`mugsun-app` 将移动端高频逻辑收口在 `core/` 目录，全部以深路径按需导入，不产生未引用代码体积。

## 六大高频开发原语

| 模块路径 | 核心导出 | 适用场景 |
| --- | --- | --- |
| `core/hooks/useDict.ts` | `useDict`、`defineStaticDict`、`registerDictFetcher`、`createBootDictFetcher` | 字典双层缓存、防并发合并、标签主题与筛选项生成 |
| `core/hooks/useCountdown.ts` | `useCountdown`、`formatDuration` | `Date.now()` 锚定倒计时、跨页 `persistKey` 恢复，防后台漂移 |
| `core/hooks/useOptimistic.ts` | `useOptimistic` | 点赞/收藏/开关瞬时生效、序号防竞态回滚、断网自动入离线队列 |
| `core/hooks/useRealtime.ts` | `useRealtime`、`createUniSocketAdapter` | WebSocket 指数退避重连、断网暂停、心跳保活、断线缓冲冲刷 |
| `core/utils/validator.ts` | `rules`、`validateValue`、`validateObject`、`isValidChinaIdCard` | 直插 `<ms-form :rules>` 的双语校验规则，含 18 位身份证校验位 |
| `core/platform/native.ts` | `copyTextWithFeedback`、`scanQrCode`、`pickImages`、`downloadAndPreviewFile` 等 7 项 | 隐私门控、权限前置、HTTPS 白名单下载与 Web 优雅降级 |

`core/hooks/` 共内置 20 个 Hooks，均按深路径按需导入：

- 请求与列表：`useRequest`、`useListPage`、`useAsyncAction`、`useUpload`。
- 表单与交互：`useFormGuard`、`useDraft`、`useShare`、`useEventBus`。
- 路由与运行时：`useDeepLink`、`usePageLifecycle`、`useI18n`、`useNetwork`、`usePermission`。
- 更新与运营：`useAppUpdate`、`useSubscribeMessage`、`useFeatureFlag`。

表单上传可用 `createMsUploadRequest()` 直接绑定 `<ms-upload :custom-request>`。

上传适配器自动继承鉴权头、401 单飞刷新与实时进度回调。

离线队列 `core/offline/queue.ts` 支持按 `kind` 调 `registerOfflineHandler` 扩展。

## 五个官方业务积木组件

`components/app-*` 提供五个已通过五端蒸汽编译验证的复用组件，脚手架生成的页面默认基于它们组装。

| 组件 | 核心用途 | 主要属性与插槽 |
| --- | --- | --- |
| `app-page` | 页面统一壳层（导航栏、状态页、底部栏、调试球） | `routePath`、`title`、`status`、`beforeBack`、`#loading`、`#footer` |
| `app-hero-card` | 双层 `__sheen` 品牌头图卡，兼容 Android 蒸汽 | `tone`（`brand`/`obsidian`/`surface`）、`eyebrow`、`title`、`badges`、`#action` |
| `app-metric-strip` | 2 至 4 列等宽纯 Flex 指标条，适配窄屏不溢出 | `items`、`columns`、`dense`、`@select` |
| `app-filter-bar` | 防抖搜索框 + 横向筛选胶囊 + 统计栏 | `v-model`、`filters`（直连 `useDict.getOptions()`）、`activeFilter`、`@search` |
| `app-section-card` | 分组标题 + 悬浮圆角卡，内置骨架态 | `title`、`subtitle`、`actionText`、`padded`、`loading`、`#footer` |

## 切换后端适配器

在 `config/env.ts` 中修改 `adapter` 即可在 `mock`、`rest` 与 `mugsun-boot` 之间切换，业务页代码不变。

```ts
// config/env.ts
export const APP_ENV_DEFAULT = {
  adapter: 'mugsun-boot',
  baseUrl: 'https://api.example.com',
  uploadPath: '/system/file/upload',
}
```

新业务模块可直接调用 `getHttpClient()` 或使用 `npm run gen:api` 生成强类型接口，无需修改 `core/adapter/`。

## 对接 mugsun-boot 真实契约

`core/adapter/mugsun-boot.ts` 按 `mugsun-boot` 真实 Controller 协议实现认证、业务与实时通道桥接。

- 令牌直接写入 `Authorization: <token>`，不加 `Bearer ` 前缀；业务雪花 ID 统一使用 `string`。
- 激活 `mugsun-boot` 适配器时，自动注册 `createBootDictFetcher()`，支持 `SysDict` 与常见字典字段映射。
- 登录支持行为滑块验证码、短信登录与强制改密，支持注入 SM2/SM4 国密加密钩子。

| 能力 | 接口路径 | 对应桥接函数 |
| --- | --- | --- |
| 账号登录 / 短信登录 | `POST /auth/login`、`POST /auth/sms-code`、`POST /auth/sms-login` | `getActiveAdapter()` |
| 修改密码 / 会话信息 | `POST /auth/update-password`、`GET /auth/info` | `getActiveAdapter()` |
| 字典查询与批量预加载 | `GET /system/dict/dictionary?code=<type>`、`POST /system/dict/batch` | `createBootDictFetcher()` |
| 文件上传 | `POST /system/file/upload` | `createMsUploadRequest()` |
| 实时推送通道 | `WS /ws/message?token=<saToken>`（`ping`/`pong` 心跳） | `createBootRealtimeOptions()` |
| 意见反馈与内容举报 | `POST /system/feedback/submit` | `createBootFeedbackReporter()` |
| 埋点事件批量上报 | `POST /track/collect` | `createBootTrackTransport()` |
| AI 流式对话与停止 | `POST /system/ai/chat/stream`、`POST /system/ai/chat/stop` | `streamAiChat` / `stopAiChat` |

运行 `npm run check:boot` 可自动将客户端路径与本地 `mugsun-boot` Controller 源码比对，防止接口漂移。

## 下一步

<div class="ms-cards">

- [生产能力与上架过审](/app/production-compliance) 查看支付、推送、生物识别与五端审核保护机制。
- [AI 工厂与脚手架](/app/ai-factory) 用 OpenAPI 生成接口或一键创建完整业务模块。
- [后端接口概览](/boot/) 查阅 `mugsun-boot` 服务端权限、多租户与对象存储说明。

</div>
