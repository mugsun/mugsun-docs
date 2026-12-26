# Your first API

This walkthrough adds a `GET /hello` endpoint to `mugsun-boot` `1.0.0` and calls it with a session token.

Before starting, launch the backend and admin console locally via [Getting started](/en/guide/getting-started#local-development) and sign in as `admin` once.

You must change the initial password on first sign-in before calling other endpoints.

<div class="ms-steps">

### Create a controller

Place the sample class under `com.mugsun.boot.note` in `mugsun-boot-core`; the next three tutorials build on this package.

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

Endpoints return `R<T>` from `mugsun-core`. Use `R.data(...)` or `R.success(...)` on success, and throw `ServiceException` for business errors.

### Build and start

From the `mugsun-boot` repository root, package and start with the `dev` profile:

```bash
./mvnw -pl mugsun-boot-server -am package -DskipTests
java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev
```

Wait for startup to complete and verify `curl http://localhost:8080/ping` responds.

### Get a token

All non-allowlisted endpoints require authentication; calling `/hello` without a token returns `401`.

After signing in to the admin console, press F12, open the Network panel, and copy the `Authorization` header from any API request:

```bash
TOKEN='<copied Authorization value>'
```

::: details Or sign in from the command line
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

### Call and verify

```bash
curl "http://localhost:8080/hello?name=mugsun" -H "Authorization: $TOKEN"
```

Expected HTTP `200` response:

```json
{"code":200,"success":true,"data":"Hello, mugsun","msg":"Operation succeeded","dataType":null}
```

</div>

## Which endpoints skip login

Anonymous paths live in `LoginPublicPaths`, such as `/ping`, `/auth/login`, and `/open/**`.

New controllers require login by default. To restrict an action by permission code, add `@SaCheckPermission` as shown in the next tutorial.

::: details Troubleshooting
| Symptom | Cause and fix |
| --- | --- |
| Startup fails immediately | Forgot `--spring.profiles.active=dev`, activating production guards |
| HTTP `401` | Token missing/expired (default 2 hours), or initial `admin` password not changed yet |
| HTTP `404` | Controller outside `com.mugsun.boot`, or forgot `-am` during Maven packaging |
:::

## Next steps

<div class="ms-cards">

- [Your first CRUD](./first-crud) Create a notes table and implement five CRUD endpoints.
- [Core overview](/en/core/) Review the `R<T>` envelope and global exception status mapping.

</div>
