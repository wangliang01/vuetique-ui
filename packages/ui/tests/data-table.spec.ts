import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { axe } from 'vitest-axe'
import { VtDataTable } from '../src'

const items = [
  { id: 1, name: 'Frozen Yogurt', calories: 159 },
  { id: 2, name: 'Ice cream sandwich', calories: 237 },
  { id: 3, name: 'Eclair', calories: 262 },
  { id: 4, name: 'Cupcake', calories: 305 },
  { id: 5, name: 'Gingerbread', calories: 356 }
]

const headers = [
  { title: 'Dessert', key: 'name' },
  { title: 'Calories', key: 'calories', align: 'end' as const }
]

const axeRules = { rules: { region: { enabled: false } } }

function rowTexts(wrapper: ReturnType<typeof mount>): string[] {
  return wrapper.findAll('[data-vt-part="data-table-row"]').map((row) =>
    row
      .findAll('td')
      .map((cell) => cell.text())
      .join('|')
  )
}

/** 内置页脚的分页按钮：首 / 上 / 下 / 末（对齐 Vuetify 内置页脚，不显示页码数字） */
function pageButtons(wrapper: ReturnType<typeof mount>) {
  return {
    first: wrapper.find('[data-vt-part="pagination-first"] button'),
    prev: wrapper.find('[data-vt-part="pagination-prev"] button'),
    next: wrapper.find('[data-vt-part="pagination-next"] button'),
    last: wrapper.find('[data-vt-part="pagination-last"] button')
  }
}

function rowCheckboxes(wrapper: ReturnType<typeof mount>) {
  return wrapper.findAll('tbody .vt-checkbox__root')
}

describe('VtDataTable rendering', () => {
  it('renders headers and rows and shows default footer', () => {
    const wrapper = mount(VtDataTable, { props: { headers, items } })
    const table = wrapper.find('table.vt-data-table__table')
    expect(table.exists()).toBe(true)
    expect(wrapper.findAll('thead th').map((th) => th.text())).toEqual(['Dessert', 'Calories'])
    expect(wrapper.findAll('tbody tr')).toHaveLength(5)
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-5 of 5')
    expect(wrapper.find('.vt-data-table__items-per-page > span').text()).toBe('Items per page:')
    expect(wrapper.find('[data-vt-part="data-table-pagination"]').exists()).toBe(true)
    expect(wrapper.find('[data-vt-part="data-table-footer"]').exists()).toBe(true)
  })

  it('derives columns from items when headers are omitted', () => {
    const wrapper = mount(VtDataTable, { props: { items } })
    expect(wrapper.findAll('thead th').map((th) => th.text())).toEqual(['Id', 'Name', 'Calories'])
    expect(rowTexts(wrapper)[0]).toBe('1|Frozen Yogurt|159')
  })

  it('supports nested headers and column value paths', () => {
    const wrapper = mount(VtDataTable, {
      props: {
        headers: [
          {
            title: 'User',
            key: 'user',
            children: [
              { title: 'First', key: 'first', value: 'user.first' },
              { title: 'Last', key: 'last', value: 'user.last' }
            ]
          }
        ],
        items: [{ id: 1, user: { first: 'Ada', last: 'Lovelace' } }]
      }
    })
    expect(wrapper.findAll('thead th').map((th) => th.text())).toEqual(['First', 'Last'])
    expect(rowTexts(wrapper)[0]).toBe('Ada|Lovelace')
  })

  it('shows no-data row when items is empty and allows the no-data slot', () => {
    const empty = mount(VtDataTable, { props: { headers, items: [] } })
    expect(empty.find('.vt-data-table__status').text()).toBe('No data available')
    expect(empty.find('.vt-data-table__info').text()).toBe('0-0 of 0')

    const slotted = mount(VtDataTable, {
      props: { headers, items: [] },
      slots: { 'no-data': '<p class="custom-empty">Nothing here</p>' }
    })
    expect(slotted.find('.custom-empty').text()).toBe('Nothing here')
  })

  it('exposes data hooks, density, height and alignment', () => {
    const wrapper = mount(VtDataTable, {
      props: {
        headers,
        items,
        density: 'compact',
        fixedHeader: true,
        hover: true,
        mobile: true,
        height: 240
      }
    })
    const root = wrapper.find('.vt-data-table')
    expect(root.attributes('data-density')).toBe('compact')
    expect(root.attributes('data-fixed-header')).toBe('')
    expect(root.attributes('data-hover')).toBe('')
    expect(root.attributes('data-mobile')).toBe('')
    expect(wrapper.find('.vt-data-table__wrapper').attributes('style')).toContain('height: 240px')
    expect(wrapper.findAll('thead th')[1].attributes('data-align')).toBe('end')
  })
})

