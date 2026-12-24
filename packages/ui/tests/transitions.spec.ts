import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, Transition, TransitionGroup, type VNode } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import {
  VtExpandTransition,
  VtFadeTransition,
  VtScaleTransition,
  VtSlideXReverseTransition
} from '../src'

const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
const transitionsCss = readFileSync(resolve(stylesDir, 'transitions.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  ''
)
const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')

// VTU 默认把 Transition / TransitionGroup 替换成 stub；这里测真实的内置过渡组件。
const realTransitions = {
  global: { stubs: { transition: false, 'transition-group': false } }
}

/** 组件根 vnode 就是内层 Transition / TransitionGroup；读它的 props 验证透传与钩子。 */
function innerVNode(wrapper: VueWrapper<any>): VNode {
  return wrapper.getCurrentComponent().subTree as VNode
}

function innerProps(wrapper: VueWrapper<any>): Record<string, unknown> {
  return (innerVNode(wrapper).props ?? {}) as Record<string, unknown>
}

function mountFade(props: Record<string, unknown> = {}) {
  return mount(VtFadeTransition, {
    ...realTransitions,
    props,
    slots: { default: () => h('div', { class: 'content' }, '淡入淡出') }
  })
}

describe('VtFadeTransition', () => {
  it('渲染默认插槽，并使用 vt-fade-transition 类名驱动过渡', () => {
    const wrapper = mountFade()
    expect(wrapper.find('.content').text()).toBe('淡入淡出')
    expect(innerVNode(wrapper).type).toBe(Transition)
    expect(innerProps(wrapper).name).toBe('vt-fade-transition')
    expect(innerProps(wrapper).css).toBe(true)
  })

  it('disabled 时不输出过渡类名、关闭 CSS 过渡且不挂载钩子', () => {
    const wrapper = mountFade({ disabled: true })
    expect(innerProps(wrapper).name).toBe('')
    expect(innerProps(wrapper).css).toBe(false)
    expect(innerProps(wrapper).onBeforeEnter).toBeUndefined()
    expect(innerProps(wrapper).onLeave).toBeUndefined()
    expect(innerProps(wrapper).onAfterLeave).toBeUndefined()
  })

  it('group 时改用 TransitionGroup 渲染多个带 key 的子元素，且不传 mode', () => {
    const wrapper = mount(VtFadeTransition, {
      ...realTransitions,
      props: { group: true },
      slots: {
        default: () => [
          h('span', { key: 'a', class: 'item' }, 'A'),
          h('span', { key: 'b', class: 'item' }, 'B')
        ]
      }
    })
    expect(innerVNode(wrapper).type).toBe(TransitionGroup)
    expect(innerProps(wrapper).name).toBe('vt-fade-transition')
    expect(innerProps(wrapper).mode).toBeUndefined()
    const items = wrapper.findAll('.item')
    expect(items).toHaveLength(2)
    // Vue 3.5 的 TransitionGroup 默认渲染 Fragment：子元素是兄弟节点，没有额外包裹元素。
    expect(items[0].element.parentElement).toBe(items[1].element.parentElement)
  })

  it('appear 等未声明属性按 attrs 透传给过渡组件', () => {
    const wrapper = mount(VtFadeTransition, {
      ...realTransitions,
      attrs: { appear: true },
      slots: { default: () => h('div', '内容') }
    })
    expect(innerProps(wrapper).appear).toBe(true)
  })

  it('mode 透传；origin / leaveAbsolute / hideOnLeave 钩子驱动离场样式', () => {
    const wrapper = mount(VtFadeTransition, {
      ...realTransitions,
      props: { mode: 'out-in', origin: 'center center', leaveAbsolute: true, hideOnLeave: true },
      slots: { default: () => h('div', { class: 'content' }, '内容') },
      attachTo: document.body
    })
    expect(innerProps(wrapper).mode).toBe('out-in')

    const el = wrapper.find('.content').element as HTMLElement
    const onBeforeEnter = innerProps(wrapper).onBeforeEnter as (el: Element) => void
    const onLeave = innerProps(wrapper).onLeave as (el: Element) => void
    const onAfterLeave = innerProps(wrapper).onAfterLeave as (el: Element) => void

    onBeforeEnter(el)
    expect(el.style.transformOrigin).toBe('center center')

    el.style.position = 'relative'
    el.style.top = '10px'
    onLeave(el as unknown as Element)
    expect(el.style.position).toBe('absolute')
    expect(el.style.top).toBe('0px')
    expect(el.style.getPropertyValue('display')).toBe('none')
    expect(el.style.getPropertyPriority('display')).toBe('important')

    onAfterLeave(el as unknown as Element)
    expect(el.style.position).toBe('relative')
    expect(el.style.top).toBe('10px')
    wrapper.unmount()
  })
})

describe('VtSlideXReverseTransition', () => {
  it('使用 vt-slide-x-reverse-transition 类名，并支持 mode="out-in"', () => {
    const wrapper = mount(VtSlideXReverseTransition, {
      ...realTransitions,
      props: { mode: 'out-in' },
      slots: { default: () => h('div', { class: 'content' }, '内容') }
    })
    expect(innerProps(wrapper).name).toBe('vt-slide-x-reverse-transition')
    expect(innerProps(wrapper).css).toBe(true)
    expect(innerProps(wrapper).mode).toBe('out-in')
    expect(innerProps(wrapper).onBeforeEnter).toBeTypeOf('function')
  })

  it('disabled 时关闭过渡并去掉钩子', () => {
    const wrapper = mount(VtSlideXReverseTransition, {
      ...realTransitions,
      props: { disabled: true },
      slots: { default: () => h('div', '内容') }
    })
    expect(innerProps(wrapper).name).toBe('')
    expect(innerProps(wrapper).css).toBe(false)
    expect(innerProps(wrapper).onBeforeEnter).toBeUndefined()
    expect(innerProps(wrapper).onLeave).toBeUndefined()
  })
})

describe('VtScaleTransition', () => {
  it('使用 vt-scale-transition 类名，默认不设置 mode', () => {
    const wrapper = mount(VtScaleTransition, {
      ...realTransitions,
      slots: { default: () => h('div', { class: 'content' }, '内容') }
    })
    expect(innerProps(wrapper).name).toBe('vt-scale-transition')
    expect(innerProps(wrapper).css).toBe(true)
    expect(innerProps(wrapper).mode).toBeUndefined()
  })

  it('origin 可覆盖 transform-origin（管理后台模板 ScrollToTop 用法）', () => {
    const wrapper = mount(VtScaleTransition, {
      ...realTransitions,
      props: { origin: 'center center' },
      slots: { default: () => h('div', { class: 'content' }, '内容') }
    })
    const el = wrapper.find('.content').element as HTMLElement
    ;(innerProps(wrapper).onBeforeEnter as (el: Element) => void)(el)
    expect(el.style.transformOrigin).toBe('center center')
  })
})

describe('VtExpandTransition', () => {
  function mountExpand(props: Record<string, unknown> = {}) {
    return mount(VtExpandTransition, {
      ...realTransitions,
      props,
      slots: { default: () => h('div', { class: 'content' }, '内容') }
    })
  }

  function stubFrames() {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb)
      return frames.length
    })
    return frames
  }

  it('使用 vt-expand-transition 类名；mode 已声明但不传给 Transition（与 Vuetify 3.6.13 一致）', () => {
    const wrapper = mountExpand()
    expect(innerProps(wrapper).name).toBe('vt-expand-transition')
    expect(innerProps(wrapper).css).toBe(true)
    expect(innerProps(wrapper).mode).toBeUndefined()
    expect(innerProps(wrapper).onEnter).toBeTypeOf('function')
    expect(innerProps(wrapper).onLeave).toBeTypeOf('function')
  })

  it('disabled 时不输出类名、关闭 CSS 过渡且不挂载钩子', () => {
    const wrapper = mountExpand({ disabled: true })
    expect(innerProps(wrapper).name).toBe('')
    expect(innerProps(wrapper).css).toBe(false)
    expect(innerProps(wrapper).onBeforeEnter).toBeUndefined()
    expect(innerProps(wrapper).onEnter).toBeUndefined()
    expect(innerProps(wrapper).onLeave).toBeUndefined()
  })

  it('group 时改用 TransitionGroup，appear 透传', () => {
    const group = mount(VtExpandTransition, {
      ...realTransitions,
      props: { group: true },
      attrs: { appear: true },
      slots: {
        default: () => [
          h('span', { key: 'a', class: 'item' }, 'A'),
          h('span', { key: 'b', class: 'item' }, 'B')
        ]
      }
    })
    expect(innerVNode(group).type).toBe(TransitionGroup)
    expect(innerProps(group).appear).toBe(true)
    expect(group.findAll('.item')).toHaveLength(2)
  })

  it('enter：先压到 0 高度，下一帧展开到内容高度，结束后恢复初始内联样式', () => {
    const wrapper = mountExpand()
    const el = wrapper.find('.content').element as HTMLElement
    Object.defineProperty(el, 'offsetHeight', { configurable: true, value: 120 })
    const frames = stubFrames()
    const props = innerProps(wrapper)

    el.style.overflow = 'auto'
    ;(props.onBeforeEnter as (el: Element) => void)(el)
    ;(props.onEnter as (el: Element) => void)(el)
    expect(el.style.height).toBe('0px')
    expect(el.style.overflow).toBe('hidden')
    expect(frames).toHaveLength(1)

    frames[0](0)
    expect(el.style.height).toBe('120px')
    ;(props.onAfterEnter as (el: Element) => void)(el)
    expect(el.style.height).toBe('')
    expect(el.style.overflow).toBe('auto')

    vi.unstubAllGlobals()
  })

  it('enter 被取消时同样恢复初始样式', () => {
    const wrapper = mountExpand()
    const el = wrapper.find('.content').element as HTMLElement
    Object.defineProperty(el, 'offsetHeight', { configurable: true, value: 120 })
    const frames = stubFrames()
    const props = innerProps(wrapper)

    ;(props.onBeforeEnter as (el: Element) => void)(el)
    ;(props.onEnter as (el: Element) => void)(el)
    ;(props.onEnterCancelled as (el: Element) => void)(el)
    expect(el.style.height).toBe('')
    expect(el.style.overflow).toBe('')
    frames.forEach((frame) => frame(0))
    vi.unstubAllGlobals()
  })

  it('leave：从当前高度收到 0，结束后恢复离场前的内联高度', () => {
    const wrapper = mountExpand()
    const el = wrapper.find('.content').element as HTMLElement
    Object.defineProperty(el, 'offsetHeight', { configurable: true, value: 120 })
    const frames = stubFrames()
    const props = innerProps(wrapper)

    el.style.height = '120px'
    el.style.overflow = 'auto'
    ;(props.onLeave as (el: Element) => void)(el)
    expect(el.style.overflow).toBe('hidden')
    expect(el.style.height).toBe('120px')
    expect(frames).toHaveLength(1)

    frames[0](0)
    expect(el.style.height).toBe('0px')
    ;(props.onAfterLeave as (el: Element) => void)(el)
    expect(el.style.height).toBe('120px')
    expect(el.style.overflow).toBe('auto')

    vi.unstubAllGlobals()
  })

  it('leave 被取消时同样恢复离场前的内联高度', () => {
    const wrapper = mountExpand()
    const el = wrapper.find('.content').element as HTMLElement
    Object.defineProperty(el, 'offsetHeight', { configurable: true, value: 120 })
    const frames = stubFrames()
    const props = innerProps(wrapper)

    el.style.height = '120px'
    ;(props.onLeave as (el: Element) => void)(el)
    ;(props.onLeaveCancelled as (el: Element) => void)(el)
    expect(el.style.height).toBe('120px')
    frames.forEach((frame) => frame(0))
    vi.unstubAllGlobals()
  })
})

