import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtImg, VtResponsive } from '../src'

const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const imgCss = readFileSync(resolve(stylesDir, 'img.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')

describe('VtResponsive（默认皮肤）', () => {
  it('输出响应式容器骨架：根元素、宽高比占位、additional 与默认内容', () => {
    const wrapper = mount(VtResponsive, {
      slots: {
        additional: () => h('span', { class: 'extra' }, '附加'),
        default: () => '内容'
      }
    })
    const root = wrapper.find('.vt-responsive')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('responsive')
    expect(root.attributes('data-inline')).toBeUndefined()

    const children = Array.from(root.element.children)
    expect(children[0].classList.contains('vt-responsive__sizer')).toBe(true)
    expect(children[1].classList.contains('extra')).toBe(true)
    expect(children[2].classList.contains('vt-responsive__content')).toBe(true)
    expect(root.find('.vt-responsive__content').text()).toBe('内容')
  })

  it('没有默认插槽时不渲染内容层；additional 仍可渲染', () => {
    const wrapper = mount(VtResponsive, {
      slots: { additional: () => h('span', { class: 'extra' }, '附加') }
    })
    expect(wrapper.find('.vt-responsive__content').exists()).toBe(false)
    expect(wrapper.find('.extra').text()).toBe('附加')
  })

  it('aspectRatio 转为 sizer 的 padding-bottom 百分比；未传时不写样式', () => {
    const plain = mount(VtResponsive)
    expect((plain.find('.vt-responsive__sizer').element as HTMLElement).style.paddingBottom).toBe(
      ''
    )

    const square = mount(VtResponsive, { props: { aspectRatio: 1 } })
    expect((square.find('.vt-responsive__sizer').element as HTMLElement).style.paddingBottom).toBe(
      '100%'
    )

    const wide = mount(VtResponsive, { props: { aspectRatio: 2 } })
    expect((wide.find('.vt-responsive__sizer').element as HTMLElement).style.paddingBottom).toBe(
      '50%'
    )

    const asString = mount(VtResponsive, { props: { aspectRatio: '1.25' } })
    expect(
      (asString.find('.vt-responsive__sizer').element as HTMLElement).style.paddingBottom
    ).toBe('80%')
  })

  it('width / height / max-* / min-* 数字补 px，其余单位原样保留', () => {
    const wrapper = mount(VtResponsive, {
      props: {
        width: 120,
        height: '150px',
        maxWidth: '50%',
        maxHeight: 250,
        minWidth: '2rem',
        minHeight: 0
      }
    })
    const style = (wrapper.find('.vt-responsive').element as HTMLElement).style
    expect(style.width).toBe('120px')
    expect(style.height).toBe('150px')
    expect(style.maxWidth).toBe('50%')
    expect(style.maxHeight).toBe('250px')
    expect(style.minWidth).toBe('2rem')
    expect(style.minHeight).toBe('0px')
  })

  it('inline 输出 data-inline；contentClass 加到内容层；tag 可换标签', () => {
    const wrapper = mount(VtResponsive, {
      props: { inline: true, contentClass: 'content-stack', tag: 'section' },
      slots: { default: () => '内容' }
    })
    const root = wrapper.find('.vt-responsive')
    expect(root.element.tagName).toBe('SECTION')
    expect(root.attributes('data-inline')).toBe('')
    expect(root.find('.vt-responsive__content').classes()).toContain('content-stack')
  })

  it('外部 class / style 合并透传；外部 style 覆盖同名尺寸', () => {
    const wrapper = mount(VtResponsive, {
      props: { height: 150 },
      attrs: { class: 'mb-4', style: 'height: 200px; max-height: 90%', 'data-testid': 'frame' }
    })
    const root = wrapper.find('.vt-responsive')
    expect(root.classes()).toContain('vt-responsive')
    expect(root.classes()).toContain('mb-4')
    expect(root.attributes('data-testid')).toBe('frame')
    const style = (root.element as HTMLElement).style
    expect(style.height).toBe('200px')
    expect(style.maxHeight).toBe('90%')
  })
})

describe('VtResponsive 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('容器本身不引入 role 或焦点，axe 检查通过', async () => {
    const wrapper = mount(VtResponsive, {
      props: { aspectRatio: 2 },
      slots: { default: () => h('p', '正文') },
      attachTo: document.body
    })
    expect(await axe(wrapper.find('.vt-responsive').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 输出响应式骨架，客户端 hydrate 无 mismatch', async () => {
    const App = {
      render: () =>
        h(
          VtResponsive,
          { aspectRatio: 2, contentClass: 'ssr-content' },
          { default: () => h('span', 'SSR 内容') }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-responsive')
    expect(html).toContain('vt-responsive__sizer')
    expect(html).toContain('padding-bottom:50%')

    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const warns: string[] = []
    const app = createSSRApp(App)
    app.config.warnHandler = (msg) => warns.push(msg)
    app.mount(container)
    await nextTick()
    app.unmount()
    container.remove()
    expect(warns).toEqual([])
  })
})

describe('img.css 令牌规范与响应式布局', () => {
  it('不写具体色值', () => {
    expect(imgCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(imgCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('响应对齐 Vuetify VResponsive：flex、溢出裁剪、内容层与 sizer 负边距', () => {
    expect(imgCss).toMatch(
      /\.vt-responsive\s*\{[^}]*display:\s*flex;[^}]*flex:\s*1 0 auto;[^}]*max-height:\s*100%;[^}]*max-width:\s*100%;[^}]*overflow:\s*hidden;[^}]*position:\s*relative;/s
    )
    expect(imgCss).toMatch(
      /\.vt-responsive\[data-inline\]\s*\{\s*display:\s*inline-flex;\s*flex:\s*0 0 auto;?\s*\}/
    )
    expect(imgCss).toMatch(/\.vt-responsive__content\s*\{[^}]*flex:\s*1 0 0px;/s)
    expect(imgCss).toMatch(
      /\.vt-responsive__sizer ~ \.vt-responsive__content\s*\{\s*margin-inline-start:\s*-100%;?\s*\}/
    )
    expect(imgCss).toMatch(
      /\.vt-responsive__sizer\s*\{[^}]*flex:\s*1 0 0px;[^}]*pointer-events:\s*none;/s
    )
  })
})

