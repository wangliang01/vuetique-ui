import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { BtnToggleKey, BtnToggleRoot, useGroupItem } from '../src'

const GroupItemStub = defineComponent({
  name: 'GroupItemStub',
  props: {
    value: { type: null, default: undefined },
    disabled: Boolean
  },
  setup(props) {
    const item = useGroupItem(props, BtnToggleKey)
    return () =>
      h(
        'button',
        {
          type: 'button',
          'data-testid': 'item',
          'data-id': item.id,
          'data-selected': item.isSelected.value ? '' : undefined,
          'data-disabled': item.disabled.value ? '' : undefined,
          'aria-pressed': item.isSelected.value,
          disabled: item.disabled.value,
          onClick: () => {
            if (!item.disabled.value) item.toggle()
          }
        },
        props.value == null ? 'index' : String(props.value)
      )
  }
})

function renderToggle(
  props: Record<string, unknown> = {},
  values: Array<{ value?: unknown; disabled?: boolean }> = [
    { value: 'a' },
    { value: 'b' },
    { value: 'c' }
  ]
) {
  return mount(BtnToggleRoot, {
    props: { 'aria-label': '视图', ...props },
    slots: {
      default: () => values.map((value) => h(GroupItemStub, { key: String(value.value), ...value }))
    }
  })
}

const selectedTexts = (wrapper: ReturnType<typeof renderToggle>) =>
  wrapper
    .findAll('[data-testid="item"]')
    .filter((item) => item.attributes('data-selected') !== undefined)
    .map((item) => item.text())

