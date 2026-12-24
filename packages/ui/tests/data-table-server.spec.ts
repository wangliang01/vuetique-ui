import { nextTick } from 'vue'
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { VtDataTableServer } from '../src'

const headers = [
  { title: 'Dessert', key: 'name' },
  { title: 'Calories', key: 'calories', align: 'end' as const }
]

const items = [
  { id: 1, name: 'Frozen Yogurt', calories: 159 },
  { id: 2, name: 'Ice cream sandwich', calories: 237 }
]

function rowTexts(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('[data-vt-part="data-table-row"]').map((row) =>
    row
      .findAll('td')
      .map((cell) => cell.text())
      .join('|')
  )
}

describe('VtDataTableServer', () => {
  it('renders the provided page and paginates by itemsLength', () => {
    const wrapper = mount(VtDataTableServer, {
      props: { headers, items, itemsLength: 42, page: 1, itemsPerPage: 10 }
    })
    expect(rowTexts(wrapper)).toEqual(['Frozen Yogurt|159', 'Ice cream sandwich|237'])
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-10 of 42')
    expect(wrapper.find('[data-vt-part="pagination-next"]').exists()).toBe(true)
  })

  it('falls back to items.length when itemsLength is omitted', () => {
    const wrapper = mount(VtDataTableServer, { props: { headers, items } })
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-2 of 2')
    expect(
      wrapper.find('[data-vt-part="pagination-next"] button').attributes('disabled')
    ).toBeDefined()
  })

  it('emits page changes and does not move a controlled page', async () => {
    const wrapper = mount(VtDataTableServer, {
      props: { headers, items, itemsLength: 42, page: 1, itemsPerPage: 10 }
    })
    await wrapper.find('[data-vt-part="pagination-next"] button').trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([2])
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-10 of 42')

    await wrapper.setProps({ page: 2 })
    expect(wrapper.find('.vt-data-table__info').text()).toBe('11-20 of 42')
    await wrapper.find('[data-vt-part="pagination-prev"] button').trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
  })

  it('resets to page 1 when the search changes', async () => {
    const wrapper = mount(VtDataTableServer, {
      props: { headers, items, itemsLength: 42, page: 3, itemsPerPage: 10, search: '' }
    })
    await wrapper.setProps({ search: 'Eclair' })
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
  })

  it('emits update:items-per-page and update:page together', async () => {
    const wrapper = mount(VtDataTableServer, {
      props: { headers, items, itemsLength: 42, page: 2, itemsPerPage: 10 },
      attachTo: document.body
    })
    await wrapper.find('.vt-data-table__items-per-page [role="combobox"]').trigger('click')
    await nextTick()
    const option = Array.from(document.body.querySelectorAll('.vt-select-item')).find(
      (el) => el.textContent?.trim() === '25'
    )
    expect(option).toBeTruthy()
    option!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:itemsPerPage')?.at(-1)).toEqual([25])
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
    wrapper.unmount()
  })

  it('emits update:options immediately and on sort', async () => {
    const wrapper = mount(VtDataTableServer, {
      props: {
        headers,
        items,
        itemsLength: 42,
        page: 1,
        itemsPerPage: 10,
        sortBy: [{ key: 'name', order: 'asc' as const }],
        search: 'cake'
      }
    })
    expect(wrapper.emitted('update:options')?.at(-1)).toEqual([
      {
        page: 1,
        itemsPerPage: 10,
        sortBy: [{ key: 'name', order: 'asc' }],
        search: 'cake'
      }
    ])

    await wrapper.findAll('.vt-data-table__sort-btn')[1].trigger('click')
    expect(wrapper.emitted('update:sortBy')?.at(-1)).toEqual([[{ key: 'calories', order: 'asc' }]])
    // 受控 sortBy 未更新时，options 仍以传入的 sortBy 为准
    expect(wrapper.emitted('update:options')?.at(-1)).toEqual([
      {
        page: 1,
        itemsPerPage: 10,
        sortBy: [{ key: 'name', order: 'asc' }],
        search: 'cake'
      }
    ])
  })

  it('sorts by mustSort cycling back to asc and resets the page', async () => {
    const wrapper = mount(VtDataTableServer, {
      props: {
        headers,
        items,
        itemsLength: 42,
        page: 3,
        itemsPerPage: 10,
        sortBy: [{ key: 'name', order: 'desc' as const }],
        mustSort: true
      }
    })
    await wrapper.findAll('.vt-data-table__sort-btn')[0].trigger('click')
    expect(wrapper.emitted('update:sortBy')?.at(-1)).toEqual([[{ key: 'name', order: 'asc' }]])
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])
  })

  it('selects rows of the current page and emits the values', async () => {
    const wrapper = mount(VtDataTableServer, {
      props: { headers, items, itemsLength: 42, showSelect: true }
    })
    const checkboxes = wrapper.findAll('tbody .vt-checkbox__root')
    await checkboxes[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1]])
    expect(wrapper.emitted('update:selected')?.at(-1)).toEqual([[1]])
    await checkboxes[1].trigger('click')
    expect(wrapper.emitted('update:selected')?.at(-1)).toEqual([[1, 2]])
  })

  it('keeps a controlled selection and supports single strategy', async () => {
    const wrapper = mount(VtDataTableServer, {
      props: {
        headers,
        items,
        itemsLength: 42,
        showSelect: true,
        selectStrategy: 'single' as const
      },
      slots: {
        'item.data-table-select': `<template #item.data-table-select="{ item }">
          <span class="row-value">{{ item.id }}</span>
        </template>`
      }
    })
    expect(wrapper.findAll('.row-value').map((node) => node.text())).toEqual(['1', '2'])
    await wrapper.setProps({ modelValue: [2] })
    expect(wrapper.findAll('tbody tr[data-selected]')).toHaveLength(1)
  })

  it('passes state to the bottom slot', () => {
    const wrapper = mount(VtDataTableServer, {
      props: { headers, items, itemsLength: 42, page: 2, itemsPerPage: 10 },
      slots: {
        bottom: `<template #bottom="{ page, pageCount, infoText }">
          <span class="custom-footer">{{ page }}|{{ pageCount }}|{{ infoText }}</span>
        </template>`
      }
    })
    expect(wrapper.find('.custom-footer').text()).toBe('2|5|11-20 of 42')
  })
})