/* ---------- VtImg ---------- */

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = []
  callback: IntersectionObserverCallback
  elements = new Set<Element>()

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback
    MockIntersectionObserver.instances.push(this)
  }

  observe(element: Element) {
    this.elements.add(element)
  }
  unobserve(element: Element) {
    this.elements.delete(element)
  }
  disconnect() {
    this.elements.clear()
  }
  takeRecords(): IntersectionObserverEntry[] {
    return []
  }
  trigger(isIntersecting: boolean) {
    const entries = [...this.elements].map((target) => ({ isIntersecting, target }))
    this.callback(entries as IntersectionObserverEntry[], this as unknown as IntersectionObserver)
  }
}

function stubIntersectionObserver() {
  MockIntersectionObserver.instances = []
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
  return { instances: MockIntersectionObserver.instances }
}

function sizerOf(wrapper: ReturnType<typeof mount>): HTMLElement {
  return wrapper.find('.vt-responsive__sizer').element as HTMLElement
}

describe('VtImg（默认皮肤：尺寸、裁切与加载）', () => {
  beforeEach(() => {
    // 默认按不支持 IntersectionObserver 的环境验证：挂载后立即加载
    vi.stubGlobal('IntersectionObserver', undefined)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('渲染图片：根元素 vt-img / vt-responsive、img 的 src / alt / srcset / sizes 与默认 contain', async () => {
    const wrapper = mount(VtImg, {
      props: { src: '/photo.png', alt: '产品图', srcset: '/photo@2x.png 2x', sizes: '50vw' }
    })
    await nextTick()
    const root = wrapper.find('.vt-img')
    expect(root.exists()).toBe(true)
    expect(root.classes()).toContain('vt-responsive')
    expect(root.attributes('data-vt-part')).toBe('img')
    expect(root.attributes('data-state')).toBe('loading')
    expect(root.attributes('role')).toBe('img')
    expect(root.attributes('aria-label')).toBe('产品图')
    expect(root.attributes('data-cover')).toBeUndefined()

    const img = root.find('img.vt-img__img')
    expect(img.exists()).toBe(true)
    expect(img.attributes('src')).toBe('/photo.png')
    expect(img.attributes('alt')).toBe('产品图')
    expect(img.attributes('srcset')).toBe('/photo@2x.png 2x')
    expect(img.attributes('sizes')).toBe('50vw')
    expect(img.classes()).toContain('vt-img__img--contain')
  })

  it('alt 决定根元素的 role 与 aria-label；未传时都不输出', async () => {
    const withAlt = mount(VtImg, { props: { src: '/a.png', alt: '图' } })
    const without = mount(VtImg, { props: { src: '/a.png' } })
    await nextTick()
    expect(withAlt.find('.vt-img').attributes('aria-label')).toBe('图')
    expect(without.find('.vt-img').attributes('aria-label')).toBeUndefined()
    expect(without.find('.vt-img').attributes('role')).toBeUndefined()
  })

  it('cover 输出 data-cover 并切换为 cover 类；默认 contain', async () => {
    const cover = mount(VtImg, { props: { src: '/a.png', cover: true } })
    await nextTick()
    expect(cover.find('.vt-img').attributes('data-cover')).toBe('')
    expect(cover.find('img').classes()).toContain('vt-img__img--cover')
    expect(cover.find('img').classes()).not.toContain('vt-img__img--contain')

    const contain = mount(VtImg, { props: { src: '/a.png' } })
    await nextTick()
    expect(contain.find('.vt-img').attributes('data-cover')).toBeUndefined()
    expect(contain.find('img').classes()).toContain('vt-img__img--contain')
  })

  it('aspect-ratio / width / max-height / min-height 决定占位与根元素尺寸', async () => {
    const wrapper = mount(VtImg, {
      props: { src: '/a.png', aspectRatio: 2, width: 120, maxHeight: 300, minHeight: '4rem' }
    })
    await nextTick()
    expect(sizerOf(wrapper).style.paddingBottom).toBe('50%')
    const style = wrapper.find('.vt-img').element as HTMLElement
    expect(style.style.width).toBe('120px')
    expect(style.style.maxHeight).toBe('300px')
    expect(style.style.minHeight).toBe('4rem')
  })

  it('src 支持对象形式：src / srcset / aspect；显式 aspect-ratio 优先', async () => {
    const wrapper = mount(VtImg, {
      props: { src: { src: '/card.jpg', srcset: '/card@2x.jpg 2x', aspect: 4 } }
    })
    await nextTick()
    expect(wrapper.find('img').attributes('src')).toBe('/card.jpg')
    expect(wrapper.find('img').attributes('srcset')).toBe('/card@2x.jpg 2x')
    expect(sizerOf(wrapper).style.paddingBottom).toBe('25%')

    const override = mount(VtImg, {
      props: { src: { src: '/x.jpg', aspect: 4 }, aspectRatio: 2 }
    })
    await nextTick()
    expect(sizerOf(override).style.paddingBottom).toBe('50%')
  })

  it('position 写入 img 的 object-position', async () => {
    const wrapper = mount(VtImg, { props: { src: '/a.png', position: 'top right' } })
    await nextTick()
    expect((wrapper.find('img').element as HTMLElement).style.objectPosition).toBe('top right')
  })

  it('加载完成：data-state=loaded、emit load 并采用自然宽高比', async () => {
    const wrapper = mount(VtImg, { props: { src: '/photo.png' } })
    await nextTick()
    expect(wrapper.emitted('loadstart')).toEqual([['/photo.png']])
    expect(sizerOf(wrapper).style.paddingBottom).toBe('')

    const img = wrapper.find('img')
    Object.defineProperty(img.element, 'naturalWidth', { configurable: true, value: 200 })
    Object.defineProperty(img.element, 'naturalHeight', { configurable: true, value: 100 })
    await img.trigger('load')

    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loaded')
    const loaded = wrapper.emitted('load')
    expect(loaded).toHaveLength(1)
    expect(String(loaded![0][0])).toContain('/photo.png')
    expect(sizerOf(wrapper).style.paddingBottom).toBe('50%')
  })

  it('显式 aspect-ratio 不被自然尺寸覆盖', async () => {
    const wrapper = mount(VtImg, { props: { src: '/photo.png', aspectRatio: 2 } })
    await nextTick()
    const img = wrapper.find('img')
    Object.defineProperty(img.element, 'naturalWidth', { configurable: true, value: 300 })
    Object.defineProperty(img.element, 'naturalHeight', { configurable: true, value: 100 })
    await img.trigger('load')
    expect(sizerOf(wrapper).style.paddingBottom).toBe('50%')
  })

  it('加载失败：data-state=error、emit error 并隐藏图片', async () => {
    const wrapper = mount(VtImg, { props: { src: '/missing.png' } })
    await nextTick()
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('error')
    expect(wrapper.emitted('error')).toBeTruthy()
    expect(String(wrapper.emitted('error')![0][0])).toContain('/missing.png')
    expect((wrapper.find('img').element as HTMLElement).style.display).toBe('none')
  })

  it('src 变化后保留旧自然尺寸、更新图片并重新进入加载态', async () => {
    const wrapper = mount(VtImg, { props: { src: '/one.png' } })
    await nextTick()
    const img = wrapper.find('img')
    Object.defineProperty(img.element, 'naturalWidth', { configurable: true, value: 200 })
    Object.defineProperty(img.element, 'naturalHeight', { configurable: true, value: 100 })
    await img.trigger('load')
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loaded')

    await wrapper.setProps({ src: '/two.png' })
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loading')
    expect(wrapper.find('img').attributes('src')).toBe('/two.png')
    // 与 Vuetify 一致：旧宽高比保留到新图加载完成，容器高度不塌陷
    expect(sizerOf(wrapper).style.paddingBottom).toBe('50%')
    expect(wrapper.emitted('loadstart')).toHaveLength(2)
  })

  it('loading 阶段隐藏 img（仅 loaded 显示）；无默认插槽时不渲染 vt-responsive__content', async () => {
    const wrapper = mount(VtImg, { props: { src: '/slow.png' } })
    await nextTick()
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loading')
    expect((wrapper.find('img').element as HTMLElement).style.display).toBe('none')
    expect(wrapper.find('.vt-responsive__content').exists()).toBe(false)

    const img = wrapper.find('img')
    Object.defineProperty(img.element, 'naturalWidth', { configurable: true, value: 200 })
    Object.defineProperty(img.element, 'naturalHeight', { configurable: true, value: 100 })
    await img.trigger('load')
    expect((wrapper.find('img').element as HTMLElement).style.display).toBe('')
  })

  it('width="auto" 时按图片自然宽度换算像素', async () => {
    const wrapper = mount(VtImg, { props: { src: '/auto.png', width: 'auto' } })
    await nextTick()
    const img = wrapper.find('img')
    Object.defineProperty(img.element, 'naturalWidth', { configurable: true, value: 320 })
    Object.defineProperty(img.element, 'naturalHeight', { configurable: true, value: 200 })
    await img.trigger('load')
    expect((wrapper.find('.vt-img').element as HTMLElement).style.width).toBe('320px')
  })

  it('空 src 保持 idle 且不渲染 img；之后赋值开始加载', async () => {
    const wrapper = mount(VtImg)
    await nextTick()
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('idle')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.emitted('loadstart')).toBeUndefined()

    await wrapper.setProps({ src: '/later.png' })
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loading')
    expect(wrapper.find('img').attributes('src')).toBe('/later.png')
    expect(wrapper.emitted('loadstart')).toEqual([['/later.png']])
  })
})

describe('VtImg 懒加载（lazy）', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('支持 IntersectionObserver 时：进入视口前不创建 img、不加载；相交后开始加载', async () => {
    const { instances } = stubIntersectionObserver()
    const wrapper = mount(VtImg, { props: { src: '/lazy.png', alt: '懒加载' } })
    await nextTick()

    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('idle')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.emitted('loadstart')).toBeUndefined()
    expect(instances).toHaveLength(1)
    expect(instances[0].elements.has(wrapper.find('.vt-img').element)).toBe(true)

    instances[0].trigger(false)
    await nextTick()
    expect(wrapper.find('img').exists()).toBe(false)

    instances[0].trigger(true)
    await nextTick()
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loading')
    expect(wrapper.find('img').attributes('src')).toBe('/lazy.png')
    expect(wrapper.emitted('loadstart')).toEqual([['/lazy.png']])
    expect(instances[0].elements.size).toBe(0)
  })

  it('eager 跳过 IntersectionObserver 立即加载', async () => {
    const { instances } = stubIntersectionObserver()
    const wrapper = mount(VtImg, { props: { src: '/eager.png', eager: true } })
    await nextTick()
    expect(instances).toHaveLength(0)
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loading')
    expect(wrapper.find('img').exists()).toBe(true)
  })

  it('环境不支持 IntersectionObserver 时降级为立即加载', async () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const wrapper = mount(VtImg, { props: { src: '/fallback.png' } })
    await nextTick()
    expect(wrapper.find('.vt-img').attributes('data-state')).toBe('loading')
    expect(wrapper.find('img').attributes('src')).toBe('/fallback.png')
  })

  it('等待进入视口时 src 更新，相交后加载最新地址', async () => {
    const { instances } = stubIntersectionObserver()
    const wrapper = mount(VtImg, { props: { src: '/first.png' } })
    await nextTick()
    await wrapper.setProps({ src: '/second.png' })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.emitted('loadstart')).toBeUndefined()

    instances[0].trigger(true)
    await nextTick()
    expect(wrapper.find('img').attributes('src')).toBe('/second.png')
    expect(wrapper.emitted('loadstart')).toEqual([['/second.png']])
  })
})

