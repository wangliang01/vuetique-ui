import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { VtField, VtForm, VtInput, VtLabel } from '../src'

const requiredRule = (value: unknown) => (value ? true : '必填')

/* ---------- text-field.css 规则解析：用 element.matches 验证样式规则真正命中的元素 ---------- */
interface CssRule {
  selectors: string[]
  body: string
}

const textFieldCss = readFileSync(
  resolve(process.cwd(), 'packages/ui/src/styles/text-field.css'),
  'utf8'
)

function splitSelectors(text: string): string[] {
  const result: string[] = []
  let depth = 0
  let current = ''
  for (const ch of text) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (ch === ',' && depth === 0) {
      result.push(current.trim().replace(/\s+/g, ' '))
      current = ''
    } else {
      current += ch
    }
  }
  if (current.trim()) result.push(current.trim().replace(/\s+/g, ' '))
  return result
}

function parseCssRules(css: string): CssRule[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const flat = withoutComments.replace(/@media[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
  const rules: CssRule[] = []
  const re = /([^{}]+)\{([^{}]*)\}/g
  let match: RegExpExecArray | null
  while ((match = re.exec(flat))) {
    rules.push({ selectors: splitSelectors(match[1]), body: match[2] })
  }
  return rules
}

const cssRules = parseCssRules(textFieldCss)

function matchingRuleBodies(element: Element): string[] {
  return cssRules
    .filter((rule) =>
      rule.selectors.some((selector) => {
        try {
          return element.matches(selector)
        } catch {
          return false
        }
      })
    )
    .map((rule) => rule.body)
}

/** 模拟 :hover：去掉伪类后再匹配（测试环境没有可切换的 hover 状态） */
function hoverRuleBodies(element: Element): string[] {
  return cssRules
    .filter((rule) =>
      rule.selectors.some((selector) => {
        if (!selector.includes(':hover')) return false
        try {
          return element.matches(selector.replace(/:hover/g, ''))
        } catch {
          return false
        }
      })
    )
    .map((rule) => rule.body)
}

describe('VtLabel（Vuetify VLabel 子集）', () => {
  it('渲染 label + text，带 onClick 时标记可点击', () => {
    const onClick = vi.fn()
    const plain = mount(VtLabel, { props: { text: '姓名' } })
    expect(plain.element.tagName).toBe('LABEL')
    expect(plain.classes()).toContain('vt-label')
    expect(plain.text()).toBe('姓名')
    expect(plain.classes()).not.toContain('vt-label--clickable')
    plain.unmount()

    const clickable = mount(VtLabel, { props: { text: '姓名', onClick } })
    expect(clickable.classes()).toContain('vt-label--clickable')
    clickable.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('默认插槽优先于 text，for / class / style 透传到 label 元素', () => {
    const wrapper = mount(VtLabel, {
      props: { text: '忽略', for: 'name', class: 'mb-1', style: 'line-height: 15px' },
      slots: { default: () => '自定义标签' }
    })
    expect(wrapper.element.tagName).toBe('LABEL')
    expect(wrapper.text()).toBe('自定义标签')
    expect(wrapper.attributes('for')).toBe('name')
    expect(wrapper.classes()).toContain('mb-1')
    expect(wrapper.attributes('style')).toContain('line-height')
  })
})

describe('VtInput（Vuetify VInput 子集）', () => {
  it('默认插槽拿到 id / messagesId / 校验状态，rules 错误进入 details', async () => {
    const wrapper = mount(VtInput, {
      props: { id: 'email', modelValue: '', rules: [requiredRule] },
      slots: {
        default: (slotProps: { id: { value: string }; messagesId: { value: string } }) =>
          h('input', {
            id: slotProps.id.value,
            'aria-describedby': slotProps.messagesId.value
          })
      }
    })

    const input = wrapper.find('input')
    expect(input.attributes('id')).toBe('email')
    expect(input.attributes('aria-describedby')).toBe('email-messages')
    expect(wrapper.classes()).toContain('vt-input')
    expect(wrapper.classes()).toContain('vt-input--horizontal')
    expect(wrapper.find('.vt-input__control').exists()).toBe(true)

    const messages = await wrapper.vm.validate()
    await nextTick()
    expect(messages).toEqual(['必填'])
    expect(wrapper.find('.vt-input__messages').attributes('id')).toBe('email-messages')
    expect(wrapper.find('.vt-input__message').text()).toBe('必填')
    expect(wrapper.classes()).toContain('vt-input--error')
  })

  it('hint 在聚焦时显示；error-messages 优先；hide-details 控制 details', async () => {
    const hint = mount(VtInput, {
      props: { hint: '用于接收通知', focused: true },
      slots: { default: () => h('input') }
    })
    expect(hint.find('.vt-input__message').text()).toBe('用于接收通知')
    hint.unmount()

    const persistent = mount(VtInput, {
      props: { hint: '用于接收通知', persistentHint: true },
      slots: { default: () => h('input') }
    })
    expect(persistent.find('.vt-input__message').text()).toBe('用于接收通知')
    persistent.unmount()

    const error = mount(VtInput, {
      props: { messages: ['普通'], errorMessages: ['显式错误'], error: true },
      slots: { default: () => h('input') }
    })
    expect(error.find('.vt-input__message').text()).toBe('显式错误')
    expect(error.classes()).toContain('vt-input--error')
    error.unmount()

    const hidden = mount(VtInput, {
      props: { messages: ['普通'], hideDetails: true },
      slots: { default: () => h('input') }
    })
    expect(hidden.find('.vt-input__details').exists()).toBe(false)
    hidden.unmount()

    const auto = mount(VtInput, {
      props: { hideDetails: 'auto' },
      slots: { default: () => h('input') }
    })
    expect(auto.find('.vt-input__details').exists()).toBe(false)
    auto.unmount()
  })

  it('prepend / append 插槽与图标，onClick:prepend 回调触发', async () => {
    const onPrepend = vi.fn()
    const wrapper = mount(VtInput, {
      props: { prependIcon: 'tabler-user', appendIcon: '$clear', 'onClick:prepend': onPrepend },
      slots: {
        append: () => h('span', { class: 'custom-append' }, 'A'),
        default: () => h('input')
      }
    })
    expect(wrapper.find('.vt-input__prepend .vt-icon').exists()).toBe(true)
    expect(wrapper.find('.vt-input__append .custom-append').exists()).toBe(true)
    await wrapper.find('.vt-input__prepend .vt-icon').trigger('click')
    expect(onPrepend).toHaveBeenCalledTimes(1)
  })

  it('density / direction 状态钩子与 VtForm 集成', async () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(VtForm, null, {
              default: () =>
                h(
                  VtInput,
                  { id: 'nick', density: 'compact', direction: 'vertical', rules: [requiredRule] },
                  { default: () => h('input') }
                )
            })
        }
      })
    )
    const input = wrapper.find('.vt-input')
    expect(input.attributes('data-density')).toBe('compact')
    expect(input.classes()).toContain('vt-input--vertical')

    const result = await (
      wrapper.findComponent(VtForm).vm as unknown as {
        validate: () => Promise<{ valid: boolean; errors: Array<{ id: string }> }>
      }
    ).validate()
    await nextTick()
    expect(result.valid).toBe(false)
    expect(result.errors[0].id).toBe('nick')
    expect(wrapper.find('.vt-input__message').text()).toBe('必填')
  })

  it('可点击的 prepend / append 图标带 aria-label；无回调时为装饰性图标', async () => {
    const onPrepend = vi.fn()
    const onAppend = vi.fn()
    const clickable = mount(VtInput, {
      props: {
        prependIcon: 'tabler-user',
        appendIcon: 'tabler-filter',
        'onClick:prepend': onPrepend,
        'onClick:append': onAppend
      },
      slots: { default: () => h('input') }
    })
    const prepend = clickable.find('.vt-input__prepend .vt-icon')
    const append = clickable.find('.vt-input__append .vt-icon')
    expect(prepend.attributes('aria-label')).toBe('前置操作')
    expect(prepend.attributes('role')).toBe('button')
    expect(append.attributes('aria-label')).toBe('后置操作')
    expect(append.attributes('role')).toBe('button')
    await append.trigger('click')
    expect(onAppend).toHaveBeenCalledTimes(1)
    clickable.unmount()

    const decorative = mount(VtInput, {
      props: { prependIcon: 'tabler-user' },
      slots: { default: () => h('input') }
    })
    const icon = decorative.find('.vt-input__prepend .vt-icon')
    expect(icon.attributes('aria-label')).toBeUndefined()
    expect(icon.attributes('aria-hidden')).toBe('true')
  })

  it('剩余 attrs（data-* / aria-* / 事件）透传到根元素', async () => {
    const onClick = vi.fn()
    const wrapper = mount(VtInput, {
      attrs: {
        'data-testid': 'nick-input',
        'aria-label': '昵称输入',
        onClick
      },
      props: { class: 'extra-class' },
      slots: { default: () => h('input') }
    })
    const root = wrapper.find('.vt-input')
    expect(root.classes()).toContain('vt-input')
    expect(root.classes()).toContain('extra-class')
    expect(root.attributes('data-testid')).toBe('nick-input')
    expect(root.attributes('aria-label')).toBe('昵称输入')
    await root.trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('reset() 通过 update:modelValue 回写 null 同步受控值', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtInput, {
      props: { modelValue: 'abc', rules: [requiredRule], 'onUpdate:modelValue': onUpdate },
      slots: { default: () => h('input') }
    })
    const vm = wrapper.vm as unknown as { reset: () => Promise<void> }
    await vm.reset()
    await nextTick()
    expect(onUpdate).toHaveBeenCalledWith(null)
  })

  it('name 优先作为 VtForm 注册 id（对齐 Vuetify：name ?? id）', async () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(VtForm, null, {
              default: () =>
                h(
                  VtInput,
                  { id: 'nick', name: 'nickname-field', rules: [requiredRule] },
                  { default: () => h('input') }
                )
            })
        }
      })
    )
    const result = await (
      wrapper.findComponent(VtForm).vm as unknown as {
        validate: () => Promise<{ valid: boolean; errors: Array<{ id: string }> }>
      }
    ).validate()
    expect(result.valid).toBe(false)
    expect(result.errors[0].id).toBe('nickname-field')
    expect(wrapper.find('.vt-input__message').text()).toBe('必填')
  })
})

