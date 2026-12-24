import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  buildBrowserCookies,
  buildCollageHtml,
  classifyRouteState,
  collageLayoutWidth,
  pngToDataUrl,
  ScreenshotError,
  themeLabel,
  VIEWPORT
} from './screenshot-compare.mjs'

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

export function parseDevToolsActivePort(text) {
  const lines = String(text)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length < 2) {
    throw new ScreenshotError(`DevToolsActivePort 文件格式无效：${JSON.stringify(String(text))}`)
  }
  const [portLine, wsPath] = lines
  if (!/^\d+$/.test(portLine)) {
    throw new ScreenshotError(`DevToolsActivePort 端口无效：${portLine}`)
  }
  const port = Number.parseInt(portLine, 10)
  if (port <= 0 || port > 65535) {
    throw new ScreenshotError(`DevToolsActivePort 端口超出范围：${portLine}`)
  }
  if (!wsPath.startsWith('/')) {
    throw new ScreenshotError(`DevToolsActivePort WebSocket 路径无效：${wsPath}`)
  }
  return { port, wsPath }
}

export function parsePngSize(buffer) {
  if (
    !Buffer.isBuffer(buffer) ||
    buffer.length < 24 ||
    !buffer.subarray(0, 8).equals(PNG_SIGNATURE)
  ) {
    throw new ScreenshotError('截图结果不是有效 PNG 数据')
  }
  const chunkType = buffer.subarray(12, 16).toString('ascii')
  if (chunkType !== 'IHDR') {
    throw new ScreenshotError(`截图 PNG 缺少 IHDR 块（实际：${chunkType}）`)
  }
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function errorMessage(err) {
  return err instanceof Error ? err.message : String(err)
}

async function removeDir(dir) {
  try {
    await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  } catch {
    // 临时目录清理失败不影响主流程
  }
}

export class CdpConnection {
  constructor(ws) {
    this.ws = ws
    this.nextId = 1
    this.pending = new Map()
    this.listeners = new Set()

    ws.addEventListener('message', (event) => {
      let message
      try {
        const raw = typeof event.data === 'string' ? event.data : String(event.data)
        message = JSON.parse(raw)
      } catch {
        return
      }
      if (message.id != null) {
        const pending = this.pending.get(message.id)
        if (!pending) return
        this.pending.delete(message.id)
        if (message.error) {
          const detail = message.error.data ? `（${message.error.data}）` : ''
          pending.reject(
            new ScreenshotError(`CDP ${pending.method} 失败：${message.error.message}${detail}`)
          )
        } else {
          pending.resolve(message.result ?? {})
        }
        return
      }
      if (message.method) {
        for (const listener of [...this.listeners]) listener(message)
      }
    })

    ws.addEventListener('close', () => {
      for (const pending of this.pending.values()) {
        pending.reject(new ScreenshotError('浏览器调试连接已断开'))
      }
      this.pending.clear()
    })
  }

  send(method, params = {}, sessionId) {
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method })
      try {
        this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }))
      } catch (err) {
        this.pending.delete(id)
        reject(new ScreenshotError(`发送 CDP 命令失败（${method}）：${errorMessage(err)}`))
      }
    })
  }

  on(listener) {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  waitForEvent(method, sessionId, timeoutMs = 30000, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(new ScreenshotError(`等待浏览器事件已取消：${method}`))
        return
      }
      let settled = false
      let timer
      const cleanup = () => {
        off()
        if (signal) signal.removeEventListener('abort', onAbort)
      }
      const off = this.on((message) => {
        if (settled) return
        if (message.method === method && (!sessionId || message.sessionId === sessionId)) {
          settled = true
          clearTimeout(timer)
          cleanup()
          resolve(message.params ?? {})
        }
      })
      const onAbort = () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        cleanup()
        reject(new ScreenshotError(`等待浏览器事件已取消：${method}`))
      }
      timer = setTimeout(() => {
        if (settled) return
        settled = true
        cleanup()
        reject(new ScreenshotError(`等待浏览器事件超时：${method}`))
      }, timeoutMs)
      if (signal) signal.addEventListener('abort', onAbort, { once: true })
    })
  }

  close() {
    try {
      this.ws.close()
    } catch {
      // ignore
    }
  }
}

