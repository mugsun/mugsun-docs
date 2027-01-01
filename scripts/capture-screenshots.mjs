#!/usr/bin/env node
/**
 * Declarative screenshot capture script for mugsun-docs driven by scripts/screenshots.manifest.json.
 *
 * Usage:
 *   node scripts/capture-screenshots.mjs --list
 *   node scripts/capture-screenshots.mjs --dry-run --group homepage
 *   node scripts/capture-screenshots.mjs --only pc-login,pc-login-dark,captcha-dialog
 *   SCREENSHOT_USER=admin SCREENSHOT_PASS=... node scripts/capture-screenshots.mjs --group all
 *   node scripts/capture-screenshots.mjs --storage-state /tmp/mugsun-state.json --group homepage
 *
 * Security hygiene:
 * - Zero hardcoded credentials in git.
 * - Never weakens or bypasses backend security/captcha guards.
 * - Never overwrites SKIP_SIMULATED_ERROR or OTHER_REPO_IMAGE files.
 * - Writes PNG atomically only after passing basic blank/error checks.
 */

import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DOCS_ROOT = path.resolve(__dirname, '..')
const MANIFEST_PATH = path.join(__dirname, 'screenshots.manifest.json')
const CHROME_CANDIDATES = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium']

function parseArgs(argv) {
  const args = {
    only: null,
    group: 'all',
    list: false,
    dryRun: false,
    baseUrl: process.env.SCREENSHOT_BASE_URL || 'http://127.0.0.1:3006',
    credsFile: null,
    storageState: process.env.SCREENSHOT_STORAGE_STATE || null,
    timeout: 25_000
  }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--list') args.list = true
    else if (a === '--dry-run') args.dryRun = true
    else if (a === '--only') args.only = argv[++i]?.split(',').map((s) => s.trim()).filter(Boolean) || []
    else if (a === '--group') args.group = argv[++i] || 'all'
    else if (a === '--base-url') args.baseUrl = (argv[++i] || '').replace(/\/+$/, '')
    else if (a === '--creds-file') args.credsFile = argv[++i]
    else if (a === '--storage-state') args.storageState = argv[++i]
    else if (a === '--timeout') args.timeout = Number(argv[++i] || '25000')
    else if (a === '--help' || a === '-h') {
      console.log('Flags: --only id1,id2 | --group homepage|doc|all | --list | --dry-run | --base-url URL | --creds-file FILE | --storage-state FILE | --timeout MS')
      process.exit(0)
    } else {
      throw new Error(`Unknown flag: ${a}`)
    }
  }
  return args
}

function loadPlaywright() {
  const candidates = [
    path.join(DOCS_ROOT, 'package.json'),
    path.resolve(DOCS_ROOT, '../mugsun-pc/package.json')
  ]
  for (const pkg of candidates) {
    if (!fs.existsSync(pkg)) continue
    try {
      const req = createRequire(pkg)
      return req('@playwright/test')
    } catch {
      // try next candidate
    }
  }
  throw new Error('Could not resolve @playwright/test. Install in mugsun-docs or ensure ../mugsun-pc has node_modules.')
}

function readCreds(args) {
  if (args.credsFile) {
    const data = JSON.parse(fs.readFileSync(args.credsFile, 'utf8'))
    return { user: data.user, pass: data.pass, tenant: data.tenant || '000000' }
  }
  if (process.env.SCREENSHOT_USER && process.env.SCREENSHOT_PASS) {
    return {
      user: process.env.SCREENSHOT_USER,
      pass: process.env.SCREENSHOT_PASS,
      tenant: process.env.SCREENSHOT_TENANT || '000000'
    }
  }
  return null
}

function filterEntries(entries, args) {
  let out = entries
  if (args.only) {
    const set = new Set(args.only)
    out = out.filter((e) => set.has(e.id))
    const missing = args.only.filter((id) => !out.some((e) => e.id === id))
    if (missing.length) console.warn(`[warn] Unknown screenshot ID(s): ${missing.join(', ')}`)
  } else if (args.group === 'homepage') {
    out = out.filter((e) => e.category === 'HOMEPAGE_SHOWCASE')
  } else if (args.group === 'doc') {
    out = out.filter((e) => e.category === 'DOC_PC_RECAPTURE')
  } else if (args.group !== 'all') {
    throw new Error(`Invalid --group: ${args.group} (expected homepage|doc|all)`)
  }
  return out
}

export function isAppUrl(value, expectedOrigin) {
  try {
    const url = new URL(value)
    return (url.protocol === 'http:' || url.protocol === 'https:') &&
      !url.username && !url.password && url.origin === expectedOrigin
  } catch {
    return false
  }
}

