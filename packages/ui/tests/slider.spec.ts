import { describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtForm, VtFormField, VtRangeSlider, VtSlider } from '../src'

const axeRules = { rules: { region: { enabled: false } } }

/** 伪造轨道 / 滑块的尺寸，供拖动计算使用 */
function stubRect(el: Element, rect: Partial<DOMRect>) {
  vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
    left: 0,
    top: 0,
    right: 100,
    bottom: 10,
    width: 100,
    height: 10,
    x: 0,
    y: 0,
    toJSON: () => ({}),
    ...rect
  } as DOMRect)
}

describe('VtSlider（Vuetify 语义）', () => {
  it('基础渲染：轨道 + 滑块 + ARIA 契约', () => {
    const wrapper = mount(VtSlider, { props: { modelValue: 40 } })

    const root = wrapper.find('.vt-slider')
    expect(root.attributes('data-vt-part')).toBe('slider')
    expect(root.attributes('data-direction')).toBe('horizontal')
    expect(wrapper.find('.vt-slider__track').exists()).toBe(true)
    expect(wrapper.find('.vt-slider__track-fill').exists()).toBe(true)

    const thumb = wrapper.find('[role="slider"]')
    expect(thumb.classes()).toContain('vt-slider__thumb')
    expect(thumb.attributes('aria-valuemin')).toBe('0')
    expect(thumb.attributes('aria-valuemax')).toBe('100')
    expect(thumb.attributes('aria-valuenow')).toBe('40')
    expect(thumb.attributes('aria-orientation')).toBe('horizontal')
    expect(thumb.attributes('tabindex')).toBe('0')
  })

  it('min / max / step：值按 step 取整并夹在区间内', () => {
    const stepped = mount(VtSlider, { props: { modelValue: 47, step: 10 } })
    expect(stepped.find('[role="slider"]').attributes('aria-valuenow')).toBe('50')

    const clamped = mount(VtSlider, { props: { modelValue: 5, min: 10, max: 20 } })
    expect(clamped.find('[role="slider"]').attributes('aria-valuenow')).toBe('10')

    const decimal = mount(VtSlider, { props: { modelValue: 0.3, step: 0.5 } })
    expect(decimal.find('[role="slider"]').attributes('aria-valuenow')).toBe('0.5')
  })

  it('键盘：方向键 / Home / End / PageUp / PageDown，并按 Shift、Ctrl 放大步长', async () => {
    const wrapper = mount(VtSlider, { props: { step: 1 } })
    const thumb = wrapper.find('[role="slider"]')

    await thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(thumb.attributes('aria-valuenow')).toBe('1')

    await thumb.trigger('keydown', { key: 'ArrowLeft' })
    expect(thumb.attributes('aria-valuenow')).toBe('0')

    await thumb.trigger('keydown', { key: 'Home' })
    expect(thumb.attributes('aria-valuenow')).toBe('0')

    await thumb.trigger('keydown', { key: 'End' })
    expect(thumb.attributes('aria-valuenow')).toBe('100')

    await thumb.trigger('keydown', { key: 'PageDown' })
    expect(thumb.attributes('aria-valuenow')).toBe('90')

    await thumb.trigger('keydown', { key: 'ArrowRight', shiftKey: true })
    expect(thumb.attributes('aria-valuenow')).toBe('93')

    await thumb.trigger('keydown', { key: 'ArrowRight', ctrlKey: true })
    expect(thumb.attributes('aria-valuenow')).toBe('95')

    await thumb.trigger('keydown', { key: 'PageUp' })
    expect(thumb.attributes('aria-valuenow')).toBe('100')
  })

  it('键盘：vertical 用上下键，aria-orientation 同步', async () => {
    const wrapper = mount(VtSlider, { props: { step: 1, direction: 'vertical' } })
    const thumb = wrapper.find('[role="slider"]')
    expect(thumb.attributes('aria-orientation')).toBe('vertical')

    await thumb.trigger('keydown', { key: 'ArrowUp' })
    expect(thumb.attributes('aria-valuenow')).toBe('1')

    await thumb.trigger('keydown', { key: 'ArrowDown' })
    expect(thumb.attributes('aria-valuenow')).toBe('0')
  })

  it('受控 v-model：键盘只 emit，等父级回写才生效', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtSlider, {
      props: { modelValue: 50, step: 1, 'onUpdate:modelValue': onUpdate }
    })

    await wrapper.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' })
    expect(onUpdate).toHaveBeenLastCalledWith(51)
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('50')

    await wrapper.setProps({ modelValue: 51 })
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('51')
  })

  it('disabled：不可聚焦、不可改值', async () => {
    const wrapper = mount(VtSlider, { props: { modelValue: 50, disabled: true } })
    expect(wrapper.find('.vt-slider').attributes('data-disabled')).toBe('')
    expect(wrapper.find('[role="slider"]').attributes('tabindex')).toBe('-1')

    await wrapper.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('50')
  })

  it('readonly：标记 aria-readonly 且不改值', async () => {
    const wrapper = mount(VtSlider, { props: { modelValue: 50, readonly: true } })
    const thumb = wrapper.find('[role="slider"]')
    expect(wrapper.find('.vt-slider').attributes('data-readonly')).toBe('')
    expect(thumb.attributes('aria-readonly')).toBe('true')

    await thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(thumb.attributes('aria-valuenow')).toBe('50')
  })

  it('ticks：show-ticks="always" + ticks 映射渲染刻度与文案', () => {
    const wrapper = mount(VtSlider, {
      props: { showTicks: 'always', ticks: { 0: '低', 50: '中', 100: '高' } }
    })

    const ticks = wrapper.findAll('.vt-slider__tick')
    expect(ticks).toHaveLength(3)
    expect(ticks[1].text()).toBe('中')
    expect(wrapper.find('.vt-slider').attributes('data-show-ticks')).toBe('always')
  })

  it('ticks：不传 ticks 时按 step 生成', () => {
    const wrapper = mount(VtSlider, { props: { showTicks: 'always', min: 0, max: 100, step: 25 } })
    expect(wrapper.findAll('.vt-slider__tick')).toHaveLength(5)
  })

  it('ticks：未开启时不渲染', () => {
    const wrapper = mount(VtSlider, { props: { ticks: { 0: '低', 100: '高' } } })
    expect(wrapper.findAll('.vt-slider__tick')).toHaveLength(0)
  })

  it('thumb-label：always 常显，插槽可自定义', () => {
    const always = mount(VtSlider, { props: { modelValue: 42, thumbLabel: 'always' } })
    expect(always.find('.vt-slider__thumb-label').text()).toBe('42.0')

    const custom = mount(VtSlider, {
      props: { modelValue: 42, thumbLabel: 'always' },
      slots: { 'thumb-label': ({ modelValue }: { modelValue: number }) => `${modelValue} 分` }
    })
    expect(custom.find('.vt-slider__thumb-label').text()).toBe('42 分')
  })

  it('thumb-label：聚焦时显示（thumbLabel 为 true）', async () => {
    const wrapper = mount(VtSlider, { props: { modelValue: 42, thumbLabel: true } })
    const label = () =>
      (wrapper.find('.vt-slider__thumb-label-container').element as HTMLElement).style.display
    expect(label()).toBe('none')

    await wrapper.find('[role="slider"]').trigger('focus')
    expect(label()).toBe('')
  })

  it('prepend / append：图标与插槽都能渲染', () => {
    const wrapper = mount(VtSlider, {
      props: { prependIcon: 'tabler-minus', appendIcon: 'tabler-plus' },
      slots: {
        prepend: () => h('span', { class: 'pre' }, '前'),
        append: () => h('span', { class: 'app' }, '后')
      }
    })

    expect(wrapper.find('.vt-slider__prepend .pre').text()).toBe('前')
    expect(wrapper.find('.vt-slider__append .app').text()).toBe('后')
    expect(wrapper.find('.vt-slider__prepend svg').exists()).toBe(true)
    expect(wrapper.find('.vt-slider__append svg').exists()).toBe(true)
  })

  it('label：渲染标签并作为滑块的可访问名称', () => {
    const wrapper = mount(VtSlider, { props: { label: '音量' } })
    const label = wrapper.find('.vt-slider__label')
    expect(label.text()).toBe('音量')
    expect(wrapper.find('[role="slider"]').attributes('aria-labelledby')).toBe(
      label.attributes('id')
    )
  })

  it('颜色：语义色落到 data-color，自定义色落到 CSS 变量', () => {
    const semantic = mount(VtSlider, { props: { color: 'secondary' } })
    expect(semantic.find('.vt-slider').attributes('data-color')).toBe('secondary')
    expect(semantic.find('.vt-slider').attributes('style') ?? '').not.toContain('--vt-slider-color')

    const custom = mount(VtSlider, { props: { color: '#ff0000' } })
    expect(custom.find('.vt-slider').attributes('data-color')).toBeUndefined()
    expect(custom.find('.vt-slider').attributes('style')).toContain('--vt-slider-color')
  })

  it('拖动：按下轨道跳转、拖动改值、松手触发 end', async () => {
    const wrapper = mount(VtSlider)
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientX: 50 })
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('50')

    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 80 }))
    await nextTick()
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('80')

    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 80 }))
    await nextTick()
    expect(wrapper.emitted('end')?.[0]).toEqual([80])
  })

  it('拖动：vertical 用 clientY 换算（高度链建立后可拖动）', async () => {
    const wrapper = mount(VtSlider, { props: { step: 1, direction: 'vertical' } })
    stubRect(wrapper.find('.vt-slider__track').element, { top: 0, height: 300, width: 6 })

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientY: 30 })
    // 顶部 = max：300px 轨道上 30px 处 → 值 90
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('90')

    window.dispatchEvent(new MouseEvent('mousemove', { clientY: 150 }))
    await nextTick()
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('50')

    window.dispatchEvent(new MouseEvent('mouseup', { clientY: 150 }))
    await nextTick()
  })

  it('拖动：松手后移动鼠标不再改值（window 监听已解绑）', async () => {
    const wrapper = mount(VtSlider, { props: { step: 1 } })
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })
    const thumb = wrapper.find('[role="slider"]')

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientX: 50 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 70 }))
    await nextTick()
    expect(thumb.attributes('aria-valuenow')).toBe('70')

    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 70 }))
    await nextTick()

    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 20 }))
    await nextTick()
    expect(thumb.attributes('aria-valuenow')).toBe('70')
  })

  it('拖动：按下时聚焦滑块，键盘与 update:focused 生效', async () => {
    const onFocused = vi.fn()
    const wrapper = mount(VtSlider, {
      props: { step: 1, 'onUpdate:focused': onFocused },
      attachTo: document.body
    })
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })
    const thumb = wrapper.find('[role="slider"]')

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientX: 50 })
    expect(document.activeElement).toBe(thumb.element)
    expect(onFocused).toHaveBeenLastCalledWith(true)
    expect(wrapper.find('.vt-slider').attributes('data-focused')).toBe('')

    await thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(thumb.attributes('aria-valuenow')).toBe('51')

    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 50 }))
    await nextTick()
    wrapper.unmount()
  })

  it('原生表单：name 参与表单提交', () => {
    const wrapper = mount(VtSlider, {
      props: { name: 'volume', modelValue: 30 },
      attachTo: document.body
    })
    const form = document.createElement('form')
    form.append(wrapper.element)
    expect(new FormData(form).get('volume')).toBe('30')
    wrapper.unmount()
  })

  it('rules 校验失败：aria-invalid 生效并渲染错误消息', async () => {
    const wrapper = mount(VtSlider, {
      props: {
        modelValue: 10,
        rules: [(value: unknown) => (Number(value) >= 50 ? true : '太小了')]
      }
    })

    expect(await wrapper.vm.validate()).toEqual(['太小了'])
    expect(wrapper.find('.vt-slider').attributes('data-invalid')).toBe('')
    const message = wrapper.find('.vt-slider__message')
    expect(message.text()).toBe('太小了')
    expect(message.attributes('role')).toBe('alert')
  })

  it('在 FormField 内：错误交给字段外壳展示', async () => {
    const wrapper = mount(VtFormField, {
      props: { id: 'volume', label: '音量' },
      slots: {
        default: () =>
          h(VtSlider, {
            modelValue: 10,
            rules: [(value: unknown) => (Number(value) >= 50 ? true : '太小了')]
          })
      }
    })

    await wrapper.findComponent(VtSlider).vm.validate()
    await nextTick()
    expect(wrapper.find('.vt-field__error').text()).toBe('太小了')
    expect(wrapper.find('.vt-slider__message').exists()).toBe(false)
  })

  it('参与 VtForm 校验：validate() 汇总错误', async () => {
    const form = mount(VtForm, {
      slots: {
        default: () =>
          h(VtFormField, { id: 'volume', label: '音量' }, () =>
            h(VtSlider, {
              modelValue: 10,
              rules: [(value: unknown) => (Number(value) >= 50 ? true : '太小了')]
            })
          )
      }
    })

    expect(await form.vm.validate()).toEqual({
      valid: false,
      errors: [{ id: 'volume', errorMessages: ['太小了'] }]
    })
  })

  it('axe 无障碍检查', async () => {
    const wrapper = mount(VtSlider, {
      props: { label: '音量', modelValue: 30, showTicks: 'always' },
      attachTo: document.body
    })
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })
})

