import { describe, expect, it, vi } from 'vitest'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtPagination } from '../src'
import VtIcon from '../src/components/VtIcon.vue'
import { defaultIcons } from '../src/icons'

const axeRules = { rules: { region: { enabled: false } } }

function iconHtml(icon: string): string {
  return mount(VtIcon, { props: { icon } }).find('svg').html()
}

function tokens(wrapper: VueWrapper): string[] {
  return wrapper
    .findAll('[data-vt-part="pagination-item"]')
    .map((item) => item.find('button').text())
}

function pageButton(wrapper: VueWrapper, page: number | string) {
  const item = wrapper
    .findAll('[data-vt-part="pagination-item"]')
    .find((entry) => entry.find('button').text() === String(page))
  if (!item) throw new Error(`page button ${page} not found`)
  return item.find('button')
}

describe('VtPagination defaults', () => {
  it('renders nav role navigation with default hooks and list structure', () => {
    const wrapper = mount(VtPagination, { props: { length: 5 } })
    const nav = wrapper.find('nav.vt-pagination')
    expect(nav.exists()).toBe(true)
    expect(nav.attributes('data-vt-part')).toBe('pagination')
    expect(nav.attributes('role')).toBe('navigation')
    expect(nav.attributes('aria-label')).toBe('Pagination Navigation')
    expect(nav.attributes('data-variant')).toBe('tonal')
    expect(nav.attributes('data-size')).toBe('default')
    expect(nav.attributes('data-disabled')).toBeUndefined()
    expect(nav.attributes('data-rounded')).toBeUndefined()
    expect(nav.attributes('style')).toBeUndefined()

    const list = nav.find('ul.vt-pagination__list')
    expect(list.exists()).toBe(true)
    expect(list.attributes('data-vt-part')).toBe('pagination-list')
    expect(list.findAll('li')).toHaveLength(7)
    expect(nav.find('[data-vt-part="pagination-prev"]').exists()).toBe(true)
    expect(nav.find('[data-vt-part="pagination-next"]').exists()).toBe(true)
    expect(nav.find('[data-vt-part="pagination-first"]').exists()).toBe(false)
    expect(nav.find('[data-vt-part="pagination-last"]').exists()).toBe(false)
    expect(tokens(wrapper)).toEqual(['1', '2', '3', '4', '5'])
  })

  it('marks page 1 as current with default colors and boundary controls', () => {
    const wrapper = mount(VtPagination, { props: { length: 5 } })
    const active = wrapper.find('[data-vt-part="pagination-item"][data-active]')
    expect(active.exists()).toBe(true)
    expect(active.text()).toBe('1')
    expect(active.find('button').attributes('aria-current')).toBe('page')
    expect(active.find('button').attributes('aria-label')).toBe('Page 1, Current page')
    expect(active.find('button').attributes('data-color')).toBe('primary')
    expect(active.attributes('data-active-color')).toBeUndefined()

    const second = pageButton(wrapper, 2)
    expect(second.attributes('aria-current')).toBeUndefined()
    expect(second.attributes('aria-label')).toBe('Go to page 2')
    expect(second.attributes('data-color')).toBe('default')

    const prev = wrapper.find('[data-vt-part="pagination-prev"] button')
    const next = wrapper.find('[data-vt-part="pagination-next"] button')
    expect(prev.attributes('aria-label')).toBe('Previous page')
    expect(next.attributes('aria-label')).toBe('Next page')
    expect(prev.attributes('disabled')).toBeDefined()
    expect(prev.attributes('data-disabled')).toBe('')
    expect(next.attributes('disabled')).toBeUndefined()
    expect(next.attributes('data-disabled')).toBeUndefined()
  })
})

