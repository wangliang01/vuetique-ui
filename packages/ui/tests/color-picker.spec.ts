import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtColorPicker } from '../src'
import {
  clamp,
  hslToHsv,
  hslToRgb,
  hsvaToCss,
  hsvToHsl,
  hsvToRgb,
  normalizeColor,
  parseColorToHsva,
  rgbToHex,
  rgbToHsl,
  rgbToHsv
} from '../src/utils/color-picker'
import { getForeground } from '../src/utils/color'

describe('VtColorPicker 根元素与默认属性', () => {
  it('渲染根钩子、默认 hex 输入、默认滑杆与主题兜底预设色', () => {
    const wrapper = mount(VtColorPicker)
    const root = wrapper.find('.vt-color-picker')
    expect(root.exists()).toBe(true)
    expect(root.attributes('data-vt-part')).toBe('color-picker')
    expect(root.attributes('data-mode')).toBe('hex')
    expect(root.attributes('data-elevation')).toBe('2')
    expect(root.attributes('data-disabled')).toBeUndefined()

    const el = root.element as HTMLElement
    expect(el.style.getPropertyValue('--vt-color-picker-elevation')).toBe('var(--vt-elevation-2)')
    expect(root.find('[data-vt-part="color-picker-canvas"]').exists()).toBe(true)
    expect(root.find('[data-vt-part="color-picker-hue-input"]').exists()).toBe(true)
    expect(root.find('[data-vt-part="color-picker-alpha-input"]').exists()).toBe(true)
    expect(root.find('[data-vt-part="color-picker-edit"]').exists()).toBe(true)
    expect(root.find('[data-vt-part="color-picker-mode"]').text()).toBe('HEX')

    const hex = root.find('input[data-channel="hex"]')
    expect((hex.element as HTMLInputElement).value).toBe('#000000')

    const swatches = root.findAll('[data-vt-part="color-picker-swatch"]')
    expect(swatches).toHaveLength(6)
    expect(swatches.map((s) => s.attributes('data-color'))).toEqual([
      '#7367F0',
      '#808390',
      '#28C76F',
      '#00BAD1',
      '#FF9F43',
      '#FF4C51'
    ])
  })

  it('接受 rgb() 字符串作为初始值并显示规范化大写 hex', () => {
    const wrapper = mount(VtColorPicker, { props: { modelValue: 'rgb(115, 103, 240)' } })
    expect((wrapper.find('input[data-channel="hex"]').element as HTMLInputElement).value).toBe(
      '#7367F0'
    )
  })

  it('外部 class / style / 属性透传到根元素', () => {
    const wrapper = mount(VtColorPicker, {
      props: { elevation: 6 },
      attrs: { class: 'mt-4', style: 'max-width: 320px', 'data-testid': 'picker', id: 'c1' }
    })
    const root = wrapper.find('.vt-color-picker')
    expect(root.classes()).toContain('mt-4')
    expect(root.attributes('data-testid')).toBe('picker')
    expect(root.attributes('id')).toBe('c1')
    expect((root.element as HTMLElement).style.maxWidth).toBe('320px')
    expect(
      (root.element as HTMLElement).style.getPropertyValue('--vt-color-picker-elevation')
    ).toBe('var(--vt-elevation-6)')
  })
})

describe('VtColorPicker 非受控与受控', () => {
  it('非受控：HEX 文本输入规范化回写为大写 hex 并更新内部状态', async () => {
    const wrapper = mount(VtColorPicker)
    const input = wrapper.find('input[data-channel="hex"]')
    await input.setValue('#abc')

    const emitted = wrapper.emitted('update:modelValue')
    expect(emitted).toBeTruthy()
    expect(emitted![emitted!.length - 1]).toEqual(['#AABBCC'])
    expect((input.element as HTMLInputElement).value).toBe('#AABBCC')
    expect(
      (wrapper.find('[data-vt-part="color-picker-swatch"]').element as HTMLElement).style
    ).toBeTruthy()
  })

  it('非受控：无效 hex 不触发回写，保持上一次有效值', async () => {
    const wrapper = mount(VtColorPicker, { props: { modelValue: undefined } })
    const input = wrapper.find('input[data-channel="hex"]')
    await input.setValue('#12')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()

    await input.setValue('#FFF')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#FFFFFF'])
  })

  it('受控：内部交互只发出事件，prop 更新后显示新颜色；同 hex 回写保留色相', async () => {
    const wrapper = mount(VtColorPicker, {
      props: {
        modelValue: '#7367F0',
        'onUpdate:modelValue': (v: string) => wrapper.setProps({ modelValue: v })
      }
    })
    const input = wrapper.find('input[data-channel="hex"]')
    await input.setValue('#ff0000')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#FF0000'])
    expect((input.element as HTMLInputElement).value).toBe('#FF0000')

    const hue = wrapper.find('[data-vt-part="color-picker-hue-input"]')
    expect((hue.element as HTMLInputElement).value).toBe('0')

    await wrapper.setProps({ modelValue: '#00ff00' })
    expect((input.element as HTMLInputElement).value).toBe('#00FF00')
    expect((hue.element as HTMLInputElement).value).toBe('120')
  })
})

