import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtCarousel, VtCarouselItem, VtIcon } from '../src'
import { defaultIcons } from '../src/icons'

const axeRules = { rules: { region: { enabled: false } } }

function iconHtml(icon: string): string {
  return mount(VtIcon, { props: { icon } }).find('svg').html()
}

function mountCarousel(
  props: Record<string, unknown> = {},
  items: Array<Record<string, unknown>> = [{}, {}, {}]
): VueWrapper {
  return mount(VtCarousel, {
    props,
    slots: {
      default: () => items.map((item, index) => h(VtCarouselItem, item, () => `Slide ${index + 1}`))
    }
  })
}

function activeItemIndex(wrapper: VueWrapper): number {
  return wrapper
    .findAll('[data-vt-part="carousel-item"]')
    .findIndex((item) => item.attributes('data-active') !== undefined)
}

function delimiterSelected(wrapper: VueWrapper): string[] {
  return wrapper
    .findAll('[data-vt-part="carousel-delimiter"] [role="tab"]')
    .map((delimiter) => delimiter.attributes('aria-selected') ?? '')
}

function lastModelValue(wrapper: VueWrapper): unknown {
  const emitted = wrapper.emitted('update:modelValue')
  return emitted?.[emitted.length - 1]?.[0]
}

function touchEvent(type: string, x: number, y = 0): Event {
  const event = new Event(type)
  Object.defineProperty(event, 'changedTouches', { value: [{ clientX: x, clientY: y }] })
  return event
}

function swipe(wrapper: VueWrapper, fromX: number, fromY: number, toX: number, toY = fromY) {
  const root = wrapper.find('[data-vt-part="carousel"]').element
  root.dispatchEvent(touchEvent('touchstart', fromX, fromY))
  root.dispatchEvent(touchEvent('touchend', toX, toY))
}

describe('VtCarousel 默认属性与 DOM 钩子', () => {
  it('根元素、容器、轮播项、指示点与默认图标', async () => {
    const wrapper = mountCarousel()
    await nextTick()
    const root = wrapper.find('[data-vt-part="carousel"]')
    expect(root.exists()).toBe(true)
    expect(root.element.tagName).toBe('DIV')
    expect(root.attributes('role')).toBe('region')
    expect(root.attributes('aria-roledescription')).toBe('carousel')
    expect(root.attributes('data-show-arrows')).toBe('hover')
    expect((root.element as HTMLElement).style.height).toBe('500px')

    const container = root.find('[data-vt-part="carousel-container"]')
    expect(container.exists()).toBe(true)
    const items = root.findAll('[data-vt-part="carousel-item"]')
    expect(items).toHaveLength(3)
    expect(activeItemIndex(wrapper)).toBe(0)
    expect(items[0].attributes('data-active')).toBe('')
    expect(items[1].attributes('data-active')).toBeUndefined()

    // 默认连续轮播：第一张也能看到左右箭头
    const prev = root.find('[data-vt-part="carousel-prev"]')
    const next = root.find('[data-vt-part="carousel-next"]')
    expect(prev.exists()).toBe(true)
    expect(next.exists()).toBe(true)
    expect(prev.find('button').attributes('aria-label')).toBe('上一张')
    expect(next.find('button').attributes('aria-label')).toBe('下一张')
    expect(prev.find('svg').html()).toBe(iconHtml(defaultIcons.prev))
    expect(next.find('svg').html()).toBe(iconHtml(defaultIcons.next))

    const delimiters = root.find('[data-vt-part="carousel-delimiters"]')
    expect(delimiters.exists()).toBe(true)
    expect(delimiters.attributes('role')).toBe('tablist')
    expect(delimiters.attributes('aria-label')).toBe('轮播指示器')
    const tabs = delimiters.findAll('[data-vt-part="carousel-delimiter"] [role="tab"]')
    expect(tabs).toHaveLength(3)
    for (const tab of tabs) expect(tab.attributes('role')).toBe('tab')
    expect(tabs.map((tab) => tab.attributes('aria-selected'))).toEqual(['true', 'false', 'false'])
    expect(tabs[0].attributes('aria-label')).toBe('第 1 张，共 3 张')
    expect(tabs[1].find('svg').html()).toBe(iconHtml(defaultIcons.delimiter))
  })

  it('height 支持数字与字符串；外部 class / style / 属性透传，role 可覆盖', async () => {
    const wrapper = mountCarousel(
      { height: '320px', class: 'mb-4', style: 'max-width: 480px', id: 'gallery', role: 'group' },
      [{}, {}]
    )
    await nextTick()
    const root = wrapper.find('[data-vt-part="carousel"]')
    expect((root.element as HTMLElement).style.height).toBe('320px')
    expect((root.element as HTMLElement).style.maxWidth).toBe('480px')
    expect(root.classes()).toContain('mb-4')
    expect(root.attributes('id')).toBe('gallery')
    expect(root.attributes('role')).toBe('group')
  })

  it('空数据与单张：不崩溃、不渲染无意义的指示点与箭头', async () => {
    const empty = mount(VtCarousel, { slots: {} })
    await nextTick()
    expect(empty.find('[data-vt-part="carousel"]').exists()).toBe(true)
    expect(empty.find('[data-vt-part="carousel-delimiters"]').exists()).toBe(false)
    expect(empty.find('[data-vt-part="carousel-prev"]').exists()).toBe(false)
    expect(empty.find('[data-vt-part="carousel-next"]').exists()).toBe(false)

    const single = mountCarousel({ continuous: false }, [{ value: 'only' }])
    await nextTick()
    expect(single.find('[data-vt-part="carousel-prev"]').exists()).toBe(false)
    expect(single.find('[data-vt-part="carousel-next"]').exists()).toBe(false)
    expect(activeItemIndex(single)).toBe(0)
  })
})