describe('VtPagination page range', () => {
  it('shows all pages when length <= totalVisible', () => {
    expect(tokens(mount(VtPagination, { props: { length: 5 } }))).toEqual(['1', '2', '3', '4', '5'])
    expect(tokens(mount(VtPagination, { props: { length: 7, totalVisible: 7 } }))).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7'
    ])
  })

  it('uses leading pages and a trailing ellipsis at the start', () => {
    const first = mount(VtPagination, { props: { length: 15, modelValue: 1 } })
    expect(tokens(first)).toEqual(['1', '2', '3', '4', '5', '6', '...', '15'])
    expect(pageButton(first, 1).attributes('aria-current')).toBe('page')

    const fourth = mount(VtPagination, { props: { length: 15, modelValue: 4 } })
    expect(tokens(fourth)).toEqual(['1', '2', '3', '4', '5', '6', '...', '15'])
  })

  it('centers the current page between two ellipses', () => {
    const wrapper = mount(VtPagination, { props: { length: 15, modelValue: 8 } })
    expect(tokens(wrapper)).toEqual(['1', '...', '7', '8', '9', '10', '...', '15'])
    const ellipses = wrapper.findAll('[data-ellipsis]')
    expect(ellipses).toHaveLength(2)
    for (const item of ellipses) {
      const button = item.find('button')
      expect(button.text()).toBe('...')
      expect(button.attributes('disabled')).toBeDefined()
      expect(button.attributes('aria-hidden')).toBe('true')
    }
  })

  it('uses a leading ellipsis and trailing pages at the end', () => {
    const wrapper = mount(VtPagination, { props: { length: 15, modelValue: 15 } })
    expect(tokens(wrapper)).toEqual(['1', '...', '10', '11', '12', '13', '14', '15'])
    expect(pageButton(wrapper, 15).attributes('aria-current')).toBe('page')
  })

  it('supports even totalVisible and numeric string props', () => {
    const even = mount(VtPagination, {
      props: { length: 15, totalVisible: 6, modelValue: 4 }
    })
    expect(tokens(even)).toEqual(['1', '...', '3', '4', '5', '...', '15'])

    const strings = mount(VtPagination, {
      props: { length: '15', totalVisible: '7', modelValue: 10 }
    })
    expect(tokens(strings)).toEqual(['1', '...', '9', '10', '11', '12', '...', '15'])

    const narrow = mount(VtPagination, {
      props: { length: 5, totalVisible: 2, modelValue: 3 }
    })
    expect(tokens(narrow)).toEqual(['1', '...', '3', '...', '5'])
  })

  it('shows no page numbers for totalVisible <= 0 and only the current page for 1', () => {
    // 对齐 Vuetify VPagination：totalVisible 0/负数返回空，只留首末页与前后页按钮
    for (const totalVisible of [0, -3]) {
      const wrapper = mount(VtPagination, {
        props: { length: 10, modelValue: 4, totalVisible }
      })
      expect(tokens(wrapper), `totalVisible=${totalVisible}`).toEqual([])
      expect(wrapper.findAll('[data-vt-part="pagination-item"]')).toHaveLength(0)
    }

    const single = mount(VtPagination, {
      props: { length: 10, modelValue: 4, totalVisible: 1 }
    })
    expect(tokens(single)).toEqual(['4'])
    expect(pageButton(single, 4).attributes('aria-current')).toBe('page')
  })

  it('offsets the page range with start', () => {
    const wrapper = mount(VtPagination, {
      props: { length: 10, modelValue: 1, totalVisible: 5, start: 3 }
    })
    expect(tokens(wrapper)).toEqual(['3', '4', '5', '6', '...', '10'])
  })

  it('returns no page numbers for empty length and disables controls', () => {
    for (const length of [0, -2]) {
      const wrapper = mount(VtPagination, { props: { length } })
      expect(tokens(wrapper)).toEqual([])
      expect(wrapper.findAll('[data-vt-part="pagination-item"]')).toHaveLength(0)
      expect(
        wrapper.find('[data-vt-part="pagination-prev"] button').attributes('disabled')
      ).toBeDefined()
      expect(
        wrapper.find('[data-vt-part="pagination-next"] button').attributes('disabled')
      ).toBeDefined()
    }
  })

  it('disables the single page button when length < 2', () => {
    const wrapper = mount(VtPagination, { props: { length: 1 } })
    expect(tokens(wrapper)).toEqual(['1'])
    expect(pageButton(wrapper, 1).attributes('disabled')).toBeDefined()
    expect(
      wrapper.find('[data-vt-part="pagination-prev"] button').attributes('disabled')
    ).toBeDefined()
    expect(
      wrapper.find('[data-vt-part="pagination-next"] button').attributes('disabled')
    ).toBeDefined()
  })
})

describe('VtPagination state and events', () => {
  it('uncontrolled: clicking a page updates the active page and emits update:modelValue once', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtPagination, {
      props: { length: 5, 'onUpdate:modelValue': onUpdate }
    })
    await pageButton(wrapper, 3).trigger('click')
    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenLastCalledWith(3)
    expect(wrapper.find('[data-vt-part="pagination-item"][data-active]').text()).toBe('3')
    expect(pageButton(wrapper, 3).attributes('aria-current')).toBe('page')
    expect(pageButton(wrapper, 1).attributes('aria-current')).toBeUndefined()

    await pageButton(wrapper, 3).trigger('click')
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it('controlled: clicks notify only and reflect modelValue updates', async () => {
    const onUpdate = vi.fn()
    const wrapper = mount(VtPagination, {
      props: { length: 5, modelValue: 2, 'onUpdate:modelValue': onUpdate }
    })
    expect(wrapper.find('[data-active]').text()).toBe('2')
    await pageButton(wrapper, 4).trigger('click')
    expect(onUpdate).toHaveBeenCalledWith(4)
    expect(wrapper.find('[data-active]').text()).toBe('2')
    await wrapper.setProps({ modelValue: 4 })
    expect(wrapper.find('[data-active]').text()).toBe('4')
    expect(pageButton(wrapper, 4).attributes('aria-current')).toBe('page')
  })
})