describe('VtColorPicker 模式切换与文本输入', () => {
  it('点击模式按钮在 hex → rgb → hsl 间循环并触发 update:mode', async () => {
    const wrapper = mount(VtColorPicker, { props: { modelValue: '#7367F0' } })
    const button = wrapper.find('[data-vt-part="color-picker-mode"]')
    expect(button.text()).toBe('HEX')

    await button.trigger('click')
    expect(wrapper.emitted('update:mode')![0]).toEqual(['rgb'])
    expect(wrapper.find('.vt-color-picker').attributes('data-mode')).toBe('rgb')
    expect(wrapper.findAll('input[data-channel]').map((i) => i.attributes('data-channel'))).toEqual(
      ['r', 'g', 'b']
    )
    expect(button.text()).toBe('RGB')

    await button.trigger('click')
    expect(wrapper.find('.vt-color-picker').attributes('data-mode')).toBe('hsl')
    expect(wrapper.findAll('input[data-channel]').map((i) => i.attributes('data-channel'))).toEqual(
      ['h', 's', 'l']
    )
    expect(button.text()).toBe('HSL')

    await button.trigger('click')
    expect(wrapper.find('.vt-color-picker').attributes('data-mode')).toBe('hex')
    expect(wrapper.emitted('update:mode')!.map((e) => e[0])).toEqual(['rgb', 'hsl', 'hex'])
  })

  it('modes 限制可选模式：当前 mode 不在列表中时回退第一项，单模式隐藏切换按钮', async () => {
    const restricted = mount(VtColorPicker, {
      props: { modelValue: '#7367F0', mode: 'hex', modes: ['hsl', 'rgb'] }
    })
    expect(restricted.find('.vt-color-picker').attributes('data-mode')).toBe('hsl')
    await restricted.find('[data-vt-part="color-picker-mode"]').trigger('click')
    expect(restricted.find('.vt-color-picker').attributes('data-mode')).toBe('rgb')
    await restricted.find('[data-vt-part="color-picker-mode"]').trigger('click')
    expect(restricted.find('.vt-color-picker').attributes('data-mode')).toBe('hsl')

    const single = mount(VtColorPicker, { props: { mode: 'rgb', modes: ['rgb'] } })
    expect(single.find('[data-vt-part="color-picker-mode"]').exists()).toBe(false)
    expect(single.find('.vt-color-picker').attributes('data-mode')).toBe('rgb')
  })

  it('RGB 输入按通道写回规范化 hex 并保留其他通道', async () => {
    const wrapper = mount(VtColorPicker, { props: { modelValue: '#7367F0', mode: 'rgb' } })
    expect((wrapper.find('input[data-channel="r"]').element as HTMLInputElement).value).toBe('115')
    expect((wrapper.find('input[data-channel="g"]').element as HTMLInputElement).value).toBe('103')
    expect((wrapper.find('input[data-channel="b"]').element as HTMLInputElement).value).toBe('240')

    await wrapper.find('input[data-channel="r"]').setValue('255')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#FF67F0'])
    await wrapper.setProps({ modelValue: '#FF67F0' })
    expect((wrapper.find('input[data-channel="r"]').element as HTMLInputElement).value).toBe('255')
  })

  it('HSL 输入写回对应 hex', async () => {
    const wrapper = mount(VtColorPicker, { props: { modelValue: '#FF0000', mode: 'hsl' } })
    expect((wrapper.find('input[data-channel="h"]').element as HTMLInputElement).value).toBe('0')
    expect((wrapper.find('input[data-channel="s"]').element as HTMLInputElement).value).toBe('100')
    expect((wrapper.find('input[data-channel="l"]').element as HTMLInputElement).value).toBe('50')

    await wrapper.find('input[data-channel="h"]').setValue('120')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#00FF00'])
  })

  it('hideInputs 隐藏输入与模式切换，hideCanvas 隐藏面板', () => {
    const wrapper = mount(VtColorPicker, { props: { hideInputs: true, hideCanvas: true } })
    expect(wrapper.find('[data-vt-part="color-picker-edit"]').exists()).toBe(false)
    expect(wrapper.find('[data-vt-part="color-picker-canvas"]').exists()).toBe(false)
    expect(wrapper.find('[data-vt-part="color-picker-hue-input"]').exists()).toBe(true)
  })
})