function appTarget(baseUrl, route, expectedOrigin) {
  const target = `${baseUrl}/#${route}`
  if (!/^\/(?![\\/])/.test(route) || !isAppUrl(target, expectedOrigin)) {
    throw new Error('Invalid application capture URL')
  }
  return target
}

// Remember even a transient departure. Closing the page cancels pending form actions.
export function guardPageOrigin(page, expectedOrigin) {
  let departed = false
  function abort() {
    if (departed) return
    departed = true
    void page.close().catch(() => {})
  }
  // A redirect chain can leave the origin and return without committing a document.
  page.on('request', (request) => {
    if (!request.isNavigationRequest() || isAppUrl(request.url(), expectedOrigin)) return
    try {
      if (request.frame() !== page.mainFrame()) return
    } catch {
      // An early navigation can lack a frame. Never assume it belongs to a child.
    }
    abort()
  })
  page.on('framenavigated', (frame) => {
    if (frame === page.mainFrame() && !isAppUrl(frame.url(), expectedOrigin)) abort()
  })
  return () => {
    if (departed || !isAppUrl(page.url(), expectedOrigin)) {
      throw new Error('Aborting screenshot run: unexpected application origin')
    }
  }
}

export async function initCapture(page, expectedOrigin, theme, lang, storage) {
  await page.addInitScript(
    ({ expectedOrigin, themeVal, langVal, storage }) => {
      try {
        if (window !== window.top || window.location.origin !== expectedOrigin) return
        // about:blank may inherit its opener's origin. Opaque sandboxes have a null origin.
        if (!['http:', 'https:'].includes(window.location.protocol) || window.origin === 'null') return
        if (storage) {
          for (const [k, v] of storage.ls) localStorage.setItem(k, v)
          for (const [k, v] of storage.ss) sessionStorage.setItem(k, v)
        }
        localStorage.setItem('sys-theme', themeVal)
        const settingKey = 'sys-v1.0.0-setting'
        const rawSetting = localStorage.getItem(settingKey)
        const setting = rawSetting ? JSON.parse(rawSetting) : {}
        setting.systemThemeType = themeVal
        setting.systemThemeMode = themeVal
        localStorage.setItem(settingKey, JSON.stringify(setting))

        const userKey = 'sys-v1.0.0-user'
        const rawUser = localStorage.getItem(userKey)
        const user = rawUser ? JSON.parse(rawUser) : {}
        user.language = langVal
        localStorage.setItem(userKey, JSON.stringify(user))

        if (themeVal === 'dark') document.documentElement.classList.add('dark')
        else document.documentElement.classList.remove('dark')
      } catch {
        // Sandboxed documents can deny access to location or either storage area.
      }
    },
    { expectedOrigin, themeVal: theme || 'light', langVal: lang || 'zh', storage }
  )
}

