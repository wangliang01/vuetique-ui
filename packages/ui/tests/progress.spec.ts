import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtConfigProvider } from '@vuetique/core'
import { VtProgressCircular, VtProgressLinear } from '../src'

describe('VtProgressLinear', () => {
  it('默认对齐 默认主题全局默认 props：6px 高度、rounded / rounded-bar、progressbar 语义与 0% 进度', () => {
    const wrapper = mount(VtProgressLinear, { attrs: { 'aria-label': '上传进度' } })
    const root = wrapper.find('.vt-progress-linear')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('progress-linear')
    expect(root.attributes('role')).toBe('progressbar')
    expect(root.attributes('aria-valuemin')).toBe('0')
    expect(root.attributes('aria-valuemax')).toBe('100')
    expect(root.attributes('aria-valuenow')).toBe('0')
    expect(root.attributes('aria-hidden')).toBe('false')
    expect(root.attributes('data-rounded')).toBeDefined()
    expect(root.attributes('data-rounded-bar')).toBeDefined()

    const el = root.element as HTMLElement
    expect(el.style.height).toBe('6px')
    expect(el.style.getPropertyValue('--vt-progress-linear-height')).toBe('6px')
    // 默认主题默认值：bg-color 默认为轨道色（--vt-color-fill）
    expect(el.style.getPropertyValue('--vt-progress-linear-bg-color')).toBe('var(--vt-color-fill)')

    const bar = root.find('.vt-progress-linear__determinate')
    expect(bar.exists()).toBe(true)
    expect(bar.attributes('data-vt-part')).toBe('progress-linear-determinate')
    expect((bar.element as HTMLElement).style.width).toBe('0%')
    expect(root.find('.vt-progress-linear__indeterminate').exists()).toBe(false)
    expect(root.find('.vt-progress-linear__background').exists()).toBe(true)
    expect(root.find('.vt-progress-linear__buffer').exists()).toBe(true)
  })

  it('model-value / max 归一化为 0–100 的百分比，并用 aria-valuemax 输出原始 max', () => {
    const half = mount(VtProgressLinear, { props: { modelValue: 50 } })
    expect(half.find('.vt-progress-linear').attributes('aria-valuenow')).toBe('50')
    expect((half.find('.vt-progress-linear__determinate').element as HTMLElement).style.width).toBe(
      '50%'
    )

    const over = mount(VtProgressLinear, { props: { modelValue: 150 } })
    expect(over.find('.vt-progress-linear').attributes('aria-valuenow')).toBe('100')
    expect((over.find('.vt-progress-linear__determinate').element as HTMLElement).style.width).toBe(
      '100%'
    )

    const under = mount(VtProgressLinear, { props: { modelValue: -20 } })
    expect(under.find('.vt-progress-linear').attributes('aria-valuenow')).toBe('0')
    expect(
      (under.find('.vt-progress-linear__determinate').element as HTMLElement).style.width
    ).toBe('0%')

    const customMax = mount(VtProgressLinear, { props: { modelValue: 50, max: 200 } })
    expect(customMax.find('.vt-progress-linear').attributes('aria-valuemax')).toBe('200')
    expect(customMax.find('.vt-progress-linear').attributes('aria-valuenow')).toBe('25')
    expect(
      (customMax.find('.vt-progress-linear__determinate').element as HTMLElement).style.width
    ).toBe('25%')

    const strings = mount(VtProgressLinear, { props: { modelValue: '75', max: '100' } })
    expect(strings.find('.vt-progress-linear').attributes('aria-valuenow')).toBe('75')
    expect(strings.find('.vt-progress-linear').attributes('aria-valuemax')).toBe('100')
  })

  it('indeterminate 渲染 long / short 两条动画条，省略 aria-valuenow 与确定条', () => {
    const wrapper = mount(VtProgressLinear, {
      props: { indeterminate: true },
      attrs: { 'aria-label': '加载中' }
    })
    const root = wrapper.find('.vt-progress-linear')
    expect(root.attributes('data-indeterminate')).toBeDefined()
    expect(root.attributes('aria-valuenow')).toBeUndefined()
    expect(root.find('.vt-progress-linear__determinate').exists()).toBe(false)
    const indicator = root.find('.vt-progress-linear__indeterminate')
    expect(indicator.exists()).toBe(true)
    expect(indicator.find('.long').exists()).toBe(true)
    expect(indicator.find('.short').exists()).toBe(true)
  })

  it('height 支持数字与数字字符串；active=false 时高度归零并标记 aria-hidden', () => {
    const numeric = mount(VtProgressLinear, { props: { height: 8 } })
    const numericEl = numeric.find('.vt-progress-linear').element as HTMLElement
    expect(numericEl.style.height).toBe('8px')
    expect(numericEl.style.getPropertyValue('--vt-progress-linear-height')).toBe('8px')

    const stringValue = mount(VtProgressLinear, { props: { height: '10' } })
    const stringEl = stringValue.find('.vt-progress-linear').element as HTMLElement
    expect(stringEl.style.height).toBe('10px')
    expect(stringEl.style.getPropertyValue('--vt-progress-linear-height')).toBe('10px')

    const inactive = mount(VtProgressLinear, {
      props: { active: false, indeterminate: true, height: 6 },
      attrs: { 'aria-label': '暂停' }
    })
    const inactiveRoot = inactive.find('.vt-progress-linear')
    expect((inactiveRoot.element as HTMLElement).style.height).toBe('0px')
    expect(inactiveRoot.attributes('aria-hidden')).toBe('true')
    expect(inactiveRoot.attributes('data-active')).toBeUndefined()
    expect(
      mount(VtProgressLinear).find('.vt-progress-linear').attributes('data-active')
    ).toBeDefined()
  })

  it('rounded / rounded-bar 默认开启（默认主题默认值），显式 false 时移除钩子', () => {
    const defaults = mount(VtProgressLinear)
    expect(defaults.find('.vt-progress-linear').attributes('data-rounded')).toBeDefined()
    expect(defaults.find('.vt-progress-linear').attributes('data-rounded-bar')).toBeDefined()

    const optOut = mount(VtProgressLinear, { props: { rounded: false, roundedBar: false } })
    expect(optOut.find('.vt-progress-linear').attributes('data-rounded')).toBeUndefined()
    expect(optOut.find('.vt-progress-linear').attributes('data-rounded-bar')).toBeUndefined()

    const explicit = mount(VtProgressLinear, { props: { rounded: true, roundedBar: true } })
    expect(explicit.find('.vt-progress-linear').attributes('data-rounded')).toBeDefined()
    expect(explicit.find('.vt-progress-linear').attributes('data-rounded-bar')).toBeDefined()
  })

  it('语义色 / 自定义色通过局部 CSS 变量传入，自定义色不写入样式文件', () => {
    const semantic = mount(VtProgressLinear, {
      props: { color: 'primary', bgColor: 'background' }
    })
    const semanticRoot = semantic.find('.vt-progress-linear')
    const semanticEl = semanticRoot.element as HTMLElement
    expect(semanticRoot.attributes('data-color')).toBe('primary')
    expect(semanticEl.style.getPropertyValue('--vt-progress-linear-bar-color')).toBe(
      'var(--vt-color-primary)'
    )
    expect(semanticEl.style.getPropertyValue('--vt-progress-linear-bg-color')).toBe(
      'var(--vt-color-background)'
    )

    // 显式传空 bg-color 时背景回退到 color（Vuetify 的 bgColor || color 语义）
    const shared = mount(VtProgressLinear, { props: { color: 'success', bgColor: '' } })
    expect(
      (shared.find('.vt-progress-linear').element as HTMLElement).style.getPropertyValue(
        '--vt-progress-linear-bg-color'
      )
    ).toBe('var(--vt-color-success)')

    // 自定义 CSS 颜色原样传入，且不产生 data-color 语义钩子
    const custom = mount(VtProgressLinear, {
      props: { color: '#123456', bgColor: 'rgb(0 0 0 / 0.5)' }
    })
    const customRoot = custom.find('.vt-progress-linear')
    const customEl = customRoot.element as HTMLElement
    expect(customRoot.attributes('data-color')).toBeUndefined()
    expect(customEl.style.getPropertyValue('--vt-progress-linear-bar-color')).toBe('#123456')
    expect(customEl.style.getPropertyValue('--vt-progress-linear-bg-color')).toBe(
      'rgb(0 0 0 / 0.5)'
    )

    // 未知颜色名忽略，回退到 currentColor
    const unknown = mount(VtProgressLinear, { props: { color: 'not-a-color' } })
    expect(
      (unknown.find('.vt-progress-linear').element as HTMLElement).style.getPropertyValue(
        '--vt-progress-linear-bar-color'
      )
    ).toBe('')
  })

  it('buffer-value 渲染缓冲条，buffer / bg / color 的取色优先级与 Vuetify 一致', () => {
    const wrapper = mount(VtProgressLinear, {
      props: { modelValue: 30, bufferValue: 60, color: 'primary', bgColor: 'info' }
    })
    const buffer = wrapper.find('.vt-progress-linear__buffer')
    expect((buffer.element as HTMLElement).style.width).toBe('60%')
    expect(
      (wrapper.find('.vt-progress-linear').element as HTMLElement).style.getPropertyValue(
        '--vt-progress-linear-buffer-color'
      )
    ).toBe('var(--vt-color-info)')

    const over = mount(VtProgressLinear, { props: { bufferValue: 130 } })
    expect((over.find('.vt-progress-linear__buffer').element as HTMLElement).style.width).toBe(
      '100%'
    )

    const explicit = mount(VtProgressLinear, {
      props: { bufferColor: 'warning', color: 'primary' }
    })
    expect(
      (explicit.find('.vt-progress-linear').element as HTMLElement).style.getPropertyValue(
        '--vt-progress-linear-buffer-color'
      )
    ).toBe('var(--vt-color-warning)')

    const opacity = mount(VtProgressLinear, { props: { bgOpacity: 0.5, bufferOpacity: '0.25' } })
    expect(
      (opacity.find('.vt-progress-linear__background').element as HTMLElement).style.opacity
    ).toBe('0.5')
    expect((opacity.find('.vt-progress-linear__buffer').element as HTMLElement).style.opacity).toBe(
      '0.25'
    )
  })

  it('stream 渲染虚线流，并让背景让位、宽度按 buffer 计算', () => {
    const wrapper = mount(VtProgressLinear, {
      props: { stream: true, modelValue: 40, bufferValue: 60, height: 8 }
    })
    const root = wrapper.find('.vt-progress-linear')
    expect(root.attributes('data-stream')).toBeDefined()
    const stream = root.find('.vt-progress-linear__stream')
    expect(stream.attributes('data-vt-part')).toBe('progress-linear-stream')
    const streamEl = stream.element as HTMLElement
    expect(streamEl.style.right).toBe('-8px')
    expect(streamEl.style.top).toBe('calc(50% - 2px)')
    expect(streamEl.style.width).toBe('40%')
    expect(streamEl.style.borderTop).toContain('dotted')
    expect((root.find('.vt-progress-linear__background').element as HTMLElement).style.width).toBe(
      '0px'
    )
  })

  it('reverse 反转定位钩子；RTL 环境下默认反转', () => {
    const reversed = mount(VtProgressLinear, { props: { reverse: true } })
    expect(reversed.find('.vt-progress-linear').attributes('data-reverse')).toBeDefined()
    expect(mount(VtProgressLinear).find('.vt-progress-linear').attributes('data-reverse')).toBe(
      undefined
    )

    const rtl = mount(
      {
        render: () => h(VtConfigProvider, { dir: 'rtl' }, { default: () => h(VtProgressLinear) })
      },
      { attachTo: document.body }
    )
    expect(rtl.find('.vt-progress-linear').attributes('data-reverse')).toBeDefined()
    rtl.unmount()
  })

  it('striped 输出条纹钩子；tag 与外部 attrs 透传', () => {
    const wrapper = mount(VtProgressLinear, {
      props: { striped: true, tag: 'section' },
      attrs: { class: 'extra', 'data-testid': 'bar' }
    })
    expect(wrapper.element.tagName).toBe('SECTION')
    const root = wrapper.find('.vt-progress-linear')
    expect(root.classes()).toContain('extra')
    expect(root.attributes('data-testid')).toBe('bar')
    expect(root.attributes('data-striped')).toBeDefined()
  })

  it('外部 style 优先于内部尺寸 / 颜色样式（对齐 Vuetify props.style 放最后）', () => {
    const linear = mount(VtProgressLinear, {
      props: { height: 6, color: 'primary' },
      attrs: { style: 'height: 30px; color: rgb(255, 0, 0)' }
    })
    const linearEl = linear.find('.vt-progress-linear').element as HTMLElement
    expect(linearEl.style.height).toBe('30px')
    expect(linearEl.style.color).toBe('rgb(255, 0, 0)')

    const circular = mount(VtProgressCircular, {
      props: { size: 32, color: 'primary' },
      attrs: { style: 'width: 40px' }
    })
    const circularEl = circular.find('.vt-progress-circular').element as HTMLElement
    expect(circularEl.style.width).toBe('40px')
  })

  it('默认插槽接收 value / buffer，渲染在内容层', () => {
    const wrapper = mount(VtProgressLinear, {
      props: { modelValue: 30, bufferValue: 60 },
      slots: {
        default: ({ value, buffer }: { value: number; buffer: number }) =>
          h('span', { class: 'label' }, `${Math.round(value)}% / ${Math.round(buffer)}%`)
      }
    })
    const content = wrapper.find('.vt-progress-linear__content')
    expect(content.exists()).toBe(true)
    expect(content.attributes('data-vt-part')).toBe('progress-linear-content')
    expect(content.find('.label').text()).toBe('30% / 60%')
    expect(wrapper.find('.vt-progress-linear__content').attributes('aria-hidden')).toBeUndefined()

    expect(mount(VtProgressLinear).find('.vt-progress-linear__content').exists()).toBe(false)
  })

  it('通过 axe 无障碍检查（提供 aria-label）', async () => {
    const wrapper = mount(VtProgressLinear, {
      props: { modelValue: 60, color: 'primary', rounded: true },
      attrs: { 'aria-label': '上传进度' },
      attachTo: document.body
    })
    expect(
      await axe(wrapper.find('.vt-progress-linear').element, {
        rules: { region: { enabled: false } }
      })
    ).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 渲染输出 progressbar 结构与内联高度', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(VtProgressLinear, { modelValue: 42, height: 6, color: 'primary' })
      })
    )
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="42"')
    expect(html).toContain('vt-progress-linear')
    expect(html).toContain('width:42%')
  })
})

