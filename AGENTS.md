# AGENTS.md

本文件面向在本仓工作的维护者与 AI 助手。外部贡献流程请参考 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 提交与分支约定

- 采用 Conventional Commits，中文主题 ≤50 字、无 emoji，见 [`.github/COMMIT_CONVENTION.md`](./.github/COMMIT_CONVENTION.md)。
- 禁止对已推送的历史执行 force-push、rebase 或 `--no-verify`。
- 推送写全 refspec（如 `git push origin <sha>:refs/heads/<分支>`），变量须加双引号与花括号。
- 修改文档前核对对应仓库 `main` 分支源码，中英文同名页面须在同一提交中同步更新。
- 变更记录写在 `CHANGELOG.md`，每行不超过 80 个 Unicode 字符。
- `CLAUDE.md` 是指向 `AGENTS.md` 的软链，不得替换为普通文件。

## 本地验收

提交前在仓库根目录执行以下检查，全部通过再推送：

```bash
pnpm run docs:build
python3 scripts/check-doc-width.py --all
python3 scripts/check-workflows.py
python3 scripts/check-vulns.py selftest
python3 scripts/check-vulns.py ignores
```

- `pnpm run docs:build` 会在出现站内死链时直接报错。
- 中文文档每个段落与列表项须写在同一行内，可见字符数不超过 80。

## Workflow 与安全规范

- workflow 顶层 `permissions` 固定 `contents: read`，额外权限在 job 级声明。
- 禁止使用 `pull_request_target`，所有外部 Action 的 `uses:` 必须钉死 40 位 commit SHA。
- 常规检查使用 `push: branches: ['**']` 与 `workflow_dispatch`，并配置并发控制：

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}${{ github.ref == 'refs/heads/main' && format('-{0}', github.sha) || '' }}
  cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}
```

- diff 检查在 PR、push、dispatch 与孤儿单提交下都须算出有效基线，否则报错失败。
- 单提交孤儿根回退到 Git 空树 `4b825dc642cb6eb9a060e54bf8d69288fbee4904`。
- 改动 `.github/`、`.gitleaks.toml`、`osv-scanner.toml` 或安装白名单须经安全评审。

## Gitleaks Allowlist 规范

- allowlist 仅写在 `.gitleaks.toml`，只用 `[[allowlists]]` 且 `condition = "AND"`。
- 每条必须写 `targetRules`，只放行指定规则；`paths` 用 `^…$` 精确锚定单文件。
- `regexTarget = "secret"`，`regexes` 对整串精确锚定，禁止按目录或 commit 放行。