async function connectWebSocket(url, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    let settled = false
    let ws
    try {
      ws = new WebSocket(url)
    } catch (err) {
      reject(new ScreenshotError(`无法连接浏览器调试端口（${url}）：${errorMessage(err)}`))
      return
    }
    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      try {
        ws.close()
      } catch {
        // ignore
      }
      reject(new ScreenshotError(`连接浏览器调试端口超时：${url}`))
    }, timeoutMs)
    ws.addEventListener(
      'open',
      () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        resolve(ws)
      },
      { once: true }
    )
    ws.addEventListener(
      'error',
      () => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(new ScreenshotError(`无法连接浏览器调试端口：${url}`))
      },
      { once: true }
    )
  })
}

export async function launchBrowser({ browserPath }) {
  const profileDir = await mkdtemp(join(tmpdir(), 'vuetique-shot-browser-'))
  const args = [
    '--headless=new',
    '--remote-debugging-port=0',
    '--remote-allow-origins=*',
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-default-apps',
    '--disable-extensions',
    '--disable-sync',
    '--disable-gpu',
    '--hide-scrollbars',
    '--mute-audio',
    `--window-size=${VIEWPORT.width},${VIEWPORT.height}`,
    'about:blank'
  ]

  const child = spawn(browserPath, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true })
  let stderr = ''
  let spawnError = null
  let exitInfo = null
  child.on('error', (err) => {
    spawnError = err
  })
  child.stderr.on('data', (chunk) => {
    stderr = `${stderr}${chunk.toString()}`.slice(-4000)
  })
  const exitPromise = new Promise((resolve) => {
    child.once('exit', (code, signal) => {
      exitInfo = { code, signal }
      resolve(exitInfo)
    })
  })

  const portFile = join(profileDir, 'DevToolsActivePort')
  let portText = null
  const deadline = Date.now() + 20000
  while (Date.now() < deadline) {
    if (spawnError) {
      await removeDir(profileDir)
      throw new ScreenshotError(`无法启动浏览器（${browserPath}）：${spawnError.message}`)
    }
    if (exitInfo) {
      await removeDir(profileDir)
      throw new ScreenshotError(
        `浏览器启动后立即退出（退出码 ${exitInfo.code}）：${stderr.trim().slice(-500)}`
      )
    }
    try {
      const text = await readFile(portFile, 'utf8')
      if (text.includes('\n')) {
        portText = text
        break
      }
    } catch {
      // DevToolsActivePort 尚未生成，继续等待
    }
    await sleep(100)
  }

  if (!portText) {
    try {
      child.kill()
    } catch {
      // ignore
    }
    await removeDir(profileDir)
    throw new ScreenshotError(
      `浏览器启动超时：未获取到 DevTools 端口（${browserPath}）${stderr.trim().slice(-500)}`
    )
  }

  let port
  let wsPath
  try {
    ;({ port, wsPath } = parseDevToolsActivePort(portText))
  } catch (err) {
    try {
      child.kill()
    } catch {
      // ignore
    }
    await removeDir(profileDir)
    throw err
  }

  let ws
  try {
    ws = await connectWebSocket(`ws://127.0.0.1:${port}${wsPath}`)
  } catch (err) {
    try {
      child.kill()
    } catch {
      // ignore
    }
    await removeDir(profileDir)
    throw err
  }

  const cdp = new CdpConnection(ws)
  let closed = false
  const close = async () => {
    if (closed) return
    closed = true
    try {
      await Promise.race([cdp.send('Browser.close'), sleep(2000)])
    } catch {
      // 浏览器可能在关闭前断开连接
    }
    cdp.close()
    if (!exitInfo) {
      await Promise.race([exitPromise, sleep(2000)])
    }
    if (!exitInfo) {
      try {
        child.kill()
      } catch {
        // ignore
      }
      await Promise.race([exitPromise, sleep(2000)])
    }
    await removeDir(profileDir)
  }

  return { cdp, close }
}