describe('VtDataTable pagination', () => {
  it('paginates, updates info text and disables boundary buttons', async () => {
    const wrapper = mount(VtDataTable, { props: { headers, items, itemsPerPage: 2 } })
    expect(rowTexts(wrapper)).toEqual(['Frozen Yogurt|159', 'Ice cream sandwich|237'])
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-2 of 5')
    expect(wrapper.findAll('[data-vt-part="pagination-item"]')).toHaveLength(0)

    const buttons = pageButtons(wrapper)
    expect(buttons.prev.attributes('disabled')).toBeDefined()
    expect(buttons.first.attributes('disabled')).toBeDefined()
    await buttons.next.trigger('click')
    expect(wrapper.find('.vt-data-table__info').text()).toBe('3-4 of 5')
    await buttons.next.trigger('click')
    expect(wrapper.find('.vt-data-table__info').text()).toBe('5-5 of 5')
    expect(buttons.next.attributes('disabled')).toBeDefined()
    expect(buttons.last.attributes('disabled')).toBeDefined()
    await buttons.prev.trigger('click')
    expect(wrapper.find('.vt-data-table__info').text()).toBe('3-4 of 5')
    await buttons.first.trigger('click')
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-2 of 5')
  })
  it('emits update:page unless page is controlled', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items, itemsPerPage: 2, page: 1 }
    })
    await pageButtons(wrapper).next.trigger('click')
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([2])
    // 受控：外部未更新 page，视图不变
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-2 of 5')

    await wrapper.setProps({ page: 2 })
    expect(wrapper.find('.vt-data-table__info').text()).toBe('3-4 of 5')
  })

  async function chooseItemsPerPage(wrapper: VueWrapper, title: string): Promise<void> {
    await wrapper.find('.vt-data-table__items-per-page [role="combobox"]').trigger('click')
    await nextTick()
    const option = Array.from(document.body.querySelectorAll('.vt-select-item')).find(
      (el) => el.textContent?.trim() === title
    )
    expect(option).toBeTruthy()
    option!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
  }

  it('changes items per page and resets to first page', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items, itemsPerPage: 2, page: 2 },
      attachTo: document.body
    })
    await chooseItemsPerPage(wrapper, '10')
    expect(wrapper.emitted('update:itemsPerPage')?.at(-1)).toEqual([10])
    expect(wrapper.emitted('update:page')?.at(-1)).toEqual([1])

    await wrapper.setProps({ itemsPerPage: 10, page: 1 })
    expect(wrapper.findAll('tbody tr')).toHaveLength(5)
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-5 of 5')
    expect(pageButtons(wrapper).next.attributes('disabled')).toBeDefined()
    wrapper.unmount()
  })

  it('supports -1 as all rows and custom options', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items, itemsPerPage: -1, itemsPerPageOptions: [2, 3] },
      attachTo: document.body
    })
    expect(wrapper.findAll('tbody tr')).toHaveLength(5)
    expect(pageButtons(wrapper).next.attributes('disabled')).toBeDefined()
    await wrapper.find('.vt-data-table__items-per-page [role="combobox"]').trigger('click')
    await nextTick()
    expect(
      Array.from(document.body.querySelectorAll('.vt-select-item')).map((el) =>
        el.textContent?.trim()
      )
    ).toEqual(['2', '3', 'All'])
    wrapper.unmount()
  })

  it('emits update:options on mount and on changes', async () => {
    const wrapper = mount(VtDataTable, { props: { headers, items, search: '' } })
    expect(wrapper.emitted('update:options')?.[0]?.[0]).toEqual({
      page: 1,
      itemsPerPage: 10,
      sortBy: [],
      search: ''
    })
    await wrapper.setProps({ search: 'cake' })
    expect(wrapper.emitted('update:options')?.at(-1)?.[0]).toMatchObject({ search: 'cake' })
  })
})