describe('VtPagination navigation events', () => {
  it('uncontrolled: next and prev update the page and emit navigation events', async () => {
    const onUpdate = vi.fn()
    const onNext = vi.fn()
    const onPrev = vi.fn()
    const wrapper = mount(VtPagination, {
      props: { length: 3, 'onUpdate:modelValue': onUpdate, onNext, onPrev }
    })
    await wrapper.find('[data-vt-part="pagination-next"] button').trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(2)
    expect(onNext).toHaveBeenCalledWith(2)
    expect(wrapper.find('[data-active]').text()).toBe('2')

    await wrapper.find('[data-vt-part="pagination-prev"] button').trigger('click')
    expect(onUpdate).toHaveBeenLastCalledWith(1)
    expect(onPrev).toHaveBeenCalledWith(1)
    expect(wrapper.find('[data-active]').text()).toBe('1')

    await wrapper.find('[data-vt-part="pagination-prev"] button').trigger('click')
    expect(onUpdate).toHaveBeenCalledTimes(2)
    expect(onPrev).toHaveBeenCalledTimes(1)
  })

  it('first, prev, next and last emit their events with target pages', async () => {
    const onUpdate = vi.fn()
    const onFirst = vi.fn()
    const onPrev = vi.fn()
    const onNext = vi.fn()
    const onLast = vi.fn()
    const wrapper = mount(VtPagination, {
      props: {
        length: 5,
        modelValue: 3,
        showFirstLastPage: true,
        'onUpdate:modelValue': onUpdate,
        onFirst,
        onPrev,
        onNext,
        onLast
      }
    })
    await wrapper.find('[data-vt-part="pagination-first"] button').trigger('click')
    expect(onFirst).toHaveBeenCalledWith(1)
    await wrapper.find('[data-vt-part="pagination-prev"] button').trigger('click')
    expect(onPrev).toHaveBeenCalledWith(2)
    await wrapper.find('[data-vt-part="pagination-next"] button').trigger('click')
    expect(onNext).toHaveBeenCalledWith(4)
    await wrapper.find('[data-vt-part="pagination-last"] button').trigger('click')
    expect(onLast).toHaveBeenCalledWith(5)
    expect(onUpdate.mock.calls.map(([value]) => value)).toEqual([1, 2, 4, 5])
    expect(wrapper.find('[data-active]').text()).toBe('3')
  })
})

describe('VtPagination keyboard and disabled behavior', () => {
  it('arrow keys navigate in uncontrolled mode and focus the current page button', async () => {
    const wrapper = mount(VtPagination, {
      props: { length: 5 },
      attachTo: document.body
    })
    await wrapper.find('nav').trigger('keydown', { key: 'ArrowRight' })
    await nextTick()
    expect(wrapper.find('[data-active]').text()).toBe('2')
    expect(document.activeElement).toBe(pageButton(wrapper, 2).element)

    await wrapper.find('nav').trigger('keydown', { key: 'ArrowLeft' })
    await nextTick()
    expect(wrapper.find('[data-active]').text()).toBe('1')
    expect(document.activeElement).toBe(pageButton(wrapper, 1).element)
    wrapper.unmount()
  })

  it('ignores arrow keys at boundaries and keeps disabled controls silent', async () => {
    const onUpdate = vi.fn()
    const onNext = vi.fn()
    const onPrev = vi.fn()
    const wrapper = mount(VtPagination, {
      props: { length: 3, modelValue: 1, 'onUpdate:modelValue': onUpdate, onNext, onPrev },
      attachTo: document.body
    })
    const nav = wrapper.find('nav')
    await wrapper.find('[data-vt-part="pagination-prev"] button').trigger('click')
    await nav.trigger('keydown', { key: 'ArrowLeft' })
    expect(onUpdate).not.toHaveBeenCalled()
    expect(onPrev).not.toHaveBeenCalled()

    await nav.trigger('keydown', { key: 'ArrowRight' })
    expect(onUpdate).toHaveBeenCalledWith(2)
    expect(onNext).not.toHaveBeenCalled()

    await wrapper.setProps({ modelValue: 3 })
    expect(
      wrapper.find('[data-vt-part="pagination-next"] button').attributes('disabled')
    ).toBeDefined()
    await wrapper.find('[data-vt-part="pagination-next"] button').trigger('click')
    await nav.trigger('keydown', { key: 'ArrowRight' })
    expect(onUpdate).toHaveBeenCalledTimes(1)
    expect(onNext).not.toHaveBeenCalled()
    wrapper.unmount()
  })
})