async function evaluate(cdp, sessionId, expression, { awaitPromise = false } = {}) {
  const result = await cdp.send(
    'Runtime.evaluate',
    { expression, returnByValue: true, awaitPromise },
    sessionId
  )
  if (result.exceptionDetails) {
    const detail =
      result.exceptionDetails.exception?.description || result.exceptionDetails.text || '未知错误'
    throw new ScreenshotError(`在页面内执行脚本失败：${detail.slice(0, 300)}`)
  }
  return result.result?.value
}

// Vuetify VSlideGroup 在字体回退等布局变化下可能误判标签溢出并常驻 --has-affixes，
// 使整行标签右移 52px（常见于基线页面）。若实际内容宽度放得下，隐藏误显的左右箭头。
// 返回 true 表示本次新注入了修正样式。
async function stabilizeFalseSlideAffixes(cdp, sessionId) {
  try {
    return await evaluate(
      cdp,
      sessionId,
      `(() => {
        const id = 'screenshot-stabilize-slide-affixes'
        if (document.getElementById(id)) return false
        const falseAffix = [...document.querySelectorAll('.v-slide-group--has-affixes')].some(el => {
          const content = el.querySelector('.v-slide-group__content')
          if (!content) return false
          const cs = getComputedStyle(el)
          const avail = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
          return content.getBoundingClientRect().width <= avail + 1
        })
        if (falseAffix) {
          const style = document.createElement('style')
          style.id = id
          style.textContent =
            '.v-slide-group--has-affixes .v-slide-group__prev,.v-slide-group--has-affixes .v-slide-group__next{display:none!important}'
          document.head.appendChild(style)
          return true
        }
        return false
      })()`
    )
  } catch {
    return false
  }
}

// Vue Devtools 的浮动面板会在整页截图里留下随机位置/尺寸的阴影，污染像素对比。
async function hideDevtoolsOverlay(cdp, sessionId) {
  try {
    return await evaluate(
      cdp,
      sessionId,
      `(() => {
        const id = 'screenshot-hide-devtools'
        if (document.getElementById(id)) return false
        const style = document.createElement('style')
        style.id = id
        style.textContent = '#__vue-devtools-container__{display:none!important}'
        document.head.appendChild(style)
        return true
      })()`
    )
  } catch {
    return false
  }
}

const PAGE_STATE_EXPRESSION = `(() => {
  try {
    const app = document.querySelector('#app')?.__vue_app__
    const router = app?.config?.globalProperties?.$router
    const route = router?.currentRoute?.value
    const overlay = document.querySelector('vite-error-overlay')
    const overlayText = overlay?.shadowRoot?.textContent?.trim()?.slice(0, 500) || null
    const vapp = document.querySelector('.v-application')
    const images = Array.from(document.images)
    const docHeight = Math.ceil(Math.max(
      document.documentElement.scrollHeight || 0,
      document.body?.scrollHeight || 0
    ))
    return JSON.stringify({
      href: location.href,
      readyState: document.readyState,
      appMounted: !!app,
      currentPath: route?.path ?? null,
      routeName: route?.name != null ? String(route.name) : null,
      matchedPaths: route?.matched?.map(m => m.path) ?? [],
      loadingVisible: !!document.querySelector('#loading-bg'),
      imagesReady: images.every(img => img.complete),
      docHeight,
      vappClass: vapp?.className ?? null,
      vappBg: vapp ? getComputedStyle(vapp).backgroundColor : null,
      overlayText
    })
  } catch (err) {
    return JSON.stringify({ probeError: String(err && err.stack ? err.stack : err) })
  }
})()`

async function readPageState(cdp, sessionId) {
  const raw = await evaluate(cdp, sessionId, PAGE_STATE_EXPRESSION)
  let state
  try {
    state = JSON.parse(raw)
  } catch {
    throw new ScreenshotError('无法读取页面状态')
  }
  if (state.probeError) {
    throw new ScreenshotError(`读取页面状态失败：${state.probeError.slice(0, 300)}`)
  }
  return state
}

/**
 * 页面 reload / Vite 按需编译触发导航时，上一次执行上下文可能已被销毁；
 * 这类错误可重试，返回 null 让轮询继续等待，其余错误照常抛出。
 */