describe('VtDataTable sorting', () => {
  it('cycles asc → desc → none on header click', async () => {
    const wrapper = mount(VtDataTable, { props: { headers, items } })
    const calories = () => wrapper.findAll('button.vt-data-table__sort-btn')[1]
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('none')

    await calories().trigger('click')
    expect(rowTexts(wrapper)[0]).toBe('Frozen Yogurt|159')
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('ascending')
    expect(wrapper.findAll('thead th')[1].attributes('data-sorted')).toBe('asc')
    expect(wrapper.emitted('update:sortBy')?.at(-1)).toEqual([[{ key: 'calories', order: 'asc' }]])

    await calories().trigger('click')
    expect(rowTexts(wrapper)[0]).toBe('Gingerbread|356')
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('descending')

    await calories().trigger('click')
    expect(rowTexts(wrapper)[0]).toBe('Frozen Yogurt|159')
    expect(wrapper.findAll('thead th')[1].attributes('aria-sort')).toBe('none')
    expect(wrapper.emitted('update:sortBy')?.at(-1)).toEqual([[]])
  })

  it('keeps sorting with must-sort and stacks columns with multi-sort', async () => {
    const must = mount(VtDataTable, { props: { headers, items, mustSort: true } })
    const first = () => must.findAll('button.vt-data-table__sort-btn')[0]
    await first().trigger('click')
    await first().trigger('click')
    await first().trigger('click')
    expect(must.emitted('update:sortBy')?.at(-1)).toEqual([[{ key: 'name', order: 'asc' }]])
    expect(must.findAll('thead th')[0].attributes('data-sorted')).toBe('asc')

    const multi = mount(VtDataTable, { props: { headers, items, multiSort: true } })
    await multi.findAll('button.vt-data-table__sort-btn')[1].trigger('click')
    await multi.findAll('button.vt-data-table__sort-btn')[0].trigger('click')
    expect(multi.emitted('update:sortBy')?.at(-1)).toEqual([
      [
        { key: 'calories', order: 'asc' },
        { key: 'name', order: 'asc' }
      ]
    ])
  })

  it('does not sort non-sortable columns', () => {
    const wrapper = mount(VtDataTable, {
      props: {
        headers: [{ title: 'Dessert', key: 'name', sortable: false }, headers[1]],
        items
      }
    })
    expect(wrapper.findAll('button.vt-data-table__sort-btn')).toHaveLength(1)
    expect(wrapper.findAll('thead th')[0].attributes('aria-sort')).toBeUndefined()
  })

  it('supports controlled sortBy', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items, sortBy: [{ key: 'calories', order: 'desc' as const }] }
    })
    expect(rowTexts(wrapper)[0]).toBe('Gingerbread|356')
    await wrapper.findAll('button.vt-data-table__sort-btn')[1].trigger('click')
    expect(wrapper.emitted('update:sortBy')?.at(-1)).toEqual([[]])
    // 受控：外部未更新 sortBy，视图不变
    expect(rowTexts(wrapper)[0]).toBe('Gingerbread|356')
  })
})