describe('VtPagination appearance props', () => {
  it('disabled disables every button and ignores clicks and arrow keys', async () => {
    const onUpdate = vi.fn()
    const onNext = vi.fn()
    const wrapper = mount(VtPagination, {
      props: {
        length: 5,
        disabled: true,
        showFirstLastPage: true,
        'onUpdate:modelValue': onUpdate,
        onNext
      },
      attachTo: document.body
    })
    expect(wrapper.find('nav').attributes('data-disabled')).toBe('')
    const buttons = wrapper.findAll('button.vt-btn')
    expect(buttons).toHaveLength(9)
    for (const button of buttons) {
      expect(button.attributes('disabled'), button.text() || 'icon').toBeDefined()
      expect(button.attributes('data-disabled'), button.text() || 'icon').toBe('')
    }

    await wrapper.find('[data-vt-part="pagination-next"] button').trigger('click')
    await pageButton(wrapper, 2).trigger('click')
    await wrapper.find('nav').trigger('keydown', { key: 'ArrowRight' })
    expect(onUpdate).not.toHaveBeenCalled()
    expect(onNext).not.toHaveBeenCalled()
    expect(wrapper.find('[data-active]').text()).toBe('1')
    wrapper.unmount()
  })

  it('passes variant, size and colors to VtBtn', () => {
    const defaults = mount(VtPagination, { props: { length: 5 } })
    for (const button of defaults.findAll('button.vt-btn')) {
      expect(button.attributes('data-variant')).toBe('tonal')
      expect(button.attributes('data-size')).toBe('default')
    }

    for (const variant of ['elevated', 'flat', 'tonal', 'outlined', 'text', 'plain'] as const) {
      const wrapper = mount(VtPagination, { props: { length: 3, variant } })
      expect(wrapper.find('nav').attributes('data-variant')).toBe(variant)
      for (const button of wrapper.findAll('button.vt-btn')) {
        expect(button.attributes('data-variant')).toBe(variant)
      }
    }

    const wrapper = mount(VtPagination, {
      props: {
        length: 5,
        modelValue: 2,
        variant: 'outlined',
        size: 'large',
        color: 'secondary',
        activeColor: 'success'
      }
    })
    expect(wrapper.find('nav').attributes('data-variant')).toBe('outlined')
    expect(wrapper.find('nav').attributes('data-size')).toBe('large')
    for (const button of wrapper.findAll('button.vt-btn')) {
      expect(button.attributes('data-variant')).toBe('outlined')
      expect(button.attributes('data-size')).toBe('large')
    }
    expect(pageButton(wrapper, 2).attributes('data-color')).toBe('success')
    expect(pageButton(wrapper, 1).attributes('data-color')).toBe('secondary')
    expect(pageButton(wrapper, 3).attributes('data-color')).toBe('secondary')
    expect(wrapper.find('[data-vt-part="pagination-prev"] button').attributes('data-color')).toBe(
      'secondary'
    )
    expect(wrapper.find('[data-vt-part="pagination-next"] button').attributes('data-color')).toBe(
      'secondary'
    )
    const items = wrapper.findAll('[data-vt-part="pagination-item"]')
    expect(items[1].attributes('data-active-color')).toBe('')
    expect(items[0].attributes('data-active-color')).toBeUndefined()
  })
})