export function isTransientNavigationError(err) {
  return /Execution context was destroyed|Cannot find context with specified id|Inspected target navigated|Execution context is not available|Unique context id not found/i.test(
    errorMessage(err)
  )
}

export async function readPageStateForReady(cdp, sessionId) {
  try {
    return await readPageState(cdp, sessionId)
  } catch (err) {
    if (isTransientNavigationError(err)) return null
    throw err
  }
}

function assertOverlay(state, context, url) {
  if (state.overlayText) {
    throw new ScreenshotError(`${context}页面出现 Vite 编译错误（${url}）：${state.overlayText}`)
  }
}

function assertRouteUsable(classification, { context, url, requestedPath, state }) {
  if (classification.status === 'not-found') {
    throw new ScreenshotError(
      `路由不存在（404）：${context}未匹配到路由 ${requestedPath}（访问 ${url} 后实际路径 ${state.currentPath}，匹配：${state.matchedPaths.join(' → ')}）`
    )
  }
  if (classification.status === 'auth-required') {
    throw new ScreenshotError(
      `${context}打开 ${requestedPath} 被重定向到登录页（${state.currentPath}）：登录态未生效。受保护路由需要默认的 admin cookie；公开页请使用 --anonymous。`
    )
  }
  if (classification.status === 'forbidden') {
    throw new ScreenshotError(
      `${context}打开 ${requestedPath} 被重定向到无权限页（${state.currentPath}）`
    )
  }
}

function isRouteMounted(state) {
  return (
    state.appMounted &&
    state.currentPath !== null &&
    Array.isArray(state.matchedPaths) &&
    state.matchedPaths.length > 0
  )
}

function classifyCurrentRoute(state, { requestedPath, allowFallback }) {
  return classifyRouteState({
    requestedPath,
    currentPath: state.currentPath,
    routeName: state.routeName,
    allowFallback,
    matchedPaths: state.matchedPaths
  })
}

