/**
 * 截取 README 用的文档站元素级截图（只截 Demo 卡片和首页演示区，不截文档正文）。
 */
import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ORIGIN = process.env.SHOT_ORIGIN ?? 'http://localhost:4173'
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../docs/readme-assets')
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * selector: 只截该元素（null = 从 top 裁到 height）；
 * pad: 元素四周留白（px）。
 */
const SHOTS = [
  { path: '/', file: 'hero-light.webp', dark: false, width: 1280, height: 445, fixTitle: true },
  { path: '/', file: 'hero-dark.webp', dark: true, width: 1280, height: 445, fixTitle: true },
  {
    path: '/',
    file: 'showcase-light.webp',
    dark: false,
    width: 1280,
    selector: '.vt-showcase',
    pad: 24
  },
  {
    path: '/',
    file: 'showcase-dark.webp',
    dark: true,
    width: 1280,
    selector: '.vt-showcase',
    pad: 24
  },
  {
    path: '/components/button',
    file: 'demo-buttons.webp',
    dark: false,
    width: 1400,
    selector: '.vt-demo',
    index: 0,
    pad: 16
  },
  {
    path: '/components/button',
    file: 'demo-buttons-dark.webp',
    dark: true,
    width: 1400,
    selector: '.vt-demo',
    index: 0,
    pad: 16
  },
  {
    path: '/components/data-table',
    file: 'demo-table.webp',
    dark: false,
    width: 1400,
    selector: '.vt-demo',
    index: 0,
    pad: 16
  },
  {
    path: '/components/data-table',
    file: 'demo-table-dark.webp',
    dark: true,
    width: 1400,
    selector: '.vt-demo',
    index: 0,
    pad: 16
  }
]

async function launch() {
  const profile = await mkdtemp(join(tmpdir(), 'vt-shots-'))
  const child = spawn(
    CHROME,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--hide-scrollbars',
      '--window-size=1400,900',
      'about:blank'
    ],
    { stdio: ['ignore', 'ignore', 'ignore'], windowsHide: true }
  )
  const portFile = join(profile, 'DevToolsActivePort')
  const deadline = Date.now() + 20000
  while (Date.now() < deadline) {
    try {
      const text = await readFile(portFile, 'utf8')
      if (text.includes('\n')) {
        const [port, wsPath] = text.trim().split('\n')
        return { child, profile, ws: await connect(`ws://127.0.0.1:${port}${wsPath}`) }
      }
    } catch {
      // ignore
    }
    await sleep(100)
  }
  throw new Error('浏览器启动超时')
}

async function connect(url) {
  const ws = new WebSocket(url)
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true })
    ws.addEventListener('error', () => rej(new Error(`无法连接 ${url}`)), { once: true })
  })
  let id = 1
  const pending = new Map()
  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(typeof e.data === 'string' ? e.data : String(e.data))
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id)
      pending.delete(msg.id)
      msg.error ? rej(new Error(msg.error.message)) : res(msg.result ?? {})
    }
  })
  return {
    send(method, params = {}, sessionId) {
      const msgId = id++
      return new Promise((res, rej) => {
        pending.set(msgId, { res, rej })
        ws.send(JSON.stringify({ id: msgId, method, params, sessionId }))
      })
    },
    close: () => ws.close()
  }
}

async function evaluate(cdp, sessionId, expression, awaitPromise = false) {
  const r = await cdp.send(
    'Runtime.evaluate',
    { expression, returnByValue: true, awaitPromise },
    sessionId
  )
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text)
  return r.result?.value
}

async function capture(cdp, shot) {
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
  try {
    await cdp.send('Page.enable', {}, sessionId)
    await cdp.send('Runtime.enable', {}, sessionId)
    await cdp.send(
      'Emulation.setDeviceMetricsOverride',
      { width: shot.width, height: 900, deviceScaleFactor: 1.5, mobile: false },
      sessionId
    )
    await cdp.send(
      'Emulation.setEmulatedMedia',
      { features: [{ name: 'prefers-color-scheme', value: shot.dark ? 'dark' : 'light' }] },
      sessionId
    )
    await cdp.send('Page.navigate', { url: `${ORIGIN}${shot.path}` }, sessionId)
    await sleep(1800)
    // 每张显式重置 localStorage，避免暗色污染后续亮色图。
    await evaluate(
      cdp,
      sessionId,
      `localStorage.setItem('vitepress-theme-appearance', ${JSON.stringify(shot.dark ? 'dark' : 'light')})`
    )
    await cdp.send('Page.reload', {}, sessionId)
    await sleep(2200)
    await evaluate(cdp, sessionId, 'document.fonts.ready.then(() => true)', true)
    // 隐藏导航/侧栏/右侧目录，放宽版心，避免表格被裁。
    await evaluate(
      cdp,
      sessionId,
      `(() => {
        const css = document.createElement('style')
        css.textContent = '.VPNav,.VPSidebar,.VPLocalNav,.VPDocFooter,.VPBackdrop,.VPDocAside,.aside{display:none!important}.VPContent{padding-top:0!important}.VPDoc .container,.VPDoc .content,.VPDoc .content-container{max-width:none!important;width:100%!important;padding-top:16px!important}'
        document.head.appendChild(css)
        ${shot.fixTitle ? "const t=document.querySelector('.VPHero .text');if(t){t.style.maxWidth='none';t.style.whiteSpace='nowrap';}" : ''}
        return true
      })()`
    )
    await sleep(400)

    let clip = { x: 0, y: 0, width: shot.width, height: shot.height ?? 600, scale: 1 }
    if (shot.selector) {
      const box = await evaluate(
        cdp,
        sessionId,
        `(() => {
          const els = document.querySelectorAll(${JSON.stringify(shot.selector)})
          const el = els[${shot.index ?? 0}]
          if (!el) return null
          el.scrollIntoView({ block: 'center' })
          const r = el.getBoundingClientRect()
          return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height }
        })()`
      )
      if (!box) {
        const found = await evaluate(
          cdp,
          sessionId,
          `[...new Set([...document.querySelectorAll('[class]')].flatMap(e=>[...e.classList]).filter(c=>/showcase|demo|hero/i.test(c)))].slice(0,25)`
        )
        console.log(`  ! 未找到 ${shot.selector}，可用类名:`, found.join(', '))
        return
      }
      const p = shot.pad ?? 16
      clip = {
        x: Math.max(0, Math.floor(box.x - p)),
        y: Math.max(0, Math.floor(box.y - p)),
        width: Math.ceil(box.width + p * 2),
        height: Math.ceil(box.height + p * 2),
        scale: 1
      }
      await sleep(250)
    }

    const { data } = await cdp.send(
      'Page.captureScreenshot',
      { format: 'webp', quality: 88, fromSurface: true, captureBeyondViewport: true, clip },
      sessionId
    )
    await writeFile(join(OUT, shot.file), Buffer.from(data, 'base64'))
    console.log(`  ✓ ${shot.file}（${clip.width}×${clip.height}）`)
  } finally {
    await cdp.send('Target.closeTarget', { targetId })
  }
}

const browser = await launch()
try {
  await mkdir(OUT, { recursive: true })
  for (const shot of SHOTS) {
    console.log(
      `→ ${shot.path}${shot.dark ? '（暗色）' : ''}${shot.selector ? ` ${shot.selector}` : ''}`
    )
    await capture(browser.ws, shot)
  }
} finally {
  browser.ws.close()
  try {
    browser.child.kill()
  } catch {
    // ignore
  }
  await rm(browser.profile, { recursive: true, force: true, maxRetries: 5 })
}
console.log('完成')
