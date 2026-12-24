import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref, type VNodeChild } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtDialog } from '../src'

const axeRules = { rules: { region: { enabled: false } } }
const wrappers: VueWrapper[] = []

async function flush(): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>()
  setTimeout(resolve, 0)
  await promise
}

function getRoot(): HTMLElement | null {
  return document.body.querySelector('.vt-dialog')
}

function getContent(): HTMLElement | null {
  return document.body.querySelector('.vt-dialog__content')
}

function mountDialog(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {}
): VueWrapper {
  const wrapper = mount(
    defineComponent({
      setup() {
        return () => h(VtDialog, props, { default: () => '对话框内容', ...slots })
      }
    }),
    { attachTo: document.body }
  )
  wrappers.push(wrapper)
  return wrapper
}

const dialogOf = (wrapper: VueWrapper) => wrapper.findComponent(VtDialog)
const emittedOf = (wrapper: VueWrapper, event: string) => dialogOf(wrapper).emitted(event)

/** SSR 输出 → 客户端 hydrate，返回 Vue warning */
async function hydrate(render: () => VNodeChild): Promise<string[]> {
  const App = { render }
  const html = await renderToString(createSSRApp(App))
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)

  const warns: string[] = []
  const app = createSSRApp(App)
  app.config.warnHandler = (msg) => {
    warns.push(msg)
  }
  app.mount(container)
  await nextTick()
  return warns
}

