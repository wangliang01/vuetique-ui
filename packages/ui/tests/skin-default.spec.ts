import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { SelectItem, VtConfigProvider } from '@vuetique/core'
import { VtForm, VtFormField, VtSelect, VtSwitch } from '../src'

const items = [
  { name: '华东 (上海)', code: 'east' },
  { name: '华北 (北京)', code: 'north' },
  { name: '禁用项', code: 'disabled', disabled: true }
]

describe('VtSwitch（默认皮肤）', () => {
  it('density / color / inset 钩子，thumb 与 label 可访问', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtSwitch, {
      props: {
        density: 'compact',
        color: 'danger',
        inset: true,
        label: '开关',
        'onUpdate:modelValue': onUpdate
      },
      slots: {
        thumb: () => h('span', { class: 'thumb-inner' }, 'T')
      }
    })

    const root = wrapper.find('.vt-switch')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-color')).toBe('danger')
    expect(root.attributes('data-inset')).toBeDefined()
    expect(wrapper.find('.vt-switch__thumb').attributes('data-state')).toBe('unchecked')

    const label = wrapper.find('.vt-switch__label')
    expect(label.exists()).toBe(true)
    expect(label.text()).toBe('开关')
    expect(root.attributes('aria-labelledby')).toBe(label.attributes('id'))

    expect(wrapper.find('.vt-switch__thumb .thumb-inner').exists()).toBe(true)

    await root.trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(true)
    expect(root.attributes('data-state')).toBe('checked')
    expect(wrapper.find('.vt-switch__thumb').attributes('data-state')).toBe('checked')
  })

  it('label 与 root 通过 for/id 关联；外部 aria-labelledby / aria-label 不被覆盖', async () => {
    const wrapper = mount(VtSwitch, { props: { label: '开关' } })
    const root = wrapper.find('.vt-switch')
    const label = wrapper.find('.vt-switch__label')

    expect(label.element.tagName).toBe('LABEL')
    expect(label.attributes('for')).toBe(root.attributes('id'))
    expect(root.attributes('aria-labelledby')).toBe(label.attributes('id'))
    wrapper.unmount()

    const custom = mount(VtSwitch, {
      props: { 'aria-labelledby': 'external-label' }
    })
    expect(custom.find('.vt-switch').attributes('aria-labelledby')).toBe('external-label')
    custom.unmount()

    const ariaLabel = mount(VtSwitch, {
      props: { label: '开关', 'aria-label': '外部名称' }
    })
    expect(ariaLabel.find('.vt-switch').attributes('aria-label')).toBe('外部名称')
    expect(ariaLabel.find('.vt-switch').attributes('aria-labelledby')).toBeUndefined()
    ariaLabel.unmount()
  })

  it('对象 trueValue / falseValue 按值比较而非引用，仍可进入 checked 态', async () => {
    const onUpdate = vi.fn()
    const trueObject = { id: 1 }
    const falseObject = { id: 0 }
    const wrapper = mount(VtSwitch, {
      props: {
        modelValue: falseObject,
        trueValue: trueObject,
        falseValue: falseObject,
        'onUpdate:modelValue': onUpdate
      }
    })

    const root = wrapper.find('.vt-switch')
    expect(root.attributes('data-state')).toBe('unchecked')

    await root.trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(trueObject)
    expect(root.attributes('data-state')).toBe('unchecked')

    await wrapper.setProps({ modelValue: trueObject })
    expect(root.attributes('data-state')).toBe('checked')
  })

  it('trueValue / falseValue 驱动模型值；受控更新等待父级回写', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtSwitch, {
      props: {
        modelValue: 'off',
        value: 'on',
        falseValue: 'off',
        label: '开关',
        'onUpdate:modelValue': onUpdate
      }
    })

    const root = wrapper.find('.vt-switch')
    expect(root.attributes('data-state')).toBe('unchecked')

    await root.trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('on')
    expect(root.attributes('data-state')).toBe('unchecked')

    await wrapper.setProps({ modelValue: 'on' })
    expect(root.attributes('data-state')).toBe('checked')
  })

  it('disabled 阻止切换，且透传 disabled / aria-disabled', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtSwitch, {
      props: { modelValue: false, disabled: true, label: '开关', 'onUpdate:modelValue': onUpdate }
    })
    const root = wrapper.find('.vt-switch')

    await root.trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
    expect(root.attributes('data-disabled')).toBeDefined()
    expect(root.attributes('disabled')).toBeDefined()
  })

  it('name + value（trueValue 简写）提交原生表单；非选中不提交', async () => {
    const wrapper = mount(VtSwitch, {
      props: {
        name: 'notify',
        value: 'yes',
        modelValue: 'yes',
        label: '接收更新邮件'
      },
      attachTo: document.body
    })

    const form = document.createElement('form')
    form.append(wrapper.element)

    expect(new FormData(form).get('notify')).toBe('yes')

    await wrapper.setProps({ modelValue: 'no' })
    await nextTick()
    expect(new FormData(form).get('notify')).toBe(null)

    wrapper.unmount()
  })
})

