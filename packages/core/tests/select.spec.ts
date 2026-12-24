import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { SelectContent, SelectItem, SelectRoot, SelectTrigger } from '../src'

const options = [
  { label: 'Apple', value: 'apple' },
  { label: 'Banana', value: 'banana', disabled: true },
  { label: 'Cherry', value: 'cherry' },
  { label: 'Date', value: 'date' }
]

function mountSelect(rootProps: Record<string, unknown> = {}) {
  const wrapper = mount(
    defineComponent({
      setup() {
        return () =>
          h(
            SelectRoot,
            { ...rootProps },
            {
              default: () => [
                h(
                  SelectTrigger,
                  { class: 'trigger', 'aria-label': 'Fruit' },
                  {
                    default: ({ value }: { value: string | string[] }) =>
                      h('span', { class: 'value' }, Array.isArray(value) ? value.join(', ') : value)
                  }
                ),
                h(
                  SelectContent,
                  { class: 'content' },
                  {
                    default: () =>
                      options.map((option) =>
                        h(
                          SelectItem,
                          {
                            key: option.value,
                            class: `item item-${option.value}`,
                            value: option.value,
                            textValue: option.label,
                            disabled: option.disabled
                          },
                          { default: () => option.label }
                        )
                      )
                  }
                )
              ]
            }
          )
      }
    }),
    { attachTo: document.body }
  )
  return wrapper
}

function getContent() {
  return document.body.querySelector('[role="listbox"]') as HTMLElement | null
}

function getTrigger(wrapper: VueWrapper) {
  return wrapper.find('[role="combobox"]')
}

