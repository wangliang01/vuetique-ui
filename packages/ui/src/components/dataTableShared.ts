/**
 * VtDataTable 系列共享逻辑：类型、取值 / 排序 / 分页 / 选择 / 展开的纯函数与 composable。
 *
 * VtDataTable（客户端）与后续的 VtDataTableServer 共用这一份状态语义，
 * 渲染层则统一交给 VtDataTableCore.vue：两者只需要替换数据来源（过滤 + 排序 + 分页在哪一侧）。
 */
import { computed, watch, type InjectionKey } from 'vue'
import { useControllableState } from '@vuetique/core'
import { defaultIcons } from '../icons'

/** 默认主题默认值 的 VDataTable → VPagination 嵌套默认：表格插槽里的 VPagination 默认带首/末页按钮 */
export interface DataTablePaginationDefaults {
  showFirstLastPage: boolean
  firstIcon: string
  lastIcon: string
}

export const dataTablePaginationDefaultsKey: InjectionKey<DataTablePaginationDefaults> = Symbol(
  'vt-data-table-pagination-defaults'
)

export const dataTablePaginationDefaults: DataTablePaginationDefaults = {
  showFirstLastPage: true,
  firstIcon: 'tabler-chevrons-left',
  lastIcon: 'tabler-chevrons-right'
}

export type DataTableAlign = 'start' | 'center' | 'end'
export type DataTableSortOrder = 'asc' | 'desc'
export type DataTableSelectStrategy = 'single' | 'page' | 'all'
export type DataTableDensity = 'default' | 'comfortable' | 'compact'

export type DataTableItem = Record<string, any>
export type DataTableValueGetter = string | string[] | ((item: DataTableItem) => unknown)

export interface DataTableHeader {
  title?: string
  key: string
  sortable?: boolean
  align?: DataTableAlign
  width?: string | number
  value?: DataTableValueGetter
  children?: DataTableHeader[]
}

export interface DataTableSortItem {
  key: string
  order?: DataTableSortOrder
}

export interface DataTableColumn {
  key: string
  title: string
  sortable: boolean
  align: DataTableAlign
  width?: string | number
  value: DataTableValueGetter
}

export interface DataTableItemPerPageOption {
  title: string
  value: number
}

export interface DataTableOptions {
  page: number
  itemsPerPage: number
  sortBy: DataTableSortItem[]
  search: string | undefined
}

export interface DataTableRowContext {
  item: DataTableItem
  index: number
  value: unknown
  isSelected: boolean
  isExpanded: boolean
  toggleSelect: (item: DataTableItem, value?: boolean) => void
  toggleExpand: (item: DataTableItem) => void
}

export const SELECT_COLUMN_KEY = 'data-table-select'
export const EXPAND_COLUMN_KEY = 'data-table-expand'
export const GROUP_COLUMN_KEY = 'data-table-group'

/** 与 Vuetify getObjectValueByPath 一致：支持 a.b / a[0] / a.0 路径 */
export function getByPath(source: unknown, path: string): unknown {
  if (source == null || !path) return undefined
  if (typeof source !== 'object') return undefined
  const record = source as Record<string, any>
  if (record[path] !== undefined) return record[path]
  const normalized = path.replace(/\[(\w+)\]/g, '.$1').replace(/^\./, '')
  let current: any = source
  for (const segment of normalized.split('.')) {
    if (current == null) return undefined
    current = current[segment]
  }
  return current
}

export function getFieldValue(
  item: DataTableItem,
  field: DataTableValueGetter | undefined,
  fallback?: unknown
): unknown {
  if (field == null) return fallback
  if (typeof field === 'function') {
    const value = field(item)
    return value === undefined ? fallback : value
  }
  if (Array.isArray(field)) {
    let current: any = item
    for (const segment of field) {
      if (current == null) return fallback
      current = current[segment]
    }
    return current === undefined ? fallback : current
  }
  return getByPath(item, field) ?? fallback
}

