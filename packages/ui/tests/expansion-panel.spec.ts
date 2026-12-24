import { describe, expect, it } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import {
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels,
  VtIcon
} from '../src'

const components = {
  VtExpansionPanels,
  VtExpansionPanel,
  VtExpansionPanelTitle,
  VtExpansionPanelText
}

function expectedIconHtml(icon: string): string {
  return mount(VtIcon, { props: { icon } }).find('svg').html()
}

function simplePanel(value: string, title: string, text = `${title} body`) {
  return h(VtExpansionPanel, { value, title, text })
}

describe('VtExpansionPanels 默认属性与 DOM 钩子', () => {
  it('根元素输出 data-vt-part="expansion-panels" / data-variant="default" 与面板钩子', () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `
    })
    const group = wrapper.find('.vt-expansion-panels')
    expect(group.exists()).toBe(true)
    expect(group.attributes('data-vt-part')).toBe('expansion-panels')
    expect(group.attributes('data-variant')).toBe('default')
    expect(group.attributes('data-focusable')).toBe('')

    const panels = wrapper.findAll('.vt-expansion-panel')
    expect(panels).toHaveLength(2)
    expect(panels[0].attributes('data-vt-part')).toBe('expansion-panel')
    expect(panels[0].attributes('data-state')).toBe('closed')
    expect(panels[1].attributes('data-state')).toBe('closed')

    const title = panels[0].find('[data-vt-part="expansion-panel-title"]')
    expect(title.element.tagName).toBe('BUTTON')
    expect(title.attributes('type')).toBe('button')
    expect(title.attributes('aria-expanded')).toBe('false')

    const text = panels[0].find('[data-vt-part="expansion-panel-text"]')
    expect(text.attributes('role')).toBe('region')
    expect(title.attributes('aria-controls')).toBe(text.attributes('id'))
    expect(text.attributes('aria-labelledby')).toBe(title.attributes('id'))
  })

  it('外部 class / style / 属性透传到组与面板', () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels class="mb-4" data-testid="group" style="max-width: 480px">
          <VtExpansionPanel value="a" title="A" text="A body" class="custom" data-testid="panel" />
        </VtExpansionPanels>
      `
    })
    const group = wrapper.find('.vt-expansion-panels')
    expect(group.classes()).toContain('mb-4')
    expect(group.attributes('data-testid')).toBe('group')
    expect((group.element as HTMLElement).style.maxWidth).toBe('480px')
    const panel = wrapper.find('.vt-expansion-panel')
    expect(panel.classes()).toContain('custom')
    expect(panel.attributes('data-testid')).toBe('panel')
  })
})

describe('VtExpansionPanel 内容渲染与懒加载', () => {
  it('默认收起时不渲染内容，eager 面板初始即渲染内容', () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" eager />
        </VtExpansionPanels>
      `
    })
    const panels = wrapper.findAll('.vt-expansion-panel')
    expect(panels[0].find('.vt-expansion-panel-text__wrapper').exists()).toBe(false)
    expect(panels[1].find('.vt-expansion-panel-text__wrapper').text()).toContain('B body')
    expect(panels[1].attributes('data-eager')).toBe('')
  })

  it('展开后渲染内容，收起后内容区隐藏', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a" title="A" text="A body" />
        </VtExpansionPanels>
      `
    })
    await wrapper.find('button.vt-expansion-panel-title').trigger('click')
    await nextTick()
    expect(wrapper.find('.vt-expansion-panel-text__wrapper').text()).toContain('A body')
    await wrapper.find('button.vt-expansion-panel-title').trigger('click')
    await nextTick()
    const text = wrapper.find('[data-vt-part="expansion-panel-text"]')
    expect((text.element as HTMLElement).style.display).toBe('none')
    expect(wrapper.find('.vt-expansion-panel').attributes('data-state')).toBe('closed')
  })
})

