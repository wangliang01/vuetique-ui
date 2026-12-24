<script setup lang="ts">
/**
 * VtDataTable —— 客户端数据表（对齐 Vuetify 3.6.13 VDataTable 的常用子集 + Vuetique 默认主题 外观）。
 *
 * 覆盖 管理后台模板里的 VDataTable 用法：headers / items、自定义 cell 与 header 插槽、搜索、
 * 三态排序（asc → desc → 无，must-sort 循环，multi-sort 叠加）、每页条数、分页、行选择
 * （show-select / item-selectable / select-strategy）、loading、no-data、top / bottom 插槽、
 * fixed-header、hover、density、mobile 与 hide-default-footer / hide-default-header。
 *
 * 状态与纯函数在 dataTableShared.ts，渲染与插槽在 VtDataTableCore.vue，本组件只负责
 * 客户端过滤 / 排序 / 分页，并把 Core 抛出的用户意图落到状态上。
 *
 * 受控 / 非受控：page、itemsPerPage、sortBy、modelValue（或 selected）、opened、expanded 未传时
 * 组件自管状态，传入时以 props 为准并通过 update:* 事件通知；update:options 在初始与每次变化时发出。
 *
 * 分组（group-by）与展开（show-expand / expand-on-click）由本组件持有状态：分页按分组扁平行
 * （组头行 + 已展开组的行）计数，对齐 Vuetify VDataTable 的 flatItems 语义。
 */
import { computed, watch } from 'vue'
import { useControllableState } from '@vuetique/core'
import VtDataTableCore from './VtDataTableCore.vue'
import {
  DEFAULT_ITEMS_PER_PAGE_OPTIONS,
  SELECT_COLUMN_KEY,
  extractFlatRows,
  extractGroupRows,
  filterItems,
  flattenGroupedItems,
  normalizeItemsPerPageOptions,
  resolveColumns,
  sortItems,
  useDataTableExpansion,
  useDataTablePagination,
  useDataTableSelection,
  useDataTableSort,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableGroupBy,
  type DataTableGroupItem,
  type DataTableHeader,
  type DataTableItem,
  type DataTableItemPerPageOption,
  type DataTableSelectStrategy,
  type DataTableSortItem,
  type DataTableValueGetter
} from './dataTableShared'

