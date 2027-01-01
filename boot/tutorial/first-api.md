# 第一个接口

10 分钟内新增 `GET /hello`，亲手验证默认鉴权拦截、令牌获取与统一响应 `R<T>`。

开始前请按[快速开始](/guide/getting-started#本地开发)跑起本地后端与管理后台，并用 `admin` 完成首次改密。

<div class="ms-steps">

### 新建控制器

在 `mugsun-boot-core` 的 `com.mugsun.boot.note` 包下新建控制器，后续三节沿用同一包名：

```java
// mugsun-boot-core/src/main/java/com/mugsun/boot/note/HelloController.java
package com.mugsun.boot.note;

import com.mugsun.core.tool.api.R;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/hello")
public class HelloController {

    @GetMapping
    public R<String> hello(@RequestParam(defaultValue = "mugsun") String name) {
        return R.data("你好，" + name);
    }
}
```

控制器统一返回 `R<T>`；成功调用 `R.data(...)`，业务错误直接抛 `ServiceException` 交由全局处理。

### 构建并启动

在 `mugsun-boot` 仓库根目录打包并激活 `dev` 配置启动：

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

先确认健康探测接口正常响应：`curl -s http://localhost:8080/ping` 返回成功即可进入下一步。

再试一次不带令牌调用新接口，观察默认 fail-closed 鉴权直接返回 `401`：

```bash
curl -i "http://localhost:8080/hello?name=mugsun"
```

### 取得令牌

在管理后台登录成功后按 F12 打开开发者工具，切到「网络」面板，复制任意接口请求头中的 `Authorization` 值：

```bash
TOKEN='<复制到的 Authorization 值>'
```

::: details 也可以用命令行直接登录取令牌
本地调试可在 `config/application-local.yml` 临时关掉行为验证码与国密传输，再用明文换令牌（生产严禁关闭）：

```yaml
mugsun:
  captcha:
    enabled: false
  crypto:
    gm-enabled: false
```

重启后端后运行以下命令换取令牌：

```bash
read -rs ADMIN_PASSWORD
TOKEN=$(curl -s -X POST http://localhost:8080/auth/login \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"admin\",\"password\":\"$ADMIN_PASSWORD\"}" | jq -r .data.token)
```
:::

### 带令牌调用并核对响应

```bash
curl -s "http://localhost:8080/hello?name=mugsun" -H "Authorization: $TOKEN"
```

预期返回 HTTP `200` 与统一 JSON 信封：

```json
{"code":200,"success":true,"data":"你好，mugsun","msg":"操作成功","dataType":null}
```

</div>

## 哪些接口不用登录

匿名放行路径集中在 `LoginPublicPaths`（如 `/ping`、`/auth/login`），新接口默认全部要求登录。

需要按角色细分操作权限时，在方法上补充 `@SaCheckPermission`，下一节会完整演练。

::: details 新手常见踩坑排查
| 现象 | 原因与解决办法 |
| --- | --- |
| 启动直接报错退出 | 运行 JAR 漏传 `--spring.profiles.active=dev`，触发了生产守卫 |
| 带令牌仍返回 `401` | 令牌已过 2 小时有效期，或 `admin` 尚未完成首次登录改密 |
| 接口返回 `404` | 类不在 `com.mugsun.boot` 子包下，或打包命令漏加 `-am` |
| 报错找不到 `mugsun-core` | 确认网络可访问 Maven Central，仓库会自动拉取 `2.0.0` 构件 |
:::

## 下一步

<div class="ms-cards">

- [第一个 CRUD](./first-crud) 创建笔记表，写出带权限码的增删改查五个接口。
- [Core 概述](/core/) 了解 `R<T>` 信封约定、Jackson 3 长整型防丢精度与异常映射。

</div>