/** 与 Vuetify convertToUnit 一致：数字与数字字符串补 px，带单位字符串原样保留 */
export function convertToUnit(value: number | string | undefined): string | undefined {
  if (value == null || value === '') return undefined
  const numeric = Number(value)
  if (Number.isNaN(numeric)) return String(value)
  if (!Number.isFinite(numeric)) return undefined
  return `${numeric}px`
}

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    try {
      return JSON.stringify(a) === JSON.stringify(b)
    } catch {
      return false
    }
  }
  return false
}

/**
 * headers → 叶子列（children 递归展开）；未传 headers 时按首行的键推导列。
 * 内置列顺序对齐 Vuetify：分组列最前（data-table-group），其后选择列（data-table-select），
 * 展开列追加在末尾（data-table-expand）。
 */
export function resolveColumns(
  headers: DataTableHeader[],
  items: DataTableItem[],
  options: { showSelect?: boolean; showExpand?: boolean; groupBy?: DataTableGroupBy[] } = {}
): DataTableColumn[] {
  const list: DataTableColumn[] = []
  const walk = (entries: DataTableHeader[]) => {
    for (const header of entries) {
      if (header.children?.length) {
        walk(header.children)
        continue
      }
      if (!header.key) continue
      // 特殊列对齐 Vuetify getDefaultItem：标题缺省空串、默认不可排序；选择/展开列缺省宽 48
      const isAction = header.key === SELECT_COLUMN_KEY || header.key === EXPAND_COLUMN_KEY
      const isSpecial = header.key === GROUP_COLUMN_KEY || isAction
      list.push({
        key: header.key,
        title: header.title ?? (isSpecial ? '' : capitalize(header.key)),
        sortable: header.sortable ?? !isSpecial,
        align: header.align ?? 'start',
        width: header.width ?? (isAction ? 48 : undefined),
        value: header.value ?? header.key
      })
    }
  }
  walk(headers)
  if (!list.length && items.length) {
    for (const key of Object.keys(items[0])) {
      list.push({ key, title: capitalize(key), sortable: true, align: 'start', value: key })
    }
  }
  if (
    options.groupBy?.some((entry) => entry && entry.key) &&
    !list.some((column) => column.key === GROUP_COLUMN_KEY)
  ) {
    list.unshift({
      key: GROUP_COLUMN_KEY,
      title: 'Group',
      sortable: false,
      align: 'start',
      width: 0,
      value: GROUP_COLUMN_KEY
    })
  }
  if (options.showSelect && !list.some((column) => column.key === SELECT_COLUMN_KEY)) {
    list.unshift({
      key: SELECT_COLUMN_KEY,
      title: '',
      sortable: false,
      align: 'start',
      width: 48,
      value: SELECT_COLUMN_KEY
    })
  }
  if (options.showExpand && !list.some((column) => column.key === EXPAND_COLUMN_KEY)) {
    list.push({
      key: EXPAND_COLUMN_KEY,
      title: '',
      sortable: false,
      align: 'start',
      width: 48,
      value: EXPAND_COLUMN_KEY
    })
  }
  return list
}

export function compareValues(a: unknown, b: unknown): number {
  const emptyA = a == null || a === ''
  const emptyB = b == null || b === ''
  if (emptyA && emptyB) return 0
  if (emptyA) return -1
  if (emptyB) return 1
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime()
  const stringA = String(a)
  const stringB = String(b)
  if (!Number.isNaN(Number(stringA)) && !Number.isNaN(Number(stringB))) {
    return Number(stringA) - Number(stringB)
  }
  return stringA.localeCompare(stringB, undefined, { sensitivity: 'accent' })
}

/** 按 sortBy 依次比较（稳定排序），未匹配到的列跳过 */
export function sortItems(
  items: DataTableItem[],
  sortBy: DataTableSortItem[],
  columns: DataTableColumn[]
): DataTableItem[] {
  const entries = sortBy.filter((item) => item && item.key)
  if (!entries.length) return items
  return [...items].sort((a, b) => {
    for (const entry of entries) {
      const column = columns.find((candidate) => candidate.key === entry.key)
      if (!column) continue
      const result = compareValues(
        getFieldValue(a, column.value, getByPath(a, column.key)),
        getFieldValue(b, column.value, getByPath(b, column.key))
      )
      if (result !== 0) return (entry.order ?? 'asc') === 'desc' ? -result : result
    }
    return 0
  })
}