describe('VtDataTable search', () => {
  it('filters case-insensitively and resets to first page', async () => {
    const wrapper = mount(VtDataTable, { props: { headers, items, itemsPerPage: 2, search: '' } })
    await pageButtons(wrapper).next.trigger('click')
    expect(wrapper.find('.vt-data-table__info').text()).toBe('3-4 of 5')

    await wrapper.setProps({ search: 'GINGER' })
    expect(rowTexts(wrapper)).toEqual(['Gingerbread|356'])
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-1 of 1')
    expect(pageButtons(wrapper).next.attributes('disabled')).toBeDefined()

    await wrapper.setProps({ search: 'CREAM' })
    expect(rowTexts(wrapper)).toEqual(['Ice cream sandwich|237'])
  })

  it('honours filterKeys and customFilter', async () => {
    const filtered = mount(VtDataTable, {
      props: { headers, items, search: '159', filterKeys: ['name'] }
    })
    expect(filtered.find('.vt-data-table__status').text()).toBe('No data available')

    const custom = mount(VtDataTable, {
      props: {
        headers,
        items,
        search: 'high',
        customFilter: (value, query, item) =>
          query === 'high' && Number(item.calories) > 250 && Number(value) > 0
      }
    })
    expect(rowTexts(custom)).toEqual(['Eclair|262', 'Cupcake|305', 'Gingerbread|356'])
  })
})

describe('VtDataTable selection', () => {
  it('toggles rows and selects the current page', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items, itemsPerPage: 2, showSelect: true }
    })
    const headerBox = wrapper.find('thead .vt-checkbox__root')
    expect(headerBox.exists()).toBe(true)
    expect(wrapper.findAll('thead th')[0].attributes('data-key')).toBe('data-table-select')

    await headerBox.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1, 2]])
    expect(wrapper.emitted('update:selected')?.at(-1)).toEqual([[1, 2]])

    await rowCheckboxes(wrapper)[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[2]])
  })

  it('supports select-strategy all and single and item-selectable', async () => {
    const all = mount(VtDataTable, {
      props: { headers, items, showSelect: true, selectStrategy: 'all' as const }
    })
    await all.find('thead .vt-checkbox__root').trigger('click')
    expect(all.emitted('update:modelValue')?.at(-1)).toEqual([[1, 2, 3, 4, 5]])

    const single = mount(VtDataTable, {
      props: { headers, items, showSelect: true, selectStrategy: 'single' as const }
    })
    expect(single.find('thead .vt-checkbox__root').exists()).toBe(false)
    await rowCheckboxes(single)[0].trigger('click')
    await rowCheckboxes(single)[1].trigger('click')
    expect(single.emitted('update:modelValue')?.at(-1)).toEqual([[2]])

    const limited = mount(VtDataTable, {
      props: {
        headers,
        items,
        showSelect: true,
        itemSelectable: (item: Record<string, any>) => item.id !== 1
      }
    })
    const first = rowCheckboxes(limited)[0]
    expect(first.attributes('disabled')).toBeDefined()
    await first.trigger('click')
    expect(limited.emitted('update:modelValue')).toBeUndefined()
    await rowCheckboxes(limited)[1].trigger('click')
    expect(limited.emitted('update:modelValue')?.at(-1)).toEqual([[2]])
  })

  it('supports custom itemValue and controlled modelValue', async () => {
    const wrapper = mount(VtDataTable, {
      props: {
        headers,
        items,
        showSelect: true,
        itemValue: 'name',
        modelValue: ['Eclair']
      }
    })
    expect(wrapper.findAll('tbody tr[data-selected]')).toHaveLength(1)
    await rowCheckboxes(wrapper)[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['Eclair', 'Frozen Yogurt']])
  })
})

