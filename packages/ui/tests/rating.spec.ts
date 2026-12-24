import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { mount } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtRating } from '../src'
import { defaultIcons } from '../src/icons'

describe('VtRating（默认皮肤）', () => {
  it('默认 5 颗星：填充档与空档用不同图标', () => {
    const wrapper = mount(VtRating, { props: { modelValue: 2 } })
    const icons = wrapper.findAll('.vt-icon')
    expect(icons).toHaveLength(5)
    expect(icons[0].find('svg').html()).not.toBe(icons[4].find('svg').html())
  })

  it('color / density / size 钩子落到根元素与图标', () => {
    const wrapper = mount(VtRating, {
      props: { modelValue: 3, color: 'warning', density: 'compact', size: 'large' }
    })
    const root = wrapper.find('.vt-rating')
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-color')).toBe('warning')
    expect(wrapper.find('.vt-icon').attributes('data-color')).toBe('warning')
    // 管理后台模板 large 图标按钮：1.75rem = 28px
    expect(wrapper.find('.vt-icon').attributes('style')).toContain('font-size: 28px')
  })

  it('size 传数字时只设按钮尺寸，图标保持 1.5em', () => {
    const wrapper = mount(VtRating, { props: { size: 24 } })
    expect(wrapper.find('.vt-rating').attributes('style')).toContain('--vt-rating-item-size: 24px')
    expect(wrapper.find('.vt-icon').attributes('data-size')).toBe('default')
  })

  it('activeColor 单独指定填充档颜色', () => {
    const wrapper = mount(VtRating, {
      props: { modelValue: 2, color: 'secondary', activeColor: 'success' }
    })
    const icons = wrapper.findAll('.vt-icon')
    expect(icons[0].attributes('data-color')).toBe('success')
    expect(icons[4].attributes('data-color')).toBe('secondary')
  })

  it('half-increments：每颗星拆成左半 / 右半两档', () => {
    const wrapper = mount(VtRating, { props: { modelValue: 2.5, halfIncrements: true } })
    const buttons = wrapper.findAll('[data-vt-part="rating-button"]')
    expect(buttons).toHaveLength(10)
    expect(buttons[0].attributes('data-half')).toBeDefined()
    expect(buttons[4].attributes('data-value')).toBe('2.5')
  })

  it('点击选中并 emit update:modelValue', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtRating, {
      props: { modelValue: 1, 'onUpdate:modelValue': onUpdate }
    })
    await wrapper.findAll('[data-vt-part="rating-button"]')[3].trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(4)
  })

  it('readonly 不可交互', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtRating, {
      props: { readonly: true, 'onUpdate:modelValue': onUpdate }
    })
    expect(wrapper.find('.vt-rating').attributes('data-readonly')).toBeDefined()
    await wrapper.findAll('[data-vt-part="rating-button"]')[2].trigger('click')
    expect(onUpdate).not.toHaveBeenCalled()
  })

  it('item 插槽拿到 Vuetify 同款作用域', () => {
    const wrapper = mount(VtRating, {
      props: { modelValue: 2 },
      slots: {
        item: (scope: Record<string, unknown>) =>
          h(
            'span',
            { class: 'custom' },
            `${scope.value}|${scope.index}|${scope.rating}|${scope.isFilled}|${scope.icon}|${scope.color}`
          )
      }
    })
    const items = wrapper.findAll('.custom')
    expect(items).toHaveLength(5)
    expect(items[0].text()).toBe(`1|0|2|true|${defaultIcons.ratingFull}|undefined`)
    expect(items[4].text()).toBe(`5|4|2|false|${defaultIcons.ratingEmpty}|undefined`)
  })

  it('说明文字（itemLabels）渲染在每颗星下方', () => {
    const wrapper = mount(VtRating, {
      props: { itemLabels: ['很差', '一般', '还行', '满意', '非常棒'], itemLabelPosition: 'bottom' }
    })
    const labels = wrapper.findAll('[data-vt-part="rating-label"]')
    expect(labels).toHaveLength(5)
    expect(labels[0].text()).toBe('很差')
    expect(labels[4].text()).toBe('非常棒')
  })

  it('axe 无障碍检查通过', async () => {
    const wrapper = mount(VtRating, { props: { modelValue: 3 } })
    const results = await axe(wrapper.element, { rules: { region: { enabled: false } } })
    expect(results).toHaveNoViolations()
  })
})
