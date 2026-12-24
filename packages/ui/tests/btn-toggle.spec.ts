import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtBtn, VtBtnToggle } from '../src'

function iconGroup(props: Record<string, unknown> = {}) {
  return mount(VtBtnToggle, {
    props: { 'aria-label': '对齐方式', ...props },
    slots: {
      default: () => [
        h(VtBtn, { value: 'left', icon: 'tabler-align-left', 'aria-label': '左对齐' }),
        h(VtBtn, { value: 'center', icon: 'tabler-align-center', 'aria-label': '居中' }),
        h(VtBtn, { value: 'right', icon: 'tabler-align-right', 'aria-label': '右对齐' })
      ]
    }
  })
}

describe('VtBtnToggle（默认皮肤）', () => {
  it('默认对齐 默认主题：elevated / default density，渲染按钮组骨架', () => {
    const wrapper = iconGroup()
    const root = wrapper.find('.vt-btn-group.vt-btn-toggle')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('data-vt-part')).toBe('btn-toggle')
    expect(root.attributes('role')).toBe('group')
    expect(root.attributes('aria-label')).toBe('对齐方式')
    expect(root.attributes('data-variant')).toBe('elevated')
    expect(root.attributes('data-density')).toBe('default')
    expect(root.attributes('data-divided')).toBeUndefined()
    expect(root.attributes('data-disabled')).toBeUndefined()

    const buttons = wrapper.findAll('.vt-btn')
    expect(buttons).toHaveLength(3)
    for (const button of buttons) {
      expect(button.attributes('data-variant')).toBe('elevated')
      expect(button.attributes('data-density')).toBe('default')
      expect(button.attributes('data-color')).toBe('default')
      expect(button.attributes('data-icon')).toBe('')
      // VBtnGroup 对子按钮默认 flat：组内按钮无阴影
      expect(button.attributes('data-flat')).toBe('')
      expect(button.attributes('data-active')).toBeUndefined()
      expect(button.attributes('aria-pressed')).toBe('false')
    }
  })

  it('单选：点击切换选中并 emit；value 以属性形式输出', async () => {
    const onUpdate = vi.fn()
    const wrapper = iconGroup({ 'onUpdate:modelValue': onUpdate })
    const buttons = wrapper.findAll('.vt-btn')
    expect(buttons[0].attributes('value')).toBe('left')
    expect(buttons[1].attributes('value')).toBe('center')
    expect(buttons[2].attributes('value')).toBe('right')

    await buttons[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('center')
    await nextTick()
    const after = wrapper.findAll('.vt-btn')
    expect(after[0].attributes('data-active')).toBeUndefined()
    expect(after[1].attributes('data-active')).toBe('')
    expect(after[1].attributes('aria-pressed')).toBe('true')

    await after[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(undefined)
    await nextTick()
    expect(wrapper.findAll('.vt-btn')[1].attributes('data-active')).toBeUndefined()
  })

  it('受控 v-model：只 emit 直到父级回传；mandatory 时已选中项不可取消', async () => {
    const onUpdate = vi.fn()
    const wrapper = iconGroup({
      modelValue: 'left',
      mandatory: true,
      'onUpdate:modelValue': onUpdate
    })
    expect(wrapper.findAll('.vt-btn')[0].attributes('data-active')).toBe('')

    await wrapper.findAll('.vt-btn')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith('center')
    expect(wrapper.findAll('.vt-btn')[0].attributes('data-active')).toBe('')
    expect(wrapper.findAll('.vt-btn')[1].attributes('data-active')).toBeUndefined()

    await wrapper.setProps({ modelValue: 'center' })
    expect(wrapper.findAll('.vt-btn')[0].attributes('data-active')).toBeUndefined()
    expect(wrapper.findAll('.vt-btn')[1].attributes('data-active')).toBe('')

    await wrapper.findAll('.vt-btn')[1].trigger('click')
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it('multiple + max + mandatory：数组 v-model 与选择上限', async () => {
    const onUpdate = vi.fn()
    const wrapper = iconGroup({
      multiple: true,
      mandatory: true,
      max: 2,
      defaultValue: ['left'],
      'onUpdate:modelValue': onUpdate
    })
    const root = wrapper.find('.vt-btn-group')
    expect(root.attributes('data-multiple')).toBe('')
    expect(root.attributes('data-mandatory')).toBe('')

    await wrapper.findAll('.vt-btn')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['left', 'center'])
    await wrapper.findAll('.vt-btn')[2].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['left', 'center'])
    await wrapper.findAll('.vt-btn')[0].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['center'])
    await wrapper.findAll('.vt-btn')[1].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(['center'])
  })

  it('divided / density / variant 钩子与颜色继承（Apex 图表切换器）', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtBtnToggle, {
      props: {
        variant: 'outlined',
        density: 'compact',
        color: 'primary',
        divided: true,
        modelValue: 0,
        'onUpdate:modelValue': onUpdate
      },
      slots: {
        default: () => [
          h(VtBtn, () => 'Daily'),
          h(VtBtn, () => 'Monthly'),
          h(VtBtn, () => 'Yearly')
        ]
      }
    })
    const root = wrapper.find('.vt-btn-group')
    expect(root.attributes('data-variant')).toBe('outlined')
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-divided')).toBe('')
    const buttons = wrapper.findAll('.vt-btn')
    expect(buttons[0].attributes('data-active')).toBe('')
    expect(buttons[0].attributes('data-color')).toBe('primary')
    expect(buttons[0].attributes('data-variant')).toBe('outlined')
    expect(buttons[0].attributes('data-density')).toBe('compact')
    expect(buttons[1].attributes('data-active')).toBeUndefined()
    expect(buttons[1].attributes('data-color')).toBe('default')

    await buttons[2].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(2)
    await wrapper.setProps({ modelValue: 2 })
    expect(wrapper.findAll('.vt-btn')[2].attributes('data-active')).toBe('')
    expect(wrapper.findAll('.vt-btn')[2].attributes('data-color')).toBe('primary')
    expect(wrapper.findAll('.vt-btn')[0].attributes('data-color')).toBe('default')
  })

  it('无 value 的按钮以索引为值（DemoButtonGroup，图标按钮）', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtBtnToggle, {
      props: {
        modelValue: 1,
        density: 'comfortable',
        'onUpdate:modelValue': onUpdate,
        'aria-label': '对齐'
      },
      slots: {
        default: () => [
          h(VtBtn, { icon: 'tabler-align-left', 'aria-label': '左' }),
          h(VtBtn, { icon: 'tabler-align-center', 'aria-label': '中' }),
          h(VtBtn, { icon: 'tabler-align-right', 'aria-label': '右' }),
          h(VtBtn, { icon: 'tabler-align-justified', 'aria-label': '两端' })
        ]
      }
    })
    const buttons = wrapper.findAll('.vt-btn')
    expect(buttons[1].attributes('data-active')).toBe('')
    expect(buttons[1].attributes('data-density')).toBe('comfortable')
    expect(buttons[0].attributes('value')).toBeUndefined()

    await buttons[2].trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(2)
    await wrapper.setProps({ modelValue: 2 })
    expect(wrapper.findAll('.vt-btn')[2].attributes('data-active')).toBe('')
  })

  it('AppCardCode 写法：按钮级 variant / color 覆盖组默认，mandatory + compact', async () => {
    const lang = ref('ts')
    const wrapper = mount(
      defineComponent({
        setup() {
          const renderButton = (value: string, label: string) =>
            h(VtBtn, {
              value,
              icon: 'tabler-align-left',
              'aria-label': label,
              variant: lang.value === value ? 'tonal' : 'text',
              color: lang.value === value ? 'primary' : ''
            })
          return () =>
            h(
              VtBtnToggle,
              {
                modelValue: lang.value,
                'onUpdate:modelValue': (value: string) => (lang.value = value),
                mandatory: true,
                density: 'compact',
                'aria-label': '代码语言'
              },
              () => [renderButton('ts', 'TypeScript'), renderButton('js', 'JavaScript')]
            )
        }
      })
    )
    let buttons = wrapper.findAll('.vt-btn')
    expect(buttons[0].attributes('data-active')).toBe('')
    expect(buttons[0].attributes('data-variant')).toBe('tonal')
    expect(buttons[0].attributes('data-color')).toBe('primary')
    expect(buttons[0].attributes('data-density')).toBe('compact')
    expect(buttons[1].attributes('data-active')).toBeUndefined()
    expect(buttons[1].attributes('data-variant')).toBe('text')
    expect(buttons[1].attributes('data-color')).toBe('default')

    await buttons[1].trigger('click')
    await nextTick()
    buttons = wrapper.findAll('.vt-btn')
    expect(buttons[0].attributes('data-active')).toBeUndefined()
    expect(buttons[0].attributes('data-variant')).toBe('text')
    expect(buttons[0].attributes('data-color')).toBe('default')
    expect(buttons[1].attributes('data-active')).toBe('')
    expect(buttons[1].attributes('data-variant')).toBe('tonal')
    expect(buttons[1].attributes('data-color')).toBe('primary')

    await buttons[1].trigger('click')
    expect(lang.value).toBe('js')
  })

  it('selectedClass 与 disabled 透传', async () => {
    const wrapper = mount(VtBtnToggle, {
      props: { defaultValue: 'a', selectedClass: 'is-selected', disabled: true },
      slots: {
        default: () => [
          h(VtBtn, { value: 'a', 'aria-label': 'A', icon: 'tabler-align-left' }),
          h(VtBtn, { value: 'b', 'aria-label': 'B', icon: 'tabler-align-left' })
        ]
      }
    })
    expect(wrapper.find('.vt-btn-group').attributes('data-disabled')).toBe('')
    const buttons = wrapper.findAll('.vt-btn')
    expect(buttons[0].classes()).toContain('is-selected')
    expect(buttons[1].classes()).not.toContain('is-selected')
    for (const button of buttons) {
      expect(button.attributes('data-disabled')).toBe('')
      expect(button.attributes('disabled')).toBeDefined()
    }
  })

  it('独立 VtBtn 仍默认 elevated / primary，active 可单独使用', () => {
    const standalone = mount(VtBtn, { slots: { default: () => '保存' } })
    expect(standalone.find('.vt-btn').attributes('data-variant')).toBe('elevated')
    expect(standalone.find('.vt-btn').attributes('data-color')).toBe('primary')
    expect(standalone.find('.vt-btn').attributes('data-flat')).toBeUndefined()
    expect(standalone.find('.vt-btn').attributes('data-active')).toBeUndefined()

    const active = mount(VtBtn, { props: { active: true }, slots: { default: () => '激活' } })
    expect(active.find('.vt-btn').attributes('data-active')).toBe('')
    expect(active.find('.vt-btn').attributes('aria-pressed')).toBe('true')
  })

  it('通过 axe 无障碍检查', async () => {
    const wrapper = iconGroup({})
    expect(
      await axe(wrapper.find('.vt-btn-group').element, { rules: { region: { enabled: false } } })
    ).toHaveNoViolations()
  })

  it('SSR：渲染选中项 data-active 与 value 属性', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(VtBtnToggle, { modelValue: 'b', 'aria-label': '视图' }, () => [
            h(VtBtn, { value: 'a' }, () => 'A'),
            h(VtBtn, { value: 'b' }, () => 'B')
          ])
      })
    )
    expect(html).toContain('data-vt-part="btn-toggle"')
    expect(html).toContain('role="group"')
    expect(html).toContain('value="b"')
    expect(html).toMatch(/value="b"[^>]*data-active|data-active[^>]*value="b"/)
  })
})

describe('btn-toggle.css', () => {
  const css = readFileSync(resolve(process.cwd(), 'packages/ui/src/styles/btn-toggle.css'), 'utf8')

  it('包含按钮组基础、管理后台模板 toggle 尺寸与密度钩子', () => {
    expect(css).toContain('.vt-btn-group')
    expect(css).toContain('.vt-btn-group.vt-btn-toggle')
    for (const size of ['66px', '58px', '50px', '52px', '44px', '36px']) {
      expect(css, size).toContain(size)
    }
    expect(css).toContain("[data-density='comfortable']")
    expect(css).toContain("[data-density='compact']")
    expect(css).toContain('[data-divided]')
  })

  it('选中态使用 8% 叠层，并保留图标激活色与禁用样式钩子', () => {
    expect(css).toContain('[data-active]')
    expect(css).toContain('0.08')
    expect(css).toContain('[data-icon]')
    expect(css).toContain('[data-disabled]')
    expect(css).not.toContain('primary')
  })
})
