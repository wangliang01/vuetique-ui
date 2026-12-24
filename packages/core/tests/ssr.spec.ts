import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  ButtonRoot,
  CheckboxIndicator,
  CheckboxRoot,
  InputRoot,
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
  SelectContent,
  SelectItem,
  SelectRoot,
  SelectTrigger,
  SwitchRoot,
  SwitchThumb
} from '../src'

describe('SSR 冒烟（renderToString）', () => {
  it('无头组件可在服务端渲染并输出稳定 id / data-* 钩子', async () => {
    const app = createSSRApp({
      render: () =>
        h('div', [
          h(
            SwitchRoot,
            { defaultValue: true, 'aria-label': 'Notify' },
            { default: () => h(SwitchThumb) }
          ),
          h(
            SelectRoot,
            { defaultValue: 'a' },
            {
              default: () => [
                h(SelectTrigger, { 'aria-label': 'Fruit' }),
                h(
                  SelectContent,
                  {},
                  {
                    default: () => h(SelectItem, { value: 'a' }, { default: () => 'Apple' })
                  }
                )
              ]
            }
          )
        ])
    })

    const html = await renderToString(app)
    expect(html).toContain('data-vt-part="switch-root"')
    expect(html).toContain('data-state="checked"')
    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain('data-vt-part="switch-thumb"')
    expect(html).toContain('role="combobox"')
    expect(html).toContain('aria-haspopup="listbox"')
    // 关闭态不挂浮层
    expect(html).not.toContain('role="listbox"')
  })

  it('表单基础控件可在服务端渲染并输出语义钩子', async () => {
    const app = createSSRApp({
      render: () =>
        h('div', [
          h(ButtonRoot, {}, { default: () => '保存' }),
          h(InputRoot, { defaultValue: 'abc', 'aria-label': '名称' }),
          h(
            CheckboxRoot,
            { defaultValue: 'indeterminate', 'aria-label': '全选', name: 'all' },
            { default: () => h(CheckboxIndicator, {}, { default: () => '✓' }) }
          ),
          h(
            RadioGroupRoot,
            { defaultValue: 'a', 'aria-label': '套餐', name: 'plan' },
            {
              default: () => [
                h(RadioGroupItem, { value: 'a' }, { default: () => [h(RadioGroupIndicator), 'A'] }),
                h(RadioGroupItem, { value: 'b' }, { default: () => [h(RadioGroupIndicator), 'B'] })
              ]
            }
          )
        ])
    })

    const html = await renderToString(app)
    expect(html).toContain('data-vt-part="button"')
    expect(html).toContain('type="button"')
    expect(html).toContain('data-vt-part="input"')
    expect(html).toContain('value="abc"')
    expect(html).toContain('role="checkbox"')
    expect(html).toContain('aria-checked="mixed"')
    expect(html).toContain('data-vt-part="checkbox-indicator"')
    expect(html).toContain('role="radiogroup"')
    expect(html).toContain('aria-orientation="vertical"')
    expect(html).toContain('role="radio"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain('data-vt-part="radio-indicator"')
    expect(html).toContain('name="plan"')
  })
})
