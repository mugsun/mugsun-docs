# 密钥与加密

`mugsun-boot` `1.0.0` 默认采用国密（SM2、SM3、SM4-GCM）与并发有界 Argon2id 口令存储，仓库内不写任何兜底密钥。

生产部署只需先跑 `scripts/gen-keys.sh` 注入环境变量，列级 SM4-GCM、盲索引检索与旧 BCrypt 升级均自动生效。

## 五类密钥总览

| 密钥 | 环境变量 | 算法与用途 | 未配置时的行为 |
| --- | --- | --- | --- |
| 字段加密密钥 | `MUGSUN_SM4_KEY` | SM4-GCM 加密全部落库敏感列 | `dev` 自动写入本地密钥文件，其他环境拒绝启动 |
| 盲索引密钥 | `MUGSUN_SM4_INDEX_KEY` | HKDF-SM3 派生 HMAC-SM3 盲索引子密钥 | 可选；未配时由主密钥域分隔派生，`prod` 打印 WARN |
| 接口传输密钥 | `MUGSUN_API_KEY` | SM4-GCM 混淆 `@ApiEncrypt`/`@ApiDecrypt` 载荷 | 自动生成至 `~/.mugsun/api-transport.key` 并复用 |
| SM2 传输密钥对 | `MUGSUN_SM2_PRIVATE_KEY` / `MUGSUN_SM2_PUBLIC_KEY` | SM2 加密登录、改密与注册口令 | 临时生成并告警，`strict-keys=true` 时拒绝启动 |
| 审计签名密钥对 | `MUGSUN_SIGN_PRIVATE_KEY` / `MUGSUN_SIGN_PUBLIC_KEY` | SM2 签名 `sys_oper_log` 哈希链 | 自动生成至 `~/.mugsun/audit-sign-sm2.key` 并复用 |

自动生成的密钥默认存在 `~/.mugsun`，可用 `mugsun.home` 或 `MUGSUN_HOME` 修改。

启动日志只打印密钥文件路径，绝不输出密钥字节。

`MUGSUN_STRICT_KEYS` 在 `prod` 下默认 `true`。

缺失 `MUGSUN_SM4_KEY` 或 SM2 传输密钥对时，应用会直接拒绝启动。

## 生成密钥

仓库内置脚本可一次性生成全部国密密钥（依赖支持 SM2 的 OpenSSL 1.1.1+）：

```bash
scripts/gen-keys.sh >> .env
# 追加 --all 同时生成 MUGSUN_INIT_PASSWORD 与 MUGSUN_FILE_SIGN_SECRET
scripts/gen-keys.sh --all >> .env
# 生产建议额外生成独立的 32 字节盲索引密钥
echo "MUGSUN_SM4_INDEX_KEY=$(openssl rand -hex 32)" >> .env
```

`.env` 包含真实生产密钥，切勿提交到版本库；容器化编排建议通过挂载密钥卷注入。

## 字段落库加密（SM4-GCM）

`1.0.0` 已全面淘汰确定性 SM4-ECB 写入，`Sm4Util.encrypt()` 统一走 `encryptGcm()`。

输出格式固定为 `gcm:<base64(12B-IV ‖ 密文 ‖ 16B-Tag)>`。

无论是 `Sm4GcmTypeHandler` 还是 `Sm4TypeHandler`，写入均为随机 IV 的 SM4-GCM 密文。

认证密文防篡改且不泄漏重复值。

读取侧 `Sm4Util.decrypt()` 透明兼容 `gcm:` 密文、历史 SM4-ECB 密文和历史明文。

解密失败按 fail-closed 返回空值并记 `error` 日志。

### 密钥格式与启动自检

`MUGSUN_SM4_KEY` 仅接受 32 位 hex（推荐 `openssl rand -hex 16`）或 16 字节标准 base64。

过渡期兼容 16 字节旧串并打 WARN；其他长度一律拒绝启动，不补零不截断。

启动阶段 `Sm4KeySelfCheck` 对每个加密列抽检最多 3 行已有密文，发现无法解密的记录直接阻断启动并输出表名、列名与主键（不输出密文）。

排障时仅非生产环境可通过 `mugsun.crypto.sm4-self-check=false` 临时跳过，生产环境自动忽略该跳过开关。

### 已加密的 16 张表与 20 个字段

