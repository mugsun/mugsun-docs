# 行为验证码

登录、注册、忘记密码与短信发码默认启用内置五题型行为验证码，无需购买第三方商业验证服务。

这一页讲后端题型、接口流程、限流与生产素材替换；前端交互见[管理后台的行为验证码](/pc/captcha)。

![行为验证码弹窗：滑块拼图与轨迹验证](/screenshots/pc/captcha-dialog.png)

## 五种题型

| 题型 | 标识 | 交互方式 |
| --- | --- | --- |
| 滑块 | `SLIDER` | 将拼图块拖入真缺口，画布另含同轮廓假缺口 |
| 旋转 | `ROTATE` | 拖动滑条将圆图旋转至正确角度 |
| 文字点选 | `WORD_CLICK` | 按字序点选 3–4 字常用词语或成语 |
| 图标点选 | `ICON_CLICK` | 按提示顺序点选 3 个图标 |
| 拼图还原 | `JIGSAW` | 还原 2×2 乱序拼图 |

默认五种全部启用，服务端从当前租户允许的题型中随机抽取，前端不可指定题型；答案仅保留在服务端且一次性核销。

## 接入流程

<div class="ms-flow">

1. 调用 `GET /auth/captcha/config?scene=&clientId=&tenantId=` 判断是否展示验证码。
2. 调用 `POST /auth/captcha/challenge` 获取底图、题型 `type` 与 `captchaId`。
3. 用户完成后调 `POST /auth/captcha/verify` 提交轨迹或按键次数，换取一次性 `captchaToken`。
4. 把 `captchaToken` 放入登录、注册、短信或忘记密码接口的请求体中提交。

</div>

`scene` 取值 `login`、`register`、`sms`、`forget`；令牌必须与取题时的场景、客户端和租户一致，且只可核销一次。

`inputMode` 支持 `pointer` 与 `keyboard`（无障碍键盘）。

键盘模式仅从滑块和旋转中抽题，两者均禁用时返回 `40015` 并记限频审计日志。

## 配置

完整键名与默认值见 `application.yml` 的 `mugsun.captcha`：

```yaml
mugsun:
  captcha:
    enabled: true
    store: redis          # redis | memory（memory 仅单机开发，prod 下启动失败）
    default-types: SLIDER,WORD_CLICK,ROTATE,ICON_CLICK,JIGSAW
    slider:
      tolerance-px: 6
      expire-seconds: 120
      token-expire-seconds: 120
      decoy-count: 2      # 0–3 个同轮廓假缺口
      keyboard-step-px: 4
      bind-ip: false
      bind-ua: false      # prod 默认 true
    rotate:
      tolerance-deg: 10
      keyboard-step: 5
    click:
      seed-warp-strength: 0.14   # 图标点选每题网格形变强度，0 关闭
      words-file: ""             # 私有词库路径，留空用内置词库
    background:
      dir: classpath:captcha/bg/
      rotate: random             # random | round-robin
      reload-seconds: 600
    icon-dir: classpath:captcha/icons/
    rate-limit:
      challenge-per-minute: 30
      global-challenge-per-second: 200
      verify-fail-max: 5         # 10 分钟窗口失败锁定（键盘模式 keyboard-fail-max: 3）
      sms-phone-per-day: 10
      sms-ip-per-hour: 20
      sms-phone-per-minute: 5
      sms-ip-per-minute: 30
```

### 租户开关 {#tenant-switch}