/** 过滤单值：customFilter 返回 false / -1 / null 视为不匹配，其余视为匹配；默认不区分大小写包含 */
export function matchesFilter(
  value: unknown,
  query: string,
  item: DataTableItem,
  customFilter?: (value: unknown, query: string, item: DataTableItem) => unknown
): boolean {
  if (customFilter) {
    const result = customFilter(value, query, item)
    return result !== false && result !== -1 && result != null
  }
  if (value == null) return false
  return String(value).toLowerCase().includes(query.toLowerCase())
}

/** 客户端过滤：对 filterKeys 对应的字段逐一尝试，命中任一字段即保留 */
export function filterItems(
  items: DataTableItem[],
  search: string | undefined,
  keys: string[],
  customFilter?: (value: unknown, query: string, item: DataTableItem) => unknown
): DataTableItem[] {
  const query = (search ?? '').toString().trim()
  if (!query) return items
  return items.filter((item) =>
    keys.some((key) => matchesFilter(getByPath(item, key), query, item, customFilter))
  )
}

/** 每页条数选项归一化：数字 / 字符串转 { title, value }，并补齐当前值 */
export function normalizeItemsPerPageOptions(
  options: Array<DataTableItemPerPageOption | number | string>,
  current: number
): DataTableItemPerPageOption[] {
  const normalized = options.map((option) => {
    if (typeof option === 'number' || typeof option === 'string') {
      const value = Number(option)
      return { title: value === -1 ? 'All' : String(value), value }
    }
    return { title: String(option.title), value: Number(option.value) }
  })
  if (!normalized.some((option) => option.value === current)) {
    normalized.push({ title: current === -1 ? 'All' : String(current), value: current })
  }
  return normalized
}

export const DEFAULT_ITEMS_PER_PAGE_OPTIONS: DataTableItemPerPageOption[] = [
  { title: '10', value: 10 },
  { title: '25', value: 25 },
  { title: '50', value: 50 },
  { title: '100', value: 100 },
  { title: 'All', value: -1 }
]

/** 选中值：itemValue 优先，缺省用 item 本身（对齐 Vuetify） */
export function createItemValueGetter(getter: () => DataTableValueGetter) {
  return (item: DataTableItem): unknown => {
    const value = getFieldValue(item, getter())
    return value === undefined ? item : value
  }
}

interface SelectionOptions {
  items: () => DataTableItem[]
  pageItems: () => DataTableItem[]
  selected: () => unknown[] | undefined
  showSelect: () => boolean
  selectStrategy: () => DataTableSelectStrategy
  itemValue: () => DataTableValueGetter
  itemSelectable: () => DataTableValueGetter | null
  onChange: (values: unknown[]) => void
}

/**
 * 行选择：show-select + selectStrategy（page / all / single）+ itemSelectable。
 * page 只针对当前页，all 针对全部数据，single 单选。
 */