function createNetworkTracker(cdp, sessionId, origin) {
  const pending = new Map()
  const off = cdp.on((message) => {
    if (message.sessionId !== sessionId) return
    const params = message.params ?? {}
    if (message.method === 'Network.requestWillBeSent') {
      const requestUrl = params.request?.url ?? ''
      const type = params.type ?? ''
      if (type === 'WebSocket' || type === 'EventSource' || !requestUrl) return
      try {
        const parsed = new URL(requestUrl)
        if (
          (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
          parsed.origin === origin
        ) {
          pending.set(params.requestId, requestUrl)
        }
      } catch {
        // 忽略无法解析的 URL（如 data: / blob:）
      }
    } else if (
      message.method === 'Network.loadingFinished' ||
      message.method === 'Network.loadingFailed'
    ) {
      pending.delete(params.requestId)
    }
  })
  return {
    pendingCount: () => pending.size,
    pendingUrls: () => [...pending.values()],
    stop: off
  }
}

async function waitForPageReady({
  cdp,
  sessionId,
  shot,
  context,
  requestedPath,
  tracker,
  allowFallback
}) {
  const routeDeadline = Date.now() + 30000
  let matchedState = null
  while (Date.now() < routeDeadline) {
    const state = await readPageStateForReady(cdp, sessionId)
    if (!state) {
      await sleep(200)
      continue
    }
    assertOverlay(state, context, shot.url)
    if (isRouteMounted(state)) {
      const classification = classifyCurrentRoute(state, { requestedPath, allowFallback })
      assertRouteUsable(classification, { context, url: shot.url, requestedPath, state })
      matchedState = state
      break
    }
    await sleep(200)
  }
  if (!matchedState) {
    throw new ScreenshotError(`${context}页面在 30 秒内未完成路由渲染：${shot.url}`)
  }

  // Vite 冷启动时按需编译大量模块：路由虽已匹配，布局与页面依赖可能仍在加载；
  // 同时 reload 会重置页面。因此每次轮询都要确认 app 已挂载、路由有效、同源网络空闲、
  // 页面高度稳定，并在暂停后复检，避免截到空白页。
  const settleDeadline = Date.now() + 30000
  let previousSignature = null
  let stableCount = 0
  let latest = matchedState
  while (Date.now() < settleDeadline) {
    const state = await readPageStateForReady(cdp, sessionId)
    if (!state) {
      // 导航 reload 期间执行上下文被销毁：重置稳定计数，继续等待页面重新就绪
      previousSignature = null
      stableCount = 0
      await sleep(250)
      continue
    }
    assertOverlay(state, context, shot.url)
    latest = state

    if (!isRouteMounted(state) || state.loadingVisible) {
      previousSignature = null
      stableCount = 0
      await sleep(250)
      continue
    }

    const classification = classifyCurrentRoute(state, { requestedPath, allowFallback })
    assertRouteUsable(classification, { context, url: shot.url, requestedPath, state })

    const pendingCount = tracker ? tracker.pendingCount() : 0
    const ready = state.readyState === 'complete' && state.imagesReady && pendingCount === 0
    const signature = `${state.currentPath}|${state.docHeight}|${ready}|${pendingCount}`
    if (ready && signature === previousSignature) {
      stableCount += 1
    } else {
      stableCount = ready ? 1 : 0
      previousSignature = signature
    }

    if (stableCount >= 3) {
      await sleep(400)
      // 路由稳定后字体请求才可能开始；在此处等待，避免初次 ready 过早返回。
      // 保留 2.5 秒上限，防止离线字体让截图卡住。
      try {
        await Promise.race([
          evaluate(cdp, sessionId, 'document.fonts.ready.then(() => true)', { awaitPromise: true }),
          sleep(2500)
        ])
      } catch {
        // ignore fonts wait errors
      }
      // CSS background-image 不在 <img> 里：若不等待，含背景图的页面截图会出现随机缺失。
      try {
        await Promise.race([
          evaluate(
            cdp,
            sessionId,
            `(() => {
              const urls = []
              for (const el of document.querySelectorAll('*')) {
                const bg = getComputedStyle(el).backgroundImage
                if (bg && bg.startsWith('url(')) {
                  const m = bg.match(/url\\(["']?([^"')]+)/)
                  if (m) urls.push(m[1])
                }
              }
              return Promise.all(
                [...new Set(urls)].map(
                  u =>
                    new Promise(resolve => {
                      const img = new Image()
                      img.onload = img.onerror = () => resolve(true)
                      img.src = u
                    })
                )
              ).then(() => true)
            })()`,
            { awaitPromise: true }
          ),
          sleep(3000)
        ])
      } catch {
        // ignore background-image wait errors
      }
      // 个别页面（如 help-center）用 setTimeout(1000) 后才注入数据；避免在内容出现前截图。
      await sleep(1100)
      // ApexCharts 用 rAF 改 SVG 属性做入场动画（默认 ~1s）；等动画结束再截图，避免采到中间帧。
      try {
        const hasCharts = await evaluate(
          cdp,
          sessionId,
          'Boolean(document.querySelector(".apexcharts-canvas"))'
        )
        if (hasCharts) await sleep(1200)
      } catch {
        // ignore chart settle errors
      }
      // 触发 VtImg 懒加载 / IntersectionObserver：整页截图不会自动滚动，按屏滚到底再回顶。
      try {
        await evaluate(
          cdp,
          sessionId,
          `(async () => {
            const sleep = ms => new Promise(r => setTimeout(r, ms))
            const step = Math.max(Math.floor(window.innerHeight * 0.8), 400)
            const total = Math.ceil(Math.max(document.documentElement.scrollHeight || 0, document.body?.scrollHeight || 0))
            for (let y = 0; y <= total; y += step) {
              window.scrollTo(0, y)
              await sleep(80)
            }
            window.scrollTo(0, total)
            await sleep(150)
            window.scrollTo(0, 0)
            await sleep(100)
            return true
          })()`,
          { awaitPromise: true }
        )
      } catch {
        // ignore lazy scroll errors
      }
      // 图表/异步数据在动画结束后仍可能继续改变页面高度：在最终返回前等待布局真正稳定，
      // 否则会在高度变化中途截图，整页出现假差异（例：manage-review 2068px→2078px）。
      if (await hideDevtoolsOverlay(cdp, sessionId)) await sleep(50)
      let stableFinalHeight = null
      let stableFinalCount = 0
      for (let i = 0; i < 24; i++) {
        if (await stabilizeFalseSlideAffixes(cdp, sessionId)) {
          stableFinalHeight = null
          stableFinalCount = 0
          await sleep(100)
          continue
        }
        const polled = await readPageStateForReady(cdp, sessionId)
        if (!polled) break
        if (polled.docHeight === stableFinalHeight && polled.imagesReady) {
          stableFinalCount += 1
          if (stableFinalCount >= 4) break
        } else {
          stableFinalHeight = polled.docHeight
          stableFinalCount = 0
        }
        await sleep(250)
      }
      const finalState = await readPageStateForReady(cdp, sessionId)
      if (finalState) assertOverlay(finalState, context, shot.url)
      const finalPending = tracker ? tracker.pendingCount() : 0
      if (
        finalState &&
        finalPending === 0 &&
        isRouteMounted(finalState) &&
        !finalState.loadingVisible
      ) {
        const finalClassification = classifyCurrentRoute(finalState, {
          requestedPath,
          allowFallback
        })
        assertRouteUsable(finalClassification, {
          context,
          url: shot.url,
          requestedPath,
          state: finalState
        })
        if (
          finalState.readyState === 'complete' &&
          finalState.imagesReady &&
          finalState.currentPath === state.currentPath &&
          finalState.docHeight === state.docHeight
        ) {
          return finalState
        }
      }
      previousSignature = null
      stableCount = 0
    }

    await sleep(250)
  }

  const pendingSample = tracker ? tracker.pendingUrls().slice(0, 5) : []
  throw new ScreenshotError(
    `${context}页面在 30 秒内未稳定（当前路径 ${latest.currentPath ?? '未知'}，高度 ${latest.docHeight}px，图片 ${latest.imagesReady ? '已加载' : '未完成'}，同源请求剩余 ${tracker ? tracker.pendingCount() : 0} 个${pendingSample.length ? `：${pendingSample.join('、')}` : ''}）：${shot.url}`
  )
}

async function captureFullPage(
  cdp,
  sessionId,
  { width = VIEWPORT.width, minHeight = VIEWPORT.height } = {}
) {
  const metrics = await cdp.send('Page.getLayoutMetrics', {}, sessionId)
  const cssSize = metrics.cssContentSize ?? metrics.contentSize
  const domHeight = await evaluate(
    cdp,
    sessionId,
    'Math.ceil(Math.max(document.documentElement.scrollHeight || 0, document.body?.scrollHeight || 0))'
  )
  const height = Math.max(minHeight, Number(domHeight) || Math.ceil(cssSize?.height ?? minHeight))
  const result = await cdp.send(
    'Page.captureScreenshot',
    {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width, height, scale: 1 }
    },
    sessionId
  )
  let buffer = Buffer.from(result.data, 'base64')
  let size = parsePngSize(buffer)
  if (size.width !== width || size.height !== height) {
    throw new ScreenshotError(
      `截图尺寸异常：期望 ${width}×${height}，实际 ${size.width}×${size.height}`
    )
  }
  // 截图本身可能触发 Vuetify VSlideGroup 重新测量并误加 --has-affixes：
  // 首次截图后检查并修正，若注入了样式则按新布局重拍一次。
  if (await stabilizeFalseSlideAffixes(cdp, sessionId)) {
    await sleep(120)
    const domHeight2 = await evaluate(
      cdp,
      sessionId,
      'Math.ceil(Math.max(document.documentElement.scrollHeight || 0, document.body?.scrollHeight || 0))'
    )
    const height2 = Math.max(
      minHeight,
      Number(domHeight2) || Math.ceil(cssSize?.height ?? minHeight)
    )
    const result2 = await cdp.send(
      'Page.captureScreenshot',
      {
        format: 'png',
        fromSurface: true,
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height: height2, scale: 1 }
      },
      sessionId
    )
    buffer = Buffer.from(result2.data, 'base64')
    size = parsePngSize(buffer)
    if (size.width !== width || size.height !== height2) {
      throw new ScreenshotError(
        `截图尺寸异常：期望 ${width}×${height2}，实际 ${size.width}×${size.height}`
      )
    }
  }
  return { buffer, width: size.width, height: size.height }
}

