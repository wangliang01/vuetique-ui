import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { SelectItem, VtConfigProvider } from '@vuetique/core'
import { VtAutocomplete, VtForm, VtFormField } from '../src'

const items = [
  { name: 'California', abbr: 'CA' },
  { name: 'Colorado', abbr: 'CO' },
  { name: 'Florida', abbr: 'FL' },
  { name: '禁用项', abbr: 'XX', disabled: true }
]

function options(content: HTMLElement): HTMLElement[] {
  return [...content.querySelectorAll('[role="option"]')] as HTMLElement[]
}

async function openMenu(wrapper: ReturnType<typeof mount>): Promise<HTMLElement> {
  await wrapper.find('[role="combobox"]').trigger('click')
  await nextTick()
  return document.body.querySelector('.vt-autocomplete-content') as HTMLElement
}

describe('VtAutocomplete', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('输入按标题过滤选项，选择后回显标题、提交原始值并清空搜索', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtAutocomplete, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'abbr',
        name: 'state',
        placeholder: 'Select State',
        'aria-label': '选择州',
        'onUpdate:modelValue': onUpdate
      },
      attachTo: document.body
    })

    const input = wrapper.find('[role="combobox"]')
    expect(input.element.tagName).toBe('INPUT')
    expect(input.attributes('aria-autocomplete')).toBe('list')
    expect((input.element as HTMLInputElement).placeholder).toBe('Select State')

    await input.setValue('co')
    await nextTick()
    const content = document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    // 过滤保持 items 原始顺序；'California' 不含 'co'
    expect(options(content).map((option) => option.textContent?.trim())).toEqual(['Colorado'])

    options(content)[0].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith('CO')
    expect((input.element as HTMLInputElement).value).toBe('Colorado')
    expect(content.isConnected).toBe(false)
    expect((wrapper.find('input[name="state"]').element as HTMLInputElement).value).toBe('CO')
    wrapper.unmount()
  })

  it('聚焦时展示全部选项并填入当前标题，失焦后恢复选中标题', async () => {
    const wrapper = mount(VtAutocomplete, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'abbr',
        defaultValue: 'FL',
        'aria-label': '选择州'
      },
      attachTo: document.body
    })
    const input = wrapper.find('[role="combobox"]')
    expect((input.element as HTMLInputElement).value).toBe('Florida')

    await input.trigger('focus')
    await nextTick()
    const content = document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    expect(options(content).map((option) => option.textContent?.trim())).toEqual([
      'California',
      'Colorado',
      'Florida',
      '禁用项'
    ])
    expect((input.element as HTMLInputElement).value).toBe('Florida')

    await input.setValue('ca')
    await nextTick()
    expect(options(content).map((option) => option.textContent?.trim())).toEqual(['California'])

    await input.trigger('blur')
    await nextTick()
    expect(content.isConnected).toBe(false)
    expect((input.element as HTMLInputElement).value).toBe('Florida')
    wrapper.unmount()
  })

  it('单选未聚焦时外部改值 / 清空会同步输入框显示值，不留旧标题', async () => {
    const model = ref('FL')
    const wrapper = mount(
      defineComponent({
        components: { VtAutocomplete },
        setup: () => ({ model }),
        template: `
          <VtAutocomplete
            v-model="model"
            :items="items"
            item-title="name"
            item-value="abbr"
            aria-label="选择州"
          />
        `,
        data: () => ({ items })
      }),
      { attachTo: document.body }
    )
    const input = wrapper.find('[role="combobox"]')
    // 挂载即回显 'Florida'（FL 的标题）
    expect((input.element as HTMLInputElement).value).toBe('Florida')

    // 未聚焦时外部改值 → 显示值同步到 'California'
    model.value = 'CA'
    await nextTick()
    expect((input.element as HTMLInputElement).value).toBe('California')

    // 未聚焦时外部清空 → 显示值归空
    model.value = null
    await nextTick()
    expect((input.element as HTMLInputElement).value).toBe('')
    wrapper.unmount()
  })

  it('多选保留菜单、chips 可关闭单项、clearable 清空搜索与全部值', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtAutocomplete, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'abbr',
        defaultValue: ['CA'],
        multiple: true,
        chips: true,
        closableChips: true,
        clearable: true,
        name: 'state',
        'aria-label': '选择多个州',
        'onUpdate:modelValue': onUpdate
      },
      attachTo: document.body
    })

    expect(wrapper.findAll('.vt-chip').map((chip) => chip.text())).toEqual(['California'])
    const input = wrapper.find('[role="combobox"]')
    await input.trigger('focus')
    await input.setValue('fl')
    await nextTick()
    const content = document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    options(content)[0].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()

    expect(onUpdate).toHaveBeenLastCalledWith(['CA', 'FL'])
    expect(content.isConnected).toBe(true)
    // 多选保留搜索词：Vuetify VAutocomplete 的 clearOnSelect 默认为 false
    expect((input.element as HTMLInputElement).value).toBe('fl')
    expect(wrapper.findAll('.vt-chip').map((chip) => chip.text())).toEqual([
      'California',
      'Florida'
    ])
    expect(
      wrapper
        .findAll('input[name="state"]')
        .map((field) => (field.element as HTMLInputElement).value)
    ).toEqual(['CA', 'FL'])

    await wrapper.findAll('.vt-chip__close')[0].trigger('click')
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith(['FL'])
    expect(wrapper.findAll('.vt-chip')).toHaveLength(1)

    await wrapper.find('.vt-autocomplete__clear').trigger('click')
    await nextTick()
    expect(onUpdate).toHaveBeenLastCalledWith([])
    expect(wrapper.findAll('.vt-chip')).toHaveLength(0)
    expect((input.element as HTMLInputElement).value).toBe('')
    wrapper.unmount()
  })

  it('free-solo 在没有匹配项时回车提交输入文本，并保留原有选项', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtAutocomplete, {
      props: {
        items: ['Vue', 'React'],
        freeSolo: true,
        'aria-label': '框架',
        'onUpdate:modelValue': onUpdate
      },
      attachTo: document.body
    })

    const input = wrapper.find('[role="combobox"]')
    await input.setValue('Svelte')
    await nextTick()
    const content = document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    expect(content.textContent).toContain('无匹配项')
    expect(options(content)).toHaveLength(0)

    await input.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith('Svelte')
    expect((input.element as HTMLInputElement).value).toBe('Svelte')

    await input.trigger('focus')
    await nextTick()
    const reopened = document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    expect(options(reopened).map((option) => option.textContent?.trim())).toEqual(['Vue', 'React'])
    wrapper.unmount()
  })

  it('方向键移动高亮、回车选中高亮项，高亮项通过 aria-activedescendant 暴露', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtAutocomplete, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'abbr',
        'aria-label': '选择州',
        'onUpdate:modelValue': onUpdate
      },
      attachTo: document.body
    })

    const input = wrapper.find('[role="combobox"]')
    await input.trigger('focus')
    await nextTick()
    await nextTick()
    const content = document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    expect(input.attributes('aria-controls')).toBe(content.id)
    const optionIds = options(content).map((option) => option.id)
    expect(input.attributes('aria-activedescendant')).toBe(optionIds[0])

    await input.trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(input.attributes('aria-activedescendant')).toBe(optionIds[1])

    await input.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith('CO')
    wrapper.unmount()
  })

  it('menu 插槽替换选项内容，menu-props 控制菜单尺寸与类名', async () => {
    const wrapper = mount(VtAutocomplete, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'abbr',
        menuProps: { maxHeight: 180, class: 'custom-menu' },
        'aria-label': '选择州'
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

    const content = await openMenu(wrapper)
    expect(content.classList.contains('custom-menu')).toBe(true)
    expect(content.style.maxHeight).toBe('180px')
    expect(content.querySelectorAll('.custom-option')).toHaveLength(4)

    await wrapper.find('[role="combobox"]').setValue('flo')
    await nextTick()
    expect(
      [...content.querySelectorAll('.custom-option')].map((option) => option.textContent)
    ).toEqual(['Florida'])
    wrapper.unmount()
  })

  it('search 受控：输入只发出 update:search，菜单跟随外部搜索值', async () => {
    const search = ref('')
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(VtAutocomplete, {
              items: ['Vue', 'Vite'],
              search: search.value,
              'onUpdate:search': (value: string) => {
                search.value = value
              },
              'aria-label': '框架'
            })
        }
      }),
      { attachTo: document.body }
    )

    const input = wrapper.find('[role="combobox"]')
    await input.setValue('vi')
    await nextTick()
    expect(search.value).toBe('vi')
    const content = document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    expect(options(content).map((option) => option.textContent?.trim())).toEqual(['Vite'])

    search.value = ''
    await nextTick()
    expect((input.element as HTMLInputElement).value).toBe('')
    expect(options(content).map((option) => option.textContent?.trim())).toEqual(['Vue', 'Vite'])
    wrapper.unmount()
  })

  it('custom-filter 决定匹配，no-filter 始终展示全部选项', async () => {
    const custom = mount(VtAutocomplete, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'abbr',
        customFilter: (value: unknown, query: string, item: { raw: { abbr: string } }) =>
          String(value).toLocaleLowerCase().includes(query.toLocaleLowerCase()) ||
          item.raw.abbr.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
        'aria-label': '自定义过滤'
      },
      attachTo: document.body
    })
    await custom.find('[role="combobox"]').setValue('fl')
    await nextTick()
    expect(
      options(document.body.querySelector('.vt-autocomplete-content') as HTMLElement).map(
        (option) => option.textContent?.trim()
      )
    ).toEqual(['Florida'])
    custom.unmount()

    const unfiltered = mount(VtAutocomplete, {
      props: { items: ['Vue', 'React'], noFilter: true, 'aria-label': '不过滤' },
      attachTo: document.body
    })
    await unfiltered.find('[role="combobox"]').setValue('zzz')
    await nextTick()
    expect(
      options(document.body.querySelector('.vt-autocomplete-content') as HTMLElement)
    ).toHaveLength(2)
    unfiltered.unmount()
  })

  it('禁用项不可选，disabled 控件不打开菜单也不响应输入', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtAutocomplete, {
      props: {
        items,
        itemTitle: 'name',
        itemValue: 'abbr',
        'aria-label': '选择州',
        'onUpdate:modelValue': onUpdate
      },
      attachTo: document.body
    })
    await wrapper.find('[role="combobox"]').setValue('禁')
    await nextTick()
    const disabledOption = options(
      document.body.querySelector('.vt-autocomplete-content') as HTMLElement
    )[0]
    expect(disabledOption.getAttribute('aria-disabled')).toBe('true')
    disabledOption.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(onUpdate).not.toHaveBeenCalled()
    wrapper.unmount()

    const disabled = mount(VtAutocomplete, {
      props: { items: ['Vue'], disabled: true, 'aria-label': '禁用' },
      attachTo: document.body
    })
    const input = disabled.find('[role="combobox"]')
    expect(input.attributes('disabled')).toBeDefined()
    await input.trigger('focus')
    await input.setValue('v')
    await nextTick()
    expect(document.body.querySelector('.vt-autocomplete-content')).toBeNull()
    disabled.unmount()
  })

  it('继承 ConfigProvider 的无匹配文案，并接入 VtForm 校验', async () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtConfigProvider,
              { locale: { noDataText: 'No matches' } },
              {
                default: () =>
                  h(VtForm, null, {
                    default: () =>
                      h(
                        VtFormField,
                        { label: '框架', required: true },
                        {
                          default: () =>
                            h(VtAutocomplete, {
                              items: ['Vue'],
                              rules: [(value: unknown) => Boolean(value) || '请选择框架']
                            })
                        }
                      )
                  })
              }
            )
        }
      }),
      { attachTo: document.body }
    )

    const input = wrapper.find('[role="combobox"]')
    expect(input.attributes('aria-labelledby')).toBe(wrapper.find('label').attributes('id'))
    await input.setValue('zzz')
    await nextTick()
    expect(document.body.querySelector('.vt-autocomplete-content')?.textContent).toContain(
      'No matches'
    )

    const form = wrapper.findComponent(VtForm).vm as unknown as {
      validate: () => Promise<{ valid: boolean }>
    }
    expect((await form.validate()).valid).toBe(false)
    await nextTick()
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.vt-field__error').text()).toBe('请选择框架')
    wrapper.unmount()
  })
})