describe('Select（无头，WAI-ARIA APG Select-Only Combobox）', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('初始关闭：aria 状态完整，未展开时不挂 listbox', () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    expect(trigger.attributes('aria-haspopup')).toBe('listbox')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-controls')).toBeUndefined()
    expect(trigger.attributes('data-state')).toBe('closed')
    expect(trigger.attributes('data-placeholder')).toBeDefined()
    expect(getContent()).toBeNull()
    wrapper.unmount()
  })

  it('点击展开：aria-controls 指向 listbox，默认高亮第一项，关闭后清理', async () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    await trigger.trigger('click')
    await nextTick()

    expect(trigger.attributes('aria-expanded')).toBe('true')
    const content = getContent()
    expect(content).not.toBeNull()
    expect(content!.id).toBe(trigger.attributes('aria-controls'))
    expect(content!.getAttribute('aria-labelledby')).toBe(trigger.attributes('id'))

    const optionsEls = Array.from(content!.querySelectorAll('[role="option"]'))
    expect(optionsEls).toHaveLength(4)
    const first = optionsEls[0]
    expect(first.getAttribute('data-vt-part')).toBe('select-item')
    expect(trigger.attributes('aria-activedescendant')).toBe(first.id)
    expect(first.hasAttribute('data-highlighted')).toBe(true)
    wrapper.unmount()
  })

  it('方向键跳过 disabled 并循环；Home / End 到首尾', async () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()

    const content = getContent()!
    const active = () => trigger.attributes('aria-activedescendant')
    const el = (value: string) => content.querySelector(`.item-${value}`) as HTMLElement

    expect(active()).toBe(el('apple').id)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(active()).toBe(el('cherry').id) // 跳过 disabled 的 banana
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(active()).toBe(el('date').id)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(active()).toBe(el('apple').id) // 循环
    await trigger.trigger('keydown', { key: 'ArrowUp' })
    expect(active()).toBe(el('date').id) // 反向循环
    await trigger.trigger('keydown', { key: 'Home' })
    expect(active()).toBe(el('apple').id)
    await trigger.trigger('keydown', { key: 'End' })
    expect(active()).toBe(el('date').id)
    wrapper.unmount()
  })

  it('Enter 选中高亮项：emit、非受控值更新、关闭浮层', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountSelect({ 'onUpdate:modelValue': onUpdate })
    const trigger = getTrigger(wrapper)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    await trigger.trigger('keydown', { key: 'ArrowDown' }) // cherry
    await trigger.trigger('keydown', { key: 'Enter' })
    await nextTick()

    expect(onUpdate).toHaveBeenCalledWith('cherry')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(getContent()).toBeNull()
    expect(wrapper.find('.value').text()).toBe('cherry') // 非受控：内部值已更新
    expect(trigger.attributes('data-placeholder')).toBeUndefined()
    wrapper.unmount()
  })

  it('鼠标点击选项选中并关闭', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountSelect({ 'onUpdate:modelValue': onUpdate })
    const trigger = getTrigger(wrapper)
    await trigger.trigger('click')
    await nextTick()
    const content = getContent()!
    const date = content.querySelector('.item-date') as HTMLElement
    date.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    expect(onUpdate).toHaveBeenCalledWith('date')
    expect(getContent()).toBeNull()
    wrapper.unmount()
  })

  it('选项的 mousedown 阻止默认行为：点选项时输入框不失焦（与 Vuetify 一致）', async () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    await trigger.trigger('click')
    await nextTick()
    const content = getContent()!
    const date = content.querySelector('.item-date') as HTMLElement
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    date.dispatchEvent(event)

    expect(event.defaultPrevented).toBe(true)
    wrapper.unmount()
  })

  it('Escape 关闭并归还焦点；点击外部关闭', async () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    const triggerEl = trigger.element as HTMLElement
    triggerEl.focus()

    await trigger.trigger('click')
    await nextTick()
    expect(getContent()).not.toBeNull()

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(getContent()).toBeNull()
    expect(document.activeElement).toBe(triggerEl)

    await trigger.trigger('click')
    await nextTick()
    expect(getContent()).not.toBeNull()
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(getContent()).toBeNull()
    wrapper.unmount()
  })

  it('点在 trigger 上：由 trigger 自己切换，不会被点外逻辑抢先关闭再打开', async () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    await trigger.trigger('click')
    await nextTick()
    expect(getContent()).not.toBeNull()

    ;(trigger.element as HTMLElement).dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(getContent()).not.toBeNull() // pointerdown 落在 trigger 上，不算外部
    await trigger.trigger('click')
    await nextTick()
    expect(getContent()).toBeNull()
    wrapper.unmount()
  })

  it('typeahead：展开时按键高亮匹配项；关闭时输入直接打开并定位', async () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    const content = getContent()!
    await trigger.trigger('keydown', { key: 'd' })
    expect(trigger.attributes('aria-activedescendant')).toBe(
      (content.querySelector('.item-date') as HTMLElement).id
    )
    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()

    await trigger.trigger('keydown', { key: 'c' })
    await nextTick()
    const reopened = getContent()!
    expect(reopened).not.toBeNull()
    expect(trigger.attributes('aria-activedescendant')).toBe(
      (reopened.querySelector('.item-cherry') as HTMLElement).id
    )
    wrapper.unmount()
  })

  it('自定义 defaultValue：展开时高亮当前选中项', async () => {
    const wrapper = mountSelect({ defaultValue: 'date' })
    const trigger = getTrigger(wrapper)
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    const content = getContent()!
    expect(trigger.attributes('aria-activedescendant')).toBe(
      (content.querySelector('.item-date') as HTMLElement).id
    )
    wrapper.unmount()
  })

  it('选项 disabled 运行时变化：导航立即跳过', async () => {
    const disabled = reactive({ apple: false })
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              SelectRoot,
              {},
              {
                default: () => [
                  h(SelectTrigger, { class: 'trigger', 'aria-label': 'Fruit' }),
                  h(
                    SelectContent,
                    {},
                    {
                      default: () => [
                        h(
                          SelectItem,
                          {
                            class: 'item-a',
                            value: 'a',
                            textValue: 'Apple',
                            disabled: disabled.apple
                          },
                          { default: () => 'Apple' }
                        ),
                        h(
                          SelectItem,
                          { class: 'item-b', value: 'b', textValue: 'Banana' },
                          { default: () => 'Banana' }
                        )
                      ]
                    }
                  )
                ]
              }
            )
        }
      }),
      { attachTo: document.body }
    )
    const trigger = wrapper.find('[role="combobox"]')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    // 浮层 Teleport 到 body，VTU 的 wrapper.find 不穿透 Teleport，统一从 document 查询
    const content = getContent()!
    expect(trigger.attributes('aria-activedescendant')).toBe(
      (content.querySelector('.item-a') as HTMLElement).id
    )

    disabled.apple = true
    await nextTick()
    // 当前高亮变成 disabled 后，下一次方向键移动会跳过它
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(trigger.attributes('aria-activedescendant')).toBe(
      (content.querySelector('.item-b') as HTMLElement).id
    )
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    expect(trigger.attributes('aria-activedescendant')).toBe(
      (content.querySelector('.item-b') as HTMLElement).id
    ) // 唯一可用项仍是它
    wrapper.unmount()
  })

  it('表单集成：name 渲染隐藏 input，选中后 value 更新', async () => {
    const wrapper = mountSelect({ name: 'fruit' })
    const input = wrapper.find('input[type="hidden"]')
    expect(input.exists()).toBe(true)
    expect(input.attributes('name')).toBe('fruit')
    expect((input.element as HTMLInputElement).value).toBe('')

    const trigger = getTrigger(wrapper)
    await trigger.trigger('click')
    await nextTick()
    const item = getContent()!.querySelector('.item-date') as HTMLElement
    item.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect((input.element as HTMLInputElement).value).toBe('date')
    wrapper.unmount()
  })

  it('axe：展开状态无违规', async () => {
    const wrapper = mountSelect()
    const trigger = getTrigger(wrapper)
    await trigger.trigger('click')
    await nextTick()
    const content = getContent()!
    expect(await axe(content)).toHaveNoViolations()
    expect(await axe(wrapper.element)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('多选切换选中项并保持菜单打开，表单按重复 name 提交', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountSelect({
      multiple: true,
      defaultValue: ['apple'],
      name: 'fruit',
      'onUpdate:modelValue': onUpdate
    })
    const trigger = getTrigger(wrapper)
    await trigger.trigger('click')
    await nextTick()

    const content = getContent()!
    expect(content.getAttribute('aria-multiselectable')).toBe('true')
    const cherry = content.querySelector('.item-cherry') as HTMLElement
    cherry.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    expect(onUpdate).toHaveBeenLastCalledWith(['apple', 'cherry'])
    expect(getContent()).not.toBeNull()
    expect(content.querySelector('.item-apple')?.getAttribute('aria-selected')).toBe('true')
    expect(cherry.getAttribute('aria-selected')).toBe('true')
    expect(
      wrapper
        .findAll('input[name="fruit"]')
        .map((input) => (input.element as HTMLInputElement).value)
    ).toEqual(['apple', 'cherry'])
    wrapper.unmount()
  })
})