describe('展开切换与 v-model', () => {
  it('非受控单选：点击切换并触发标量 update:modelValue', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels @update:model-value="$emit('update:modelValue', $event)">
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `,
      emits: ['update:modelValue']
    })
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    await titles[0].trigger('click')
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('open')
    expect(titles[0].attributes('aria-expanded')).toBe('true')

    await titles[1].trigger('click')
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('closed')
    expect(wrapper.findAll('.vt-expansion-panel')[1].attributes('data-state')).toBe('open')
    expect(wrapper.emitted('update:modelValue')).toEqual([['a'], ['b']])

    await wrapper.findAll('button.vt-expansion-panel-title')[1].trigger('click')
    expect(wrapper.findAll('.vt-expansion-panel')[1].attributes('data-state')).toBe('closed')
    expect(wrapper.emitted('update:modelValue')?.[2]).toEqual([undefined])
  })

  it('受控：点击只发事件不改内部状态，父级回写 modelValue 后才切换', async () => {
    const Wrapper = {
      components,
      props: { modelValue: { type: [String, Number, Array], default: 'b' } },
      emits: ['update:modelValue'],
      template: `
        <VtExpansionPanels :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)">
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `
    }
    const wrapper = mount(Wrapper, { props: { modelValue: 'b' } })
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    expect(wrapper.findAll('.vt-expansion-panel')[1].attributes('data-state')).toBe('open')

    await titles[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['a']])
    // 父级还没回写，UI 仍保持 B 展开
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('closed')
    expect(wrapper.findAll('.vt-expansion-panel')[1].attributes('data-state')).toBe('open')

    await wrapper.setProps({ modelValue: 'a' })
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('open')
    expect(wrapper.findAll('.vt-expansion-panel')[1].attributes('data-state')).toBe('closed')
  })

  it('multiple：多选输出数组，可同时展开与收起', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels multiple @update:model-value="$emit('update:modelValue', $event)">
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" />
          <VtExpansionPanel value="c" title="C" text="C body" />
        </VtExpansionPanels>
      `,
      emits: ['update:modelValue']
    })
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    await titles[0].trigger('click')
    await titles[2].trigger('click')
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('open')
    expect(wrapper.findAll('.vt-expansion-panel')[2].attributes('data-state')).toBe('open')
    expect(wrapper.emitted('update:modelValue')).toEqual([[['a']], [['a', 'c']]])

    await titles[0].trigger('click')
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('closed')
    expect(wrapper.emitted('update:modelValue')?.[2]).toEqual([['c']])
  })

  it('accordion 变体强制单选互斥并输出标量', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels variant="accordion" multiple @update:model-value="$emit('update:modelValue', $event)">
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `,
      emits: ['update:modelValue']
    })
    const group = wrapper.find('.vt-expansion-panels')
    expect(group.attributes('data-variant')).toBe('accordion')
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    await titles[0].trigger('click')
    await titles[1].trigger('click')
    const states = wrapper
      .findAll('.vt-expansion-panel')
      .map((panel) => panel.attributes('data-state'))
    expect(states).toEqual(['closed', 'open'])
    expect(wrapper.emitted('update:modelValue')).toEqual([['a'], ['b']])
  })

  it('mandatory 防止收起最后一项，mandatory="force" 初始展开第一个可用面板', async () => {
    const mandatory = mount({
      components,
      template: `
        <VtExpansionPanels mandatory>
          <VtExpansionPanel value="a" title="A" text="A body" />
        </VtExpansionPanels>
      `
    })
    const title = mandatory.find('button.vt-expansion-panel-title')
    await title.trigger('click')
    expect(mandatory.find('.vt-expansion-panel').attributes('data-state')).toBe('open')
    await title.trigger('click')
    expect(mandatory.find('.vt-expansion-panel').attributes('data-state')).toBe('open')

    const forced = mount({
      components,
      template: `
        <VtExpansionPanels mandatory="force">
          <VtExpansionPanel value="a" title="A" text="A body" disabled />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `
    })
    await nextTick()
    const panels = forced.findAll('.vt-expansion-panel')
    expect(panels[0].attributes('data-state')).toBe('closed')
    expect(panels[1].attributes('data-state')).toBe('open')
  })

  it('max 限制多选展开数量', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels multiple :max="2">
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" />
          <VtExpansionPanel value="c" title="C" text="C body" />
        </VtExpansionPanels>
      `
    })
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    await titles[0].trigger('click')
    await titles[1].trigger('click')
    await titles[2].trigger('click')
    const states = wrapper
      .findAll('.vt-expansion-panel')
      .map((panel) => panel.attributes('data-state'))
    expect(states).toEqual(['open', 'open', 'closed'])
  })

  it('value 缺省时用登记索引兜底，受控 modelValue 可选中对应面板', () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels :model-value="1">
          <VtExpansionPanel title="A" text="A body" />
          <VtExpansionPanel title="B" text="B body" />
        </VtExpansionPanels>
      `
    })
    const panels = wrapper.findAll('.vt-expansion-panel')
    expect(panels[0].attributes('data-state')).toBe('closed')
    expect(panels[1].attributes('data-state')).toBe('open')
  })

  it('in 占位让非受控面板初始展开；受控时以 modelValue 为准', () => {
    const uncontrolled = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a" title="A" text="A body" in />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `
    })
    expect(uncontrolled.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('open')

    const controlled = mount({
      components,
      template: `
        <VtExpansionPanels :model-value="'b'">
          <VtExpansionPanel value="a" title="A" text="A body" in />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `
    })
    expect(controlled.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('closed')
    expect(controlled.findAll('.vt-expansion-panel')[1].attributes('data-state')).toBe('open')
  })
})