async function applyCookies(cdp, sessionId, { url, theme, anonymous }) {
  const origin = `${new URL(url).origin}/`
  await cdp.send('Network.clearBrowserCookies', {}, sessionId)
  for (const cookie of buildBrowserCookies({ theme, anonymous })) {
    const result = await cdp.send(
      'Network.setCookie',
      { name: cookie.name, value: cookie.value, url: origin, path: '/' },
      sessionId
    )
    if (result?.success === false) {
      throw new ScreenshotError(`写入浏览器 cookie 失败：${cookie.name}（${origin}）`)
    }
  }
}

function startPageLoadWait(cdp, sessionId, timeoutMs) {
  const controller = new AbortController()
  const promise = cdp.waitForEvent('Page.loadEventFired', sessionId, timeoutMs, controller.signal)
  // 失败分支可能不再 await 该 promise，避免出现未处理的 rejection；超时计时器由 cancel 清理
  promise.catch(() => {})
  return { promise, cancel: () => controller.abort() }
}

export async function captureShot({
  cdp,
  pageSessionId,
  shot,
  anonymous,
  allowFallback = false,
  log
}) {
  const sideLabel = shot.side === 'template' ? '模板' : '原版基线'
  const context = `${sideLabel} ${themeLabel(shot.theme)}`
  log(`→ 截取 ${context}：${shot.url}`)

  await cdp.send(
    'Emulation.setDeviceMetricsOverride',
    { width: VIEWPORT.width, height: VIEWPORT.height, deviceScaleFactor: 1, mobile: false },
    pageSessionId
  )
  await cdp.send(
    'Emulation.setEmulatedMedia',
    {
      features: [{ name: 'prefers-color-scheme', value: shot.theme === 'dark' ? 'dark' : 'light' }]
    },
    pageSessionId
  )
  await applyCookies(cdp, pageSessionId, { url: shot.url, theme: shot.theme, anonymous })

  const requestedUrl = new URL(shot.url)
  const tracker = createNetworkTracker(cdp, pageSessionId, requestedUrl.origin)
  try {
    const loadWait = startPageLoadWait(cdp, pageSessionId, 45000)
    let navigation
    try {
      navigation = await cdp.send('Page.navigate', { url: shot.url }, pageSessionId)
    } catch (err) {
      loadWait.cancel()
      throw new ScreenshotError(`${context}页面加载失败（${shot.url}）：${errorMessage(err)}`)
    }
    if (navigation?.errorText) {
      loadWait.cancel()
      throw new ScreenshotError(`${context}页面加载失败（${shot.url}）：${navigation.errorText}`)
    }
    try {
      await loadWait.promise
    } catch (err) {
      throw new ScreenshotError(`${context}页面加载失败（${shot.url}）：${errorMessage(err)}`)
    }

    await waitForPageReady({
      cdp,
      sessionId: pageSessionId,
      shot,
      context,
      requestedPath: requestedUrl.pathname,
      tracker,
      allowFallback
    })
    const captured = await captureFullPage(cdp, pageSessionId)
    await mkdir(dirname(shot.file), { recursive: true })
    await writeFile(shot.file, captured.buffer)
    log(`  ✓ ${shot.file}（${captured.width}×${captured.height}）`)

    let finalState = null
    try {
      finalState = await readPageStateForReady(cdp, pageSessionId)
    } catch {
      // 截图已经落盘；事后读取路由信息失败不应把这次截图判为失败
    }

    return {
      kind: 'shot',
      side: shot.side,
      theme: shot.theme,
      file: shot.file,
      width: captured.width,
      height: captured.height,
      requestedPath: requestedUrl.pathname,
      currentPath: finalState?.currentPath ?? null,
      routeName: finalState?.routeName ?? null
    }
  } finally {
    tracker.stop()
  }
}