describe('BtnToggleRoot + useGroupItem（无头分组）', () => {
  it('输出 group 语义与 data-* 钩子，默认非受控、未选中', () => {
    const wrapper = renderToggle()
    const root = wrapper.find('[data-vt-part="btn-toggle"]')
    expect(root.attributes('role')).toBe('group')
    expect(root.attributes('aria-label')).toBe('视图')
    expect(root.attributes('data-multiple')).toBeUndefined()
    expect(root.attributes('data-mandatory')).toBeUndefined()
    expect(root.attributes('data-disabled')).toBeUndefined()
    expect(wrapper.findAll('[data-testid="item"]')).toHaveLength(3)
    expect(selectedTexts(wrapper)).toEqual([])
    expect(wrapper.findAll('[data-testid="item"]')[0].attributes('aria-pressed')).toBe('false')
  })

  it('单选：点击选中，点击其他项切换；非 mandatory 时再点已选中项可取消', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderToggle({ 'onUpdate:modelValue': onUpdate })
    const items = wrapper.findAll('[data-testid="item"]')

    await items[0].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('a')
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['a'])

    await wrapper.findAll('[data-testid="item"]')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('b')
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['b'])

    await wrapper.findAll('[data-testid="item"]')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(undefined)
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual([])
  })

  it('mandatory 单选：已选中项再次点击不取消，也不触发 update', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderToggle({
      mandatory: true,
      defaultValue: 'a',
      'onUpdate:modelValue': onUpdate
    })
    expect(selectedTexts(wrapper)).toEqual(['a'])
    await wrapper.findAll('[data-testid="item"]')[0].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
    expect(selectedTexts(wrapper)).toEqual(['a'])
  })

  it('mandatory="force"：挂载时自动选中第一个非禁用项', async () => {
    const wrapper = renderToggle({ mandatory: 'force' }, [
      { value: 'a', disabled: true },
      { value: 'b' },
      { value: 'c' }
    ])
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['b'])
  })

  it('multiple：切换数组值；mandatory 不能移除最后一项，max 限制上限', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderToggle({
      multiple: true,
      mandatory: true,
      max: 2,
      'onUpdate:modelValue': onUpdate
    })
    const items = wrapper.findAll('[data-testid="item"]')
    expect(wrapper.find('[data-vt-part="btn-toggle"]').attributes('data-multiple')).toBe('')
    expect(wrapper.find('[data-vt-part="btn-toggle"]').attributes('data-mandatory')).toBe('')

    await items[0].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['a'])
    await items[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['a', 'b'])
    await items[2].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['a', 'b'])
    await items[0].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['b'])
    await items[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['b'])
  })

  it('受控：点击只 emit，不直接改 UI；父级回传后状态更新', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderToggle({ modelValue: 'a', 'onUpdate:modelValue': onUpdate })
    expect(selectedTexts(wrapper)).toEqual(['a'])
    await wrapper.findAll('[data-testid="item"]')[1].trigger('click')
    expect(onUpdate).toHaveBeenCalledWith('b')
    expect(selectedTexts(wrapper)).toEqual(['a'])

    await wrapper.setProps({ modelValue: 'b' })
    expect(selectedTexts(wrapper)).toEqual(['b'])
  })

  it('未传 value 的项以索引作为值（DemoButtonGroup / 图表切换器）', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderToggle({ defaultValue: 1, 'onUpdate:modelValue': onUpdate }, [{}, {}, {}])
    expect(selectedTexts(wrapper)).toEqual(['index'])
    expect(wrapper.findAll('[data-testid="item"]')[1].attributes('data-selected')).toBe('')
    expect(wrapper.findAll('[data-testid="item"]')[0].attributes('data-selected')).toBeUndefined()

    await wrapper.findAll('[data-testid="item"]')[2].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(2)
  })

  it('disabled：组级禁用所有项，单项禁用不可点击', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderToggle({ disabled: true, 'onUpdate:modelValue': onUpdate })
    expect(wrapper.find('[data-vt-part="btn-toggle"]').attributes('data-disabled')).toBe('')
    for (const item of wrapper.findAll('[data-testid="item"]')) {
      expect(item.attributes('data-disabled')).toBe('')
      await item.trigger('click')
    }
    expect(onUpdate).not.toHaveBeenCalled()

    const single = renderToggle({ 'onUpdate:modelValue': onUpdate }, [
      { value: 'a', disabled: true },
      { value: 'b' }
    ])
    await single.findAll('[data-testid="item"]')[0].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('select / next / prev：按源码行为切换、回绕并跳过禁用项', async () => {
    const onUpdate = vi.fn()
    const wrapper = renderToggle({ 'onUpdate:modelValue': onUpdate }, [
      { value: 'a' },
      { value: 'b', disabled: true },
      { value: 'c' }
    ])
    const vm = wrapper.vm as unknown as {
      next: () => void
      prev: () => void
      select: (id: string, value?: boolean) => void
    }
    const ids = wrapper.findAll('[data-testid="item"]').map((item) => item.attributes('data-id'))

    vm.next()
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['a'])
    vm.next()
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['c'])
    vm.next()
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['a'])
    vm.prev()
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['c'])

    vm.select(ids[1]!, true)
    await nextTick()
    expect(selectedTexts(wrapper)).toEqual(['c'])
  })

  it('插槽作用域暴露 isSelected / select / next / prev / selected', async () => {
    const host = defineComponent({
      setup() {
        return () =>
          h(
            BtnToggleRoot,
            { modelValue: 'b', multiple: false },
            {
              default: (slotProps: {
                selected: unknown[]
                isSelected: (id: string) => boolean
                select: (id: string, value?: boolean) => void
              }) =>
                h('div', { 'data-selected-values': JSON.stringify(slotProps.selected) }, [
                  h(GroupItemStub, { key: 'a', value: 'a' }),
                  h(GroupItemStub, { key: 'b', value: 'b' })
                ])
            }
          )
      }
    })
    const wrapper = mount(host)
    await nextTick()
    expect(wrapper.find('[data-selected-values]').attributes('data-selected-values')).toBe('["b"]')
  })

  it('selectedClass 暴露给组内项', async () => {
    const SelectedItem = defineComponent({
      props: { value: String },
      setup(props) {
        const item = useGroupItem(props, BtnToggleKey)
        return () =>
          h('button', {
            type: 'button',
            class: item.selectedClass.value,
            onClick: () => item.toggle()
          })
      }
    })
    const wrapper = mount(BtnToggleRoot, {
      props: { defaultValue: 'a', selectedClass: 'is-picked' },
      slots: {
        default: () => [h(SelectedItem, { value: 'a' }), h(SelectedItem, { value: 'b' })]
      }
    })
    expect(wrapper.findAll('button')[0].classes()).toContain('is-picked')
    await wrapper.findAll('button')[1].trigger('click')
    expect(wrapper.findAll('button')[0].classes()).not.toContain('is-picked')
    expect(wrapper.findAll('button')[1].classes()).toContain('is-picked')
  })

  it('受控模式下通过父级 ref 更新模型', async () => {
    const value = ref('a')
    const itemValues = ['a', 'b', 'c']
    const Host = defineComponent({
      setup() {
        return () =>
          h(
            BtnToggleRoot,
            {
              modelValue: value.value,
              'onUpdate:modelValue': (next: unknown) => (value.value = next as string)
            },
            {
              default: () => itemValues.map((v) => h(GroupItemStub, { key: v, value: v }))
            }
          )
      }
    })
    const wrapper = mount(Host)
    expect(selectedTexts2(wrapper)).toEqual(['a'])
    await wrapper.findAll('[data-testid="item"]')[2].trigger('click')
    expect(selectedTexts2(wrapper)).toEqual(['c'])
  })
})

function selectedTexts2(wrapper: ReturnType<typeof mount>) {
  return wrapper
    .findAll('[data-testid="item"]')
    .filter((item) => item.attributes('data-selected') !== undefined)
    .map((item) => item.text())
}
