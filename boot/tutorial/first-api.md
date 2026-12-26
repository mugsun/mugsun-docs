# 第一个接口

这一节在 `mugsun-boot` `1.0.0` 里新增一个 `GET /hello` 接口，并带着登录令牌完成调用。

开始前先按[快速开始](/guide/getting-started#本地开发)在本地跑起后端与管理后台，并用 `admin` 登录一次。

首次登录须按提示修改初始口令，改完后才能调用业务接口。

<div class="ms-steps">

### 新建控制器

示例代码放在 `mugsun-boot-core` 的 `com.mugsun.boot.note` 包下，后续三节继续沿用此包。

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

接口统一返回 `R<T>`，成功用 `R.data(...)`，业务失败直接抛 `ServiceException`。

### 构建并启动

在 `mugsun-boot` 仓库根目录执行打包并激活 `dev` 配置启动：

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

确认日志出现应用启动成功字样，且 `curl http://localhost:8080/ping` 返回正常响应。

### 取得令牌

后端默认拦截全部非白名单接口，不带令牌访问 `/hello` 会返回 `401` 与「请求未授权」。

在管理后台登录后按 F12 打开开发者工具，切到「网络」面板，复制任意接口请求头里的 `Authorization` 值：

```bash
TOKEN='<复制到的 Authorization 值>'
```

::: details 也可以用命令行直接登录取令牌
本地调试时，可在 `config/application-local.yml` 临时关闭行为验证码与国密传输，再用明文口令换取令牌（生产严禁关闭）：

```yaml
mugsun:
  captcha:
    enabled: false
  crypto:
    gm-enabled: false
```

重启后端后执行以下命令获取令牌：

```bash
read -rs ADMIN_PASSWORD
TOKEN=$(curl -s -X POST http://localhost:8080/auth/login \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"admin\",\"password\":\"$ADMIN_PASSWORD\"}" | jq -r .data.token)
```
:::

### 调用并核对结果

```bash
curl "http://localhost:8080/hello?name=mugsun" -H "Authorization: $TOKEN"
```

预期返回 HTTP `200` 与如下 JSON：

```json
{"code":200,"success":true,"data":"你好，mugsun","msg":"操作成功","dataType":null}
```

</div>

## 哪些接口不用登录

匿名白名单登记在 `LoginPublicPaths` 中，例如 `/ping`、`/auth/login` 与 `/open/**` 开放接口。

新控制器默认要求登录。若要按角色细分访问控制，在方法上补充 `@SaCheckPermission`，下一节会完整示范。

::: details 常见问题排查
| 现象 | 原因与处理 |
| --- | --- |
| 启动直接报错退出 | 运行 JAR 时漏传 `--spring.profiles.active=dev`，触发了生产守卫 |
| 返回 `401` | 令牌未带、已过期（默认 2 小时），或 `admin` 尚未修改首次登录口令 |
| 返回 `404` | 控制器未放在 `com.mugsun.boot` 子包下，或打包时漏加 `-am` |
:::

## 下一步

<div class="ms-cards">

- [第一个 CRUD](./first-crud) 创建笔记表，写出分页、详情、新增、修改与删除五个接口。
- [Core 概述](/core/) 查看 `R<T>` 响应结构与全局异常状态码映射。

</div>