describe('VtField（Vuetify VField 子集）', () => {
  it('label 与控件通过 for / id 关联，默认插槽拿到 props.id / aria-describedby', () => {
    const wrapper = mount(VtField, {
      props: { id: 'amount', label: '金额', dirty: true },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })

    const root = wrapper.find('.vt-input-field')
    expect(root.attributes('data-variant')).toBe('filled')
    expect(root.attributes('data-active')).toBeDefined()
    const label = wrapper.find('.vt-input-field__label')
    expect(label.attributes('for')).toBe('amount')
    expect(wrapper.find('input').attributes('id')).toBe('amount')
    expect(wrapper.find('input').classes()).toContain('vt-input-field__input')
    expect(wrapper.find('input').attributes('aria-describedby')).toBe('amount-messages')
  })

  it('label 插槽自定义内容；single-line 不渲染 label', () => {
    const custom = mount(VtField, {
      props: { id: 'x', label: '忽略' },
      slots: {
        label: () => '自定义',
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    expect(custom.find('.vt-input-field__label').text()).toBe('自定义')
    custom.unmount()

    const single = mount(VtField, {
      props: { id: 'y', label: '忽略', singleLine: true },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    expect(single.find('.vt-input-field__label').exists()).toBe(false)
  })

  it('active / focused / error / disabled 状态与前置后置图标点击回调', async () => {
    const onClickPrepend = vi.fn()
    const onClickAppend = vi.fn()
    const wrapper = mount(VtField, {
      props: {
        id: 'search',
        active: true,
        error: true,
        disabled: true,
        prependInnerIcon: 'tabler-search',
        appendInnerIcon: 'tabler-filter',
        'onClick:prependInner': onClickPrepend,
        'onClick:appendInner': onClickAppend
      },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    const root = wrapper.find('.vt-input-field')
    expect(root.attributes('data-active')).toBeDefined()
    expect(root.attributes('data-error')).toBeDefined()
    expect(root.attributes('data-disabled')).toBeDefined()
    expect(root.attributes('data-prepended')).toBeDefined()
    expect(root.attributes('data-appended')).toBeDefined()

    await wrapper.find('.vt-input-field__prepend-inner .vt-icon').trigger('click')
    await wrapper.find('.vt-input-field__append-inner .vt-icon').trigger('click')
    expect(onClickPrepend).toHaveBeenCalledTimes(1)
    expect(onClickAppend).toHaveBeenCalledTimes(1)
  })

  it('clearable：dirty 时显示清空，点击触发 onClick:clear', async () => {
    const onClickClear = vi.fn()
    const wrapper = mount(VtField, {
      props: { id: 'q', dirty: true, clearable: true, 'onClick:clear': onClickClear },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    const clear = wrapper.find('.vt-input-field__clearable')
    expect(clear.exists()).toBe(true)
    expect(wrapper.find('.vt-input-field').attributes('data-dirty')).toBeDefined()
    await clear.find('.vt-icon').trigger('click')
    expect(onClickClear).toHaveBeenCalledTimes(1)
  })

  it('color：语义色走 data-color 且不写内联；自定义 CSS 颜色写到 --vt-text-field-accent', () => {
    const semantic = mount(VtField, {
      props: { id: 'a', color: 'primary' },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    const semanticRoot = semantic.find('.vt-input-field')
    expect(semanticRoot.attributes('data-color')).toBe('primary')
    // 旧实现会把 color="primary" 写进 --vt-text-field-accent 内联样式（非法 CSS 值，覆盖语义色）
    expect(semanticRoot.attributes('style') ?? '').not.toContain('--vt-text-field-accent')
    expect(matchingRuleBodies(semanticRoot.element).join('\n')).toContain(
      '--vt-text-field-accent: var(--vt-color-primary)'
    )
    semantic.unmount()

    const custom = mount(VtField, {
      props: { id: 'b', color: '#ff0000' },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    const root = custom.find('.vt-input-field')
    expect(root.attributes('data-color')).toBeUndefined()
    expect(root.attributes('style')).toContain('--vt-text-field-accent: #ff0000')
    custom.unmount()

    const invalid = mount(VtField, {
      props: { id: 'c', color: 'red' },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    const invalidRoot = invalid.find('.vt-input-field')
    expect(invalidRoot.attributes('style') ?? '').not.toContain('--vt-text-field-accent')
    expect(invalidRoot.attributes('data-color')).toBeUndefined()
  })

  it('label 存在时输出 data-has-label；无 label / single-line 时输出 data-no-label', () => {
    const withLabel = mount(VtField, {
      props: { id: 'hl', label: '标签' },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    const root = withLabel.find('.vt-input-field')
    expect(root.attributes('data-has-label')).toBe('')
    expect(root.attributes('data-no-label')).toBeUndefined()
    withLabel.unmount()

    const noLabel = mount(VtField, {
      props: { id: 'nl' },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    expect(noLabel.find('.vt-input-field').attributes('data-has-label')).toBeUndefined()
    expect(noLabel.find('.vt-input-field').attributes('data-no-label')).toBeDefined()
    noLabel.unmount()

    const single = mount(VtField, {
      props: { id: 'sl', label: '忽略', singleLine: true },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    expect(single.find('.vt-input-field').attributes('data-has-label')).toBeUndefined()
  })

  it('disabled 时 prepend-inner / append-inner 图标也传 disabled', () => {
    const wrapper = mount(VtField, {
      props: {
        id: 'd',
        disabled: true,
        prependInnerIcon: 'tabler-search',
        appendInnerIcon: 'tabler-filter',
        'onClick:prependInner': vi.fn(),
        'onClick:appendInner': vi.fn()
      },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    for (const selector of [
      '.vt-input-field__prepend-inner .vt-icon',
      '.vt-input-field__append-inner .vt-icon'
    ]) {
      const icon = wrapper.find(selector)
      expect(icon.attributes('data-disabled')).toBeDefined()
      expect(icon.attributes('aria-disabled')).toBe('true')
      expect(icon.attributes('tabindex')).toBe('-1')
    }
  })

  it('可点击的 prepend-inner / append-inner 图标带 aria-label', () => {
    const wrapper = mount(VtField, {
      props: {
        id: 'al',
        prependInnerIcon: 'tabler-search',
        appendInnerIcon: 'tabler-filter',
        'onClick:prependInner': vi.fn(),
        'onClick:appendInner': vi.fn()
      },
      slots: {
        default: (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)
      }
    })
    const prepend = wrapper.find('.vt-input-field__prepend-inner .vt-icon')
    const append = wrapper.find('.vt-input-field__append-inner .vt-icon')
    expect(prepend.attributes('aria-label')).toBe('前置内部操作')
    expect(prepend.attributes('role')).toBe('button')
    expect(append.attributes('aria-label')).toBe('后置内部操作')
    expect(append.attributes('role')).toBe('button')
  })

  it('非受控 focus() / blur() 更新 data-focused', async () => {
    const wrapper = mount(VtField, {
      props: { id: 'u' },
      slots: {
        default: (slotProps: {
          focus: () => void
          blur: () => void
          props: Record<string, string>
        }) => [
          h('button', { class: 'focus-btn', onClick: slotProps.focus }),
          h('button', { class: 'blur-btn', onClick: slotProps.blur }),
          h('input', slotProps.props)
        ]
      }
    })
    const root = wrapper.find('.vt-input-field')
    expect(root.attributes('data-focused')).toBeUndefined()
    await wrapper.find('.focus-btn').trigger('click')
    expect(root.attributes('data-focused')).toBeDefined()
    await wrapper.find('.blur-btn').trigger('click')
    expect(root.attributes('data-focused')).toBeUndefined()
  })

  it('focused 受控 + focus()/blur() 插槽方法', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtField, {
      props: { id: 'z', focused: false, 'onUpdate:focused': onUpdate },
      slots: {
        default: (slotProps: { focus: () => void; blur: () => void }) => [
          h('button', { class: 'focus-btn', onClick: slotProps.focus }),
          h('button', { class: 'blur-btn', onClick: slotProps.blur })
        ]
      }
    })
    await wrapper.find('.focus-btn').trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(true)
    await wrapper.find('.blur-btn').trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(false)
  })
})

describe('VtField 样式契约（text-field.css 规则命中根元素自身）', () => {
  const defaultSlot = (slotProps: { props: Record<string, string> }) => h('input', slotProps.props)

  it('filled / outlined 的变体、聚焦与错误样式作用在 .vt-input-field 根自身', () => {
    const filled = mount(VtField, {
      props: { id: 'filled', variant: 'filled' },
      slots: { default: defaultSlot }
    })
    const filledBodies = matchingRuleBodies(filled.find('.vt-input-field').element).join('\n')
    expect(filledBodies).toContain('background-color: var(--vt-text-field-filled-bg)')
    expect(filledBodies).toContain('border-bottom: 1px solid var(--vt-text-field-border-color)')
    filled.unmount()

    const outlinedFocused = mount(VtField, {
      props: { id: 'of', variant: 'outlined', focused: true },
      slots: { default: defaultSlot }
    })
    const focusedBodies = matchingRuleBodies(outlinedFocused.find('.vt-input-field').element).join(
      '\n'
    )
    expect(focusedBodies).toContain('border-color: var(--vt-text-field-accent)')
    expect(focusedBodies).toContain('box-shadow: inset 0 0 0 1px var(--vt-text-field-accent)')
    outlinedFocused.unmount()

    const outlinedError = mount(VtField, {
      props: { id: 'oe', variant: 'outlined', error: true },
      slots: { default: defaultSlot }
    })
    expect(matchingRuleBodies(outlinedError.find('.vt-input-field').element).join('\n')).toContain(
      'border-color: var(--vt-color-danger)'
    )
  })

  it('label 激活时浮动：规则依赖 data-has-label，命中 label 与 __field', () => {
    const wrapper = mount(VtField, {
      props: { id: 'float', label: '金额', active: true },
      slots: { default: defaultSlot }
    })
    const root = wrapper.find('.vt-input-field')
    expect(root.attributes('data-has-label')).toBe('')
    const labelBodies = matchingRuleBodies(wrapper.find('.vt-input-field__label').element).join(
      '\n'
    )
    expect(labelBodies).toContain('top: var(--vt-text-field-label-top)')
    expect(labelBodies).toContain('transform: translateY(0) scale(0.75)')
    const fieldBodies = matchingRuleBodies(wrapper.find('.vt-input-field__field').element).join(
      '\n'
    )
    expect(fieldBodies).toContain('padding-block-start: var(--vt-text-field-label-offset)')
  })

  it('clearable 是 __field 的兄弟：hover 根元素时显示', () => {
    const wrapper = mount(VtField, {
      props: { id: 'hover', dirty: true, clearable: true },
      slots: { default: defaultSlot }
    })
    const clearable = wrapper.find('.vt-input-field__clearable')
    expect(clearable.exists()).toBe(true)
    expect(hoverRuleBodies(clearable.element).join('\n')).toContain('opacity: 1')
  })

  it('禁用态整体作用在根元素（opacity + pointer-events）', () => {
    const wrapper = mount(VtField, {
      props: { id: 'dis', disabled: true },
      slots: { default: defaultSlot }
    })
    const bodies = matchingRuleBodies(wrapper.find('.vt-input-field').element).join('\n')
    expect(bodies).toContain('opacity: var(--vt-disabled-opacity)')
    expect(bodies).toContain('pointer-events: none')
  })
})

describe('VtInput + VtField 组合', () => {
  it('共用 id 且消息可见时，aria-describedby 指向实际渲染的消息元素', () => {
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h(
              VtInput,
              { id: 'combo', hint: '字段提示', persistentHint: true },
              {
                default: () =>
                  h(
                    VtField,
                    { id: 'combo', label: '组合字段' },
                    {
                      default: (slotProps: { props: Record<string, string> }) =>
                        h('input', slotProps.props)
                    }
                  )
              }
            )
        }
      })
    )
    const input = wrapper.find('input')
    expect(input.attributes('aria-describedby')).toBe('combo-messages')
    expect(wrapper.find('#combo-messages').exists()).toBe(true)
    expect(wrapper.find('.vt-input__message').text()).toBe('字段提示')
  })
})

describe('票据 47 导出、文档与 Demo 一致性', () => {
  const indexTs = readFileSync(resolve(process.cwd(), 'packages/ui/src/index.ts'), 'utf8')
  const fieldSource = readFileSync(
    resolve(process.cwd(), 'packages/ui/src/components/VtField.vue'),
    'utf8'
  )
  const docsMd = readFileSync(
    resolve(process.cwd(), 'apps/docs/components/label-input-field.md'),
    'utf8'
  )
  const fieldDemo = readFileSync(
    resolve(process.cwd(), 'apps/docs/demos/label-input-field/field.vue'),
    'utf8'
  )
  const inputDemo = readFileSync(
    resolve(process.cwd(), 'apps/docs/demos/label-input-field/input.vue'),
    'utf8'
  )

  it('index.ts 导出 InputDensity / InputDirection / InputValidationProps', () => {
    expect(indexTs).toContain('InputDensity')
    expect(indexTs).toContain('InputDirection')
    expect(indexTs).toContain('InputValidationProps')
  })

  it('文档与实现一致：不声明未实现的 base-color / reverse', () => {
    expect(docsMd).not.toContain('base-color')
    expect(docsMd).not.toContain('data-reverse')
    expect(docsMd).not.toMatch(/\breverse\b/)
    expect(fieldSource).not.toContain('baseColor')
    expect(fieldSource).not.toContain('reverse')
  })

  it('field Demo：VtInput 与 VtField 同 id 且消息可见，aria-describedby 有落点', () => {
    const inputTag = fieldDemo.match(/<VtInput\b[\s\S]*?>/)?.[0] ?? ''
    const fieldTag = fieldDemo.match(/<VtField\b[\s\S]*?>/)?.[0] ?? ''
    expect(inputTag).toContain('id="field-demo"')
    expect(fieldTag).toContain('id="field-demo"')
    // 没有常驻消息时 VtInput 不会渲染 details，#field-demo-messages 节点不存在
    expect(inputTag).toContain('persistent-hint')
  })

  it('input Demo：输入框绑定值与焦点，rules 才会产生可见反馈', () => {
    const inputTag = inputDemo.match(/<input\b[\s\S]*?\/>/)?.[0] ?? ''
    expect(inputDemo).toContain(':model-value="value"')
    expect(inputDemo).toContain(':focused="focused"')
    expect(inputTag).toContain('v-model="value"')
    expect(inputTag).toContain(':aria-describedby="messagesId.value"')
    expect(inputDemo).toContain('@focus="focused = true"')
    expect(inputDemo).toContain('@blur="focused = false"')
  })
})