export function useDataTableSelection(options: SelectionOptions) {
  const [selectedValues, setSelectedValues] = useControllableState<unknown[]>({
    prop: options.selected,
    defaultProp: [],
    onChange: options.onChange
  })

  const itemValueOf = createItemValueGetter(options.itemValue)

  function isItemSelectable(item: DataTableItem): boolean {
    const field = options.itemSelectable()
    if (field == null) return true
    const value = getFieldValue(item, field, true)
    return value !== false && value != null
  }

  function isItemSelected(item: DataTableItem): boolean {
    const value = itemValueOf(item)
    return selectedValues.value.some((selected) => sameValue(selected, value))
  }

  const showSelectAll = computed(
    () => options.showSelect() && options.selectStrategy() !== 'single'
  )
  const selectionTarget = computed(() =>
    (options.selectStrategy() === 'all' ? options.items() : options.pageItems()).filter((item) =>
      isItemSelectable(item)
    )
  )
  const someSelected = computed(() => selectionTarget.value.some((item) => isItemSelected(item)))
  const allSelected = computed(
    () => selectionTarget.value.length > 0 && selectionTarget.value.every(isItemSelected)
  )

  function toggleSelect(item: DataTableItem, value?: boolean): void {
    if (!isItemSelectable(item)) return
    const itemValue = itemValueOf(item)
    const checked = value ?? !isItemSelected(item)
    if (options.selectStrategy() === 'single') {
      setSelectedValues(checked ? [itemValue] : [])
      return
    }
    const next = selectedValues.value.filter((selected) => !sameValue(selected, itemValue))
    if (checked) next.push(itemValue)
    setSelectedValues(next)
  }

  function selectAll(value: boolean): void {
    if (!showSelectAll.value) return
    const targetValues = selectionTarget.value.map((item) => itemValueOf(item))
    const rest = selectedValues.value.filter(
      (selected) => !targetValues.some((value) => sameValue(selected, value))
    )
    setSelectedValues(value ? [...rest, ...targetValues] : rest)
  }

  /** 批量选中 / 取消：一次写入，受控模式下也只回调一次 */
  function selectItems(items: DataTableItem[], value: boolean): void {
    const selectable = items.filter(isItemSelectable)
    if (!showSelectAll.value) {
      const first = selectable[0]
      if (first) toggleSelect(first, value)
      return
    }
    const values = selectable.map((item) => itemValueOf(item))
    const rest = selectedValues.value.filter(
      (selected) => !values.some((entry) => sameValue(selected, entry))
    )
    setSelectedValues(value ? [...rest, ...values] : rest)
  }

  return {
    selectedValues,
    itemValueOf,
    isItemSelectable,
    isItemSelected,
    showSelectAll,
    someSelected,
    allSelected,
    toggleSelect,
    selectAll,
    selectItems
  }
}
export interface DataTableGroupBy {
  key: string
  order?: DataTableSortOrder | false
}

/** 分组树节点（对齐 Vuetify groupBy 产出的 type: 'group' 行） */
export interface DataTableGroupItem {
  type: 'group'
  id: string
  key: string
  value: unknown
  depth: number
  items: Array<DataTableGroupItem | DataTableItem>
}

export function isGroupItem(item: DataTableGroupItem | DataTableItem): item is DataTableGroupItem {
  return (item as DataTableGroupItem).type === 'group'
}

/**
 * 组间顺序（对齐 Vuetify sortByWithGroups 的 `order ?? false`）：
 * 未给 order 或 false 时保持数据原始顺序；'asc' / 'desc' 才比较组值。
 */
function groupDirection(entry: DataTableGroupBy): number {
  if (entry.order === 'asc') return 1
  if (entry.order === 'desc') return -1
  return 0
}

function buildGroups(
  rows: DataTableItem[],
  entries: DataTableGroupBy[],
  depth: number,
  prefix: string
): Array<DataTableGroupItem | DataTableItem> {
  const entry = entries[depth]
  const output: Array<DataTableGroupItem | DataTableItem> = []
  const groups = new Map<unknown, DataTableGroupItem>()
  for (const row of rows) {
    const value = getByPath(row, entry.key)
    if (value == null) {
      output.push(row)
      continue
    }
    let group = groups.get(value)
    if (!group) {
      const id = `${prefix}_${entry.key}_${value}`
      group = { type: 'group', id, key: entry.key, value, depth, items: [] }
      groups.set(value, group)
    }
    group.items.push(row)
  }
  if (depth < entries.length - 1) {
    for (const group of groups.values()) {
      group.items = buildGroups(group.items as DataTableItem[], entries, depth + 1, group.id)
    }
  }
  const direction = groupDirection(entry)
  const sortedGroups =
    direction === 0
      ? [...groups.values()]
      : [...groups.values()].sort((a, b) => direction * compareValues(a.value, b.value))
  return output.concat(sortedGroups)
}