describe('VtProgressCircular', () => {
  const circumference = 2 * Math.PI * 20

  function viewBoxOf(wrapper: ReturnType<typeof mount>): string {
    return wrapper.find('svg').element.getAttribute('viewBox') ?? ''
  }

  it('默认渲染 32px 圆环：progressbar 语义与 SVG 几何对齐 Vuetify', () => {
    const wrapper = mount(VtProgressCircular, { attrs: { 'aria-label': '加载中' } })
    const root = wrapper.find('.vt-progress-circular')
    expect(root.attributes('data-vt-part')).toBe('progress-circular')
    expect(root.attributes('role')).toBe('progressbar')
    expect(root.attributes('aria-valuemin')).toBe('0')
    expect(root.attributes('aria-valuemax')).toBe('100')
    expect(root.attributes('aria-valuenow')).toBe('0')
    expect(root.attributes('data-size')).toBe('default')
    expect(root.attributes('data-indeterminate')).toBeUndefined()

    const svg = root.find('svg')
    expect(svg.attributes('data-vt-part')).toBe('progress-circular-svg')
    const diameter = (20 / (1 - 4 / 32)) * 2
    expect(Number(viewBoxOf(root).split(' ')[2])).toBeCloseTo(diameter, 10)

    const circles = root.findAll('circle')
    expect(circles).toHaveLength(2)
    const underlay = root.find('.vt-progress-circular__underlay')
    const overlay = root.find('.vt-progress-circular__overlay')
    expect(underlay.attributes('data-vt-part')).toBe('progress-circular-underlay')
    expect(overlay.attributes('data-vt-part')).toBe('progress-circular-overlay')
    expect(underlay.attributes('cx')).toBe('50%')
    expect(underlay.attributes('cy')).toBe('50%')
    expect(underlay.attributes('fill')).toBe('transparent')
    expect(Number(underlay.attributes('r'))).toBe(20)
    expect(Number(overlay.attributes('r'))).toBe(20)
    expect(Number(overlay.attributes('stroke-width'))).toBeCloseTo((4 / 32) * diameter, 10)
    expect(Number(overlay.attributes('stroke-dasharray'))).toBeCloseTo(circumference, 10)
    expect(parseFloat(overlay.attributes('stroke-dashoffset') ?? '')).toBeCloseTo(circumference, 10)
    expect(underlay.attributes('stroke-dashoffset')).toBe('0')
    expect(root.find('.vt-progress-circular__content').exists()).toBe(false)
  })

  it('model-value 归一化为 0–100 并驱动 stroke-dashoffset', () => {
    const half = mount(VtProgressCircular, { props: { modelValue: 50 } })
    expect(half.find('.vt-progress-circular').attributes('aria-valuenow')).toBe('50')
    expect(
      parseFloat(half.find('.vt-progress-circular__overlay').attributes('stroke-dashoffset') ?? '')
    ).toBeCloseTo(circumference / 2, 10)

    const full = mount(VtProgressCircular, { props: { modelValue: 150 } })
    expect(full.find('.vt-progress-circular').attributes('aria-valuenow')).toBe('100')
    expect(
      parseFloat(full.find('.vt-progress-circular__overlay').attributes('stroke-dashoffset') ?? '')
    ).toBeCloseTo(0, 10)

    const empty = mount(VtProgressCircular, { props: { modelValue: -20 } })
    expect(empty.find('.vt-progress-circular').attributes('aria-valuenow')).toBe('0')
    expect(
      parseFloat(empty.find('.vt-progress-circular__overlay').attributes('stroke-dashoffset') ?? '')
    ).toBeCloseTo(circumference, 10)

    const stringValue = mount(VtProgressCircular, { props: { modelValue: '25' } })
    expect(stringValue.find('.vt-progress-circular').attributes('aria-valuenow')).toBe('25')
  })

  it('size 支持五档预设、数字与数字字符串，并据此计算 SVG 直径与描边宽', () => {
    const presets = {
      'x-small': 16,
      small: 24,
      default: 32,
      large: 48,
      'x-large': 64
    } as const
    for (const [preset, pixels] of Object.entries(presets)) {
      const wrapper = mount(VtProgressCircular, { props: { size: preset } })
      expect(wrapper.find('.vt-progress-circular').attributes('data-size')).toBe(preset)
      const diameter = (20 / (1 - 4 / pixels)) * 2
      expect(Number(viewBoxOf(wrapper).split(' ')[2])).toBeCloseTo(diameter, 10)
    }

    const numeric = mount(VtProgressCircular, { props: { size: 54 } })
    const numericRoot = numeric.find('.vt-progress-circular')
    const numericEl = numericRoot.element as HTMLElement
    expect(numericRoot.attributes('data-size')).toBeUndefined()
    expect(numericEl.style.width).toBe('54px')
    expect(numericEl.style.height).toBe('54px')
    const numericDiameter = (20 / (1 - 4 / 54)) * 2
    expect(Number(viewBoxOf(numeric).split(' ')[2])).toBeCloseTo(numericDiameter, 10)
    expect(
      Number(numeric.find('.vt-progress-circular__overlay').attributes('stroke-width'))
    ).toBeCloseTo((4 / 54) * numericDiameter, 10)

    const stringSize = mount(VtProgressCircular, { props: { size: '70' } })
    expect((stringSize.find('.vt-progress-circular').element as HTMLElement).style.width).toBe(
      '70px'
    )
  })

  it('width 覆盖描边宽度并参与直径计算', () => {
    const wrapper = mount(VtProgressCircular, { props: { size: 70, width: 6 } })
    const diameter = (20 / (1 - 6 / 70)) * 2
    expect(Number(viewBoxOf(wrapper).split(' ')[2])).toBeCloseTo(diameter, 10)
    expect(
      Number(wrapper.find('.vt-progress-circular__overlay').attributes('stroke-width'))
    ).toBeCloseTo((6 / 70) * diameter, 10)
  })

  it('indeterminate 省略 aria-valuenow；disable-shrink 输出收缩禁用钩子', () => {
    const wrapper = mount(VtProgressCircular, {
      props: { indeterminate: true },
      attrs: { 'aria-label': '加载中' }
    })
    const root = wrapper.find('.vt-progress-circular')
    expect(root.attributes('data-indeterminate')).toBeDefined()
    expect(root.attributes('aria-valuenow')).toBeUndefined()
    expect(root.attributes('data-disable-shrink')).toBeUndefined()

    const disableShrink = mount(VtProgressCircular, {
      props: { indeterminate: 'disable-shrink' }
    })
    expect(
      disableShrink.find('.vt-progress-circular').attributes('data-disable-shrink')
    ).toBeDefined()
  })

  it('rotate 写入 SVG transform，默认从 -90deg 起算', () => {
    expect((mount(VtProgressCircular).find('svg').element as SVGElement).style.transform).toContain(
      'calc(-90deg + 0deg)'
    )
    const rotated = mount(VtProgressCircular, { props: { rotate: 90 } })
    expect((rotated.find('svg').element as SVGElement).style.transform).toContain(
      'calc(-90deg + 90deg)'
    )
    const stringRotate = mount(VtProgressCircular, { props: { rotate: '-90' } })
    expect((stringRotate.find('svg').element as SVGElement).style.transform).toContain(
      'calc(-90deg + -90deg)'
    )
  })

  it('color 作用描边、bg-color 作用底环，自定义色通过内联样式传入', () => {
    const semantic = mount(VtProgressCircular, { props: { color: 'primary', bgColor: 'info' } })
    const semanticRoot = semantic.find('.vt-progress-circular')
    const semanticEl = semanticRoot.element as HTMLElement
    expect(semanticRoot.attributes('data-color')).toBe('primary')
    expect(semanticEl.style.color).toBe('var(--vt-color-primary)')
    expect(semanticEl.style.getPropertyValue('--vt-progress-circular-underlay-color')).toBe(
      'var(--vt-color-info)'
    )

    const custom = mount(VtProgressCircular, {
      props: { color: '#123456', bgColor: 'hsl(210 50% 40%)' }
    })
    const customRoot = custom.find('.vt-progress-circular')
    const customEl = customRoot.element as HTMLElement
    expect(customRoot.attributes('data-color')).toBeUndefined()
    expect(customEl.style.color).toBe('#123456')
    expect(customEl.style.getPropertyValue('--vt-progress-circular-underlay-color')).toBe(
      'hsl(210 50% 40%)'
    )

    const defaultColor = mount(VtProgressCircular)
    expect((defaultColor.find('.vt-progress-circular').element as HTMLElement).style.color).toBe('')
    expect(
      (defaultColor.find('.vt-progress-circular').element as HTMLElement).style.getPropertyValue(
        '--vt-progress-circular-underlay-color'
      )
    ).toBe('')
  })

  it('默认插槽接收 value 并渲染在内容层', () => {
    const wrapper = mount(VtProgressCircular, {
      props: { modelValue: 42 },
      slots: {
        default: ({ value }: { value: number }) => h('span', { class: 'label' }, `${value}`)
      }
    })
    const content = wrapper.find('.vt-progress-circular__content')
    expect(content.exists()).toBe(true)
    expect(content.attributes('data-vt-part')).toBe('progress-circular-content')
    expect(content.find('.label').text()).toBe('42')
  })

  it('tag 与外部 attrs 透传', () => {
    const wrapper = mount(VtProgressCircular, {
      props: { tag: 'span' },
      attrs: { class: 'extra', 'data-testid': 'ring' }
    })
    expect(wrapper.element.tagName).toBe('SPAN')
    const root = wrapper.find('.vt-progress-circular')
    expect(root.classes()).toContain('extra')
    expect(root.attributes('data-testid')).toBe('ring')
  })

  it('通过 axe 无障碍检查（提供 aria-label）', async () => {
    const wrapper = mount(VtProgressCircular, {
      props: { modelValue: 60, color: 'primary' },
      attrs: { 'aria-label': '加载进度' },
      attachTo: document.body
    })
    expect(
      await axe(wrapper.find('.vt-progress-circular').element, {
        rules: { region: { enabled: false } }
      })
    ).toHaveNoViolations()
    wrapper.unmount()
  })

  it('SSR 渲染输出 progressbar、SVG 与描边偏移', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(VtProgressCircular, { modelValue: 50, size: 54, color: 'primary' })
      })
    )
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="50"')
    expect(html).toContain('vt-progress-circular')
    expect(html).toContain('stroke-dashoffset')
  })
})