defineOptions({ name: 'VtDataTable', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 表头：{ title, key, sortable?, align?, width?, value?, children? }[]；children 仅取叶子列 */
    headers?: DataTableHeader[]
    /** 数据行；未传 headers 时按第一行的键推导列 */
    items?: Record<string, any>[]
    /** 当前页（v-model:page / :page.sync），不传时组件自管，默认 1 */
    page?: number | string
    /** 每页条数（v-model:items-per-page），-1 表示不分页，默认 10 */
    itemsPerPage?: number | string
    /** 排序（v-model:sort-by），[{ key, order: 'asc' | 'desc' }]，不传时组件自管 */
    sortBy?: DataTableSortItem[]
    /** 搜索词；按 filterKeys（默认列 key）做不区分大小写的包含匹配 */
    search?: string
    /** 行值取值路径 / 函数，默认 'id'；用于选择值 */
    itemValue?: DataTableValueGetter
    /** 行是否可选：路径 / 函数 / 布尔，默认全部可选 */
    itemSelectable?: DataTableValueGetter | null
    /** 显示选择列 */
    showSelect?: boolean
    /** 选中值数组（v-model），值为 itemValue 的结果 */
    modelValue?: unknown[]
    /** 选中值数组的别名（v-model:selected）；与 modelValue 同时存在时优先生效 */
    selected?: unknown[]
    /** 全选策略：page 只选当前页（默认）/ all 选所有数据 / single 单选 */
    selectStrategy?: DataTableSelectStrategy
    /** 加载中：true 或字符串（字符串同时作为加载文案） */
    loading?: boolean | string
    /** 无数据文案 */
    noDataText?: string
    /** 每页条数选项，默认 10 / 25 / 50 / 100 / All(-1) */
    itemsPerPageOptions?: Array<DataTableItemPerPageOption | number | string>
    /** 移动端布局（表头隐藏、单元格上下堆叠并显示列名） */
    mobile?: boolean
    /** 密度：default / comfortable / compact */
    density?: DataTableDensity
    /** 表头吸顶（通常配合 height 使用） */
    fixedHeader?: boolean
    /** 行悬停叠层 */
    hover?: boolean
    /** 多列排序（点击新列时追加而不是替换） */
    multiSort?: boolean
    /** 排序列在 desc 后回到 asc（而不是取消排序） */
    mustSort?: boolean
    /** 搜索字段；字符串或路径数组，默认取所有列的 key */
    filterKeys?: string | string[]
    /** 自定义过滤函数：返回 boolean 或匹配位置，与 Vuetify custom-filter 一致 */
    customFilter?: (value: unknown, query: string, item: Record<string, any>) => unknown
    /** 隐藏内置表头 */
    hideDefaultHeader?: boolean
    /** 隐藏内置页脚（同时不渲染 bottom 插槽以外的分页） */
    hideDefaultFooter?: boolean
    /** 包裹层高度：数字与数字字符串按 px，其余 CSS 长度原样 */
    height?: number | string
    /** 分组：{ key, order?: 'asc' | 'desc' | false }[]；组间顺序缺省 asc */
    groupBy?: DataTableGroupBy[]
    /** 已展开的组 id（v-model:opened），不传时组件自管（默认全部收起） */
    opened?: string[]
    /** 显示展开列 */
    showExpand?: boolean
    /** 已展开行的 itemValue 数组（v-model:expanded） */
    expanded?: unknown[]
    /** 点击行时切换展开（需 showExpand） */
    expandOnClick?: boolean
  }>(),
  {
    headers: () => [],
    items: () => [],
    page: undefined,
    itemsPerPage: undefined,
    sortBy: undefined,
    search: undefined,
    itemValue: 'id',
    itemSelectable: null,
    showSelect: false,
    modelValue: undefined,
    selected: undefined,
    selectStrategy: 'page',
    loading: false,
    noDataText: 'No data available',
    itemsPerPageOptions: () => DEFAULT_ITEMS_PER_PAGE_OPTIONS.map((option) => ({ ...option })),
    mobile: false,
    density: 'default',
    fixedHeader: false,
    hover: false,
    multiSort: false,
    mustSort: false,
    filterKeys: undefined,
    customFilter: undefined,
    hideDefaultHeader: false,
    hideDefaultFooter: false,
    height: undefined,
    groupBy: () => [],
    opened: undefined,
    showExpand: false,
    expanded: undefined,
    expandOnClick: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown[]]
  'update:selected': [value: unknown[]]
  'update:page': [value: number]
  'update:itemsPerPage': [value: number]
  'update:sortBy': [value: DataTableSortItem[]]
  'update:options': [
    value: {
      page: number
      itemsPerPage: number
      sortBy: DataTableSortItem[]
      search: string | undefined
    }
  ]
  'update:opened': [value: string[]]
  'update:expanded': [value: unknown[]]
}>()

const columns = computed<DataTableColumn[]>(() =>
  resolveColumns(props.headers, props.items, {
    showSelect: props.showSelect,
    showExpand: props.showExpand,
    groupBy: props.groupBy
  })
)

const filterKeyList = computed<string[]>(() => {
  if (props.filterKeys) {
    return (Array.isArray(props.filterKeys) ? props.filterKeys : [props.filterKeys]).filter(Boolean)
  }
  const keys = columns.value.map((column) => column.key).filter((key) => key !== SELECT_COLUMN_KEY)
  if (keys.length) return keys
  return props.items.length ? Object.keys(props.items[0]) : []
})

const filteredItems = computed(() =>
  filterItems(props.items, props.search, filterKeyList.value, props.customFilter)
)

const { sortBy, toggleSort } = useDataTableSort({
  sortBy: () => props.sortBy,
  multiSort: () => props.multiSort,
  mustSort: () => props.mustSort,
  onChange: (value) =>
    emit(
      'update:sortBy',
      value.map((item) => ({ ...item }))
    )
})

const sortedItems = computed(() => sortItems(filteredItems.value, sortBy.value, columns.value))

const hasGroups = computed(() => props.groupBy.some((entry) => entry && entry.key))

/** 已展开的组 id；不传 opened 时组件自管（默认全部收起，对齐 Vuetify） */
const [openedGroups, setOpenedGroups] = useControllableState<string[]>({
  prop: () => props.opened,
  defaultProp: [],
  onChange: (value) => emit('update:opened', [...value])
})