describe('VtImg 无障碍与 SSR', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  beforeEach(() => {
    vi.stubGlobal('IntersectionObserver', undefined)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('带 alt 的图片通过 axe 检查', async () => {
    const wrapper = mount(VtImg, {
      props: { src: '/photo.png', alt: '产品照片' },
      attachTo: document.body
    })
    await nextTick()
    await wrapper.find('img').trigger('load')
    expect(await axe(wrapper.find('.vt-img').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 首帧保持 idle（不输出 img），客户端 hydrate 无 mismatch', async () => {
    const App = {
      render: () => h(VtImg, { src: '/ssr.png', alt: 'SSR 图', aspectRatio: 2 })
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-img')
    expect(html).toContain('data-state="idle"')
    expect(html).not.toContain('<img')

    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const warns: string[] = []
    const app = createSSRApp(App)
    app.config.warnHandler = (msg) => warns.push(msg)
    app.mount(container)
    await nextTick()
    app.unmount()
    container.remove()
    expect(warns).toEqual([])
  })
})

describe('img.css 图片样式', () => {
  it('图片绝对定位铺满、contain / cover 裁切与层叠上下文', () => {
    expect(imgCss).toMatch(/\.vt-img\s*\{\s*z-index:\s*0;?\s*\}/)
    expect(imgCss).toMatch(
      /\.vt-img__img\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*z-index:\s*-1;[^}]*width:\s*100%;[^}]*height:\s*100%;/s
    )
    expect(imgCss).toMatch(/\.vt-img__img\s*\{[^}]*object-fit:\s*contain;/s)
    expect(imgCss).toMatch(
      /\.vt-img\[data-cover\]\s+\.vt-img__img\s*\{\s*object-fit:\s*cover;?\s*\}/
    )
  })

  it('加载中不做 sizer 过渡，完成后恢复；尊重 prefers-reduced-motion', () => {
    expect(imgCss).toMatch(
      /\.vt-img\[data-state='idle'\]\s+\.vt-responsive__sizer,\s*\.vt-img\[data-state='loading'\]\s+\.vt-responsive__sizer\s*\{\s*transition:\s*none;?\s*\}/
    )
    expect(imgCss).toMatch(/@media \(prefers-reduced-motion:\s*reduce\)/)
  })
})