describe('transitions.css 与动效令牌', () => {
  it('不写具体色值；时长与缓动只引用 --vt-* 动效令牌（reduce 时除外）', () => {
    expect(transitionsCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(transitionsCss).not.toMatch(/\brgba?\(\s*\d/)
    expect(transitionsCss).not.toMatch(/transition-duration:\s*(?!0\.01ms)[\d.]+m?s/)
    expect(transitionsCss).not.toMatch(/transition-timing-function:\s*(?!\s*var\()/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...transitionsCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('动效令牌取值对齐 Vuetify 3.6.13 的过渡时长（300ms / 500ms / 100ms）', () => {
    expect(tokensCss).toMatch(/--vt-duration-slower:\s*300ms;/)
    expect(tokensCss).toMatch(/--vt-duration-slowest:\s*500ms;/)
    expect(tokensCss).toMatch(/--vt-duration-fastest:\s*100ms;/)
  })

  it('CSS 类语义与 Vuetify 一致：fade / slide-x-reverse / scale / expand', () => {
    expect(transitionsCss).toMatch(
      /\.vt-fade-transition-enter-from,\s*\.vt-fade-transition-leave-to\s*\{[^}]*opacity:\s*0 !important/s
    )
    expect(transitionsCss).toMatch(
      /\.vt-slide-x-reverse-transition-enter-from,\s*\.vt-slide-x-reverse-transition-leave-to\s*\{[^}]*opacity:\s*0;[^}]*translateX\(15px\)/s
    )
    expect(transitionsCss).toMatch(
      /\.vt-scale-transition-enter-from\s*\{[^}]*opacity:\s*0;[^}]*transform:\s*scale\(0\)/s
    )
    expect(transitionsCss).toMatch(/\.vt-scale-transition-leave-to\s*\{[^}]*opacity:\s*0;/s)
    expect(transitionsCss).toMatch(
      /\.vt-expand-transition-enter-active,\s*\.vt-expand-transition-leave-active\s*\{[^}]*transition-property:\s*height !important/s
    )
    expect(transitionsCss).toMatch(
      /\.vt-scale-transition-leave-active\s*\{[^}]*transition-duration:\s*var\(--vt-duration-fastest\)/s
    )
    expect(transitionsCss).toMatch(
      /\.vt-fade-transition-move\s*\{[^}]*transition-property:\s*transform !important/s
    )
  })

  it('四个组件的过渡 name 都有完整的 CSS 类（enter / leave / move）', () => {
    for (const name of [
      'vt-expand-transition',
      'vt-fade-transition',
      'vt-slide-x-reverse-transition',
      'vt-scale-transition'
    ]) {
      for (const suffix of ['enter-active', 'leave-active', 'move']) {
        expect(transitionsCss).toContain(`.${name}-${suffix}`)
      }
    }
    for (const name of [
      'vt-fade-transition',
      'vt-slide-x-reverse-transition',
      'vt-scale-transition'
    ]) {
      expect(transitionsCss).toContain(`.${name}-enter-from`)
      expect(transitionsCss).toContain(`.${name}-leave-to`)
    }
  })
})

describe('过渡组件与 SSR', () => {
  it('服务端只渲染插槽内容，不输出过渡类名', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(VtFadeTransition, null, {
            default: () => h('div', { class: 'content' }, 'SSR')
          })
      })
    )
    expect(html).toContain('SSR')
    expect(html).not.toContain('vt-fade-transition')
  })
})
