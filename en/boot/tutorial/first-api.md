# Your first API

In 10 minutes, add `GET /hello`, see default fail-closed authentication in action, grab a session token, and receive a unified `R<T>` response.

Before you begin, launch the backend and admin console locally via [Getting started](/en/guide/getting-started#local-development) and complete the initial `admin` password change.

<div class="ms-steps">

### Create a controller

Add the controller under `com.mugsun.boot.note` in `mugsun-boot-core`; the next three tutorials build in the same package:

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
        return R.data("Hello, " + name);
    }
}
```

Every endpoint returns `R<T>`: wrap payloads with `R.data(...)` and throw `ServiceException` for business failures so the global handler formats them consistently.

### Build and start

From the `mugsun-boot` repository root, package and start with the `dev` profile:

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

Confirm startup with `curl -s http://localhost:8080/ping`, then call `/hello` without a token to verify default auth protection returns HTTP `401`:

```bash
curl -i "http://localhost:8080/hello?name=mugsun"
```

### Get a token

Sign in to the admin console, press F12 to open DevTools, switch to the Network tab, and copy the `Authorization` header from any API request:

```bash
TOKEN='<copied Authorization header>'
```

::: details Or sign in from the terminal
For local debugging only, temporarily disable captcha and SM2 transport encryption in `config/application-local.yml` (never in production):

```yaml
mugsun:
  captcha:
    enabled: false
  crypto:
    gm-enabled: false
```

Restart the backend and request a token:

```bash
read -rs ADMIN_PASSWORD
TOKEN=$(curl -s -X POST http://localhost:8080/auth/login \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"admin\",\"password\":\"$ADMIN_PASSWORD\"}" | jq -r .data.token)
```
:::

### Call with your token and verify

```bash
curl -s "http://localhost:8080/hello?name=mugsun" -H "Authorization: $TOKEN"
```

Expected HTTP `200` response envelope:

```json
{"code":200,"success":true,"data":"Hello, mugsun","msg":"Operation succeeded","dataType":null}
```

</div>

## Which endpoints skip login

Anonymous routes are centrally allowlisted in `LoginPublicPaths` (such as `/ping`, `/auth/login`, and `/open/**`). Any new controller requires authentication automatically.

To restrict actions by role, add `@SaCheckPermission`—covered step by step in the next tutorial.

::: details Common beginner pitfalls
| Symptom | Cause and fix |
| --- | --- |
| Startup aborts immediately | Missing `--spring.profiles.active=dev`, activating production guards |
| Still gets `401` with a token | Token passed its 2-hour TTL, or `admin` has not changed the initial password yet |
| Returns `404` | Controller placed outside `com.mugsun.boot`, or `-am` omitted during build |
| Cannot resolve `mugsun-core` | Check Maven Central access; `1.1.0` artifacts resolve automatically |
:::

## Next steps

<div class="ms-cards">

- [Your first CRUD](./first-crud) Add a notes table and five permission-guarded CRUD endpoints.
- [Core overview](/en/core/) Explore `R<T>`, Jackson 3 safe 64-bit ID serialization, and error mapping.

</div>
