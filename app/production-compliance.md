# 生产能力与上架过审

`mugsun-app` 内置双语离线合规配置、安全校验、可观测底座与四商店提审门禁。

平台实测状态：Web、微信小程序产物、iOS 模拟器与 Android 真机已验证；HarmonyOS 待真机实测。

## 内置合规与安全模块

| 模块路径 | 核心能力 | 关键约束与机制 |
| --- | --- | --- |
| `config/compliance.ts` | 应用名、主体、ICP 备案与双清单单一真源 | 内置中英双语离线《用户服务协议》《隐私保护指引》、个人信息收集清单与第三方 SDK 清单 |
| `core/security/url-guard.ts` | `validateExternalUrl()` 外链与 WebView 白名单 | 仅允许 `https://`，拒绝反斜杠、控制字符、空白、userinfo（`@`）及非允许端口 |
| `core/security/mask.ts` | `maskPhone`、`maskIdCard`、`maskToken`、`redactSensitive` | 覆盖凭据、手机号、身份证与 URL 参数脱敏，用 `WeakSet` 防循环引用 |
| `core/observability/index.ts` | 全局错误与慢请求 Ring Buffer | 统一归一化 `UniError`，维护最近 20 条面包屑与 30 条调试日志，预留 `setTelemetryReporter` |
| `core/hooks/useAppUpdate.ts` | `useAppUpdate`、`initMiniProgramUpdateWatcher` | 微信小程序更新监听；版本检查器 `setAppVersionChecker` 与安全跳转钩子 `setAppUpdateOpener` |
| `core/storage/index.ts` | 分层存储与安全存储插槽 | 敏感键不向全局事件广播明文；支持通过 `setSecureStorageAdapter()` 注入系统安全存储 |
| `core/adapter/index.ts` | `configureAdapterRuntime()` 密码与报文加密插槽 | 预留 `encryptPassword`（SM2）与 `cryptoHook`（SM4-GCM）扩展钩子 |

## 隐私合规与审核红线

- 「先同意、后初始化」：用户同意隐私弹窗前不读取设备基础信息、不发起静默上报。
- `refreshRuntimeAppVersion()` 仅在用户同意隐私政策后调用，不在模块顶层预读 `uni.getAppBaseInfo()`。
- 隐私弹窗内置在 `app-page.uvue`，微信小程序自动监听 `onNeedPrivacyAuthorization` 与官方合同。
- 外链协议留空时全程走本地离线协议页，避免未同意前初始化 WebView 或触发小程序非业务域名拦截。
- 内置 `privacy-center`、`account-delete`、`change-password` 与 `about` 四个合规分包页。

## 原生资源与鸿蒙配置模板

- `nativeResources/ios/Info.plist` 与 `PrivacyInfo.xcprivacy`：权限用途描述与隐私清单模板。
- `nativeResources/android/AndroidManifest.xml`：最小权限模板（`allowBackup="false"`）。
- `harmony-configs/` 提供 `app.example.json5` 与 `build-profile.example.json5` 模板。

鸿蒙私钥（`.p12`/`.p7b`）与 `build-profile.json5` 严禁入库，`check:secrets` 会拦截。

HBuilderX 对 `harmony-configs/` 执行整文件覆盖，定制 `module.json5` 时须先复制完整编译产物再追加权限。

## 提审前必跑门禁

发版前对照仓库 `RELEASE_CHECKLIST.md` 逐项核查，并运行以下零依赖脚本：

```bash
npm run check:release
npm run check:mp-budget
npm run check:secrets
```

| 命令 | 作用 |
| --- | --- |
| `npm run check:release` | 正式提审模式：拦截占位 AppID、`example.com` 域名、`com.example.*` 包名与空清单 |
| `npm run check:release:template` | 模板 CI 模式：校验结构完整性，占位符仅输出 `[TEMPLATE-TODO]` |
| `npm run check:mp-budget` | 校验微信小程序主包与单分包 `< 2 MB`、总包 `< 20 MB`，输出主包 Top 10 诊断 |
| `npm run check:secrets` | 扫描密钥、证书与敏感配置文件泄漏 |

| 平台 | 提审重点核查项 |
| --- | --- |
| Apple App Store | 补全 `PrivacyInfo.xcprivacy`、纯 RGB 无 Alpha `1024×1024` 图标、注销账号与非强制登录 |
| 中国安卓商店 | 确认第三方 SDK 放在隐私同意后执行、核对双清单与 ICP 备案主体一致 |
| HarmonyOS AppGallery | 替换 `com.example.*` 包名、配置正式签名与分层图标，待真机实测确认 |
| 微信小程序 | 配置合法 HTTPS 域名与隐私保护指引，确保主包 `< 2 MB` 且 `lazyCodeLoading` 开启 |
| H5 Web | 保持 `index.html` 无 `user-scalable=no`，生产站启用 HTTPS |

## 下一步

<div class="ms-cards">

- [AI 工厂与脚手架](/app/ai-factory) 使用 MCP 服务、技能与脚手架生成合规页面。
- [核心能力与后端对接](/app/core-and-backend) 查看核心 Hooks 与 `mugsun-boot` 接口契约。
- [安全清单](/boot/security-checklist) 同步核对后端上线前安全基线。

</div>