/**
 * 按 groupBy 生成嵌套分组树（对齐 Vuetify groupBy）：组 id 为 `${prefix}_${key}_${value}`，
 * 多级 groupBy 递归嵌套；值为 null / undefined 的项不产生组头，直接留在父组。
 */
export function groupItems(
  items: DataTableItem[],
  groupBy: DataTableGroupBy[]
): DataTableGroupItem[] {
  const entries = groupBy.filter((entry) => entry && entry.key)
  if (!entries.length) return []
  return buildGroups(items, entries, 0, 'root') as DataTableGroupItem[]
}

/** 组内全部数据行（递归展开所有子组） */
export function extractGroupRows(group: DataTableGroupItem): DataTableItem[] {
  const rows: DataTableItem[] = []
  for (const item of group.items) {
    if (isGroupItem(item)) rows.push(...extractGroupRows(item))
    else rows.push(item)
  }
  return rows
}

/**
 * 分组树 → 扁平行列表（对齐 Vuetify flattenItems）：
 * 组默认收起，opened 含组 id 时才输出组内行。
 */
export function flattenGroupedItems(
  items: DataTableItem[],
  groupBy: DataTableGroupBy[],
  opened: ReadonlySet<string>
): Array<DataTableGroupItem | DataTableItem> {
  const output: Array<DataTableGroupItem | DataTableItem> = []
  const walk = (entries: Array<DataTableGroupItem | DataTableItem>) => {
    for (const entry of entries) {
      output.push(entry)
      if (isGroupItem(entry) && opened.has(entry.id)) walk(entry.items)
    }
  }
  walk(groupItems(items, groupBy))
  return output
}

/** 扁平行列表里的数据行（丢弃组头行） */
export function extractFlatRows(
  entries: Array<DataTableGroupItem | DataTableItem>
): DataTableItem[] {
  return entries.filter((entry): entry is DataTableItem => !isGroupItem(entry))
}

interface ExpansionOptions {
  expanded: () => unknown[] | undefined
  itemValue: () => DataTableValueGetter
  onChange: (values: unknown[]) => void
}

/** 展开行：expanded 为 itemValue 数组，未传时组件自管 */
export function useDataTableExpansion(options: ExpansionOptions) {
  const getValue = createItemValueGetter(options.itemValue)
  const [expanded, setExpandedValues] = useControllableState<unknown[]>({
    prop: options.expanded,
    defaultProp: [],
    onChange: (value) => options.onChange([...value])
  })
  function isExpanded(item: DataTableItem): boolean {
    const value = getValue(item)
    return (expanded.value ?? []).some((entry) => sameValue(entry, value))
  }
  function toggleExpand(item: DataTableItem, value?: boolean): void {
    const target = getValue(item)
    const current = expanded.value ?? []
    const exists = current.some((entry) => sameValue(entry, target))
    const next = value ?? !exists
    if (next === exists) return
    setExpandedValues(
      next ? [...current, target] : current.filter((entry) => !sameValue(entry, target))
    )
  }
  return { expanded, isExpanded, toggleExpand }
}

interface SortOptions {
  sortBy: () => DataTableSortItem[] | undefined
  multiSort: () => boolean
  mustSort: () => boolean
  onChange: (items: DataTableSortItem[]) => void
}

/**
 * 排序状态：点击列头 asc → desc → 无；multiSort 追加 / 逐个移除，mustSort 在 desc 后回到 asc。
 */
