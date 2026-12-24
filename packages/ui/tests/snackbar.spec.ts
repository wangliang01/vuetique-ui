import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtSnackbar } from '../src'

const axeRules = { rules: { region: { enabled: false } } }

const wrappers: VueWrapper[] = []

async function flush(): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>()
  setTimeout(resolve, 0)
  await promise
}

function mountSnackbar(
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = {}
): VueWrapper {
  const wrapper = mount(
    defineComponent({
      setup() {
        return () => h(VtSnackbar, props, { default: () => '提示内容', ...slots })
      }
    }),
    { attachTo: document.body }
  )
  wrappers.push(wrapper)
  return wrapper
}

const getWrapper = () => document.body.querySelector<HTMLElement>('.vt-snackbar__wrapper')
const getRoot = () => document.body.querySelector<HTMLElement>('.vt-snackbar')
const emittedOf = (wrapper: VueWrapper) => wrapper.findComponent(VtSnackbar).emitted()

describe('VtSnackbar（默认皮肤）', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''
    vi.useRealTimers()
  })

  it('默认关闭时不渲染', async () => {
    mountSnackbar()
    await nextTick()
    expect(getRoot()).toBeNull()
  })

  it('defaultOpen 渲染内容、状态与位置', async () => {
    mountSnackbar({ defaultOpen: true })
    await nextTick()
    expect(getWrapper()!.textContent).toContain('提示内容')
    expect(getRoot()!.getAttribute('data-state')).toBe('open')
    expect(getRoot()!.getAttribute('data-location')).toBe('bottom')
  })

  it('正文容器带 role=status 与 aria-live=polite', async () => {
    mountSnackbar({ defaultOpen: true })
    await nextTick()
    const content = document.body.querySelector('.vt-snackbar__content')!
    expect(content.getAttribute('role')).toBe('status')
    expect(content.getAttribute('aria-live')).toBe('polite')
  })

  it('location 写在根节点 data-location 上', async () => {
    mountSnackbar({ defaultOpen: true, location: 'top end' })
    await nextTick()
    expect(getRoot()!.getAttribute('data-location')).toBe('top end')
  })

  it('multi-line / vertical 打状态属性', async () => {
    mountSnackbar({ defaultOpen: true, multiLine: true, vertical: true })
    await nextTick()
    // vertical 优先：multi-line 不再生效（对齐 Vuetify）
    expect(getRoot()!.hasAttribute('data-vertical')).toBe(true)
    expect(getRoot()!.hasAttribute('data-multi-line')).toBe(false)
  })

  it('语义色写到包装层 data-color；自定义色内联为背景', async () => {
    mountSnackbar({ defaultOpen: true, color: 'success' })
    await nextTick()
    expect(getWrapper()!.getAttribute('data-color')).toBe('success')

    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''

    mountSnackbar({ defaultOpen: true, color: '#123456' })
    await nextTick()
    expect(getWrapper()!.style.backgroundColor).not.toBe('')
    expect(getWrapper()!.getAttribute('data-color')).toBeNull()
  })

  it('timeout 到点自动隐藏并 emit update:modelValue(false)', async () => {
    const wrapper = mountSnackbar({ defaultOpen: true, timeout: 1000 })
    await nextTick()
    expect(getWrapper()).not.toBeNull()
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(emittedOf(wrapper)['update:modelValue']?.at(-1)).toEqual([false])
  })

  it('timeout=-1 常驻不自动隐藏', async () => {
    const wrapper = mountSnackbar({ defaultOpen: true, timeout: -1 })
    await nextTick()
    vi.advanceTimersByTime(10_000)
    await nextTick()
    expect(emittedOf(wrapper)['update:modelValue']).toBeUndefined()
  })

  it('悬停暂停计时，移出后继续', async () => {
    const wrapper = mountSnackbar({ defaultOpen: true, timeout: 1000 })
    await nextTick()
    const el = getWrapper()!
    el.dispatchEvent(new PointerEvent('pointerenter'))
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(emittedOf(wrapper)['update:modelValue']).toBeUndefined()

    el.dispatchEvent(new PointerEvent('pointerleave'))
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(emittedOf(wrapper)['update:modelValue']?.at(-1)).toEqual([false])
  })

  it('timer 渲染进度条并按 timeout 颜色', async () => {
    mountSnackbar({ defaultOpen: true, timer: true })
    await nextTick()
    const timer = document.body.querySelector('.vt-snackbar__timer')!
    expect(timer).not.toBeNull()
    expect(timer.getAttribute('data-color')).toBe('info')

    wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
    document.body.innerHTML = ''

    mountSnackbar({ defaultOpen: true, timer: 'warning' })
    await nextTick()
    expect(document.body.querySelector('.vt-snackbar__timer')!.getAttribute('data-color')).toBe(
      'warning'
    )
  })

  it('text 属性作为正文；actions 插槽渲染操作区', async () => {
    mountSnackbar(
      { defaultOpen: true, text: '已保存' },
      {
        actions: ({ close }: { close: () => void }) =>
          h('button', { class: 'close-btn', type: 'button', onClick: close }, '关闭')
      }
    )
    await nextTick()
    expect(document.body.querySelector('.vt-snackbar__content')!.textContent).toContain('已保存')
    const btn = document.body.querySelector<HTMLButtonElement>('.close-btn')!
    btn.click()
    await nextTick()
    expect(emittedOf(wrappers[0])['update:modelValue']?.at(-1)).toEqual([false])
  })

  it('Vuetify 过渡名映射到 vt-*；false 关闭过渡', async () => {
    const TransitionProbe = defineComponent({
      props: { name: { type: String, default: undefined } },
      setup(props, { slots }) {
        return () => h('div', { class: 'probe', 'data-name': props.name }, slots.default?.())
      }
    })
    const mountWith = (transition: unknown) => {
      const wrapper = mount(
        defineComponent({
          setup() {
            return () => h(VtSnackbar, { defaultOpen: true, transition }, () => '内容')
          }
        }),
        { attachTo: document.body, global: { stubs: { transition: TransitionProbe } } }
      )
      wrappers.push(wrapper)
      return wrapper
    }

    const probes = () =>
      [...document.body.querySelectorAll<HTMLElement>('.probe')].map((el) => el.dataset.name)

    mountWith('v-snackbar-transition')
    await nextTick()
    expect(probes().at(-1)).toBe('vt-snackbar-transition')

    mountWith('fade-transition')
    await nextTick()
    expect(probes().at(-1)).toBe('vt-fade-transition')

    mountWith(false)
    await nextTick()
    expect(probes().at(-1)).toBeUndefined()
  })

  it('关闭时 emit after-leave 并卸载根节点（真实过渡）', async () => {
    vi.useRealTimers()
    const onAfterLeave = vi.fn()
    const open = ref(true)
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtSnackbar,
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
    await new Promise((resolve) => setTimeout(resolve, 200))
    await nextTick()
    expect(onAfterLeave).toHaveBeenCalled()
    expect(getRoot()).toBeNull()
  })

  it('无障碍：打开状态无 axe 违规', async () => {
    vi.useRealTimers()
    mountSnackbar({ defaultOpen: true })
    await nextTick()
    const results = await axe(document.body, axeRules)
    expect(results).toHaveNoViolations()
  })
})