async function attemptLogin(page, loginUrl, creds, assertOrigin) {
  await page.goto(loginUrl, { waitUntil: 'networkidle' })
  assertOrigin()
  const tenantInput = page.locator('input[placeholder*="租户"], input[placeholder*="Tenant"]').first()
  if (await tenantInput.isVisible().catch(() => false)) {
    await tenantInput.fill(creds.tenant)
  }
  await page
    .locator('input[placeholder*="账号"], input[placeholder*="用户名"], input[placeholder*="Account"]')
    .first()
    .fill(creds.user)
  await page.locator('input[type="password"]').first().fill(creds.pass)
  await page.locator('.login-submit-btn:visible, button[type="submit"]:visible').first().click()

  try {
    await page.waitForURL(/#\/dashboard/, { timeout: 12_000 })
  } catch {
    assertOrigin()
    const captchaOpen = await page
      .locator('.captcha-dialog, [role="dialog"]:has-text("安全验证"), [role="dialog"]:has-text("Captcha")')
      .first()
      .isVisible()
      .catch(() => false)
    if (captchaOpen) {
      return { ok: false, reason: 'CAPTCHA_GATE' }
    }
    return { ok: false, reason: 'LOGIN_DID_NOT_REACH_DASHBOARD' }
  }
  assertOrigin()
  return { ok: true }
}

function pngDimensions(buf) {
  if (buf.length < 24 || buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

async function main() {
  const args = parseArgs(process.argv.slice(2))
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  const selected = filterEntries(manifest.screenshots, args)

  if (args.list) {
    for (const e of selected) {
      console.log(`${e.id.padEnd(30)} ${e.category.padEnd(22)} ${e.auth ? 'auth' : 'open'}  ${e.output}`)
    }
    console.log(`Total: ${selected.length}`)
    return
  }

  const actionable = selected.filter((e) => e.category === 'HOMEPAGE_SHOWCASE' || e.category === 'DOC_PC_RECAPTURE')
  const skipped = selected.filter((e) => e.category !== 'HOMEPAGE_SHOWCASE' && e.category !== 'DOC_PC_RECAPTURE')
  const base = new URL(args.baseUrl)
  const expectedOrigin = base.origin
  if (!isAppUrl(base, expectedOrigin) || base.search || base.hash) {
    throw new Error('Expected an HTTP(S) application base URL without credentials, query or hash')
  }
  const baseUrl = expectedOrigin + base.pathname.replace(/\/+$/, '')
  const loginUrl = appTarget(baseUrl, '/auth/login', expectedOrigin)
  const targets = actionable.map(entry => ({
    entry,
    url: appTarget(baseUrl, entry.route, expectedOrigin)
  }))

  if (args.dryRun) {
    console.log(`[dry-run] Base URL: ${args.baseUrl}`)
    console.log(`[dry-run] Actionable: ${actionable.length}, Skipped (protected): ${skipped.length}`)
    for (const e of actionable) {
      console.log(`  CAPTURE ${e.id} -> ${e.output} (route=${e.route}, theme=${e.theme}, lang=${e.lang}, auth=${Boolean(e.auth)})`)
    }
    for (const e of skipped) {
      console.log(`  SKIP    ${e.id} (${e.category}: ${e.skipReason || 'protected'})`)
    }
    return
  }

  const { chromium } = loadPlaywright()
  const chromePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p))
  if (!chromePath) {
    throw new Error(`No Chrome executable found in: ${CHROME_CANDIDATES.join(', ')}`)
  }

  const needsAuth = actionable.some((e) => e.auth)
  const creds = readCreds(args)
  let authBlockedReason = null
  let savedStorage = null

  const browser = await chromium.launch({
    executablePath: chromePath,
    headless: true
  })

  const results = { captured: [], skipped: [] }
  for (const e of skipped) {
    results.skipped.push({ id: e.id, reason: `${e.category}: ${e.skipReason || 'protected'}` })
  }

  try {
    if (needsAuth) {
      if (args.storageState && fs.existsSync(args.storageState)) {
        console.log(`[auth] Using storageState: ${args.storageState}`)
      } else if (creds) {
        const loginCtx = await browser.newContext({
          viewport: { width: 1440, height: 900 },
          deviceScaleFactor: 2,
          locale: 'zh-CN'
        })
        const loginPage = await loginCtx.newPage()
        loginPage.setDefaultTimeout(args.timeout)
        const assertOrigin = guardPageOrigin(loginPage, expectedOrigin)
        const loginRes = await attemptLogin(loginPage, loginUrl, creds, assertOrigin)
        if (!loginRes.ok) {
          authBlockedReason = loginRes.reason
          console.warn(`[auth] Blocked: ${authBlockedReason}. Authenticated shots will be skipped; unauthenticated shots will still run.`)
        } else {
          savedStorage = await loginPage.evaluate((origin) => {
            if (window !== window.top || window.location.origin !== origin) throw new Error('Unexpected login origin')
            return { ls: Object.entries(localStorage), ss: Object.entries(sessionStorage) }
          }, expectedOrigin)
          assertOrigin()
          console.log('[auth] Logged in successfully; session captured in memory.')
        }
        await loginCtx.close()
      } else {
        authBlockedReason = 'NO_CREDENTIALS (set SCREENSHOT_USER/SCREENSHOT_PASS, --creds-file, or --storage-state)'
        console.warn(`[auth] ${authBlockedReason}`)
      }
    }

    const [defW, defH] = manifest.defaultViewport || [1440, 900]
    const defDsf = manifest.defaultDsf || 2

    for (const { entry, url } of targets) {
      if (entry.auth && authBlockedReason) {
        results.skipped.push({ id: entry.id, reason: authBlockedReason })
        console.log(`SKIP    ${entry.id}: ${authBlockedReason}`)
        continue
      }

      const [vw, vh] = entry.viewport || [defW, defH]
      const dsf = entry.dsf || defDsf
      const ctxOpts = {
        viewport: { width: vw, height: vh },
        deviceScaleFactor: dsf,
        locale: entry.lang === 'en' ? 'en-US' : 'zh-CN',
        colorScheme: entry.theme === 'dark' ? 'dark' : 'light'
      }
      if (entry.auth && args.storageState && fs.existsSync(args.storageState)) {
        ctxOpts.storageState = args.storageState
      }

      const ctx = await browser.newContext(ctxOpts)
      const page = await ctx.newPage()
      page.setDefaultTimeout(args.timeout)
      const assertOrigin = guardPageOrigin(page, expectedOrigin)

      const consoleErrors = []
      const pageErrors = []
      page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()) })
      page.on('pageerror', (err) => pageErrors.push(String(err)))

      try {
        await initCapture(page, expectedOrigin, entry.theme, entry.lang, entry.auth ? savedStorage : null)
        await page.goto(url, { waitUntil: 'networkidle' }).catch(async (err) => {
          if (err.name !== 'TimeoutError') throw err
          await page.waitForLoadState('domcontentloaded')
        })
        assertOrigin()

        // Ensure dark class stays synced after Vue mounts
        await page.evaluate((isDark) => {
          document.documentElement.classList.toggle('dark', isDark)
        }, entry.theme === 'dark')

        if (Array.isArray(entry.actions)) {
          for (const act of entry.actions) {
            if (act.type === 'fill') {
              await page.locator(act.selector).first().fill(act.value)
            } else if (act.type === 'click') {
              await page.locator(act.selector).first().click()
            } else if (act.type === 'press') {
              await page.keyboard.press(act.key)
            } else if (act.type === 'waitFor') {
              await page.locator(act.selector).first().waitFor({ state: 'visible' })
            }
          }
        }

        if (entry.readySelector) {
          await page.locator(entry.readySelector).first().waitFor({ state: 'visible', timeout: args.timeout })
        }

        // Wait for loading spinners to disappear if present
        await page
          .locator('.el-loading-mask:visible, .is-loading:visible')
          .first()
          .waitFor({ state: 'hidden', timeout: 4000 })
          .catch(() => {})

        if (entry.waitMs) await page.waitForTimeout(entry.waitMs)
        assertOrigin()

        // Basic guard against error/empty pages before overwriting good PNG
        const health = await page.evaluate(() => {
          const text = document.body.innerText || ''
          const hasErrorPage = /抱歉，[您你]访问的页面不存在|无权访问该页面|服务器出错了/.test(text)
          const hasErrorToast = Array.from(document.querySelectorAll('.el-message--error, .el-notification--error')).some(
            (el) => el instanceof HTMLElement && el.offsetParent !== null
          )
          return { textLen: text.trim().length, hasErrorPage, hasErrorToast }
        })
        if (health.hasErrorPage || health.textLen < 10) {
          results.skipped.push({ id: entry.id, reason: `UNHEALTHY_PAGE(len=${health.textLen},errPage=${health.hasErrorPage})` })
          console.log(`SKIP    ${entry.id}: unhealthy page state`)
          continue
        }

        // Hide Vite / Vue DevTools floating pill when capturing against a local dev server
        await page.addStyleTag({
          content: '#__vue-devtools-container__, .vue-devtools__anchor, [data-v-inspector-ignore] { display: none !important; }'
        }).catch(() => {})

        const outPath = path.join(DOCS_ROOT, entry.output)
        fs.mkdirSync(path.dirname(outPath), { recursive: true })
        const buf = await page.screenshot({ fullPage: false, animations: 'disabled' })
        assertOrigin()
        const dims = pngDimensions(buf)
        if (!dims || dims.width !== vw * dsf || dims.height !== vh * dsf) {
          throw new Error(`Unexpected PNG dimensions: ${JSON.stringify(dims)}`)
        }
        const tmpPath = `${outPath}.tmp`
        fs.writeFileSync(tmpPath, buf)
        fs.renameSync(tmpPath, outPath)
        results.captured.push({
          id: entry.id,
          output: entry.output,
          dims: `${dims.width}x${dims.height}`,
          bytes: buf.length,
          consoleErrors: consoleErrors.length,
          pageErrors: pageErrors.length,
          errorToast: health.hasErrorToast
        })
        console.log(
          `CAPTURE ${entry.id.padEnd(28)} ${dims.width}x${dims.height} ${String(buf.length).padStart(7)}B consoleErr=${consoleErrors.length} pageErr=${pageErrors.length} errToast=${health.hasErrorToast}`
        )
      } catch (err) {
        if (entry.auth) assertOrigin()
        results.skipped.push({ id: entry.id, reason: String(err.message || err).slice(0, 160) })
        console.warn(`FAIL    ${entry.id}: ${err.message || err}`)
      } finally {
        await ctx.close()
      }
    }
  } finally {
    await browser.close()
  }

  console.log(`\nSummary: captured=${results.captured.length} skipped=${results.skipped.length}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
}
