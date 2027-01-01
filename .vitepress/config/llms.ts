import fs from 'node:fs'
import path from 'node:path'
import type { SiteConfig } from 'vitepress'

const SITE_ORIGIN = 'https://mugsun.com'

interface PageMeta {
  relPath: string
  url: string
  title: string
  description: string
  body: string
}

interface ParsedMarkdown {
  frontmatter: Record<string, string>
  body: string
}

function parseFrontmatter(raw: string): ParsedMarkdown {
  const normalized = raw.replace(/\r\n/g, '\n')
  if (!normalized.startsWith('---\n')) {
    return { frontmatter: {}, body: normalized.trim() }
  }
  const endIdx = normalized.indexOf('\n---\n', 4)
  if (endIdx === -1) {
    return { frontmatter: {}, body: normalized.trim() }
  }
  const fmBlock = normalized.slice(4, endIdx)
  const frontmatter: Record<string, string> = {}
  for (const line of fmBlock.split('\n')) {
    const match = /^([A-Za-z0-9_-]+):\s*(.+?)\s*$/.exec(line)
    if (!match) continue
    const key = match[1]
    let val = match[2]
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    frontmatter[key] = val
  }
  const body = normalized.slice(endIdx + 5).trim()
  return { frontmatter, body }
}

function extractTitle(fm: Record<string, string>, body: string, relPath: string): string {
  const h1 = /^#\s+(.+?)\s*$/m.exec(body)
  if (h1) return h1[1].replace(/`([^`]+)`/g, '$1').trim()
  if (fm.title) return fm.title.trim()
  return relPath.replace(/\.md$/, '')
}

function extractDescription(fm: Record<string, string>, body: string): string {
  if (fm.description) return fm.description.trim()
  const lines = body.split('\n')
  let inCode = false
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (line.startsWith('```')) {
      inCode = !inCode
      continue
    }
    if (inCode || !line) continue
    if (
      line.startsWith('#') ||
      line.startsWith(':::') ||
      line.startsWith('<') ||
      line.startsWith('|') ||
      line.startsWith('![') ||
      line.startsWith('- ') ||
      line.startsWith('> ')
    ) {
      continue
    }
    const clean = line
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .trim()
    if (clean.length > 0) {
      return clean.length > 140 ? `${clean.slice(0, 137)}...` : clean
    }
  }
  return ''
}

function toPublicUrl(relPath: string, base: string): string {
  // Use the same relative filename as the mirror, including index.md for directories.
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  return `${SITE_ORIGIN}${cleanBase}${relPath}`
}