| 表名 | 加密列 | TypeHandler |
| --- | --- | --- |
| `sys_user` | `id_card` | `Sm4GcmTypeHandler` |
| `sys_user_mfa` | `secret`（TOTP 密钥） | `Sm4GcmTypeHandler` |
| `sys_tenant_datasource` | `ds_password` | `Sm4TypeHandler`（写 SM4-GCM） |
| `sys_notify_channel` | `secret` | `Sm4TypeHandler`（写 SM4-GCM） |
| `sys_oauth_client` | `client_secret` | `Sm4TypeHandler`（写 SM4-GCM） |
| `sys_api_key` | `secret_key` | `Sm4TypeHandler`（写 SM4-GCM） |
| `sys_oss` | `access_key`、`secret_key` | `Sm4TypeHandler`（写 SM4-GCM） |
| `sys_sms` | `access_key`、`secret_key` | `Sm4TypeHandler`（写 SM4-GCM） |
| `sys_gen_datasource` | `password` | `Sm4TypeHandler`（写 SM4-GCM） |
| `sys_job_server` | `app_password` | `Sm4TypeHandler`（写 SM4-GCM） |
| `ai_model` | `api_key`、`secret_key` | `Sm4TypeHandler`（写 SM4-GCM） |
| `ai_secret` | `secret_key` | `Sm4TypeHandler`（写 SM4-GCM） |
| `ai_datasource` | `password` | `Sm4TypeHandler`（写 SM4-GCM） |
| `ai_vector_store` | `password` | `Sm4TypeHandler`（写 SM4-GCM） |
| `ai_mcp_tool` | `api_key` | `Sm4TypeHandler`（写 SM4-GCM） |
| `gis_map_provider` | `api_key`、`secret` | `Sm4TypeHandler`（写 SM4-GCM） |

## HMAC-SM3 盲索引检索

SM4-GCM 每次加密都产生随机密文，不再依赖确定性加密做查询。

等值与模糊检索统一由 `BlindIndexService` 与 `@SearchableField` 承担。

`SysUser` 已在 `phone` 与 `id_card` 标注 `@SearchableField(exact=true, ngram=3)`。

写入前由 `BlindIndexEntityListener` 自动计算精确与模糊两类索引列：

| 字段 | 精确等值列（64 位 hex HMAC-SM3） | 模糊 3-gram 令牌列（定界 16-hex 令牌） |
| --- | --- | --- |
| `sys_user.phone` | `phone_hash` | `phone_bidx` |
| `sys_user.id_card` | `id_card_hash` | `id_card_bidx` |

密钥严格分离：优先读 `MUGSUN_SM4_INDEX_KEY`（推荐 `openssl rand -hex 32`）。

随后经 HKDF-SM3 派生 `exactKey` 与 `ngramKey`。

若索引密钥与 `MUGSUN_SM4_KEY` 相同则拒绝启动。

未配置时按域分隔盐从主密钥派生独立子密钥，`prod` 下会打印告警建议显式配置。

## 口令存储与 TOTP 双因素认证

`SecurityConfig` 使用 `KdfBoundedPasswordEncoder`，主算法为并发有界 **Argon2id**。

同时无感兼容存量 BCrypt 口令：

| 参数或机制 | 1.0.0 默认配置 |
| --- | --- |
| 主算法与前缀 | `{argon2}`，OWASP 推荐参数：`salt=16B`、`hash=32B`、`p=1`、`m=19456KiB`、`t=2` |
| 并发有界护栏 | 公平 `Semaphore(clamp(2 * CPU, 2, 16))`，最长等待 2 秒，超时抛 `KdfBusyException`（HTTP 503） |
| 防止虚拟线程 OOM | 限制同时占用 19MiB 内存的 KDF 并发数，避免高并发登录耗尽内存 |
| 存量 BCrypt 升级 | `DelegatingPasswordEncoder` 兼容 `{bcrypt}` 与无前缀 `$2a$`，登录成功后透明重哈希为 `{argon2}` |
| 运行监控指标 | 暴露 `mugsun.kdf.active.permits`、`mugsun.kdf.max.permits`、`mugsun.kdf.rejected.total` |

双因素认证（`TotpService`）遵循 RFC 6238，绑定记录存在 `sys_user_mfa`。

其中 `secret` 经 `Sm4GcmTypeHandler` 加密，一次性恢复码经 Argon2id 哈希存库。

## 接口传输密钥

`MUGSUN_API_KEY` 用于 `@ApiDecrypt` 与 `@ApiEncrypt` 接口，采用 SM4-GCM 算法。