describe('禁用 / 只读 / 键盘 / 图标 / 插槽 / 阴影', () => {
  it('面板与整组 disabled 禁用标题按钮；readonly 可聚焦但不切换', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a" title="A" text="A body" disabled />
          <VtExpansionPanel value="b" title="B" text="B body" readonly />
        </VtExpansionPanels>
      `
    })
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    expect(titles[0].attributes('disabled')).toBeDefined()
    expect(titles[0].attributes('tabindex')).toBe('-1')
    expect(wrapper.find('.vt-expansion-panel').attributes('data-disabled')).toBe('')
    await titles[0].trigger('click')
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('closed')

    expect(titles[1].attributes('disabled')).toBeUndefined()
    expect(wrapper.findAll('.vt-expansion-panel')[1].attributes('data-readonly')).toBe('')
    await titles[1].trigger('click')
    expect(wrapper.findAll('.vt-expansion-panel')[1].attributes('data-state')).toBe('closed')

    const group = mount({
      components,
      template: `
        <VtExpansionPanels disabled readonly>
          <VtExpansionPanel value="a" title="A" text="A body" />
        </VtExpansionPanels>
      `
    })
    expect(group.find('button.vt-expansion-panel-title').attributes('disabled')).toBeDefined()
    await group.find('button.vt-expansion-panel-title').trigger('click')
    expect(group.find('.vt-expansion-panel').attributes('data-state')).toBe('closed')
  })

  it('键盘 Enter / Space 切换，方向键在标题按钮间移动焦点', async () => {
    const wrapper = mount(
      {
        components,
        template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" />
        </VtExpansionPanels>
      `
      },
      { attachTo: document.body }
    )
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    await titles[0].trigger('keydown', { key: 'Enter' })
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('open')
    await titles[0].trigger('keydown', { key: ' ' })
    expect(wrapper.findAll('.vt-expansion-panel')[0].attributes('data-state')).toBe('closed')

    ;(titles[0].element as HTMLButtonElement).focus()
    await titles[0].trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement).toBe(titles[1].element)
    await titles[1].trigger('keydown', { key: 'ArrowUp' })
    expect(document.activeElement).toBe(titles[0].element)
    wrapper.unmount()
  })

  it('激活时标题图标带旋转状态，disableIconRotate 关闭旋转，自定义 expand/collapse 图标切换', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel
            value="a"
            title="A"
            text="A body"
            expand-icon="tabler-plus"
            collapse-icon="tabler-minus"
          />
          <VtExpansionPanel value="b">
            <VtExpansionPanelTitle disable-icon-rotate>B</VtExpansionPanelTitle>
            <VtExpansionPanelText>B body</VtExpansionPanelText>
          </VtExpansionPanel>
        </VtExpansionPanels>
      `
    })
    const titles = wrapper.findAll('button.vt-expansion-panel-title')
    expect(titles[0].attributes('data-state')).toBe('closed')
    expect(titles[0].attributes('data-disable-icon-rotate')).toBeUndefined()
    const firstIcon = wrapper.findAll('.vt-expansion-panel-title__icon svg')[0]
    expect(firstIcon.html()).toBe(expectedIconHtml('tabler-plus'))

    await titles[0].trigger('click')
    expect(titles[0].attributes('data-state')).toBe('open')
    expect(wrapper.findAll('.vt-expansion-panel-title__icon svg')[0].html()).toBe(
      expectedIconHtml('tabler-minus')
    )

    const secondText = titles[1].find('[data-vt-part="expansion-panel-title-icon"]')
    expect(secondText.exists()).toBe(true)
    await titles[1].trigger('click')
    expect(titles[1].attributes('data-disable-icon-rotate')).toBe('')
  })

  it('VtExpansionPanelTitle 的 expandIcon / collapseIcon 覆盖面板图标，hideActions 隐藏图标', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a">
            <VtExpansionPanelTitle expand-icon="tabler-star" collapse-icon="tabler-minus">
              标题 A
            </VtExpansionPanelTitle>
            <VtExpansionPanelText>内容 A</VtExpansionPanelText>
          </VtExpansionPanel>
          <VtExpansionPanel value="b">
            <VtExpansionPanelTitle hide-actions>标题 B</VtExpansionPanelTitle>
            <VtExpansionPanelText>内容 B</VtExpansionPanelText>
          </VtExpansionPanel>
        </VtExpansionPanels>
      `
    })
    const panels = wrapper.findAll('.vt-expansion-panel')
    const firstButton = panels[0].find('button.vt-expansion-panel-title')
    expect(firstButton.find('svg').html()).toBe(expectedIconHtml('tabler-star'))
    await firstButton.trigger('click')
    expect(firstButton.find('svg').html()).toBe(expectedIconHtml('tabler-minus'))

    const secondButton = panels[1].find('button.vt-expansion-panel-title')
    expect(secondButton.find('.vt-expansion-panel-title__icon').exists()).toBe(false)
    expect(panels[1].find('[data-vt-part="expansion-panel-text"]').exists()).toBe(true)
  })

  it('title / text 插槽与 actions 插槽（含 slotProps）生效，props 渲染默认内容', async () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a">
            <template #title>自定义标题</template>
            <template #actions="{ expanded }">
              <span class="custom-action">{{ expanded ? 'up' : 'down' }}</span>
            </template>
            <template #text>自定义正文</template>
          </VtExpansionPanel>
        </VtExpansionPanels>
      `
    })
    // #title 没有作用域参数，默认插槽直接渲染；actions 才有 slotProps
    expect(wrapper.text()).toContain('自定义标题')
    expect(wrapper.find('.custom-action').text()).toBe('down')
    const title = wrapper.find('button.vt-expansion-panel-title')
    await title.trigger('click')
    await nextTick()
    expect(wrapper.find('.custom-action').text()).toBe('up')
    expect(wrapper.find('.vt-expansion-panel-text__wrapper').text()).toContain('自定义正文')
  })

  it('elevation：面板显式值优先，面板未传时继承组 elevation', () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels :elevation="4">
          <VtExpansionPanel value="a" title="A" text="A body" />
          <VtExpansionPanel value="b" title="B" text="B body" :elevation="0" />
        </VtExpansionPanels>
      `
    })
    const panels = wrapper.findAll('.vt-expansion-panel')
    expect(
      (panels[0].element as HTMLElement).style.getPropertyValue('--vt-expansion-panel-elevation')
    ).toBe('var(--vt-elevation-4)')
    expect(
      (panels[1].element as HTMLElement).style.getPropertyValue('--vt-expansion-panel-elevation')
    ).toBe('var(--vt-elevation-0)')
  })
})