describe('VtColorPicker 滑杆与面板交互', () => {
  it('色相滑杆更新颜色；alpha 滑杆输出 8 位 hex，hideAlpha 可隐藏', async () => {
    const wrapper = mount(VtColorPicker, { props: { modelValue: '#FF0000' } })
    const hue = wrapper.find('[data-vt-part="color-picker-hue-input"]')
    await hue.setValue('120')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#00FF00'])

    await wrapper.setProps({ modelValue: '#00FF00' })
    const alpha = wrapper.find('[data-vt-part="color-picker-alpha-input"]')
    await alpha.setValue('50')
    expect(wrapper.emitted('update:modelValue')![1]).toEqual(['#00FF0080'])
    await wrapper.setProps({ modelValue: '#00FF0080' })
    expect(
      (wrapper.find('[data-vt-part="color-picker-dot"]').element as HTMLElement).style.left
    ).toBe('100%')

    const hidden = mount(VtColorPicker, { props: { hideAlpha: true } })
    expect(hidden.find('[data-vt-part="color-picker-alpha-input"]').exists()).toBe(false)
    expect(hidden.find('[data-vt-part="color-picker-alpha"]').exists()).toBe(false)
  })

  it('面板键盘方向键调整饱和度 / 明度，Shift 步长为 0.1', async () => {
    const wrapper = mount(VtColorPicker, { props: { modelValue: '#FF0000' } })
    const canvas = wrapper.find('[data-vt-part="color-picker-canvas"]')
    await canvas.trigger('keydown', { key: 'ArrowLeft' })
    // s: 1 → 0.99，v=1，h=0 → rgb(255, 3, 3)
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#FF0303'])

    const shifted = mount(VtColorPicker, { props: { modelValue: '#FF0000' } })
    await shifted
      .find('[data-vt-part="color-picker-canvas"]')
      .trigger('keydown', { key: 'ArrowDown', shiftKey: true })
    // v: 1 → 0.9，s=1 → rgb(230, 0, 0)
    expect(shifted.emitted('update:modelValue')![0]).toEqual(['#E60000'])

    const second = mount(VtColorPicker, { props: { modelValue: '#FF0000' } })
    const el = second.find('[data-vt-part="color-picker-canvas"]')
    vi.spyOn(el.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect)
    await el.trigger('keydown', { key: 'ArrowLeft' })
    await second.setProps({ modelValue: '#FF0303' })
    expect(el.attributes('aria-valuetext')).toBe('饱和度 99%，明度 100%')
  })

  it('指针点击与拖动面板按矩形百分比计算饱和度 / 明度', async () => {
    const wrapper = mount(VtColorPicker, {
      props: { modelValue: '#FF0000' },
      attachTo: document.body
    })
    const canvas = wrapper.find('[data-vt-part="color-picker-canvas"]')
    vi.spyOn(canvas.element, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
      right: 100,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({})
    } as DOMRect)

    await canvas.trigger('mousedown', { clientX: 50, clientY: 25 })
    // s=0.5, v=0.75, h=0 → rgb(191, 96, 96)
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#BF6060'])
    await wrapper.setProps({ modelValue: '#BF6060' })

    canvas.element.dispatchEvent(
      new MouseEvent('mousemove', { bubbles: true, clientX: 80, clientY: 0 })
    )
    await nextTick()
    expect(wrapper.emitted('update:modelValue')![1]).toEqual(['#FF3333'])
    canvas.element.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 0, clientY: 100 }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(2)

    wrapper.unmount()
  })
})