describe('VtDialog（默认皮肤）', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('默认关闭时不渲染', async () => {
    mountDialog()
    await nextTick()
    expect(getRoot()).toBeNull()
  })

  it('defaultOpen 打开后渲染内容与遮罩，并带 aria 角色', async () => {
    mountDialog({ defaultOpen: true })
    await nextTick()
    await flush()
    const content = getContent()
    expect(content).not.toBeNull()
    expect(content!.getAttribute('role')).toBe('dialog')
    expect(content!.getAttribute('aria-modal')).toBe('true')
    expect(content!.textContent).toContain('对话框内容')
    expect(document.body.querySelector('.vt-dialog__scrim')).not.toBeNull()
  })

  it('scrim=false 时不渲染遮罩', async () => {
    mountDialog({ defaultOpen: true, scrim: false })
    await nextTick()
    expect(document.body.querySelector('.vt-dialog__scrim')).toBeNull()
  })

  it('字符串 scrim 作为遮罩背景色', async () => {
    mountDialog({ defaultOpen: true, scrim: '#ff0000' })
    await nextTick()
    const scrim = document.body.querySelector<HTMLElement>('.vt-dialog__scrim')
    expect(scrim).not.toBeNull()
    expect(scrim!.style.background).toBe('#ff0000')
  })

  it('内容元素写入 width / max-width 尺寸', async () => {
    mountDialog({ defaultOpen: true, width: 400, maxWidth: '80%' })
    await nextTick()
    const content = getContent()!
    expect(content.style.width).toBe('400px')
    expect(content.style.maxWidth).toBe('80%')
  })

  it('scrollable / fullscreen 在根上打状态属性', async () => {
    mountDialog({ defaultOpen: true, scrollable: true, fullscreen: true })
    await nextTick()
    const root = getRoot()!
    expect(root.hasAttribute('data-scrollable')).toBe(true)
    expect(root.hasAttribute('data-fullscreen')).toBe(true)
  })

  it('z-index 写到根节点且不带长度单位', async () => {
    mountDialog({ defaultOpen: true, zIndex: 3000 })
    await nextTick()
    expect(getRoot()!.style.zIndex).toBe('3000')
  })

  it('非 prop 属性落在内容元素上（aria-label 命名对话框）', async () => {
    mountDialog({ defaultOpen: true, 'aria-label': '设置' })
    await nextTick()
    expect(getContent()!.getAttribute('aria-label')).toBe('设置')
    expect(getRoot()!.getAttribute('aria-label')).toBeNull()
  })

  it('Esc 关闭并 emit update:modelValue(false)', async () => {
    const wrapper = mountDialog({ defaultOpen: true })
    await nextTick()
    await flush()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(emittedOf(wrapper, 'update:modelValue')?.at(-1)).toEqual([false])
  })

  it('外点关闭并 emit click:outside；内点不关闭', async () => {
    const wrapper = mountDialog({ defaultOpen: true })
    await nextTick()
    await flush()

    getContent()!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(emittedOf(wrapper, 'update:modelValue')).toBeUndefined()
    expect(emittedOf(wrapper, 'click:outside')).toBeUndefined()

    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(emittedOf(wrapper, 'click:outside')?.at(-1)?.[0]).toBeInstanceOf(PointerEvent)
    expect(emittedOf(wrapper, 'update:modelValue')?.at(-1)).toEqual([false])
  })

  it('persistent 下 Esc / 外点不关闭，改为晃动提示', async () => {
    const wrapper = mountDialog({ defaultOpen: true, persistent: true })
    await nextTick()
    await flush()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(emittedOf(wrapper, 'update:modelValue')).toBeUndefined()
    expect(getRoot()!.hasAttribute('data-shake')).toBe(true)
  })

  it('点击 activator 插槽打开，再点一次关闭', async () => {
    const wrapper = mountDialog(
      {},
      {
        activator: ({ props, isActive }: { props: Record<string, unknown>; isActive: boolean }) =>
          h('button', { class: 'open-btn', type: 'button', ...props }, isActive ? 'active' : 'open')
      }
    )
    await nextTick()
    const btn = wrapper.find('.open-btn')
    expect(btn.attributes('aria-haspopup')).toBe('dialog')
    expect(btn.attributes('aria-expanded')).toBe('false')

    // 打开：pointerdown 落在触发器上不算外部，交给 click 切换
    btn.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await btn.trigger('click')
    await nextTick()
    await flush()
    expect(emittedOf(wrapper, 'update:modelValue')?.at(-1)).toEqual([true])
    expect(getRoot()!.getAttribute('data-state')).toBe('open')

    // 再点一次：不应先被外点关闭、再被 click 打开
    btn.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await btn.trigger('click')
    await nextTick()
    const events = emittedOf(wrapper, 'update:modelValue')!
    expect(events.at(-1)).toEqual([false])
    expect(events.filter((args) => args[0] === false)).toHaveLength(1)
  })

  it('受控：modelValue 为 true 才打开', async () => {
    const open = ref(false)
    const wrapper = mount(
      defineComponent({
        render: () =>
          h(
            VtDialog,
            { modelValue: open.value, 'onUpdate:modelValue': (v: boolean) => (open.value = v) },
            () => '受控内容'
          )
      }),
      { attachTo: document.body }
    )
    wrappers.push(wrapper)
    await nextTick()
    expect(getRoot()).toBeNull()
    open.value = true
    await nextTick()
    await flush()
    expect(getContent()!.textContent).toContain('受控内容')
  })

  it('关闭后焦点回到打开前的元素', async () => {
    const trigger = document.createElement('button')
    trigger.textContent = 'trigger'
    document.body.appendChild(trigger)
    trigger.focus()

    mountDialog({ defaultOpen: true })
    await nextTick()
    await flush()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(document.activeElement).toBe(trigger)
  })

  it('persistent 对话框被程序化关闭后焦点同样归还', async () => {
    const trigger = document.createElement('button')
    trigger.textContent = 'trigger'
    document.body.appendChild(trigger)
    trigger.focus()

    const open = ref(true)
    const wrapper = mount(
      defineComponent({
        render: () =>
          h(
            VtDialog,
            {
              modelValue: open.value,
              persistent: true,
              'onUpdate:modelValue': (v: boolean) => (open.value = v)
            },
            () => h('button', { class: 'inside', type: 'button' }, '里面')
          )
      }),
      { attachTo: document.body }
    )
    wrappers.push(wrapper)
    await nextTick()
    await flush()
    document.querySelector<HTMLElement>('.inside')!.focus()

    open.value = false
    await nextTick()
    expect(document.activeElement).toBe(trigger)
  })

  it('焦点逃出内容区时被拉回（Tab 首尾循环）', async () => {
    mountDialog(
      { defaultOpen: true },
      {
        default: () => [
          h('button', { class: 'first', type: 'button' }, '一'),
          h('button', { class: 'last', type: 'button' }, '二')
        ]
      }
    )
    await nextTick()
    await flush()
    const [first, last] = getContent()!.querySelectorAll<HTMLButtonElement>('button')

    const outside = document.createElement('button')
    document.body.appendChild(outside)

    // 焦点落到内容区之外（模拟 Tab 越过末尾）→ 拉回第一个
    last.focus()
    outside.focus()
    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: last }))
    expect(document.activeElement).toBe(first)

    // Shift+Tab 从第一个往前 → 回到最后一个
    first.focus()
    outside.focus()
    outside.dispatchEvent(new FocusEvent('focusin', { bubbles: true, relatedTarget: first }))
    expect(document.activeElement).toBe(last)
  })

  it('嵌套对话框：关内层不解除滚动锁，关外层才解除', async () => {
    const outer = mountDialog({ defaultOpen: true })
    await nextTick()
    await flush()
    const inner = mountDialog({ defaultOpen: true })
    await nextTick()
    await flush()
    expect(document.documentElement.classList.contains('vt-scroll-lock')).toBe(true)

    // 层栈只让最上层响应 Esc：先关内层，滚动锁必须保留（外层仍开着）
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(emittedOf(inner, 'update:modelValue')?.at(-1)).toEqual([false])
    expect(emittedOf(outer, 'update:modelValue')).toBeUndefined()
    expect(document.documentElement.classList.contains('vt-scroll-lock')).toBe(true)

    // 再关外层：最后一个持有者释放，滚动锁解除
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(emittedOf(outer, 'update:modelValue')?.at(-1)).toEqual([false])
    expect(document.documentElement.classList.contains('vt-scroll-lock')).toBe(false)
  })

  it('关闭时 emit after-leave 并卸载根节点', async () => {
    // 真实 <Transition>：test-utils 默认换成 stub，不会触发 after-enter / after-leave
    const onAfterLeave = vi.fn()
    const open = ref(true)
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtDialog,
              {
                modelValue: open.value,
                'onUpdate:modelValue': (v: boolean) => (open.value = v),
                onAfterLeave
              },
              () => '内容'
            )
        }
      }),
      { attachTo: document.body, global: { stubs: { transition: false } } }
    )
    wrappers.push(wrapper)
    await nextTick()
    open.value = false
    await new Promise((resolve) => setTimeout(resolve, 150))
    await nextTick()
    expect(onAfterLeave).toHaveBeenCalled()
    expect(getRoot()).toBeNull()
  })

  it('SSR：defaultOpen 在两端一致，hydrate 无 warning 且内容只渲染一份', async () => {
    const warns = await hydrate(() =>
      h(VtDialog, { defaultOpen: true, 'aria-label': '示例' }, () => '服务端内容')
    )
    expect(warns).toEqual([])
    expect(document.body.querySelectorAll('.vt-dialog__content')).toHaveLength(1)
  })

  it('无障碍：打开状态无 axe 违规', async () => {
    mountDialog({ defaultOpen: true, 'aria-label': '示例对话框' })
    await nextTick()
    await flush()
    const results = await axe(document.body, axeRules)
    expect(results).toHaveNoViolations()
  })
})