export function useDataTableSort(options: SortOptions) {
  const [sortBy, setSortByState] = useControllableState<DataTableSortItem[]>({
    prop: options.sortBy,
    defaultProp: [],
    onChange: options.onChange
  })

  function sortOrderOf(column: DataTableColumn): DataTableSortOrder | undefined {
    return sortBy.value.find((item) => item.key === column.key)?.order
  }

  function isSorted(column: DataTableColumn): boolean {
    return sortBy.value.some((item) => item.key === column.key)
  }

  function ariaSortOf(column: DataTableColumn): 'ascending' | 'descending' | 'none' | undefined {
    if (!column.sortable) return undefined
    const order = sortOrderOf(column)
    if (order === 'asc') return 'ascending'
    if (order === 'desc') return 'descending'
    return 'none'
  }

  function sortIconOf(column: DataTableColumn): string {
    return sortOrderOf(column) === 'desc' ? defaultIcons.sortDesc : defaultIcons.sortAsc
  }

  function toggleSort(column: DataTableColumn): void {
    if (
      !column.sortable ||
      column.key === SELECT_COLUMN_KEY ||
      column.key === EXPAND_COLUMN_KEY ||
      column.key === GROUP_COLUMN_KEY
    ) {
      return
    }
    const current = sortBy.value.find((item) => item.key === column.key)
    const copy = () => sortBy.value.map((item) => ({ ...item }))
    let next: DataTableSortItem[]
    if (!current) {
      next = options.multiSort()
        ? [...sortBy.value, { key: column.key, order: 'asc' }]
        : [{ key: column.key, order: 'asc' }]
    } else if (current.order === 'desc') {
      if (options.mustSort()) {
        next = sortBy.value.map((item) =>
          item.key === column.key ? { ...item, order: 'asc' as const } : { ...item }
        )
      } else if (options.multiSort()) {
        next = sortBy.value.filter((item) => item.key !== column.key).map((item) => ({ ...item }))
      } else {
        next = []
      }
    } else {
      next = copy().map((item) =>
        item.key === column.key ? { ...item, order: 'desc' as const } : item
      )
    }
    setSortByState(next)
  }

  return { sortBy, isSorted, sortOrderOf, ariaSortOf, sortIconOf, toggleSort }
}

interface PaginationOptions {
  page: () => number | string | undefined
  itemsPerPage: () => number | string | undefined
  itemsLength: () => number
  onPageChange: (value: number) => void
  onItemsPerPageChange: (value: number) => void
}

function toNumber(value: number | string | undefined): number | undefined {
  if (value === undefined) return undefined
  const numeric = Number(value)
  return Number.isFinite(numeric) ? Math.trunc(numeric) : undefined
}

/**
 * 分页状态：page / itemsPerPage 受控或自管；itemsPerPage 变化重置到第 1 页，
 * 数据变少时页码夹到最后一页。itemsPerPage 为 -1 表示不分页。
 */
export function useDataTablePagination(options: PaginationOptions) {
  const [page, setPageState] = useControllableState<number>({
    prop: () => toNumber(options.page()),
    defaultProp: 1,
    onChange: options.onPageChange
  })

  const [itemsPerPage, setItemsPerPageState] = useControllableState<number>({
    prop: () => toNumber(options.itemsPerPage()),
    defaultProp: 10,
    onChange: options.onItemsPerPageChange
  })

  const pageCount = computed(() =>
    itemsPerPage.value <= 0 || options.itemsLength() === 0
      ? 1
      : Math.ceil(options.itemsLength() / itemsPerPage.value)
  )

  const startIndex = computed(() =>
    itemsPerPage.value <= 0 ? 0 : itemsPerPage.value * (Math.max(1, page.value) - 1)
  )

  const stopIndex = computed(() =>
    itemsPerPage.value <= 0
      ? options.itemsLength()
      : Math.min(options.itemsLength(), startIndex.value + itemsPerPage.value)
  )

  const infoText = computed(() => {
    const total = options.itemsLength()
    const start = total ? startIndex.value + 1 : 0
    const stop = total ? stopIndex.value : 0
    return `${start}-${stop} of ${total}`
  })

  function setPage(value: number | string): void {
    const numeric = Number(value)
    if (!Number.isFinite(numeric)) return
    setPageState(Math.min(Math.max(1, Math.trunc(numeric)), pageCount.value))
  }

  function setItemsPerPage(value: number | string): void {
    const numeric = Number(value)
    setItemsPerPageState(Number.isFinite(numeric) ? Math.trunc(numeric) : 10)
    setPage(1)
  }

  watch(pageCount, (count) => {
    if (page.value > count) setPage(count)
  })

  return {
    page,
    itemsPerPage,
    pageCount,
    startIndex,
    stopIndex,
    infoText,
    setPage,
    setItemsPerPage
  }
}