// Raw Markdown bypasses VitePress's HTML link renderer on subpath deployments.
function withBaseLinks(body: string, base: string): string {
  const prefix = base.replace(/\/$/, '')
  if (!prefix) return body

  let fence = ''
  return body.split('\n').map((line) => {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = ''
      return line
    }
    if (marker) {
      fence = marker
      return line
    }
    // Skip inline code, protocol-relative URLs, and links already under the base.
    return line.replace(/(`+).*?\1|\]\((\/(?!\/)[^\s)]*)/g, (match, _, url) => {
      if (!url || url === prefix || url.startsWith(prefix + '/')) return match
      return `](${prefix}${url}`
    })
  }).join('\n')
}

function readPageMeta(srcDir: string, relPath: string, base: string): PageMeta | null {
  const absPath = path.join(srcDir, relPath)
  if (!fs.existsSync(absPath)) return null
  const raw = fs.readFileSync(absPath, 'utf-8')
  const { frontmatter, body } = parseFrontmatter(raw)
  if (frontmatter.layout === 'home') return null
  const title = extractTitle(frontmatter, body, relPath)
  const description = extractDescription(frontmatter, body)
  const cleanBody = /^#\s+/m.test(body) ? body : `# ${title}\n\n${body}`
  return {
    relPath,
    url: toPublicUrl(relPath, base),
    title,
    description,
    body: withBaseLinks(cleanBody, base),
  }
}

function classifySection(relPath: string, isEn: boolean): string {
  const local = isEn ? relPath.replace(/^en\//, '') : relPath
  if (local === 'demo.md' || local.startsWith('guide/')) {
    return isEn
      ? 'Guide, Production, Benchmarks & Security'
      : '指南、生产部署、压测与安全'
  }
  if (local.startsWith('boot/')) {
    return isEn ? 'Backend (mugsun-boot)' : '后端（mugsun-boot）'
  }
  if (local.startsWith('cloud/')) {
    return isEn ? 'Microservices (mugsun-cloud)' : '微服务（mugsun-cloud）'
  }
  if (local.startsWith('pc/')) {
    return isEn ? 'Admin Console (mugsun-pc)' : '管理后台（mugsun-pc）'
  }
  if (local.startsWith('track/')) {
    return isEn ? 'Product Analytics (@mugsun/track-web)' : '埋点分析（@mugsun/track-web）'
  }
  if (local.startsWith('core/')) {
    return isEn ? 'Core Libraries (mugsun-core)' : 'Core 公共库（mugsun-core）'
  }
  if (local.startsWith('start/')) {
    return isEn ? 'Project Generator (mugsun-start)' : '项目生成器（mugsun-start）'
  }
  if (local.startsWith('app/')) {
    return isEn ? 'Cross-Platform App Foundation (mugsun-app)' : '跨端应用基座（mugsun-app）'
  }
  if (local.startsWith('uniappx/scenes/')) {
    return isEn ? 'uni-app x (ms-ui) Scene Templates' : 'uni-app x（ms-ui）场景模板'
  }
  if (local.startsWith('uniappx/components/')) {
    return isEn ? 'uni-app x (ms-ui) Components' : 'uni-app x（ms-ui）组件'
  }
  if (local.startsWith('uniappx/')) {
    return isEn ? 'uni-app x (ms-ui) Guide' : 'uni-app x（ms-ui）指南'
  }
  return isEn ? 'Reference' : '其他文档'
}

function sectionOrder(isEn: boolean): string[] {
  return isEn
    ? [
        'Guide, Production, Benchmarks & Security',
        'Backend (mugsun-boot)',
        'Microservices (mugsun-cloud)',
        'Admin Console (mugsun-pc)',
        'Product Analytics (@mugsun/track-web)',
        'Core Libraries (mugsun-core)',
        'Project Generator (mugsun-start)',
        'Cross-Platform App Foundation (mugsun-app)',
        'uni-app x (ms-ui) Guide',
        'uni-app x (ms-ui) Scene Templates',
        'uni-app x (ms-ui) Components',
        'Reference',
      ]
    : [
        '指南、生产部署、压测与安全',
        '后端（mugsun-boot）',
        '微服务（mugsun-cloud）',
        '管理后台（mugsun-pc）',
        '埋点分析（@mugsun/track-web）',
        'Core 公共库（mugsun-core）',
        '项目生成器（mugsun-start）',
        '跨端应用基座（mugsun-app）',
        'uni-app x（ms-ui）指南',
        'uni-app x（ms-ui）场景模板',
        'uni-app x（ms-ui）组件',
        '其他文档',
      ]
}

function aiQuickstart(base: string, isEn: boolean): string[] {
  const workflow = toPublicUrl(`${isEn ? 'en/' : ''}guide/ai-workflow.md`, base)
  const repo = 'https://github.com/mugsun/mugsun-skills'
  const server = `${repo}/blob/main/mcp/mugsun-mcp-server.mjs`
  const guide = isEn ? 'AI-first full-stack guide' : 'AI 优先的全栈开发指南'
  const install = '`npx skills add mugsun/mugsun-skills`'
  const harness = '`./mugsun-skills/scripts/install.sh --project "$PWD" --with-mcp --with-hooks`'
  const rules = '`mugsun-skills/AGENTS.md` + `mugsun-skills/llms.txt`'
  const playbook = '`mugsun_inspect_workspace` → `mugsun_boot_playbook`'
  const probe = '`bash scripts/ai-stack-status.sh --json`'
  const visual = '`pnpm run verify:visual --route /biz/purchase-order --login`'
  const boot = [
    'docker compose up -d --wait postgres redis',
    './mvnw -pl mugsun-boot-server -am package -DskipTests',
    'java -jar mugsun-boot-server/target/mugsun-boot.jar --spring.profiles.active=dev',
  ].join(' && ')
  const scaffold = [
    '`mugsun_inspect_boot_contracts`',
    '`mugsun_inspect_pc_catalog`',
    '`mugsun_list_recipes`',
    '`mugsun_get_recipe` (`crud-standard`)',
    '`mugsun_scaffold_feature` (`dryRun: true`)',
  ].join(' → ')
  return [
    isEn ? '## AI-executable quickstart' : '## AI 可执行快速开始',
    '',
    `- [${guide}](${workflow}) · [mugsun-skills](${repo}) · [${isEn ? 'MCP server' : 'MCP 服务'}](${server})`,
    isEn
      ? `- Install skills with ${install} or clone mugsun-skills and run ${harness}.`
      : `- 用 ${install} 安装技能，或克隆 mugsun-skills 后运行 ${harness}。`,
    isEn
      ? `- Read ${rules}. Call ${playbook} with the same absolute \`workspaceRoot\`. The ninth tool plans only. Resolve \`blockers\` first.`
      : `- 阅读 ${rules}。用相同的绝对路径 \`workspaceRoot\` 调用 ${playbook}。第 9 个工具只生成计划，先处理 \`blockers\`。`,
    isEn
      ? `- [Set local credentials](${workflow}#boot) first. Start each service in its own shell from the named checkout.`
      : `- 先[设置本地口令](${workflow}#boot)，再从各仓库根目录分别打开终端启动服务。`,
    `  - mugsun-boot (JDK 25, :8080) \`${boot}\``,
    isEn
      ? `  - Run ${probe} in another Boot shell. Check \`services.boot.healthy\` before PC and \`ready\` after PC starts.`
      : `  - 在 Boot 另开终端运行 ${probe}。先检查 \`services.boot.healthy\`，启动 PC 后再查 \`ready\`。`,
    '  - mugsun-pc (:3006) `pnpm install --frozen-lockfile && pnpm dev`',
    '  - mugsun-app (H5, HBuilderX) `cli launch web --project "$PWD"`',
    isEn
      ? `- [Preview](${workflow}#scaffold) with ${scaffold} or use \`pnpm run gen:module\` with \`--dry-run\` for PC only.`
      : `- [预览](${workflow}#scaffold)按 ${scaffold} 执行。仅做 PC 时用 \`pnpm run gen:module\` 加 \`--dry-run\`。`,
    isEn
      ? `- Review before writing. Run \`mugsun_check_file\` and [verify the result](${workflow}#checks).`
      : `- 核对后写入，逐个文件运行 \`mugsun_check_file\` 并[验证结果](${workflow}#checks)。`,
    isEn
      ? `- [PC visual check](${workflow}#verify) ${visual} (scripts/ai-visual-verify.mjs). Check zh/en × light/dark at 1440px and 390px.`
      : `- [PC 单路由自检](${workflow}#verify) ${visual}（scripts/ai-visual-verify.mjs）。在 1440px 和 390px 检查 zh/en × light/dark。`,
    isEn
      ? `- [App MCP](${workflow}#app) (21 tools) · \`get_ui_craft_spec\` → \`get_tokens\` (469 SCSS tokens via recursive imports) → Apple HIG \`npm run gen:module\` with the \`mock\` adapter → \`npm run check:vapor\` for \`<ms-*>\` tags.`
      : `- [App MCP](${workflow}#app)（21 个工具）先用 \`get_ui_craft_spec\` 和 \`get_tokens\`（递归读取 469 个 SCSS 令牌），再用 \`npm run gen:module\` 生成 Apple HIG 页面，切到 \`mock\` 适配器，用 \`npm run check:vapor\` 校验 \`<ms-*>\` 标签。`,
    '',
  ]
}

function buildLlmsIndex(pages: PageMeta[], base: string, isEn: boolean, scope: 'site' | 'uniappx'): string {
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  const prefix = isEn ? 'en/' : ''
  const fullUrl = `${SITE_ORIGIN}${cleanBase}${prefix}uniappx/llms-full.txt`
  const lines: string[] = [
    '# mugsun',
    '',
    isEn
      ? `> Official docs for mugsun and ms-ui (uni-app x). For Markdown, append \`.md\` to page paths or \`index.md\` to paths ending in \`/\` (e.g. \`${cleanBase}en/cloud/index.md\`). Full ms-ui docs: ${fullUrl}`
      : `> mugsun 与 ms-ui（uni-app x）官方文档。获取 Markdown 时，普通页面路径加 \`.md\`，以 \`/\` 结尾的目录路径加 \`index.md\`（如 \`${cleanBase}cloud/index.md\`）。ms-ui 全文：${fullUrl}`,
    '',
  ]

  if (scope === 'site') lines.push(...aiQuickstart(base, isEn))

  const grouped = new Map<string, PageMeta[]>()
  for (const page of pages) {
    const sec = classifySection(page.relPath, isEn)
    const list = grouped.get(sec) ?? []
    list.push(page)
    grouped.set(sec, list)
  }

  for (const sec of sectionOrder(isEn)) {
    const list = grouped.get(sec)
    if (!list || list.length === 0) continue
    list.sort((a, b) => {
      if (a.relPath.endsWith('/index.md') && !b.relPath.endsWith('/index.md')) return -1
      if (!a.relPath.endsWith('/index.md') && b.relPath.endsWith('/index.md')) return 1
      return a.relPath.localeCompare(b.relPath)
    })
    lines.push(`## ${sec}`, '')
    for (const p of list) {
      const desc = p.description ? `: ${p.description}` : ''
      lines.push(`- [${p.title}](${p.url})${desc}`)
    }
    lines.push('')
  }

  return `${lines.join('\n').trim()}\n`
}

function buildUniappxFull(pages: PageMeta[], isEn: boolean): string {
  const prefix = isEn ? 'en/uniappx/' : 'uniappx/'
  const uniPages = pages.filter((p) => p.relPath.startsWith(prefix))
  uniPages.sort((a, b) => {
    const aIsComp = a.relPath.includes('/components/')
    const bIsComp = b.relPath.includes('/components/')
    if (aIsComp !== bIsComp) return aIsComp ? 1 : -1
    if (a.relPath.endsWith('/index.md')) return -1
    if (b.relPath.endsWith('/index.md')) return 1
    return a.relPath.localeCompare(b.relPath)
  })

  const header = isEn
    ? '# mugsun uni-app x (ms-ui) — Full Documentation\n\n> Auto-generated from official documentation sources for LLM consumption.\n'
    : '# mugsun uni-app x（ms-ui）完整文档\n\n> 由官方文档源码自动合并生成，供 AI / LLM 直接读取。\n'

  const sections = uniPages.map(
    (p) => `---\n<!-- source: ${p.url} -->\n\n${p.body}\n`,
  )
  return `${header}\n${sections.join('\n')}`
}

function writeFileEnsured(targetPath: string, content: string): void {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true })
  fs.writeFileSync(targetPath, content, 'utf-8')
}

/**
 * VitePress buildEnd hook: emits raw `.md` mirror for every doc page,
 * `/llms.txt`, `/en/llms.txt`, `/uniappx/llms-full.txt`, and `/en/uniappx/llms-full.txt`.
 */
export function generateLlmsArtifacts(siteConfig: SiteConfig): void {
  const { srcDir, outDir, pages, site } = siteConfig
  const base = site.base || '/'

  const zhPages: PageMeta[] = []
  const enPages: PageMeta[] = []

  for (const relPath of pages) {
    if (!relPath.endsWith('.md')) continue
    const meta = readPageMeta(srcDir, relPath, base)
    if (!meta) continue

    // Keep directory indexes at <dir>/index.md, matching toPublicUrl.
    writeFileEnsured(path.join(outDir, relPath), `${meta.body}\n`)

    if (relPath.startsWith('en/')) {
      enPages.push(meta)
    } else {
      zhPages.push(meta)
    }
  }

  writeFileEnsured(path.join(outDir, 'llms.txt'), buildLlmsIndex(zhPages, base, false, 'site'))
  writeFileEnsured(path.join(outDir, 'en', 'llms.txt'), buildLlmsIndex(enPages, base, true, 'site'))
  const zhUniPages = zhPages.filter((p) => p.relPath.startsWith('uniappx/'))
  const enUniPages = enPages.filter((p) => p.relPath.startsWith('en/uniappx/'))
  writeFileEnsured(path.join(outDir, 'uniappx', 'llms.txt'), buildLlmsIndex(zhUniPages, base, false, 'uniappx'))
  writeFileEnsured(path.join(outDir, 'en', 'uniappx', 'llms.txt'), buildLlmsIndex(enUniPages, base, true, 'uniappx'))
  writeFileEnsured(
    path.join(outDir, 'uniappx', 'llms-full.txt'),
    buildUniappxFull(zhPages, false),
  )
  writeFileEnsured(
    path.join(outDir, 'en', 'uniappx', 'llms-full.txt'),
    buildUniappxFull(enPages, true),
  )
}