async function captureCollage({ cdp, collage, plan, tempDir, log }) {
  const label = themeLabel(collage.theme)
  log(`→ 生成并排拼图（${label}）`)
  const [leftBuffer, rightBuffer] = await Promise.all([
    readFile(collage.left),
    readFile(collage.right)
  ])
  const html = buildCollageHtml({
    theme: collage.theme,
    route: plan.route,
    left: {
      label: `模板（template） · ${label} · ${plan.route}`,
      dataUrl: pngToDataUrl(leftBuffer)
    },
    right: {
      label: `原版基线（baseline） · ${label} · ${plan.route}`,
      dataUrl: pngToDataUrl(rightBuffer)
    }
  })
  const htmlPath = join(tempDir, `collage-${collage.theme}.html`)
  await writeFile(htmlPath, html, 'utf8')

  const width = collageLayoutWidth()
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
  try {
    await cdp.send('Page.enable', {}, sessionId)
    await cdp.send('Runtime.enable', {}, sessionId)
    await cdp.send(
      'Emulation.setDeviceMetricsOverride',
      { width, height: VIEWPORT.height, deviceScaleFactor: 1, mobile: false },
      sessionId
    )
    const loadWait = startPageLoadWait(cdp, sessionId, 30000)
    let navigation
    try {
      navigation = await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href }, sessionId)
    } catch (err) {
      loadWait.cancel()
      throw new ScreenshotError(`拼图页面加载失败：${errorMessage(err)}`)
    }
    if (navigation?.errorText) {
      loadWait.cancel()
      throw new ScreenshotError(`拼图页面加载失败：${navigation.errorText}`)
    }
    await loadWait.promise

    await evaluate(
      cdp,
      sessionId,
      `Promise.all(Array.from(document.images).map(img => img.decode ? img.decode().catch(() => {}) : Promise.resolve())).then(() => true)`,
      { awaitPromise: true }
    )

    let previousHeight = 0
    for (let i = 0; i < 40; i++) {
      const metrics = await cdp.send('Page.getLayoutMetrics', {}, sessionId)
      const nextHeight = Math.ceil((metrics.cssContentSize ?? metrics.contentSize)?.height ?? 0)
      if (nextHeight > 0 && nextHeight === previousHeight) break
      previousHeight = nextHeight
      await sleep(100)
    }

    const captured = await captureFullPage(cdp, sessionId, { width, minHeight: 10 })
    await mkdir(dirname(collage.file), { recursive: true })
    await writeFile(collage.file, captured.buffer)
    log(`  ✓ ${collage.file}（${captured.width}×${captured.height}）`)
    return {
      kind: 'collage',
      theme: collage.theme,
      file: collage.file,
      width: captured.width,
      height: captured.height
    }
  } finally {
    try {
      await cdp.send('Target.closeTarget', { targetId })
    } catch {
      // ignore
    }
  }
}