describe('VtRangeSlider（Vuetify 语义）', () => {
  it('基础渲染：两个滑块，边界互相约束', () => {
    const wrapper = mount(VtRangeSlider, { props: { modelValue: [20, 60] } })

    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs).toHaveLength(2)
    expect(thumbs[0].attributes('data-vt-thumb')).toBe('start')
    expect(thumbs[0].attributes('aria-valuemin')).toBe('0')
    expect(thumbs[0].attributes('aria-valuemax')).toBe('60')
    expect(thumbs[0].attributes('aria-valuenow')).toBe('20')
    expect(thumbs[1].attributes('aria-valuemin')).toBe('20')
    expect(thumbs[1].attributes('aria-valuemax')).toBe('100')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('60')
  })

  it('填充区间：起点与终点之间填充', () => {
    const wrapper = mount(VtRangeSlider, { props: { modelValue: [20, 60] } })
    const fill = wrapper.find('.vt-slider__track-fill')
    expect(fill.attributes('style')).toContain('40%')
  })

  it('键盘：start 不能越过 stop，stop 不能越过 start', async () => {
    const wrapper = mount(VtRangeSlider, {
      props: {
        modelValue: [20, 60],
        step: 1,
        'onUpdate:modelValue': (value: number[]) => wrapper.setProps({ modelValue: value })
      }
    })
    const thumbs = wrapper.findAll('[role="slider"]')

    await thumbs[0].trigger('keydown', { key: 'End' })
    expect(thumbs[0].attributes('aria-valuenow')).toBe('60')

    await thumbs[1].trigger('keydown', { key: 'Home' })
    expect(thumbs[1].attributes('aria-valuenow')).toBe('60')
  })

  it('拖动：点击轨道时最近的滑块跟随', async () => {
    const wrapper = mount(VtRangeSlider, {
      props: {
        modelValue: [0, 100],
        'onUpdate:modelValue': (value: number[]) => wrapper.setProps({ modelValue: value })
      }
    })
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientX: 20 })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs[0].attributes('aria-valuenow')).toBe('20')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('100')
  })

  it('ticks 与 thumb-label 同样可用', () => {
    const wrapper = mount(VtRangeSlider, {
      props: {
        modelValue: [20, 60],
        showTicks: 'always',
        ticks: { 0: '低', 50: '中', 100: '高' },
        thumbLabel: 'always'
      }
    })

    expect(wrapper.findAll('.vt-slider__tick')).toHaveLength(3)
    const labels = wrapper.findAll('.vt-slider__thumb-label')
    expect(labels[0].text()).toBe('20.0')
    expect(labels[1].text()).toBe('60.0')
  })

  it('拖动：默认 [min,min] 时点击右侧可拖动 stop 滑块', async () => {
    const wrapper = mount(VtRangeSlider, { props: { step: 1 } })
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientX: 50 })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs[0].attributes('aria-valuenow')).toBe('0')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('50')

    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 50 }))
    await nextTick()
  })

  it('拖动：重合滑块从 start 按下后向右拖动，切换并保持 stop 不塌陷', async () => {
    const wrapper = mount(VtRangeSlider, {
      props: {
        modelValue: [50, 50],
        step: 1,
        'onUpdate:modelValue': (value: number[]) => wrapper.setProps({ modelValue: value })
      }
    })
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })
    const thumbs = wrapper.findAll('[role="slider"]')
    stubRect(thumbs[0].element, { left: 40, width: 20 })

    // 从 start 滑块按下（initial activeIndex=0），向右拖越重合点后再继续右移
    await thumbs[0].trigger('mousedown', { clientX: 50 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 70 }))
    await nextTick()
    expect(thumbs[0].attributes('aria-valuenow')).toBe('50')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('70')

    // 若 activeIndex 未持久化为 1，此处会误拖 start，塌陷为 [70, 70]
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 85 }))
    await nextTick()
    expect(thumbs[0].attributes('aria-valuenow')).toBe('50')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('85')

    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 85 }))
    await nextTick()
    expect(wrapper.emitted('end')?.[0]).toEqual([[50, 85]])
  })

  it('拖动：重合滑块向左拖动 start', async () => {
    const wrapper = mount(VtRangeSlider, {
      props: {
        modelValue: [50, 50],
        step: 1,
        'onUpdate:modelValue': (value: number[]) => wrapper.setProps({ modelValue: value })
      }
    })
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientX: 30 })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs[0].attributes('aria-valuenow')).toBe('30')
    expect(thumbs[1].attributes('aria-valuenow')).toBe('50')

    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 30 }))
    await nextTick()
  })

  it('thumb-label：聚焦模式下只显示当前滑块的气泡', async () => {
    const wrapper = mount(VtRangeSlider, { props: { modelValue: [20, 60], thumbLabel: true } })
    const labels = wrapper.findAll('.vt-slider__thumb-label-container')
    const displayOf = (index: number) => (labels[index].element as HTMLElement).style.display
    const thumbs = wrapper.findAll('[role="slider"]')

    expect(displayOf(0)).toBe('none')
    expect(displayOf(1)).toBe('none')

    await thumbs[0].trigger('focus')
    expect(displayOf(0)).toBe('')
    expect(displayOf(1)).toBe('none')

    await thumbs[0].trigger('blur')
    await thumbs[1].trigger('focus')
    expect(displayOf(0)).toBe('none')
    expect(displayOf(1)).toBe('')
  })

  it('拖动：按下时聚焦最近的滑块', async () => {
    const wrapper = mount(VtRangeSlider, {
      props: { modelValue: [20, 60], step: 1 },
      attachTo: document.body
    })
    stubRect(wrapper.find('.vt-slider__track').element, { left: 0, width: 100 })
    const thumbs = wrapper.findAll('[role="slider"]')

    await wrapper.find('.vt-slider__container').trigger('mousedown', { clientX: 70 })
    expect(document.activeElement).toBe(thumbs[1].element)

    window.dispatchEvent(new MouseEvent('mouseup', { clientX: 70 }))
    await nextTick()
    wrapper.unmount()
  })

  it('原生表单：name 提交两个值', () => {
    const wrapper = mount(VtRangeSlider, {
      props: { name: 'range', modelValue: [20, 60] },
      attachTo: document.body
    })
    const form = document.createElement('form')
    form.append(wrapper.element)
    expect(new FormData(form).getAll('range')).toEqual(['20', '60'])
    wrapper.unmount()
  })

  it('axe 无障碍检查', async () => {
    const wrapper = mount(VtRangeSlider, {
      props: { label: '价格区间', modelValue: [20, 60] },
      attachTo: document.body
    })
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })
})