describe('VtPagination rounded', () => {
  it('maps boolean and named rounded values to CSS radius', () => {
    const wrapper = mount(VtPagination, {
      props: { length: 5, rounded: true },
      attrs: { style: { '--vt-pagination-radius': '50%' } }
    })
    const nav = wrapper.find('nav')
    expect(nav.attributes('data-rounded')).toBe('')
    expect((nav.element as HTMLElement).style.getPropertyValue('--vt-pagination-radius')).toBe(
      '50%'
    )
    expect(nav.attributes('style')).not.toContain('border-radius')
    expect(wrapper.find('button.vt-btn').attributes('rounded')).toBeUndefined()

    const circle = mount(VtPagination, { props: { length: 5, rounded: 'circle' } })
    expect(circle.find('nav').attributes('data-rounded')).toBe('circle')
    expect(circle.find('nav').attributes('style')).toContain('--vt-pagination-radius: 50%')

    const pill = mount(VtPagination, { props: { length: 5, rounded: 'pill' } })
    expect(pill.find('nav').attributes('data-rounded')).toBe('pill')
    expect(pill.find('nav').attributes('style')).toContain(
      '--vt-pagination-radius: var(--vt-radius-full)'
    )

    const zero = mount(VtPagination, { props: { length: 5, rounded: 0 } })
    expect(zero.find('nav').attributes('data-rounded')).toBe('0')
    expect(zero.find('nav').attributes('style')).toContain('--vt-pagination-radius: 0')
  })
})

describe('VtPagination icons', () => {
  it('uses default icons and reveals first and last controls when requested', () => {
    const wrapper = mount(VtPagination, { props: { length: 5, showFirstLastPage: true } })
    expect(wrapper.find('nav').findAll('li')).toHaveLength(9)
    const selectors = {
      first: '[data-vt-part="pagination-first"]',
      prev: '[data-vt-part="pagination-prev"]',
      next: '[data-vt-part="pagination-next"]',
      last: '[data-vt-part="pagination-last"]'
    } as const
    const expected = {
      first: defaultIcons.first,
      prev: defaultIcons.prev,
      next: defaultIcons.next,
      last: defaultIcons.last
    } as const
    for (const name of Object.keys(selectors) as Array<keyof typeof selectors>) {
      const control = wrapper.find(`${selectors[name]} button`)
      expect(control.attributes('aria-label')).toBeTruthy()
      expect(control.find('.vt-icon').exists()).toBe(true)
      expect(control.find('svg').html()).toBe(iconHtml(expected[name]))
    }
  })

  it('custom icon props override every control icon', () => {
    const icons = {
      first: 'tabler-chevrons-left',
      prev: 'tabler-caret-left',
      next: 'tabler-caret-right',
      last: 'tabler-chevrons-right'
    } as const
    const wrapper = mount(VtPagination, {
      props: {
        length: 5,
        showFirstLastPage: true,
        firstIcon: icons.first,
        prevIcon: icons.prev,
        nextIcon: icons.next,
        lastIcon: icons.last
      }
    })
    expect(wrapper.find('[data-vt-part="pagination-first"] svg').html()).toBe(iconHtml(icons.first))
    expect(wrapper.find('[data-vt-part="pagination-prev"] svg').html()).toBe(iconHtml(icons.prev))
    expect(wrapper.find('[data-vt-part="pagination-next"] svg').html()).toBe(iconHtml(icons.next))
    expect(wrapper.find('[data-vt-part="pagination-last"] svg').html()).toBe(iconHtml(icons.last))
  })
})

describe('VtPagination SSR and accessibility', () => {
  it('renders the same pagination markup on the server and hydrates without warnings', async () => {
    const render = () =>
      renderToString(createSSRApp(() => h(VtPagination, { length: 5, modelValue: 3 })))
    const html = await render()
    expect(html).toContain('<nav')
    expect(html).toContain('aria-label="Pagination Navigation"')
    expect(html).toContain('aria-current="page"')
    expect(html).toContain('data-vt-part="pagination"')
    expect(html).toContain('data-active')
    expect(html.match(/data-vt-part="pagination-item"/g)?.length).toBe(5)

    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const warnings: string[] = []
    const app = createSSRApp(() => h(VtPagination, { length: 5, modelValue: 3 }))
    app.config.warnHandler = (message) => warnings.push(message)
    app.mount(container)
    await nextTick()
    expect(warnings).toEqual([])
    expect(container.querySelector('[aria-current="page"]')?.textContent).toBe('3')
    app.unmount()
    container.remove()
  })

  it('has no axe violations', async () => {
    const wrapper = mount(VtPagination, {
      props: { length: 12, modelValue: 6, showFirstLastPage: true },
      attachTo: document.body
    })
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })

  it('has no axe violations when disabled or empty', async () => {
    const disabled = mount(VtPagination, {
      props: { length: 5, disabled: true },
      attachTo: document.body
    })
    expect(await axe(disabled.element, axeRules)).toHaveNoViolations()
    disabled.unmount()

    const empty = mount(VtPagination, { props: { length: 0 }, attachTo: document.body })
    expect(await axe(empty.element, axeRules)).toHaveNoViolations()
    empty.unmount()
  })
})
