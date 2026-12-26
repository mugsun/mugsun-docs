# 服务监控与缓存管理

实时观测 JVM 与 HTTP 指标、导出库表 Markdown 文档，并在白名单边界内清理业务缓存。

![服务监控页：五张指标卡片，右上角是数据库文档和刷新两个按钮](/screenshots/features/monitor.png)

## 能做什么

- 服务监控页用五张卡片展示 JVM 内存、CPU 与线程，以及运行时长和 HTTP 指标。
- 开放 Spring Boot Actuator 存活与就绪探针，以及 Prometheus 抓取端点。
- 「数据库文档」将业务库全部表结构导出为 Markdown 文件（`DbDocService`）。
- 缓存管理页按显式白名单分组浏览 Redis 键，支持查值、删单键与清空分组。

## 启用

两项功能随后端默认启用。Actuator 端点暴露配置位于 `application.yml`：

```yaml
management:
  endpoint:
    health:
      probes:
        enabled: true
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  prometheus:
    metrics:
      export:
        enabled: true
```

| 端点 | 访问要求 | 用途 |
| --- | --- | --- |
| `/actuator/health` | 公开免登 | 整体健康探活（含 `liveness` 与 `readiness`） |
| `/actuator/info` | 公开免登 | 应用基础信息 |
| `/actuator/metrics` | 登录 + `sys:monitor:list` | 查询全部或指定 Micrometer 指标 |
| `/actuator/prometheus` | 登录 + `sys:monitor:list` | Prometheus 文本格式指标抓取 |

Kubernetes 探针可直接指向 `/actuator/health/liveness` 与 `readiness`：

```yaml
livenessProbe:
  httpGet:
    path: /actuator/health/liveness
    port: 8080
readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
```

## 使用

### 查看进程指标

打开「系统管理 → 服务监控」，页面直接拉取以下指标，点「刷新」重采样：

| 指标卡片 | Actuator 指标名 | 说明 |
| --- | --- | --- |
| JVM 内存 | `jvm.memory.used` | 已用内存，上限对比 `jvm.memory.max` |
| 进程 CPU | `process.cpu.usage` | 当前后端进程 CPU 占用率 |
| JVM 线程 | `jvm.threads.live` | 存活线程数 |
| 运行时长 | `process.uptime` | 进程启动至今的运行时长 |
| HTTP 请求 | `http.server.requests` | 累计请求次数、耗时与近期最大单次耗时 |

内存与 CPU 占用超过 90% 时进度条变红警示。

### 导出数据库文档

在服务监控页点「数据库文档」，可预览全部业务表并下载 Markdown。

对应接口为 `GET /system/monitor/db-doc`，要求 `sys:monitor:db-doc` 权限。

文档按表分节，列出列名、类型、是否可空与建表注释。

### 浏览与清理缓存

打开「系统管理 → 缓存管理」（`sys:cache:manage`），左侧列分组，右侧分页列键。

![缓存管理页：左边是两个缓存分组，右边是 mugsun:serial 分组下的三个键](/screenshots/features/cache.png)

出于安全边界，`CacheKeyWhitelist.ALLOWED_GROUPS` 仅显式放行 5 个前缀：

| 白名单分组前缀 | 缓存用途 |
| --- | --- |
| `mugsun:serial` | 单号规则自增计数器 |
| `mugsun:dict` | 字典相关缓存键 |
| `mugsun:config` | 业务配置缓存键 |
| `mugsun:param` | 系统参数缓存键 |
| `mugsun:region` | 行政区划缓存键 |

- 点「查看」显示键类型、剩余过期秒数（`-1` 为永不过期）与字符串值。
- 点「清除」或「清空该组」直接删除对应 Redis 键。

## 注意事项

- 缓存管理与数据库文档接口仅限平台超管访问。
- 认证令牌、TOTP 键、限流桶与埋点队列均不在白名单内，一律默认拒绝。
- 清理 `mugsun:serial` 计数器不会重号，下次生成自动从数据库末值续接。
- 数据库文档仅扫描业务主库，不包含独立埋点库 `mugsun_track`。
- 调用受保护 Actuator 端点时，`Authorization` 传原值，不要加 `Bearer `。

::: details 生产踩坑：白名单拦截、Prometheus 抓取鉴权与健康探针
- `CacheKeyWhitelist.allowedGroup` 拒绝任何通配符及 5 个白名单外的前缀。
- 定时缓存清理任务 `CacheEvictProcessor` 复用同一白名单，不会误删认证键。
- Prometheus 抓 `/actuator/prometheus` 须传裸令牌，加 `Bearer ` 前缀会失败。
- Kubernetes 应分设 `liveness` 与 `readiness`，防 Redis 抖动触发重启循环。
:::

## 验证

无需登录即可验证存活与就绪探针：

```bash
curl -s http://localhost:8080/actuator/health
```

```json
{"status":"UP","groups":["liveness","readiness"]}
```

携带裸令牌读取线程指标与允许管理的缓存分组：

```bash
curl -s http://localhost:8080/actuator/metrics/jvm.threads.live -H "Authorization: $TOKEN"
curl -s http://localhost:8080/system/cache/groups -H "Authorization: $TOKEN"
```

```json
{"code":200,"success":true,"data":[{"name":"mugsun:serial","count":3},{"name":"mugsun:region","count":1}],"msg":"操作成功","dataType":null}
```

## 下一步

<div class="ms-cards">

- [日志与审计](./log) 查看慢接口访问日志、错误日志与 OTLP 链路导出。
- [单号规则](./serial-number) 了解 `mugsun:serial` 计数器的生成与回退逻辑。
- [安全清单（上线前）](/boot/security-checklist) 核对生产环境 Actuator 端点暴露策略。
- [租户与套餐](/boot/tenant/manage) 查看仅限平台超管的运维接口清单。

</div>
