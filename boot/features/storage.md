# 对象存储

附件的存储位置在「存储配置」中设置，基于 x-file-storage。后端支持本地磁盘和多种 S3 兼容云存储，并内置两段式直传与上传安全校验。

![存储配置页：三套存储配置，本地磁盘这一套已启用](/screenshots/features/storage.png)

## 能做什么

后端在 `OssConstants` 中登记了 8 类存储，支持在管理后台按租户切换。

| 类别键 | 存储平台 | 协议与访问风格 |
| --- | --- | --- |
| `local` | 本地磁盘（LocalPlus） | 本机目录读写，支持 `/file/**` 签名直出 |
| `minio` | MinIO | S3v4 兼容，默认路径风格（`pathStyle=1`） |
| `rustfs` | RustFS | 原生 S3v4 兼容，默认路径风格（`pathStyle=1`） |
| `aliyun` | 阿里云 OSS | 阿里云原生客户端 |
| `tencent` | 腾讯云 COS | S3 兼容，默认虚拟主机风格，自动识别地域 |
| `huawei` | 华为云 OBS | S3 兼容，默认虚拟主机风格，自动识别地域 |
| `qiniu` | 七牛云 Kodo | S3 兼容，默认路径风格，自动识别地域 |
| `s3` | AWS S3 及其他兼容存储 | S3v4 兼容，默认路径风格，支持自定义地域 |

- 同一租户可登记多套配置，但同时只能启用一套，切换后下一次上传即生效。
- 「检查」按钮可在启用前试写本地目录，或检测远程地址连通性。
- 支持客户端预签名直传云存储，减少后端进程带宽占用。
- 上传与下载全程校验扩展名、文件头魔数、MIME 和路径穿越。

## 启用

未启用数据库配置时，附件回退到 `application.yml` 中的默认本地存储。

```yaml
dromara:
  x-file-storage:
    default-platform: local-plus-1
    local-plus:
      - platform: local-plus-1
        enable-storage: true
        enable-access: true
        storage-path: /tmp/mugsun-files/
```

本地直出和远程探测另有两项常用配置。

| 配置项 | 环境变量 / 默认值 | 说明 |
| --- | --- | --- |
| `mugsun.file.local-access.sign-secret` | `MUGSUN_FILE_SIGN_SECRET` | 本地私有链接 HMAC 密钥，至少 32 位 |
| `mugsun.file.local-access.expire-seconds` | `300` | 本地私有直出签名有效期（秒） |
| `mugsun.oss.outbound.allow-hosts` | 默认空列表 | `/system/oss/probe` 允许探测的内网主机白名单 |

生产环境开启 `enable-access: true` 时，必须配置 32 位以上的签名密钥。多实例部署时，所有实例须保持同一密钥。

## 使用

### 配置并启用存储

<div class="ms-steps">

### 新增存储配置

打开「系统管理 → 存储配置」，填写名称、标识与类别，并补全地址、凭据和桶名。

### 连通性检查

点「检查」按钮。本地存储会试写临时文件，远程存储会校验地址并测试建连。

### 启用配置

检查通过后点「启用」。同租户其余配置自动停用，新上传立即切到这套存储。

</div>

### 两段式预签名直传

对支持预签名的云存储，客户端可经 `FileController` 完成两段式直传。

<div class="ms-flow ms-flow--3">

1. 调用 `POST /system/file/presigned-put` 申请上传地址与一次性凭证。
2. 客户端带签名请求头，将文件直接 `PUT` 到暂存前缀 `tmp/`。
3. 调用 `POST /system/file/create` 消费凭证，服务端复制并回验后登记。

</div>

- 预签名固定绑定 `Content-Length`、`Content-Type` 与 `Content-Disposition`。
- 凭证存于 Redis（前缀 `mugsun:oss:presigned:`），有效期 900 秒且单次消费。
- 服务端将对象复制到新 UUID 键，并核对大小、MIME 和文件头魔数后才登记。
- 若当前存储不支持预签名，签发接口返回 `supported: false`，前端改走表单上传。

### 路径穿越与 MIME 安全

| 校验层 | 实现类 | 防护规则 |
| --- | --- | --- |
| 上传白名单 | `UploadPolicy` | 仅放行 19 类安全扩展名，单文件上限 20 MB |
| 魔数与文本检查 | `UploadPolicy` | 读取前 1024 字节核验文件头，拒绝夹带 HTML 的文本 |
| 存储名与 MIME | `FileController` | 服务端生成 UUID 文件名，按白名单重写 MIME 并强制下载 |
| 本地路径守卫 | `LocalFileAccessFilter` | 拦截 `..`、`%`、`;`、`\` 与双斜杠，私有路径须带签名 |
| 探测 SSRF 守卫 | `OutboundUrlValidator` | 默认阻断内网、回环和元数据地址，内网存储须加白名单 |

附件的权限码、公开与私有边界见[权限与附件](/boot/permissions)。

## 注意事项

- SecretKey 保存后不再返回列表或详情，编辑时留空表示沿用原值。
- 华为云、腾讯云和七牛云的地址须带地域，或手动填写 `region` 字段。
- 暂存前缀 `tmp/` 应禁止公开读与 CDN 缓存，并配 1 天自动清理策略。
- 私有云存储下载链接有效期由系统参数 `oss.presigned-url-expire-seconds` 控制。
- 存储配置管理接口仅限平台超管访问。

::: details 常见排查：内网 MinIO 或 RustFS 检查失败
`/system/oss/probe` 默认经 `OutboundUrlValidator` 拦截私网与回环地址。

若内网自建 MinIO 或 RustFS，请在 `mugsun.oss.outbound.allow-hosts` 加入对应主机名。

云厂商元数据地址始终禁止访问。
:::

## 验证

启用一套配置后，在数据库查看当前生效的存储记录：

```sql
SELECT name, oss_code, category, bucket_name, status
FROM sys_oss
WHERE is_deleted = 0 AND status = 1;
```

每个租户最多一行。随后上传任意图片，确认对象出现在目标桶或目录中。

## 下一步

<div class="ms-cards">

- [权限与附件](/boot/permissions) 附件的上传限制、下载规则和权限码。
- [安全清单（上线前）](/boot/security-checklist) 上线前逐项核对密钥、网络和附件设置。

</div>