describe('VtCarousel v-model 与交互', () => {
  it('非受控：箭头切换并发出 update:modelValue，指示点同步', async () => {
    const wrapper = mountCarousel()
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)

    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(1)
    expect(delimiterSelected(wrapper)).toEqual(['false', 'true', 'false'])
    expect(lastModelValue(wrapper)).toBe(1)

    await wrapper.find('[data-vt-part="carousel-prev"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(0)
    expect(lastModelValue(wrapper)).toBe(0)
  })

  it('非受控：默认连续，第一张点上一张回到最后一张', async () => {
    const wrapper = mountCarousel()
    await nextTick()
    await wrapper.find('[data-vt-part="carousel-prev"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(2)
    expect(lastModelValue(wrapper)).toBe(2)
    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(0)
  })

  it('受控：只发事件不自行切换，外部更新 modelValue 后才切换', async () => {
    const wrapper = mountCarousel({ modelValue: 'b' }, [
      { value: 'a' },
      { value: 'b' },
      { value: 'c' }
    ])
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(1)

    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['c'])
    expect(activeItemIndex(wrapper)).toBe(1)

    await wrapper.setProps({ modelValue: 'c' })
    expect(activeItemIndex(wrapper)).toBe(2)
    expect(delimiterSelected(wrapper)).toEqual(['false', 'false', 'true'])
  })

  it('v-model 宿主组件双向同步', async () => {
    const current = ref('a')
    const Host = defineComponent({
      render() {
        return h(
          VtCarousel,
          {
            modelValue: current.value,
            'onUpdate:modelValue': (v: unknown) => (current.value = String(v))
          },
          () => ['a', 'b', 'c'].map((value) => h(VtCarouselItem, { value }, () => `Slide ${value}`))
        )
      }
    })
    const wrapper = mount(Host)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)
    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(current.value).toBe('b')
    expect(activeItemIndex(wrapper)).toBe(1)
  })

  it('点击指示点直接选中对应项', async () => {
    const wrapper = mountCarousel()
    await nextTick()
    const tabs = wrapper.findAll('[data-vt-part="carousel-delimiter"] [role="tab"]')
    await tabs[2].trigger('click')
    expect(activeItemIndex(wrapper)).toBe(2)
    expect(lastModelValue(wrapper)).toBe(2)
    expect(tabs[2].attributes('aria-selected')).toBe('true')
  })

  it('未传 value 时按注册顺序自动取索引', async () => {
    const wrapper = mountCarousel({ modelValue: 1 })
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(1)
    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
  })
})