describe('progress.css 样式契约', () => {
  const stylesDir = resolve(process.cwd(), 'packages/ui/src/styles')
  const progressCss = readFileSync(resolve(stylesDir, 'progress.css'), 'utf8').replace(
    /\/\*[\s\S]*?\*\//g,
    ''
  )
  const tokensCss = readFileSync(resolve(stylesDir, 'tokens.css'), 'utf8')

  it('不写具体色值（#hex / rgb() / rgba()）', () => {
    expect(progressCss).not.toMatch(/#[0-9a-f]{3,8}\b/i)
    expect(progressCss).not.toMatch(/\brgba?\(\s*\d/)
  })

  it('引用的 --vt-* 令牌都在 tokens.css 中定义', () => {
    const defined = new Set([...tokensCss.matchAll(/(--vt-[a-z0-9-]+)\s*:/gi)].map((m) => m[1]))
    const used = [...progressCss.matchAll(/var\((--vt-[a-z0-9-]+)/gi)].map((m) => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const name of used) {
      if (name.startsWith('--vt-progress-')) continue // 组件局部变量（内联或本文件定义）
      expect(defined.has(name), name).toBe(true)
    }
  })

  it('线性进度条还原 Vuetify 结构、圆角、动画与 默认主题轨道不透明度', () => {
    expect(progressCss).toMatch(/\.vt-progress-linear\s*\{[^}]*width:\s*100%/s)
    expect(progressCss).toMatch(/\.vt-progress-linear\s*\{[^}]*overflow:\s*hidden/s)
    expect(progressCss).toMatch(
      /\.vt-progress-linear\[data-rounded\]\s*\{[^}]*border-radius:\s*var\(--vt-radius-full\)/s
    )
    expect(progressCss).toMatch(
      /\.vt-progress-linear\[data-rounded-bar\]\s+\.vt-progress-linear__determinate/s
    )
    expect(progressCss).toMatch(
      /\.vt-progress-linear__background,\s*\.vt-progress-linear__buffer\s*\{[^}]*position:\s*absolute/s
    )
    expect(progressCss).toMatch(/\.vt-progress-linear__determinate\s*\{[^}]*position:\s*absolute/s)
    expect(progressCss).toMatch(/\.vt-progress-linear__indeterminate \.long/)
    expect(progressCss).toMatch(/animation-duration:\s*2\.2s/)
    expect(progressCss).toMatch(/@keyframes vt-progress-linear-indeterminate-ltr/)
    expect(progressCss).toMatch(/@keyframes vt-progress-linear-indeterminate-short-ltr/)
    expect(progressCss).toMatch(/@keyframes vt-progress-linear-indeterminate-rtl/)
    expect(progressCss).toMatch(/@keyframes vt-progress-linear-stream/)
    expect(progressCss).toMatch(/@keyframes vt-progress-linear-stripes/)
    // 管理后台模板 $progress-linear-background-opacity: 1
    expect(progressCss).toMatch(/--vt-progress-linear-background-opacity:\s*1;/)
    // stream 默认 opacity 0.3
    expect(progressCss).toMatch(/--vt-progress-linear-stream-opacity:\s*0\.3;/)
  })

  it('圆形进度环还原尺寸档位、描边与 indeterminate 动画', () => {
    expect(progressCss).toMatch(/\.vt-progress-circular\s*\{[^}]*display:\s*inline-flex/s)
    expect(progressCss).toMatch(/\.vt-progress-circular\s*>\s*svg\s*\{[^}]*position:\s*absolute/s)
    for (const [preset, pixels] of [
      ['x-small', '16px'],
      ['small', '24px'],
      ['default', '32px'],
      ['large', '48px'],
      ['x-large', '64px']
    ]) {
      expect(progressCss, preset).toContain(`.vt-progress-circular[data-size='${preset}']`)
      expect(progressCss, preset).toContain(`height: ${pixels}`)
      expect(progressCss, preset).toContain(`width: ${pixels}`)
    }
    expect(progressCss).toMatch(
      /\.vt-progress-circular__underlay\s*\{[^}]*color:\s*var\(--vt-progress-circular-underlay-color,\s*var\(--vt-color-border\)\)/s
    )
    expect(progressCss).toMatch(/\.vt-progress-circular__overlay\s*\{[^}]*stroke:\s*currentColor/s)
    expect(progressCss).toMatch(/animation:\s*vt-progress-circular-rotate 1\.4s linear infinite/)
    expect(progressCss).toMatch(/@keyframes vt-progress-circular-dash/)
    expect(progressCss).toMatch(/stroke-dasharray:\s*25,\s*200/)
    expect(progressCss).toMatch(
      /\.vt-progress-circular\[data-disable-shrink\]\s+\.vt-progress-circular__overlay\s*\{[^}]*animation:\s*none/s
    )
  })
})