describe('SSR 与无障碍', () => {
  const axeRules = { rules: { region: { enabled: false } } }

  it('SSR 渲染面板结构并保持初始展开状态', async () => {
    const App = {
      render: () =>
        h(
          VtExpansionPanels,
          { variant: 'accordion', mandatory: true },
          {
            default: () => [
              h(VtExpansionPanel, { value: 'a', title: 'Alpha', text: 'Alpha body', in: true }),
              h(VtExpansionPanel, { value: 'b', title: 'Beta', text: 'Beta body' })
            ]
          }
        )
    }
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('data-vt-part="expansion-panels"')
    expect(html).toContain('data-variant="accordion"')
    expect(html).toContain('data-state="open"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('role="region"')
    expect(html).toContain('Alpha body')
    expect(html).toContain('<svg')
  })

  it('完整展开面板通过 axe 检查（含展开状态）', async () => {
    const wrapper = mount(
      {
        components,
        template: `
          <VtExpansionPanels mandatory>
            <VtExpansionPanel value="a" title="账户设置" text="在这里修改账户信息" in />
            <VtExpansionPanel value="b" title="通知设置" text="管理邮件与站内通知" />
          </VtExpansionPanels>
        `
      },
      { attachTo: document.body }
    )
    expect(await axe(wrapper.find('.vt-expansion-panels').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('展开 / 收起经过 VtExpandTransition', () => {
    const wrapper = mount({
      components,
      template: `
        <VtExpansionPanels>
          <VtExpansionPanel value="a" title="A" text="A body" />
        </VtExpansionPanels>
      `
    })
    expect(wrapper.findComponent({ name: 'VtExpandTransition' }).exists()).toBe(true)
  })
})