describe('VtCarousel continuous 边界与箭头策略', () => {
  it('continuous=false：首张隐藏上一张、末张隐藏下一张', async () => {
    const wrapper = mountCarousel({ continuous: false })
    await nextTick()
    expect(wrapper.find('[data-vt-part="carousel-prev"]').exists()).toBe(false)
    expect(wrapper.find('[data-vt-part="carousel-next"]').exists()).toBe(true)

    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(1)
    expect(wrapper.find('[data-vt-part="carousel-prev"]').exists()).toBe(true)
    expect(wrapper.find('[data-vt-part="carousel-next"]').exists()).toBe(true)

    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(2)
    expect(wrapper.find('[data-vt-part="carousel-prev"]').exists()).toBe(true)
    expect(wrapper.find('[data-vt-part="carousel-next"]').exists()).toBe(false)

    // 已到末尾：点上一张回到第二张
    await wrapper.find('[data-vt-part="carousel-prev"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(1)
  })

  it('showArrows：false 隐藏、true / always 常显、默认 hover', async () => {
    const hidden = mountCarousel({ showArrows: false })
    await nextTick()
    expect(hidden.find('[data-vt-part="carousel-prev"]').exists()).toBe(false)
    expect(hidden.find('[data-vt-part="carousel-next"]').exists()).toBe(false)
    expect(hidden.find('[data-vt-part="carousel"]').attributes('data-show-arrows')).toBe('false')

    const always = mountCarousel({ showArrows: true })
    await nextTick()
    expect(always.find('[data-vt-part="carousel"]').attributes('data-show-arrows')).toBe('always')
    expect(always.find('[data-vt-part="carousel-prev"]').exists()).toBe(true)

    const alwaysString = mountCarousel({ showArrows: 'always' })
    await nextTick()
    expect(alwaysString.find('[data-vt-part="carousel"]').attributes('data-show-arrows')).toBe(
      'always'
    )

    const hover = mountCarousel()
    await nextTick()
    expect(hover.find('[data-vt-part="carousel"]').attributes('data-show-arrows')).toBe('hover')
  })

  it('自定义箭头图标与可访问名称', async () => {
    const wrapper = mountCarousel({
      prevIcon: 'tabler-arrow-left',
      nextIcon: 'tabler-arrow-right',
      prevLabel: 'Previous',
      nextLabel: 'Next'
    })
    await nextTick()
    const prev = wrapper.find('[data-vt-part="carousel-prev"]')
    const next = wrapper.find('[data-vt-part="carousel-next"]')
    expect(prev.find('button').attributes('aria-label')).toBe('Previous')
    expect(next.find('button').attributes('aria-label')).toBe('Next')
    expect(prev.find('svg').html()).toBe(iconHtml('tabler-arrow-left'))
    expect(next.find('svg').html()).toBe(iconHtml('tabler-arrow-right'))
  })
})

describe('VtCarousel 指示点、进度与外观属性', () => {
  it('hideDelimiters 隐藏指示点；hideDelimiterBackground 写入数据属性', async () => {
    const hidden = mountCarousel({ hideDelimiters: true })
    await nextTick()
    expect(hidden.find('[data-vt-part="carousel-delimiters"]').exists()).toBe(false)

    const transparent = mountCarousel({ hideDelimiterBackground: true })
    await nextTick()
    expect(
      transparent.find('[data-vt-part="carousel"]').attributes('data-hide-delimiter-background')
    ).toBe('')
  })

  it('delimiterIcon 支持图标名与返回 VNode 的函数', async () => {
    const named = mountCarousel({ delimiterIcon: defaultIcons.success })
    await nextTick()
    expect(named.find('[data-vt-part="carousel-delimiter"] svg').html()).toBe(
      iconHtml(defaultIcons.success)
    )

    const custom = mountCarousel({
      delimiterIcon: () => h(VtIcon, { icon: 'tabler-star' })
    })
    await nextTick()
    expect(custom.find('[data-vt-part="carousel-delimiter"] svg').html()).toBe(
      iconHtml('tabler-star')
    )
  })

  it('progress：显示进度条、随切换更新，字符串作为颜色', async () => {
    const wrapper = mountCarousel({ progress: true })
    await nextTick()
    const progress = wrapper.find('[data-vt-part="carousel-progress"]')
    expect(progress.exists()).toBe(true)
    const bar = progress.find('[role="progressbar"]')
    expect(bar.exists()).toBe(true)
    const before = Number(bar.attributes('aria-valuenow'))
    expect(before).toBeGreaterThan(0)

    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(
      Number(wrapper.find('[role="progressbar"]').attributes('aria-valuenow'))
    ).toBeGreaterThan(before)

    const colored = mountCarousel({ progress: 'info' })
    await nextTick()
    expect(colored.find('[data-vt-part="progress-linear"]').attributes('data-color')).toBe('info')
  })

  it('reverse 写入 data-reverse 并反转触摸方向', async () => {
    const wrapper = mountCarousel({ reverse: true })
    await nextTick()
    expect(wrapper.find('[data-vt-part="carousel"]').attributes('data-reverse')).toBe('')
    // 反向时向左滑动 = 上一张（从第一张回到最后一张）
    swipe(wrapper, 200, 100, 100)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(2)
  })
})

describe('VtCarousel 自动轮播 cycle（fake timers）', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('cycle 默认关闭：不会自动切换', async () => {
    vi.useFakeTimers()
    const wrapper = mountCarousel()
    await nextTick()
    vi.advanceTimersByTime(20000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)
  })

  it('cycle=true 每 6000ms 切换一次并循环，卸载时清理定时器', async () => {
    vi.useFakeTimers()
    const wrapper = mountCarousel({ cycle: true })
    await nextTick()
    expect(vi.getTimerCount()).toBe(1)

    vi.advanceTimersByTime(5999)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)

    vi.advanceTimersByTime(1)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(1)

    vi.advanceTimersByTime(6000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(2)

    vi.advanceTimersByTime(6000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)

    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('interval 覆盖默认间隔', async () => {
    vi.useFakeTimers()
    const wrapper = mountCarousel({ cycle: true, interval: 1000 })
    await nextTick()
    vi.advanceTimersByTime(999)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(1)
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(2)
  })

  it('cycle 搭配 continuous=false：到达最后一张后停住', async () => {
    vi.useFakeTimers()
    const wrapper = mountCarousel({ cycle: true, continuous: false, interval: 1000 })
    await nextTick()
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(1)
    vi.advanceTimersByTime(1000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(2)
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(2)
  })

  it('手动切换后重置计时；切换 cycle 开关可启停', async () => {
    vi.useFakeTimers()
    const wrapper = mountCarousel({ cycle: true, interval: 6000 })
    await nextTick()
    vi.advanceTimersByTime(4000)
    await wrapper.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(activeItemIndex(wrapper)).toBe(1)
    vi.advanceTimersByTime(4000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(1)
    vi.advanceTimersByTime(2000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(2)

    await wrapper.setProps({ cycle: false })
    vi.advanceTimersByTime(20000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(2)
    expect(vi.getTimerCount()).toBe(0)

    await wrapper.setProps({ cycle: true })
    expect(vi.getTimerCount()).toBe(1)
    vi.advanceTimersByTime(6000)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)
  })
})

describe('VtCarousel touch 触摸滑动', () => {
  it('默认：左滑下一张、右滑上一张，竖向滑动忽略', async () => {
    const wrapper = mountCarousel()
    await nextTick()
    swipe(wrapper, 200, 100, 100)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(1)

    swipe(wrapper, 100, 100, 200)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)

    swipe(wrapper, 100, 200, 100, 50)
    await nextTick()
    expect(activeItemIndex(wrapper)).toBe(0)
  })

  it('touch=false 关闭；对象选项可覆盖 left 回调', async () => {
    const disabled = mountCarousel({ touch: false })
    await nextTick()
    swipe(disabled, 200, 100, 100)
    await nextTick()
    expect(activeItemIndex(disabled)).toBe(0)

    const onLeft = vi.fn()
    const custom = mountCarousel({ touch: { left: onLeft } })
    await nextTick()
    swipe(custom, 200, 100, 100)
    await nextTick()
    expect(onLeft).toHaveBeenCalledTimes(1)
    expect(onLeft.mock.calls[0][0]).toMatchObject({ offsetX: -100 })
    expect(activeItemIndex(custom)).toBe(0)
  })
})

describe('VtCarouselItem', () => {
  it('懒渲染：默认只渲染激活项；eager 立即渲染', async () => {
    const lazy = mountCarousel({ modelValue: 'a' }, [{ value: 'a', eager: true }, { value: 'b' }])
    await nextTick()
    const lazyItems = lazy.findAll('[data-vt-part="carousel-item"]')
    expect(lazyItems[0].text()).toContain('Slide 1')
    expect(lazyItems[1].text()).toBe('')

    const eager = mountCarousel({ modelValue: 'a' }, [{ value: 'a' }, { value: 'b', eager: true }])
    await nextTick()
    const eagerItems = eager.findAll('[data-vt-part="carousel-item"]')
    expect(eagerItems[1].text()).toContain('Slide 2')

    // 激活过的项保留内容
    await eager.find('[data-vt-part="carousel-next"] button').trigger('click')
    expect(eagerItems[1].text()).toContain('Slide 2')
    expect(eagerItems[0].text()).toContain('Slide 1')
  })

  it('src / alt：直接包 VtImg，默认插槽作为图片内容', async () => {
    const wrapper = mountCarousel({ modelValue: 'a' }, [
      { value: 'a', src: '/a.jpg', alt: '图片 A' },
      { value: 'b', src: '/b.jpg', alt: '图片 B', eager: true }
    ])
    await nextTick()
    const imgs = wrapper.findAll('[data-vt-part="img"]')
    expect(imgs).toHaveLength(2)
    expect(imgs[0].attributes('role')).toBe('img')
    expect(imgs[0].attributes('aria-label')).toBe('图片 A')
    expect(imgs[0].text()).toContain('Slide 1')
  })
})

describe('VtCarousel SSR 与无障碍', () => {
  it('SSR 一次 renderToString 输出轮播结构', async () => {
    const App = defineComponent({
      render: () =>
        h(VtCarousel, { modelValue: 1, height: 320, showArrows: 'always' }, () => [
          h(VtCarouselItem, { value: 1 }, () => 'One'),
          h(VtCarouselItem, { value: 2 }, () => 'Two')
        ])
    })
    const html = await renderToString(createSSRApp(App))
    expect(html).toContain('vt-carousel')
    expect(html).toContain('data-vt-part="carousel"')
    expect(html).toContain('height:320px')
    expect(html).toContain('aria-roledescription="carousel"')
    expect(html).toContain('data-vt-part="carousel-item"')
  })

  it('axe 无障碍检查通过', async () => {
    const wrapper = mountCarousel({ progress: true })
    await nextTick()
    expect(
      await axe(wrapper.find('[data-vt-part="carousel"]').element, axeRules)
    ).toHaveNoViolations()
  })
})
