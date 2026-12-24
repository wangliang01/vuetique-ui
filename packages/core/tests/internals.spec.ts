import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useControllableState } from '../src/internal/useControllableState'
import { useCollection } from '../src/internal/Collection'
import { useDismissableLayer } from '../src/internal/useDismissableLayer'
import { getFocusableElements } from '../src/internal/focus'
import { lockScroll } from '../src/internal/scrollLock'
import Primitive from '../src/internal/Primitive.vue'

describe('useControllableState', () => {
  it('非受控：内部维护状态并回调 onChange', () => {
    const onChange = vi.fn()
    let state!: ReturnType<typeof useControllableState<boolean>>
    mount(
      defineComponent({
        setup() {
          state = useControllableState<boolean>({
            prop: () => undefined,
            defaultProp: false,
            onChange
          })
          return () => h('div')
        }
      })
    )
    expect(state[0].value).toBe(false)
    state[1](true)
    expect(state[0].value).toBe(true)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('受控：以 prop 为准，setValue 只触发 onChange 不改值', async () => {
    const onChange = vi.fn()
    const prop = ref(false)
    let state!: ReturnType<typeof useControllableState<boolean>>
    mount(
      defineComponent({
        setup() {
          state = useControllableState<boolean>({
            prop: () => prop.value,
            defaultProp: false,
            onChange
          })
          return () => h('div')
        }
      })
    )
    state[1](true)
    expect(onChange).toHaveBeenCalledWith(true)
    expect(state[0].value).toBe(false) // prop 没变，值就不变
    prop.value = true
    await nextTick()
    expect(state[0].value).toBe(true)
  })
})

describe('useCollection', () => {
  it('注册 / 注销 / 按 id 查找，getter 反映最新值', () => {
    const collection = useCollection()
    let disabled = false
    const unregisterA = collection.register({
      id: 'a',
      getValue: () => 'apple',
      getTextValue: () => 'apple',
      getDisabled: () => disabled,
      getElement: () => null
    })
    collection.register({
      id: 'b',
      getValue: () => 'banana',
      getTextValue: () => 'banana',
      getDisabled: () => false,
      getElement: () => null
    })

    expect(collection.items.value.map((i) => i.id)).toEqual(['a', 'b'])
    expect(collection.find('a')?.getDisabled()).toBe(false)
    disabled = true
    expect(collection.find('a')?.getDisabled()).toBe(true) // 运行时变化无需重新注册

    unregisterA()
    expect(collection.items.value.map((i) => i.id)).toEqual(['b'])
    expect(collection.find('a')).toBeUndefined()
  })
})

describe('Primitive asChild', () => {
  it('把 class / data-* / 事件合并到唯一子元素，两边事件都执行', async () => {
    const childClick = vi.fn()
    const ownClick = vi.fn()
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              Primitive,
              { asChild: true, class: 'from-primitive', 'data-x': '1', onClick: ownClick },
              { default: () => h('button', { class: 'from-child', onClick: childClick }, 'go') }
            )
        }
      })
    )
    const button = wrapper.find('button')
    expect(button.classes()).toEqual(expect.arrayContaining(['from-child', 'from-primitive']))
    expect(button.attributes('data-x')).toBe('1')
    expect(wrapper.element.tagName).toBe('BUTTON')
    await button.trigger('click')
    expect(childClick).toHaveBeenCalledTimes(1)
    expect(ownClick).toHaveBeenCalledTimes(1)
  })
})

describe('useDismissableLayer', () => {
  function makeLayer(onDismiss: (reason: string) => void) {
    return defineComponent({
      setup() {
        const content = ref<HTMLElement | null>(null)
        useDismissableLayer({ content, onDismiss: (reason) => onDismiss(reason) })
        return () => h('div', { ref: content, class: 'layer-content' })
      }
    })
  }

  it('Escape / pointerdown 只作用于最上层；卸载后下一层接管', async () => {
    const first = vi.fn()
    const second = vi.fn()
    const wrapperA = mount(makeLayer(first), { attachTo: document.body })
    const wrapperB = mount(makeLayer(second), { attachTo: document.body })

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(second).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledWith('escape')
    expect(first).not.toHaveBeenCalled()

    wrapperB.unmount()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(first).toHaveBeenCalledTimes(1)

    // 点在 content 内部不算外部
    wrapperA
      .find('.layer-content')
      .element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(first).toHaveBeenCalledTimes(1)
    // 点在外面才关闭
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    expect(first).toHaveBeenCalledTimes(2)
    expect(first).toHaveBeenLastCalledWith('pointerdown')

    wrapperA.unmount()
  })
})

describe('focus 工具', () => {
  it('getFocusableElements 跳过 disabled / aria-hidden / [hidden]', () => {
    const root = document.createElement('div')
    root.innerHTML = [
      '<button id="a"></button>',
      '<button id="b" disabled></button>',
      '<button id="c" aria-hidden="true"></button>',
      '<div hidden><button id="d"></button></div>',
      '<input id="e" type="hidden">',
      '<a id="f" href="/x"></a>',
      '<div id="g" tabindex="-1"></div>',
      '<div id="h" tabindex="0"></div>'
    ].join('')
    expect(getFocusableElements(root).map((el) => el.id)).toEqual(['a', 'f', 'h'])
  })
})

describe('lockScroll', () => {
  it('多个持有者只锁一次，最后一个释放才解锁', () => {
    const html = document.documentElement
    html.classList.remove('vt-scroll-lock')

    const releaseA = lockScroll()
    const releaseB = lockScroll()
    expect(html.classList.contains('vt-scroll-lock')).toBe(true)

    releaseA()
    releaseA() // 重复释放安全
    expect(html.classList.contains('vt-scroll-lock')).toBe(true)

    releaseB()
    expect(html.classList.contains('vt-scroll-lock')).toBe(false)
  })
})
