import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { SelectItem } from '@vuetique/core'
import { VtCombobox } from '../src'

const items = [
  { title: 'Apple', value: 'apple' },
  { title: 'Banana', value: 'banana', disabled: true },
  { title: 'Cherry', value: 'cherry' }
]

function mountCombobox(props: Record<string, unknown> = {}) {
  return mount(VtCombobox, {
    props: { items, 'aria-label': '水果', ...props },
    attachTo: document.body
  })
}

function input(wrapper: ReturnType<typeof mount>) {
  return wrapper.get('input[role="combobox"]')
}

function options(): HTMLElement[] {
  return [...document.body.querySelectorAll('[role="option"]')] as HTMLElement[]
}

async function type(wrapper: ReturnType<typeof mount>, value: string): Promise<void> {
  await input(wrapper).setValue(value)
  await nextTick()
}

describe('VtCombobox', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('输入按标题过滤，回车在没有命中项时用文本创建新值', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({ 'onUpdate:modelValue': onUpdate })

    await type(wrapper, 'err')
    expect(options().map((element) => element.textContent?.trim())).toEqual(['Cherry'])

    await type(wrapper, 'Durian')
    expect(options()).toHaveLength(0)

    await input(wrapper).trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith('Durian')
    expect((input(wrapper).element as HTMLInputElement).value).toBe('Durian')
    wrapper.unmount()
  })

  it('回车命中已有项时选中该项的值，不会按文本重复创建', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({ 'onUpdate:modelValue': onUpdate })

    await type(wrapper, 'Cherry')
    await input(wrapper).trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith('cherry')
    expect((input(wrapper).element as HTMLInputElement).value).toBe('Cherry')
    wrapper.unmount()
  })

  it('多选回车创建新值并清空输入，模型值为数组', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({ multiple: true, 'onUpdate:modelValue': onUpdate })

    await type(wrapper, 'Durian')
    await input(wrapper).trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])
    expect((input(wrapper).element as HTMLInputElement).value).toBe('')
    wrapper.unmount()
  })

  it('delimiters 分段提交：分隔符之前的片段立即创建，最后一段留在输入框', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({
      multiple: true,
      delimiters: [','],
      'onUpdate:modelValue': onUpdate
    })

    await type(wrapper, 'Durian, Fig')
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])
    expect((input(wrapper).element as HTMLInputElement).value).toBe('Fig')

    await input(wrapper).trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian', 'Fig'])
    wrapper.unmount()
  })

  it('delimiters 命中的文本复用已有项的值，不重复创建同名值', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({
      multiple: true,
      delimiters: [','],
      items: [{ title: 'Durian', value: 'durian' }],
      'onUpdate:modelValue': onUpdate
    })

    await type(wrapper, 'Durian,')
    expect(onUpdate).toHaveBeenLastCalledWith(['durian'])
    wrapper.unmount()
  })

  it('空串分隔符被忽略，不会把每个字符都拆成新值', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({
      multiple: true,
      delimiters: ['', ','],
      'onUpdate:modelValue': onUpdate
    })

    await type(wrapper, 'Durian,')
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])
    wrapper.unmount()
  })

  it('逐字输入时逐段提交，失焦时提交还没提交的最后一段', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({
      multiple: true,
      delimiters: [','],
      'onUpdate:modelValue': onUpdate
    })

    // 真实聚焦：失焦前的 Esc 会触发内核回焦，模拟真实浏览器焦点
    ;(input(wrapper).element as HTMLInputElement).focus()
    await nextTick()
    await type(wrapper, 'Durian')
    await type(wrapper, 'Durian,')
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])

    await type(wrapper, 'Durian, Fig')
    expect((input(wrapper).element as HTMLInputElement).value).toBe('Fig')

    await input(wrapper).trigger('keydown', { key: 'Escape' })
    await input(wrapper).trigger('blur')
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian', 'Fig'])
    wrapper.unmount()
  })

  it('分段提交后复位高亮，再按回车不会误选已有选项', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({
      multiple: true,
      delimiters: [','],
      'onUpdate:modelValue': onUpdate
    })

    await input(wrapper).trigger('focus')
    await nextTick()
    await type(wrapper, 'Durian,')
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])

    await input(wrapper).trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])
    wrapper.unmount()
  })

  it('同一个新值不会被重复创建', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({ multiple: true, 'onUpdate:modelValue': onUpdate })

    await type(wrapper, 'Durian')
    await input(wrapper).trigger('keydown', { key: 'Enter' })
    await nextTick()
    await type(wrapper, 'Durian')
    await input(wrapper).trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])
    wrapper.unmount()
  })

  it('外部写入 search 不会触发分隔符的创建副作用', async () => {
    const onUpdate = vi.fn()
    const search = ref('Durian,')
    const wrapper = mount({
      components: { VtCombobox },
      setup: () => ({ search, items, onUpdate }),
      template: `<VtCombobox :items="items" v-model:search="search" @update:model-value="onUpdate" />`
    })

    await nextTick()
    await nextTick()
    expect(onUpdate).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('受控 search：外部赋值参与过滤，聚焦时也不会被清空', async () => {
    const search = ref('Cherry')
    const wrapper = mount({
      components: { VtCombobox },
      setup: () => ({ search, items }),
      template: `<VtCombobox :items="items" v-model:search="search" aria-label="水果" />`
    })

    await input(wrapper).trigger('focus')
    await nextTick()
    await nextTick()
    expect(options().map((element) => element.textContent?.trim())).toEqual(['Cherry'])
    expect(search.value).toBe('Cherry')
    wrapper.unmount()
  })

  it('受控 search + delimiters：分段提交后最后一段写回父组件，输入框不复留在旧串上', async () => {
    const onUpdate = vi.fn()
    const search = ref('')
    const wrapper = mount({
      components: { VtCombobox },
      setup: () => ({ search, items, onUpdate }),
      template: `
        <VtCombobox
          :items="items"
          v-model:search="search"
          :multiple="true"
          :delimiters="['.']"
          @update:model-value="onUpdate"
        />
      `
    })

    await input(wrapper).setValue('Durian. Fig')
    await nextTick()
    // 第一段 'Durian' 立即提交，tail 'Fig' 写回父组件的 search（非受控时由内部 setSearch，受控时靠 emit）
    expect(onUpdate).toHaveBeenLastCalledWith(['Durian'])
    expect(search.value).toBe('Fig')
    expect((input(wrapper).element as HTMLInputElement).value).toBe('Fig')
    wrapper.unmount()
  })

  it('chips 展示已选值并可关闭', async () => {
    const onUpdate = vi.fn()
    const wrapper = mountCombobox({
      multiple: true,
      chips: true,
      modelValue: ['apple', 'Durian'],
      'onUpdate:modelValue': onUpdate
    })

    expect(wrapper.findAll('.vt-chip')).toHaveLength(2)
    await wrapper.findAll('.vt-chip__close')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['apple'])
    wrapper.unmount()
  })

  it('closable-chips 不会被静默覆盖', async () => {
    const wrapper = mountCombobox({
      multiple: true,
      chips: true,
      closableChips: false,
      modelValue: ['apple']
    })

    expect(wrapper.findAll('.vt-chip')).toHaveLength(1)
    expect(wrapper.findAll('.vt-chip__close')).toHaveLength(0)
    wrapper.unmount()
  })

  it('关闭 chip 只移除选中值，不会清空正在输入的内容', async () => {
    const wrapper = mountCombobox({ multiple: true, chips: true, modelValue: ['apple'] })

    await type(wrapper, 'Dur')
    await wrapper.findAll('.vt-chip__close')[0].trigger('click')
    await nextTick()
    expect((input(wrapper).element as HTMLInputElement).value).toBe('Dur')
    wrapper.unmount()
  })

  it('clearable 清空单选为 null、多选为空数组', async () => {
    const onUpdate = vi.fn()
    const single = mountCombobox({
      modelValue: 'apple',
      clearable: true,
      'onUpdate:modelValue': onUpdate
    })
    await single.get('.vt-autocomplete__clear').trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(null)
    single.unmount()

    const multiUpdate = vi.fn()
    const multi = mountCombobox({
      multiple: true,
      modelValue: ['apple'],
      clearable: true,
      'onUpdate:modelValue': multiUpdate
    })
    await multi.get('.vt-autocomplete__clear').trigger('click')
    expect(multiUpdate).toHaveBeenLastCalledWith([])
    multi.unmount()
  })

  it('没有匹配项时展示 no-data 文案', async () => {
    const wrapper = mountCombobox()
    await type(wrapper, 'zzz')
    expect(document.body.textContent).toContain('无匹配项')
    wrapper.unmount()
  })

  it('custom-filter 透传给内核决定匹配', async () => {
    const wrapper = mountCombobox({ customFilter: (value: unknown) => value === 'Cherry' })
    await type(wrapper, 'zzz')
    expect(options().map((element) => element.textContent?.trim())).toEqual(['Cherry'])
    wrapper.unmount()
  })

  it('item-title / item-value 与 name 渲染隐藏 input', async () => {
    const wrapper = mountCombobox({
      items: [{ name: '苹果', code: 'apple' }],
      itemTitle: 'name',
      itemValue: 'code',
      name: 'fruit',
      modelValue: 'apple'
    })
    expect((wrapper.find('input[type="hidden"]').element as HTMLInputElement).value).toBe('apple')
    expect((input(wrapper).element as HTMLInputElement).value).toBe('苹果')
    wrapper.unmount()
  })

  it('rules 在 blur 时校验并展示错误', async () => {
    const wrapper = mountCombobox({
      rules: [(value: unknown) => Boolean(value) || '请选择水果'],
      validateOn: 'blur'
    })
    await input(wrapper).trigger('focus')
    await input(wrapper).trigger('blur')
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(wrapper.text()).toContain('请选择水果')
    wrapper.unmount()
  })

  it('透传 update:open 与 blur 事件', async () => {
    const onOpen = vi.fn()
    const onBlur = vi.fn()
    const wrapper = mountCombobox({ 'onUpdate:open': onOpen, onBlur: onBlur })

    await input(wrapper).trigger('focus')
    await nextTick()
    expect(onOpen).toHaveBeenCalledWith(true)

    await input(wrapper).trigger('blur')
    await nextTick()
    expect(onBlur).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('menu 插槽可以自定义选项列表并保留选中能力', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtCombobox, {
      props: { items, 'aria-label': '水果', 'onUpdate:modelValue': onUpdate },
      slots: {
        menu: `
          <SelectItem
            v-for="item in items"
            :key="item.key"
            :value="item.key"
            :text-value="item.title"
          >{{ item.title }}</SelectItem>`
      },
      global: { components: { SelectItem } },
      attachTo: document.body
    })

    await input(wrapper).trigger('focus')
    await nextTick()
    await nextTick()
    expect(options().map((element) => element.textContent?.trim())).toEqual([
      'Apple',
      'Banana',
      'Cherry'
    ])

    const option = options()[0]
    await option.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith('apple')
    wrapper.unmount()
  })

  it('方向键移动高亮，aria-activedescendant 指向高亮项', async () => {
    const wrapper = mountCombobox()
    await input(wrapper).trigger('focus')
    await nextTick()
    const first = input(wrapper).attributes('aria-activedescendant')
    expect(document.getElementById(first!)?.textContent?.trim()).toBe('Apple')

    await input(wrapper).trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    const second = input(wrapper).attributes('aria-activedescendant')
    expect(document.getElementById(second!)?.textContent?.trim()).toBe('Cherry')
    wrapper.unmount()
  })
})