describe('VtDataTable slots, loading and accessibility', () => {
  it('exposes item and header slot props', () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items },
      slots: {
        'item.name': `<template #item.name="{ item, index, value }">
          <span class="cell">{{ index }}-{{ value }}-{{ item.id }}</span>
        </template>`,
        'header.calories': `<template #header.calories="{ column }">
          <span class="hdr">{{ column.title }}!</span>
        </template>`
      }
    })
    expect(wrapper.findAll('.cell')[0].text()).toBe('0-Frozen Yogurt-1')
    expect(wrapper.find('.hdr').text()).toBe('Calories!')
  })

  it('renders loading text, spinner and progress track', () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items: [], loading: 'Fetching desserts...' }
    })
    expect(wrapper.find('.vt-data-table__spinner').exists()).toBe(true)
    expect(wrapper.find('.vt-data-table__status').text()).toBe('Fetching desserts...')
    expect(wrapper.find('thead .vt-data-table__progress-track').exists()).toBe(true)
    expect(wrapper.find('.vt-data-table').attributes('aria-busy')).toBe('true')
  })

  it('hides default header/footer and renders top/bottom slots', () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items, hideDefaultHeader: true, hideDefaultFooter: true },
      slots: {
        top: `<template #top="{ page }"><p class="top">top {{ page }}</p></template>`,
        bottom: `<template #bottom="{ pageCount, setPage }">
          <button class="bottom" @click="setPage(pageCount)">last</button>
        </template>`
      }
    })
    expect(wrapper.find('thead').exists()).toBe(false)
    expect(wrapper.find('.vt-data-table__footer').exists()).toBe(false)
    expect(wrapper.find('.top').text()).toBe('top 1')
    expect(wrapper.find('.bottom').exists()).toBe(true)
  })

  it('has no axe violations', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers, items, itemsPerPage: 2, showSelect: true },
      attachTo: document.body
    })
    await nextTick()
    expect(await axe(wrapper.element, axeRules)).toHaveNoViolations()
    wrapper.unmount()
  })
})

describe('VtDataTable grouping', () => {
  const grouped = [
    { id: 1, name: 'Alpha', status: 'Professional' },
    { id: 2, name: 'Beta', status: 'Applied' },
    { id: 3, name: 'Gamma', status: 'Professional' }
  ]
  const groupedHeaders = [
    { title: 'Name', key: 'name' },
    { title: 'Status', key: 'status' }
  ]

  function groupRows(wrapper: ReturnType<typeof mount>) {
    return wrapper.findAll('[data-vt-part="data-table-group-row"]')
  }

  it('inserts a group column, one group row per value, and collapses groups by default', () => {
    const wrapper = mount(VtDataTable, {
      props: { headers: groupedHeaders, items: grouped, groupBy: [{ key: 'status' }] }
    })
    expect(wrapper.findAll('thead th')[0].text()).toBe('Group')
    expect(wrapper.findAll('thead th')[0].attributes('data-key')).toBe('data-table-group')
    const groups = groupRows(wrapper)
    expect(groups).toHaveLength(2)
    expect(groups.map((row) => row.text().replace(/\s+/g, ' ').trim())).toEqual([
      'Professional(2)',
      'Applied(1)'
    ])
    expect(rowTexts(wrapper)).toHaveLength(0)
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-2 of 2')
  })

  it('expands a group on header click and emits update:opened', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers: groupedHeaders, items: grouped, groupBy: [{ key: 'status' }] }
    })
    await groupRows(wrapper)[0].find('.vt-data-table__group-btn').trigger('click')
    expect(wrapper.emitted('update:opened')?.[0]).toEqual([['root_status_Professional']])
    expect(rowTexts(wrapper)).toEqual(['|Alpha|Professional', '|Gamma|Professional'])
    expect(groupRows(wrapper)[0].attributes('data-open')).toBeDefined()
    expect(wrapper.find('.vt-data-table__info').text()).toBe('1-4 of 4')
  })

  it('honours controlled opened and groupBy order', () => {
    const wrapper = mount(VtDataTable, {
      props: {
        headers: groupedHeaders,
        items: grouped,
        groupBy: [{ key: 'status', order: 'desc' }],
        opened: ['root_status_Applied']
      }
    })
    expect(groupRows(wrapper).map((row) => row.find('.vt-data-table__group-value').text())).toEqual(
      ['Professional', 'Applied']
    )
    expect(rowTexts(wrapper)).toEqual(['|Beta|Applied'])
  })

  it('orders groups only when groupBy.order is given', () => {
    const original = mount(VtDataTable, {
      props: { headers: groupedHeaders, items: grouped, groupBy: [{ key: 'status' }] }
    })
    expect(
      groupRows(original).map((row) => row.find('.vt-data-table__group-value').text())
    ).toEqual(['Professional', 'Applied'])
    const ascending = mount(VtDataTable, {
      props: {
        headers: groupedHeaders,
        items: grouped,
        groupBy: [{ key: 'status', order: 'asc' }]
      }
    })
    expect(
      groupRows(ascending).map((row) => row.find('.vt-data-table__group-value').text())
    ).toEqual(['Applied', 'Professional'])
  })

  it('selects and deselects every row of a group from the group checkbox', async () => {
    const wrapper = mount(VtDataTable, {
      props: {
        headers: groupedHeaders,
        items: grouped,
        groupBy: [{ key: 'status' }],
        showSelect: true
      }
    })
    const checkboxes = groupRows(wrapper).map((row) => row.find('.vt-checkbox__root'))
    expect(checkboxes).toHaveLength(2)
    await checkboxes[0].trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1, 3]])
    const groupCheckbox = groupRows(wrapper)[0].find('.vt-checkbox__root')
    expect(groupCheckbox.attributes('aria-checked')).toBe('true')
    await groupCheckbox.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('does not sort by the group column', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers: groupedHeaders, items: grouped, groupBy: [{ key: 'status' }] }
    })
    const groupHeader = wrapper.find('thead th[data-key="data-table-group"]')
    expect(groupHeader.attributes('aria-sort')).toBeUndefined()
    expect(groupHeader.find('.vt-data-table__sort-btn').exists()).toBe(false)
  })
})

