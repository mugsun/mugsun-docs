# 生产能力与上架过审

`mugsun-app` 围绕应用商店审核红线与多端生产运维，内置了八项高风险能力封装与一套提审自检工具。

## 八项生产与过审核心模块

| 模块路径 | 核心能力 | 关键合规与稳定性机制 |
| --- | --- | --- |
| `core/hooks/useAppUpdate.ts` | 五端应用更新与热重启 | 微信冷启绑定 UpdateManager 且点「稍后」保留待重启；App 支持 SemVer 防降级与安全商店协议；Web 支持安全刷新 |
| `core/payment/index.ts` | 五端统一支付门面 | 默认硬拦截 iOS 微信小程序虚拟商品；iOS App 虚拟商品强制 `apple_iap`；订单防重锁 + 服务端轮询查单 |
| `core/hooks/useSubscribeMessage.ts` | 微信小程序订阅消息 | 按单次 3 条模板自动分片；按 `scene` 持久化防骚扰冷却期；非微信端优雅返回 `unsupported` |
| `core/platform/push.ts` | 五端 `uni-push 2.0` 推送 | 未同意隐私前绝不采集 CID 或监听推送；点击通知自动经 `openDeepLink` 安全跳转；支持桌面角标同步 |
| `core/platform/biometric.ts` | 五端 TEE 生物识别 | 严格隐私门控；透传防重放 `challenge` 完成 SOTER 签名认证；未录入或 Web 端自动触发降级回调 |
| `core/platform/mp-weixin.ts` | 微信小程序专属能力桥 | 缓存右上角胶囊几何；解析新版手机号 `detail.code` 与 `errno 1400001` 额度不足；识别 1154 朋友圈单页模式 |
| `core/hooks/useFeatureFlag.ts` | 远程配置与灰度/审核开关 | L1 响应态 + L2 持久化防闪烁；合并优先级 `overrides > remote > defaults`，可在调试台实时切换 `reviewMode` |
| `core/security/content-guard.ts` | UGC 内容预检、举报与拉黑 | 本地规则 + 可插拔后端 `msgSecCheck`（异常默认拦截）；举报与拉黑后调用 `filterVisibleItems()` 瞬时隐藏内容 |

`core/observability/analytics.ts` 提供隐私门控埋点与冷启动耗时观测。

页面导航时由 `core/router/index.ts` 自动记 PV，未同意隐私前零上报并自动脱敏。

## 隐私合规与审核硬约束

- 冷启动默认先执行无 PII 逻辑，用户点击隐私弹窗同意后才初始化网络监听、推送、埋点与设备信息采集。
- 用户可在「设置 → 隐私与权限管理」查看双清单、关闭个性化推荐、跳转系统权限页或随时撤回隐私同意。
- 「注销账号」与「修改密码」已作为标准分包页内置，满足国内各安卓商店、苹果 App Store 与鸿蒙审核要求。
- WebView 与外链统一经过 `core/security/url-guard.ts` 白名单 `https://` 校验，拒绝 `http://`、userinfo 与非法主机名。

## 预留给原生 UTS 插件的四个插槽

纯 TypeScript 与标准 `uni.*` 覆盖不到的原生能力，通过四个零耦合插槽按需接入：

| 扩展能力 | 接入插槽 |
| --- | --- |
| 硬件安全存储（Keychain / Keystore / HUKS） | `core/storage/index.ts` → `setSecureStorageAdapter(adapter)` |
| 国密 SM2 登录加密与 SM4-GCM 报文加密 | `core/adapter/index.ts` → `configureAdapterRuntime({ encryptPassword, cryptoHook })` |
| Android APK 安装与各端商店直跳 | `core/hooks/useAppUpdate.ts` → `registerStoreOpenHandler(handler)` |
| iOS Sign in with Apple 原生换票 | `subpackages/auth/login.uvue`（`#ifdef APP-IOS` 入口） |

## 五端提审前必跑门禁

发版前运行提审阻断检查与小程序主包体积检查，对照仓内 `RELEASE_CHECKLIST.md` 逐项核对。

```bash
npm run check:release
npm run check:mp-budget
npm run check:secrets
```

| 平台 | 提审重点核查项 |
| --- | --- |
| iOS App Store | `PrivacyInfo.xcprivacy` 声明、`1024×1024` 图标无 Alpha 通道、虚拟商品走 IAP、社交内容具备举报拉黑 |
| Android 商店 | `nativeResources` 最小权限清单、双清单与撤回同意链路、权限申请前弹出 `ms-permission-banner` 说明 |
| HarmonyOS AppGallery | `.p12`/`.p7b` 签名配置、`harmony-configs` 分层桌面图标与 `startIcon`、`module.json5` 权限理由说明 |
| 微信小程序 | 主包严格 `< 2 MB`、隐私保护指引配置、订阅消息频控、朋友圈 `1154` 单页引导与 `mp-using-check` 零缺失 |

## 下一步

<div class="ms-cards">

- [AI 工厂与脚手架](/app/ai-factory) 查看如何通过规划引擎与技能体系自动生成合规业务页面。
- [核心能力与后端对接](/app/core-and-backend) 查看各业务 Hooks 与 `mugsun-boot` 接口的详细映射。
- [安全清单](/boot/security-checklist) 同步核对后端上线前的安全基线。

</div>