注解用法见[加密接口的请求和响应](/core/#加密接口的请求和响应)。

### 自动生成与容器部署

未配置时首次启动生成 16 字节随机密钥，写入 `~/.mugsun/api-transport.key` 并复用。

目录权限 700、文件 600，原子改名写入并拒绝符号链接；配置历史公开默认值会拒绝启动。

::: warning 容器与多实例必须显式配密钥或挂共享卷
Docker 未挂 `~/.mugsun` 卷时每次重建都会换密钥。

多实例各自生成密钥会互相解不开，须统一注入 `MUGSUN_API_KEY`。
:::

### 值的写法 {#api-key-format}

仅接受 32 位 hex 或 16 字节标准 base64（带填充），不补零不截断。

密文格式为 `base64(12B-IV ‖ 密文 ‖ 16B-Tag)`。

### 前端获取方式

管理后台登录后调用 `GET /crypto/bootstrap` 获取 `algorithm` 与 `keyHex`：

- 仅对已登录且带租户会话放行，按用户限流（默认每分钟 30 次，`mugsun.crypto.bootstrap.per-user-per-minute`）。
- 响应带 `Cache-Control: no-store`，绝不下发字段密钥、盲索引密钥、SM2 私钥或审计密钥。
- 本地开发时自动同步 `VITE_CRYPTO_API_KEY` 到 `mugsun-pc/.env.local`。
- 关闭自动同步可配 `mugsun.crypto.pc-env-local.enabled=false`。

::: danger 仅做传输混淆，不能替代 HTTPS
传输对称密钥会下发到浏览器，对客户端不保密且不防重放。生产环境必须全站启用 HTTPS，并切勿复用此密钥做落库加密。
:::

## SM2 传输密钥对

`MUGSUN_SM2_PRIVATE_KEY`（64 位 hex）与 `MUGSUN_SM2_PUBLIC_KEY`（130 位 hex）用于口令传输加密。

公钥为 `04` 开头的未压缩点。

留空时每次启动临时生成并告警；`strict-keys=true` 时缺失直接拒绝启动。关闭国密后的行为见[关闭国密后的行为](/boot/configuration#关闭国密后的行为)。

## 审计签名密钥对

`MUGSUN_SIGN_PRIVATE_KEY` 与 `MUGSUN_SIGN_PUBLIC_KEY` 专用于给操作审计哈希链签名，任何接口都不下发。

未配时自动持久化到 `~/.mugsun/audit-sign-sm2.key`。

容器不挂持久卷或多实例部署必须固定环境变量，否则重启后历史审计链验签会失败。

## 本地开发

`mvn spring-boot:run` 默认激活 `dev`；`java -jar` 须加 `--spring.profiles.active=dev`。

- 未配 `MUGSUN_SM4_KEY` 时自动生成并复用 `~/.mugsun/dev-sm4.key`（删掉后旧本地密文解不开）。
- 路径可用 `MUGSUN_SM4_LOCAL_KEY_FILE` 修改；`MUGSUN_STRICT_KEYS=true` 时不生效。
- 接口传输密钥与审计签名密钥均自动持久化至 `~/.mugsun`；SM2 传输密钥建议配置固定本地值。

## 离线轮换与迁移旧数据 {#migrate}

更换 `MUGSUN_SM4_KEY`，或将历史明文与旧 SM4-ECB 批量重加密为 SM4-GCM 时，停机运行离线工具。

主类为 `com.mugsun.boot.common.crypto.Sm4KeyMigrationTool`。

工具覆盖 15 张业务表的 19 个核心加密列（`sys_user_mfa.secret` 请同步核对或重新绑定 MFA），所有凭据仅从环境变量读取：

| 环境变量 | 说明 |
| --- | --- |
| `MUGSUN_SM4_OLD_KEY` | 旧字段加密密钥 |
| `MUGSUN_SM4_OLD_KEY_LEGACY_PADDED` | 旧版曾使用短串补零或截断派生时设 `true` |
| `MUGSUN_SM4_NEW_KEY` | 新字段加密密钥（推荐 `openssl rand -hex 16`） |
| `MUGSUN_MIGRATE_JDBC_URL`、`MUGSUN_MIGRATE_DB_USER`、`MUGSUN_MIGRATE_DB_PASSWORD` | 目标数据库连接信息 |

<div class="ms-steps">

### 备份数据库并停机

停止所有应用实例，对主库以及各独立租户库做完整备份。

### 执行 dry-run 演练

默认不写库，仅输出每列的总数、需重加密数、已是新密钥数、历史明文数与解不开主键：

```bash
java -cp mugsun-boot.jar \
  -Dloader.main=com.mugsun.boot.common.crypto.Sm4KeyMigrationTool \
  org.springframework.boot.loader.launch.PropertiesLauncher --dry-run
```

### 正式单事务写入

确认所有列「解不开=0」且备份可恢复后，追加 `--apply` 执行（任意一条失败即整事务回滚）：

```bash
java -cp mugsun-boot.jar \
  -Dloader.main=com.mugsun.boot.common.crypto.Sm4KeyMigrationTool \
  org.springframework.boot.loader.launch.PropertiesLauncher --apply
```

### 切换新密钥并验收

把运行环境的 `MUGSUN_SM4_KEY` 换成新值启动，确认启动自检通过且日志中「SM4 解密失败」为 0，随后轮换外部第三方密钥。

</div>

::: details 容器运行命令与多库注意事项
Docker 环境下用临时 `--env-file` 执行，用完立即删除：

```bash
docker run --rm --env-file migrate.env --entrypoint java <镜像> \
  -cp /app/app.jar \
  -Dloader.main=com.mugsun.boot.common.crypto.Sm4KeyMigrationTool \
  org.springframework.boot.loader.launch.PropertiesLauncher --dry-run
```

独立数据库或独立 Schema 隔离的租户（`sys_tenant_datasource`）须分别指定对应连接串与 `currentSchema` 各执行一次。
:::

## 下一步

<div class="ms-cards">

- [配置参考](/boot/configuration) 按主题查阅全部环境变量与启动守卫。
- [安全清单](/boot/security-checklist) 上线前执行只读命令核对密钥与等保自检报告。
- [安全与工程质量](/guide/security) 了解四层纵深防护、变异测试与供应链门禁。

</div>