describe('VtColorPicker 预设色与禁用', () => {
  it('点击预设色写回颜色并标记选中；swatches 支持二维数组并过滤无效值', async () => {
    const wrapper = mount(VtColorPicker, {
      props: {
        modelValue: '#7367F0',
        swatches: [
          ['#f00', 'not-a-color'],
          ['#00ff00', '#0000FF']
        ]
      }
    })
    const swatches = wrapper.findAll('[data-vt-part="color-picker-swatch"]')
    expect(swatches.map((s) => s.attributes('data-color'))).toEqual([
      '#FF0000',
      '#00FF00',
      '#0000FF'
    ])
    expect(swatches[0].attributes('aria-pressed')).toBe('false')

    await swatches[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')![0]).toEqual(['#00FF00'])
    await wrapper.setProps({ modelValue: '#00FF00' })
    expect(swatches[1].attributes('aria-pressed')).toBe('true')
    expect(swatches[0].attributes('aria-pressed')).toBe('false')
  })

  it('showSwatches=false 隐藏预设区；自定义 swatchesMaxHeight 传给容器', () => {
    const hidden = mount(VtColorPicker, { props: { showSwatches: false } })
    expect(hidden.find('[data-vt-part="color-picker-swatches"]').exists()).toBe(false)

    const sized = mount(VtColorPicker, { props: { swatchesMaxHeight: 80 } })
    const el = sized.find('[data-vt-part="color-picker-swatches"]').element as HTMLElement
    expect(el.style.maxHeight).toBe('80px')
  })

  it('disabled：控件禁用，模式、预设色、面板与滑杆交互都被忽略', async () => {
    const wrapper = mount(VtColorPicker, {
      props: { modelValue: '#7367F0', disabled: true, mode: 'rgb' }
    })
    const root = wrapper.find('.vt-color-picker')
    expect(root.attributes('data-disabled')).toBe('')
    expect(wrapper.find('input[data-channel="r"]').attributes('disabled')).toBeDefined()
    expect(
      wrapper.find('[data-vt-part="color-picker-hue-input"]').attributes('disabled')
    ).toBeDefined()
    expect(
      wrapper.find('[data-vt-part="color-picker-alpha-input"]').attributes('disabled')
    ).toBeDefined()
    expect(wrapper.find('[data-vt-part="color-picker-mode"]').attributes('disabled')).toBeDefined()
    expect(
      wrapper.find('[data-vt-part="color-picker-swatch"]').attributes('disabled')
    ).toBeDefined()
    const canvas = wrapper.find('[data-vt-part="color-picker-canvas"]')
    expect(canvas.attributes('tabindex')).toBe('-1')
    expect(canvas.attributes('aria-disabled')).toBe('true')

    await wrapper.find('[data-vt-part="color-picker-mode"]').trigger('click')
    await wrapper.find('[data-vt-part="color-picker-swatch"]').trigger('click')
    await canvas.trigger('keydown', { key: 'ArrowLeft' })
    await wrapper.find('[data-vt-part="color-picker-hue-input"]').setValue('200')
    await wrapper.find('input[data-channel="r"]').setValue('10')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    expect(wrapper.emitted('update:mode')).toBeFalsy()
  })
})

describe('颜色数学（color-picker 工具）', () => {
  it('normalizeColor 接受 hex / rgb / hsl 并输出大写 hex，非法值返回 undefined', () => {
    expect(normalizeColor('#abc')).toBe('#AABBCC')
    expect(normalizeColor('#7367f0')).toBe('#7367F0')
    expect(normalizeColor('#ff000080')).toBe('#FF000080')
    expect(normalizeColor('rgb(115, 103, 240)')).toBe('#7367F0')
    expect(normalizeColor('rgba(255, 0, 0, 0.5)')).toBe('#FF000080')
    expect(normalizeColor('hsl(120, 100%, 50%)')).toBe('#00FF00')
    expect(normalizeColor('nope')).toBeUndefined()
    expect(normalizeColor('')).toBeUndefined()
  })

  it('rgbToHex 在 alpha < 1 时输出 8 位 hex', () => {
    expect(rgbToHex({ r: 115, g: 103, b: 240 })).toBe('#7367F0')
    expect(rgbToHex({ r: 115, g: 103, b: 240 }, 0.5)).toBe('#7367F080')
    expect(rgbToHex({ r: 0, g: 0, b: 0 }, 0)).toBe('#00000000')
  })

  it('RGB ↔ HSV 与 HSV ↔ HSL 往返正确，保留原始色相', () => {
    expect(rgbToHsv({ r: 255, g: 0, b: 0, a: 1 })).toEqual({ h: 0, s: 1, v: 1, a: 1 })
    expect(rgbToHsv({ r: 0, g: 255, b: 0, a: 1 })).toEqual({ h: 120, s: 1, v: 1, a: 1 })
    expect(rgbToHsv({ r: 0, g: 0, b: 255, a: 1 })).toEqual({ h: 240, s: 1, v: 1, a: 1 })
    expect(hsvToRgb({ h: 240, s: 1, v: 1 })).toEqual({ r: 0, g: 0, b: 255 })
    expect(hsvToHsl({ h: 120, s: 1, v: 1 })).toEqual({ h: 120, s: 1, l: 0.5 })
    expect(hslToHsv({ h: 120, s: 1, l: 0.5, a: 1 })).toEqual({ h: 120, s: 1, v: 1, a: 1 })
    expect(rgbToHsl({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 1, l: 0.5 })
    expect(hslToRgb({ h: 0, s: 1, l: 0.5, a: 1 })).toEqual({ r: 255, g: 0, b: 0 })
  })

  it('parseColorToHsva 接受 hex / rgb / hsl 与非法兜底，hsvaToCss 输出 rgba', () => {
    const fallback = { h: 200, s: 0.2, v: 0.3, a: 0.4 }
    expect(parseColorToHsva('#ff0000')).toEqual({ h: 0, s: 1, v: 1, a: 1 })
    expect(parseColorToHsva('rgb(0, 255, 0)')).toEqual({ h: 120, s: 1, v: 1, a: 1 })
    expect(parseColorToHsva('hsl(240, 100%, 50%)')).toEqual({ h: 240, s: 1, v: 1, a: 1 })
    expect(parseColorToHsva('#ff000080').a).toBeCloseTo(0.50196, 3)
    expect(parseColorToHsva('invalid', fallback)).toBe(fallback)
    expect(parseColorToHsva(undefined)).toEqual({ h: 0, s: 0, v: 0, a: 1 })
    expect(hsvaToCss({ h: 0, s: 1, v: 1, a: 0.5 })).toBe('rgba(255, 0, 0, 0.5)')
  })

  it('clamp 限制范围，getForeground 根据亮度返回可读前景色', () => {
    expect(clamp(-1, 0, 1)).toBe(0)
    expect(clamp(2, 0, 1)).toBe(1)
    expect(clamp(0.5, 0, 1)).toBe(0.5)
    expect(getForeground('#7367F0')).toBe('#ffffff')
    expect(getForeground('#FFFFFF')).toBe('#000000')
  })
})

describe('VtColorPicker SSR 与无障碍', () => {
  it('SSR 一次性 renderToString 输出面板、输入与预设色钩子', async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(VtColorPicker, {
            modelValue: '#7367F0',
            mode: 'rgb',
            elevation: 3,
            swatches: ['#7367F0', '#28C76F']
          })
      })
    )
    expect(html).toContain('data-vt-part="color-picker"')
    expect(html).toContain('data-mode="rgb"')
    expect(html).toContain('data-vt-part="color-picker-canvas"')
    expect(html).toContain('data-vt-part="color-picker-swatch"')
    expect(html).toContain('data-color="#28C76F"')
    expect(html).toContain('value="115"')
    expect(html).toContain('--vt-color-picker-elevation:var(--vt-elevation-3)')
  })

  it('axe 无障碍检查无违规（含模式切换、预设色与 enabled 输入）', async () => {
    const wrapper = mount(VtColorPicker, {
      props: { modelValue: '#7367F0', mode: 'hex', swatches: ['#7367F0', '#28C76F'] },
      attachTo: document.body
    })
    const axeRules = { rules: { region: { enabled: false } } }
    expect(await axe(wrapper.find('.vt-color-picker').element, axeRules)).toHaveNoViolations()

    await wrapper.setProps({ mode: 'rgb' })
    expect(await axe(wrapper.find('.vt-color-picker').element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })
})
