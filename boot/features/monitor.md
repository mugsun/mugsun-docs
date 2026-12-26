# 服务监控与缓存管理

服务监控页实时展示后端内存、CPU 与请求量，并支持导出业务库表结构文档。缓存管理页仅对白名单内的业务缓存前缀提供查看与清理。

![服务监控页：五张指标卡片，右上角是数据库文档和刷新两个按钮](/screenshots/features/monitor.png)

## 能做什么

- 服务监控页以五张卡片展示 JVM 内存、CPU 与线程、运行时长及 HTTP 请求指标。
- 开放 Spring Boot Actuator 探活、就绪探针及 Prometheus 抓取端点。
- 「数据库文档」将业务库全部表结构导出为 Markdown 文件（`DbDocService`）。
- 缓存管理页按白名单分组浏览 Redis 键，支持查看单键值、删除单键与清空分组。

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

## 使用

### 查看进程指标

打开「系统管理 → 服务监控」，页面直接拉取以下指标，点「刷新」重新采样：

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

打开「系统管理 → 缓存管理」（权限码 `sys:cache:manage`），左侧列出允许管理的缓存分组，右侧按分组分页展示键列表。

![缓存管理页：左边是两个缓存分组，右边是 mugsun:serial 分组下的三个键](/screenshots/features/cache.png)

出于安全边界，`CacheKeyWhitelist` 采用显式白名单，仅放行以下 5 个业务缓存前缀：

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
- 令牌（`Authorization:*`、`mugsun:auth:*`）、TOTP 键与限流桶均不在白名单内，默认拒绝操作。
- 清理 `mugsun:serial` 下的计数器不会导致重号，下次生成会从数据库记录的末值续接。
- 数据库文档仅扫描业务主库，不包含独立埋点库 `mugsun_track`。
- 调用受保护的 Actuator 端点时，`Authorization` 请求头直接传令牌原值，不要加 `Bearer ` 前缀。

## 验证

无需登录即可访问存活与就绪探针：

```bash
curl -s http://localhost:8080/actuator/health
```

```json
{"status":"UP","groups":["liveness","readiness"]}
```

携带登录令牌读取线程指标：

```bash
curl -s http://localhost:8080/actuator/metrics/jvm.threads.live -H "Authorization: $TOKEN"
```

列出白名单内的缓存分组与键数量：

```bash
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