describe('VtDataTable expansion', () => {
  const expandedHeaders = [
    { title: '', key: 'data-table-expand' },
    { title: 'Name', key: 'name' },
    { title: 'Calories', key: 'calories', align: 'end' as const }
  ]

  const expandedRow = `<template #expanded-row="{ item, columns }">
      <tr class="detail" data-vt-part="data-table-expanded-row">
        <td :colspan="columns.length">{{ item.name }} detail</td>
      </tr>
    </template>`

  it('renders the expanded-row slot output without wrapping it in another tr', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers: expandedHeaders, items, showExpand: true },
      slots: { 'expanded-row': expandedRow }
    })
    expect(wrapper.findAll('thead th')[0].attributes('data-key')).toBe('data-table-expand')
    expect(wrapper.find('.detail').exists()).toBe(false)
    await wrapper.findAll('tbody tr')[1].find('.vt-data-table__expand-btn').trigger('click')
    const details = wrapper.findAll('tbody tr.detail')
    expect(details).toHaveLength(1)
    expect(details[0].text()).toBe('Ice cream sandwich detail')
    expect(wrapper.findAll('tbody tr')[2].classes()).toContain('detail')
    expect(wrapper.emitted('update:expanded')?.[0]).toEqual([[2]])
  })

  it('toggles expansion when the row is clicked with expand-on-click', async () => {
    const wrapper = mount(VtDataTable, {
      props: { headers: expandedHeaders, items, showExpand: true, expandOnClick: true },
      slots: { 'expanded-row': expandedRow }
    })
    const firstRow = wrapper.findAll('tbody tr')[0]
    expect(firstRow.attributes('data-clickable')).toBeDefined()
    await firstRow.trigger('click')
    expect(wrapper.findAll('tbody tr.detail')).toHaveLength(1)
    await wrapper.findAll('tbody tr')[0].trigger('click')
    expect(wrapper.findAll('tbody tr.detail')).toHaveLength(0)
  })
})