所有租户默认开启行为验证码。平台超管可在后台调整（见[给租户单独设置](/pc/captcha#tenant)），或调用 `POST /system/tenant/captcha`：

```json
{ "id": 1, "enabled": true, "types": ["SLIDER", "ROTATE"] }
```

- `enabled=false` 仅关闭目标租户，多节点最迟 60 秒同步并写入审计日志。
- `types` 传 `null` 或 `[]` 恢复默认；不含 `SLIDER` 与 `ROTATE` 时返回 `data.warning` 提示键盘受限。
- 短信发码与租户无关，只受全局开关与手机号/IP 频控约束；`sys_client.captcha_enabled` 不参与判定。

::: warning 关闭验证码会削弱防爆破防护
关闭全局或租户开关后，登录、注册与忘记密码仅剩失败锁定与频控保护，请仅在排障或前端过渡期临时使用。
:::

## 容差、防重放与辅助题型局限

### 旋转容差与防重放 {#rotate-tolerance}

旋转容差 ±10°，除角度外还核验拖动位移连续性，同一轨迹 10 分钟内不可重放。

### 辅助题型局限 {#rotate-limits}

`ROTATE` 与 `ICON_CLICK` 属于辅助题型，虽已加入孔内纯色遮蔽、边缘羽化与 `seed-warp` 网格形变，但不能单独作为唯一防线。

生产环境务必保留 `SLIDER`、`WORD_CLICK` 或 `JIGSAW` 共同出题；仅配置辅助题型时保存接口会返回警告提示。

## 上线前替换私有素材

仓库自带的底图（24 张）、旋转图（28 张）、图标（60 个）和内置词库（477 词）全部开源公开，生产环境请替换为私有素材并定期轮换：

其中 `rot-01..16` 为 240×240，`rot-17..28` 为 480×270（服务端裁圆），素材已重编码瘦身。

| 素材 | 配置项 | 生产建议 |
| --- | --- | --- |
| 底图与旋转图 | `background.dir`、`rotate.dir` | 放 20 张以上 640×360、≤200KB 的自有或可商用图 |
| 文字词库 | `click.words-file` | 每行一个 3–4 字词（须位于内置字体子集），`#` 注释 |
| 图标库 | `icon-dir` | 须含 `manifest.json`（`slug`/`name_zh`/`name_en`/`confusable`）与 `<slug>.png` |

`prod` 启动时检测到仍在使用仓库自带素材或未配私有词库，会在日志打印告警提示。

## 错误码

验证码错误统一通过 HTTP `200` 与 `R.code` 返回（校验请求体上限 32KB，超限同样返回 `40011`）：

| code | 含义与前端处理 |
| --- | --- |
| `40010` | 题目已过期（默认 120 秒），自动重新取题 |
| `40011` | 校验未通过，不暴露具体原因，重新取题 |
| `40012` | 触发限流或锁定，按 `data.retryAfter` 秒后重试 |
| `40013` | 缺少、复用、过期或跨场景/跨租户的 `captchaToken`，弹出验证框 |
| `40014` | 当前场景无需验证 |
| `40015` | 键盘模式取题但租户未启用 `SLIDER` 或 `ROTATE` |
| `40016` | 当前租户启用的题型不可用（如仅启图标且清单损坏），勿自动重试 |

::: details 忘记密码、短信发码顺序、curl 自检与 Redis 键
快速自检行为验证码是否生效（未带 `captchaToken` 调登录应返回 `40013`）：

```bash
curl -s 'http://localhost:8080/auth/captcha/config?scene=login'
curl -s -X POST http://localhost:8080/auth/captcha/challenge \
  -H 'Content-Type: application/json' -d '{"scene":"login"}' | jq '{type: .data.type, captchaId: .data.captchaId}'
```

- `/auth/forget-code` 无论账号是否存在或邮件是否发出，一律异步发信并返回「如账号存在，验证码已发送至绑定邮箱」，防账号枚举。
- `/auth/sms-code` 按序检查：IP 短窗口（30/分）→ 日配额 → 核销令牌 → 手机号短窗口（5/分）→ 扣日配额。
- 未带有效令牌不会消耗目标手机号配额，避免他人恶意刷光配额。
- 生产环境建议保留 `bind-ua: true`；`bind-ip` 在移动网络切换基站时易误伤，按需开启。
- Redis 状态键均在 `mugsun:captcha:v2:` 前缀下（IPv6 `:` 替换为 `_`）。
- 手动解锁指定 IP：`redis-cli DEL 'mugsun:captcha:v2:lock:<ip>'`。
:::

## 下一步

<div class="ms-cards">

- [管理后台的行为验证码](/pc/captcha) 查看前端渲染、键盘无障碍与错误码处理。
- [配置参考](/boot/configuration) 查阅其他认证与限流环境变量。
- [安全清单](/boot/security-checklist) 上线前逐项自检验证码与安全基线。

</div>