/** 分组后的扁平行列表：组头行 + 已展开组的行（分页作用于它，对齐 Vuetify flatItems） */
const flatItems = computed<Array<DataTableGroupItem | DataTableItem>>(() =>
  hasGroups.value
    ? flattenGroupedItems(sortedItems.value, props.groupBy, new Set(openedGroups.value))
    : sortedItems.value
)

const { expanded, toggleExpand } = useDataTableExpansion({
  expanded: () => props.expanded,
  itemValue: () => props.itemValue,
  onChange: (value) => emit('update:expanded', [...value])
})

const { page, itemsPerPage, pageCount, startIndex, stopIndex, infoText, setPage, setItemsPerPage } =
  useDataTablePagination({
    page: () => props.page,
    itemsPerPage: () => props.itemsPerPage,
    itemsLength: () => flatItems.value.length,
    onPageChange: (value) => emit('update:page', value),
    onItemsPerPageChange: (value) => emit('update:itemsPerPage', value)
  })

const pageItems = computed(() =>
  itemsPerPage.value <= 0
    ? flatItems.value
    : flatItems.value.slice(startIndex.value, stopIndex.value)
)

/** 当前页的数据行（组头行不参与选择，对齐 Vuetify paginatedItemsWithoutGroups） */
const pageRows = computed(() => extractFlatRows(pageItems.value))

function toggleGroup(group: DataTableGroupItem): void {
  const current = openedGroups.value
  setOpenedGroups(
    current.includes(group.id) ? current.filter((id) => id !== group.id) : [...current, group.id]
  )
}

/** 组头选择框：把组内全部可选行设为选中 / 取消 */
function selectGroup(group: DataTableGroupItem, value: boolean): void {
  selectItems(extractGroupRows(group), value)
}

const {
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
} = useDataTableSelection({
  items: () => filteredItems.value,
  pageItems: () => pageRows.value,
  selected: () => (props.selected !== undefined ? props.selected : props.modelValue),
  showSelect: () => props.showSelect,
  selectStrategy: () => props.selectStrategy,
  itemValue: () => props.itemValue,
  itemSelectable: () => props.itemSelectable,
  onChange: (value) => {
    emit('update:modelValue', [...value])
    emit('update:selected', [...value])
  }
})

function handleToggleSort(column: DataTableColumn): void {
  toggleSort(column)
  if (page.value !== 1) setPage(1)
}

watch(
  () => props.search,
  () => {
    if (page.value !== 1) setPage(1)
  }
)

const normalizedItemsPerPageOptions = computed(() =>
  normalizeItemsPerPageOptions(props.itemsPerPageOptions, itemsPerPage.value)
)

const optionsState = computed(() => ({
  page: page.value,
  itemsPerPage: itemsPerPage.value,
  sortBy: sortBy.value.map((item) => ({ ...item })),
  search: props.search
}))

watch(optionsState, (options) => emit('update:options', options), { deep: true, immediate: true })
</script>

<template>
  <VtDataTableCore
    v-bind="$attrs"
    :headers="headers"
    :items="pageItems"
    :sort-by="sortBy"
    :page="page"
    :items-per-page="itemsPerPage"
    :page-count="pageCount"
    :info-text="infoText"
    :items-per-page-options="normalizedItemsPerPageOptions"
    :show-select="showSelect"
    :show-select-all="showSelectAll"
    :all-selected="allSelected"
    :some-selected="someSelected"
    :selected-values="selectedValues"
    :item-value-of="itemValueOf"
    :item-selectable="itemSelectable"
    :loading="loading"
    :no-data-text="noDataText"
    :mobile="mobile"
    :density="density"
    :fixed-header="fixedHeader"
    :hover="hover"
    :hide-default-header="hideDefaultHeader"
    :hide-default-footer="hideDefaultFooter"
    :height="height"
    :search="search"
    :group-by="groupBy"
    :opened-groups="openedGroups"
    :show-expand="showExpand"
    :expanded-values="expanded"
    :expand-on-click="expandOnClick"
    @update:page="setPage"
    @update:items-per-page="setItemsPerPage"
    @toggle-sort="handleToggleSort"
    @toggle-select="toggleSelect"
    @toggle-select-all="selectAll"
    @toggle-expand="toggleExpand"
    @toggle-group="toggleGroup"
    @toggle-group-select="selectGroup"
  >
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps" />
    </template>
  </VtDataTableCore>
</template>