describe('VtSelect（默认皮肤）', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('使用 item-title / item-value 映射数据，选择后回显标题并提交原始值', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtSelect, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'code',
        name: 'region',
        'aria-label': '选择区域',
        'onUpdate:modelValue': onUpdate
      },
      attachTo: document.body
    })
    const trigger = wrapper.find('[role="combobox"]')
    expect(trigger.classes()).toContain('vt-select-trigger')
    expect(trigger.attributes('aria-label')).toBe('选择区域')
    expect(trigger.attributes('aria-haspopup')).toBe('listbox')
    expect(trigger.attributes('data-size')).toBe('md')
    expect(wrapper.find('.vt-select-value').text()).toBe('请选择')
    expect(trigger.attributes('data-placeholder')).toBeDefined()

    await trigger.trigger('click')
    await nextTick()
    const content = document.body.querySelector('.vt-select-content') as HTMLElement
    expect(content).not.toBeNull()
    expect(content.querySelectorAll('.vt-select-item')).toHaveLength(3)
    expect(content.querySelector('.vt-select-item')!.getAttribute('data-vt-part')).toBe(
      'select-item'
    )

    const north = content.querySelectorAll('.vt-select-item')[1] as HTMLElement
    north.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    expect(onUpdate).toHaveBeenCalledWith('north')
    expect(wrapper.find('.vt-select-value').text()).toBe('华北 (北京)')
    expect((wrapper.find('input[name="region"]').element as HTMLInputElement).value).toBe('north')
    wrapper.unmount()
  })

  it('多选保留菜单打开状态、chips 与多个原生表单值；清空后提交空数组', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtSelect, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'code',
        defaultValue: ['east'],
        multiple: true,
        chips: true,
        clearable: true,
        name: 'region',
        'aria-label': '选择多个区域',
        'onUpdate:modelValue': onUpdate
      },
      attachTo: document.body
    })

    const trigger = wrapper.find('[role="combobox"]')
    expect(wrapper.findAll('.vt-chip')).toHaveLength(1)
    await trigger.trigger('click')
    await nextTick()
    const content = document.body.querySelector('.vt-select-content') as HTMLElement
    const north = content.querySelectorAll('[role="option"]')[1] as HTMLElement
    north.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    expect(onUpdate).toHaveBeenLastCalledWith(['east', 'north'])
    expect(content.isConnected).toBe(true)
    expect(north.getAttribute('aria-selected')).toBe('true')
    expect(wrapper.findAll('.vt-chip')).toHaveLength(2)
    expect(
      wrapper
        .findAll('input[name="region"]')
        .map((input) => (input.element as HTMLInputElement).value)
    ).toEqual(['east', 'north'])

    await wrapper.find('.vt-select__clear').trigger('click')
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith([])
    expect(wrapper.findAll('.vt-chip')).toHaveLength(0)
    expect(wrapper.find('.vt-select-value').text()).toBe('请选择')
    wrapper.unmount()
  })

  it('menu-props 可覆盖菜单高度与类名；menu 插槽可以使用核心 SelectItem', async () => {
    const wrapper = mount(VtSelect, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'code',
        menuProps: { maxHeight: 240, class: 'custom-menu' },
        'aria-label': '选择区域'
      },
      slots: {
        menu: ({
          items: slotItems
        }: {
          items: Array<{ key: string; title: string; disabled: boolean }>
        }) =>
          slotItems.map((item) =>
            h(
              SelectItem,
              {
                key: item.key,
                value: item.key,
                textValue: item.title,
                disabled: item.disabled,
                class: 'custom-option'
              },
              { default: () => item.title }
            )
          )
      },
      attachTo: document.body
    })
    await wrapper.find('[role="combobox"]').trigger('click')
    await nextTick()
    const content = document.body.querySelector('.vt-select-content') as HTMLElement
    expect(content.classList.contains('custom-menu')).toBe(true)
    expect(content.style.maxHeight).toBe('240px')
    expect(content.querySelectorAll('.custom-option')).toHaveLength(3)
    wrapper.unmount()
  })

  it('VtConfigProvider 局部覆盖 locale 占位文案', () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtConfigProvider,
              { locale: { selectPlaceholder: 'Pick a region' } },
              {
                default: () => h(VtSelect, { items, itemTitle: 'name', itemValue: 'code' })
              }
            )
        }
      })
    )
    expect(wrapper.find('.vt-select-value').text()).toBe('Pick a region')
    wrapper.unmount()
  })

  it('VtFormField 自动关联 label / required，并由 VtForm 展示 rules 错误', async () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(VtForm, null, {
              default: () =>
                h(
                  VtFormField,
                  { label: '部署区域', required: true },
                  {
                    default: () =>
                      h(VtSelect, {
                        items,
                        itemTitle: 'name',
                        itemValue: 'code',
                        rules: [(value: unknown) => Boolean(value) || '请选择区域']
                      })
                  }
                )
            })
        }
      })
    )

    const trigger = wrapper.find('[role="combobox"]')
    const label = wrapper.find('label')
    expect(trigger.attributes('id')).toBe(label.attributes('for'))
    expect(trigger.attributes('aria-labelledby')).toBe(label.attributes('id'))
    expect(trigger.attributes('aria-required')).toBe('true')

    const form = wrapper.findComponent(VtForm).vm as unknown as {
      validate: () => Promise<{ valid: boolean }>
    }
    const result = await form.validate()
    await nextTick()
    expect(result.valid).toBe(false)
    expect(trigger.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.vt-field__error').text()).toBe('请选择区域')
    expect(trigger.attributes('aria-describedby')).toContain(
      wrapper.find('.vt-field__error').attributes('id')
    )
    wrapper.unmount()
  })
})
