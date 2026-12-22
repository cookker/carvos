#!/usr/bin/env node
// carvos verification harness: launch / doctor / shot / stop
// Usage: node .claude/skills/verify-carvos/scripts/control.mjs <command> [options]
import { spawn, execSync } from 'node:child_process'
import { existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const RUN_DIR = join(ROOT, '.verify/run')
const ARTIFACTS = join(ROOT, '.verify/artifacts')
const PID_FILE = join(RUN_DIR, 'vite.pid')
const LOG_FILE = join(RUN_DIR, 'vite.log')
const PORT = Number(process.env.CARVOS_VERIFY_PORT ?? 5199)
const URL = `http://127.0.0.1:${PORT}`

const [cmd, ...rest] = process.argv.slice(2)
const opts = parseOpts(rest)

const commands = { launch, doctor, shot, stop }
if (!commands[cmd]) {
  console.error('commands: launch [--no-supabase] | doctor | shot --name <id> [--path /] [--time <ISO>] [--tz Asia/Seoul] | stop')
  process.exit(2)
}
await commands[cmd]()

function parseOpts(args) {
  const o = {}
  for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (!a.startsWith('--')) continue
    const next = args[i + 1]
    if (next === undefined || next.startsWith('--')) o[a.slice(2)] = true
    else {
      o[a.slice(2)] = next
      i++
    }
  }
  return o
}

function readPid() {
  return existsSync(PID_FILE) ? Number(readFileSync(PID_FILE, 'utf8')) : null
}

function alive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

function portOwner() {
  try {
    return Number(execSync(`lsof -t -iTCP:${PORT} -sTCP:LISTEN`, { encoding: 'utf8' }).trim().split('\n')[0])
  } catch {
    return null
  }
}

function pgidOf(pid) {
  try {
    return Number(execSync(`ps -o pgid= -p ${pid}`, { encoding: 'utf8' }).trim())
  } catch {
    return null
  }
}

async function launch() {
  const pid = readPid()
  if (pid && alive(pid)) {
    console.error(`already running (pid ${pid}). Run stop first.`)
    process.exit(1)
  }
  const owner = portOwner()
  if (owner) {
    console.error(`port ${PORT} is held by pid ${owner}, which this harness did not start. Refusing to drive it. Set CARVOS_VERIFY_PORT to another port.`)
    process.exit(1)
  }
  mkdirSync(RUN_DIR, { recursive: true })
  const env = { ...process.env }
  // A process env var wins over .env.local in Vite, so empty values force the "no Supabase" state.
  if (opts['no-supabase']) Object.assign(env, { VITE_SUPABASE_URL: '', VITE_SUPABASE_ANON_KEY: '' })
  const log = openSync(LOG_FILE, 'w')
  const child = spawn(join(ROOT, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    env,
    detached: true,
    stdio: ['ignore', log, log],
  })
  writeFileSync(PID_FILE, String(child.pid))
  child.unref()

  // Ready = the page HTML is served and the app module compiles, not just an open port.
  const deadline = Date.now() + 30_000
  while (Date.now() < deadline) {
    try {
      const html = await (await fetch(URL)).text()
      const mod = await fetch(`${URL}/src/main.tsx`)
      if (html.includes('id="root"') && mod.ok) {
        console.log(`ready ${URL} (pid ${child.pid}, supabase ${opts['no-supabase'] ? 'forced off' : 'from env files'})`)
        return
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 300))
  }
  console.error(`not ready after 30s. Log: ${LOG_FILE}`)
  process.exit(1)
}

async function doctor() {
  const pid = readPid()
  const owner = portOwner()
  const checks = {
    pidFile: pid ?? 'missing',
    processAlive: pid ? alive(pid) : false,
    portOwner: owner ?? 'nobody',
    portOwnedByUs: Boolean(pid && owner && pgidOf(owner) === pid),
    envLocal: existsSync(join(ROOT, '.env.local')) ? 'present' : 'missing',
    gitHead: execSync('git rev-parse --short HEAD', { cwd: ROOT, encoding: 'utf8' }).trim(),
  }
  try {
    const res = await fetch(URL)
    checks.http = res.status
    checks.servesApp = (await res.text()).includes('id="root"')
  } catch (e) {
    checks.http = `error: ${e.cause?.code ?? e.message}`
    checks.servesApp = false
  }
  console.log(JSON.stringify(checks, null, 2))
  const ok = checks.processAlive && checks.portOwnedByUs && checks.servesApp
  console.log(ok ? 'HEALTHY' : 'UNHEALTHY')
  process.exit(ok ? 0 : 1)
}

async function shot() {
  const name = opts.name
  if (!name || name === true) {
    console.error('shot needs --name <feature-id>')
    process.exit(2)
  }
  const { chromium } = await import('playwright-core')
  const dir = join(ARTIFACTS, `${new Date().toISOString().replace(/[:.]/g, '-')}-${name}`)
  mkdirSync(dir, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const context = await browser.newContext({ timezoneId: opts.tz && opts.tz !== true ? opts.tz : 'Asia/Seoul', locale: 'ko-KR', serviceWorkers: 'block' })
    const page = await context.newPage()
    if (opts.time && opts.time !== true) await page.clock.setFixedTime(new Date(opts.time))
    const consoleLines = []
    page.on('console', (m) => consoleLines.push(`[${m.type()}] ${m.text()}`))
    page.on('pageerror', (e) => consoleLines.push(`[pageerror] ${e.message}`))
    await page.goto(URL + (opts.path && opts.path !== true ? opts.path : '/'))
    await page.getByRole('heading', { level: 1 }).waitFor({ timeout: 10_000 })
    const aria = await page.locator('body').ariaSnapshot()
    await page.screenshot({ path: join(dir, 'page.png'), fullPage: true })
    writeFileSync(join(dir, 'page.aria.txt'), aria + '\n')
    writeFileSync(join(dir, 'console.txt'), consoleLines.join('\n') + '\n')
    writeFileSync(join(dir, 'meta.json'), JSON.stringify({ name, url: page.url(), time: opts.time ?? 'real', tz: opts.tz ?? 'Asia/Seoul' }, null, 2) + '\n')
    console.log(aria)
    console.log(`artifacts: ${dir}`)
  } finally {
    await browser.close()
  }
}

async function stop() {
  const pid = readPid()
  if (pid && alive(pid)) {
    process.kill(-pid, 'SIGTERM') // the whole process group this harness started
    console.log(`stopped pid group ${pid}`)
  } else {
    console.log('nothing running')
  }
  rmSync(RUN_DIR, { recursive: true, force: true }) // evidence in .verify/artifacts stays
}
