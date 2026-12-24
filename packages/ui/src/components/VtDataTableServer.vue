<script setup lang="ts">
/**
 * VtDataTableServer —— 服务端数据表（对齐 Vuetify 3.6.13 VDataTableServer 的常用子集）。
 *
 * 与 VtDataTable 共享渲染层（VtDataTableCore.vue）与状态语义（dataTableShared.ts）：
 * 过滤 / 排序 / 分页由服务端完成，本组件只把当前页 items、itemsLength 与 page /
 * itemsPerPage / sortBy 状态展示出来，并在用户操作时发出 update:page /
 * update:items-per-page / update:sort-by / update:options，由外层重新拉取数据。
 */
import { computed, watch } from 'vue'
import VtDataTableCore from './VtDataTableCore.vue'
import {
  DEFAULT_ITEMS_PER_PAGE_OPTIONS,
  normalizeItemsPerPageOptions,
  resolveColumns,
  useDataTablePagination,
  useDataTableSelection,
  useDataTableSort,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableHeader,
  type DataTableItemPerPageOption,
  type DataTableSelectStrategy,
  type DataTableSortItem,
  type DataTableValueGetter
} from './dataTableShared'

defineOptions({ name: 'VtDataTableServer', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    /** 表头：{ title, key, sortable?, align?, width?, value?, children? }[]；children 仅取叶子列 */
    headers?: DataTableHeader[]
    /** 当前页数据行（服务端已分页 / 排序 / 过滤） */
    items?: Record<string, any>[]
    /** 数据总数（服务端返回的 total）；未传时退回 items.length */
    itemsLength?: number
    /** 当前页（v-model:page），默认 1 */
    page?: number | string
    /** 每页条数（v-model:items-per-page），-1 表示不分页，默认 10 */
    itemsPerPage?: number | string
    /** 排序（v-model:sort-by），[{ key, order: 'asc' | 'desc' }] */
    sortBy?: DataTableSortItem[]
    /** 搜索词（仅透传给 top / bottom 插槽与 update:options） */
    search?: string
    /** 行值取值路径 / 函数，默认 'id'；用于选择值 */
    itemValue?: DataTableValueGetter
    /** 行是否可选：路径 / 函数 / 布尔，默认全部可选 */
    itemSelectable?: DataTableValueGetter | null
    /** 显示选择列 */
    showSelect?: boolean
    /** 选中值数组（v-model） */
    modelValue?: unknown[]
    /** 选中值数组的别名（v-model:selected）；与 modelValue 同时存在时优先生效 */
    selected?: unknown[]
    /** 全选策略：page 当前页（默认）/ all 全部已加载数据 / single 单选 */
    selectStrategy?: DataTableSelectStrategy
    /** 加载中：true 或字符串（字符串同时作为加载文案） */
    loading?: boolean | string
    /** 无数据文案 */
    noDataText?: string
    /** 每页条数选项，默认 10 / 25 / 50 / 100 / All(-1) */
    itemsPerPageOptions?: Array<DataTableItemPerPageOption | number | string>
    /** 移动端布局 */
    mobile?: boolean
    /** 密度：default / comfortable / compact */
    density?: DataTableDensity
    /** 表头吸顶 */
    fixedHeader?: boolean
    /** 行悬停叠层 */
    hover?: boolean
    /** 多列排序（点击新列时追加而不是替换） */
    multiSort?: boolean
    /** 排序列在 desc 后回到 asc（而不是取消排序） */
    mustSort?: boolean
    /** 隐藏内置表头 */
    hideDefaultHeader?: boolean
    /** 隐藏内置页脚 */
    hideDefaultFooter?: boolean
    /** 包裹层高度 */
    height?: number | string
  }>(),
  {
    headers: () => [],
    items: () => [],
    itemsLength: undefined,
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
    hideDefaultHeader: false,
    hideDefaultFooter: false,
    height: undefined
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
}>()

const columns = computed<DataTableColumn[]>(() =>
  resolveColumns(props.headers, props.items, { showSelect: props.showSelect })
)

const totalItems = computed(() => props.itemsLength ?? props.items.length)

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

const { page, itemsPerPage, pageCount, infoText, setPage, setItemsPerPage } =
  useDataTablePagination({
    page: () => props.page,
    itemsPerPage: () => props.itemsPerPage,
    itemsLength: () => totalItems.value,
    onPageChange: (value) => emit('update:page', value),
    onItemsPerPageChange: (value) => emit('update:itemsPerPage', value)
  })

const {
  selectedValues,
  itemValueOf,
  isItemSelectable,
  isItemSelected,
  showSelectAll,
  someSelected,
  allSelected,
  toggleSelect,
  selectAll
} = useDataTableSelection({
  items: () => props.items,
  pageItems: () => props.items,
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
    :items="items"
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
    @update:page="setPage"
    @update:items-per-page="setItemsPerPage"
    @toggle-sort="handleToggleSort"
    @toggle-select="toggleSelect"
    @toggle-select-all="selectAll"
  >
    <template v-for="(_, name) in $slots" :key="name" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps" />
    </template>
  </VtDataTableCore>
</template>