export async function captureCompare({
  plan,
  browserPath,
  anonymous = false,
  allowFallback = false,
  log = () => {}
}) {
  await mkdir(plan.dir, { recursive: true })
  const tempDir = await mkdtemp(join(tmpdir(), 'vuetique-shot-tmp-'))
  const browser = await launchBrowser({ browserPath })
  const results = []
  try {
    const { cdp } = browser
    const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' })
    const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
    try {
      await cdp.send('Page.enable', {}, sessionId)
      await cdp.send('Runtime.enable', {}, sessionId)
      await cdp.send('Network.enable', {}, sessionId)
      // 屏蔽外部 Google Fonts：离线环境里请求可能偶发成功，导致字体加载状态不稳定、
      // 文本度量与图表布局随机漂移；两侧统一走回退字体，截图才可复现。
      await cdp.send(
        'Network.setBlockedURLs',
        { urls: ['*://fonts.googleapis.com/*', '*://fonts.gstatic.com/*'] },
        sessionId
      )
      for (const shot of plan.shots) {
        results.push(
          await captureShot({
            cdp,
            pageSessionId: sessionId,
            shot,
            anonymous,
            allowFallback,
            log
          })
        )
      }
    } finally {
      try {
        await cdp.send('Target.closeTarget', { targetId })
      } catch {
        // ignore
      }
    }
    for (const collage of plan.collages) {
      results.push(await captureCollage({ cdp, collage, plan, tempDir, log }))
    }
  } finally {
    await browser.close()
    await removeDir(tempDir)
  }
  return results
}
