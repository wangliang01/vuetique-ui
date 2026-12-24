<script setup lang="ts">
/**
 * VtDataTableCore —— 数据表的纯渲染层（表头 / 行 / 分组头 / 空态 / 加载态 / 页脚分页 + 插槽）。
 *
 * 不持有数据、排序、过滤、分页状态：这些由外层提供（VtDataTable 客户端分页排序过滤，
 * VtDataTableServer 服务端分页排序过滤）。外层通过 props 给出当前页的行与状态，
 * 通过 emits 接收用户意图（toggleSort / toggleSelect / toggleGroup / toggleExpand /
 * update:page / update:itemsPerPage / click:row），因此两侧只替换数据来源。
 *
 * 插槽：top / bottom / header / header.<key> / item.<key> / item.data-table-select /
 * item.data-table-expand / body / group-header / data-table-group / data-table-select /
 * expanded-row / loading / no-data。
 */
import { computed, provide, type CSSProperties } from 'vue'
import VtCheckbox from './VtCheckbox.vue'
import VtIcon from './VtIcon.vue'
import VtSelect from './VtSelect.vue'
import VtDivider from './VtDivider.vue'
import VtPagination from './VtPagination.vue'
import { defaultIcons } from '../icons'
import {
  EXPAND_COLUMN_KEY,
  GROUP_COLUMN_KEY,
  SELECT_COLUMN_KEY,
  convertToUnit,
  dataTablePaginationDefaults,
  dataTablePaginationDefaultsKey,
  extractGroupRows,
  getFieldValue,
  resolveColumns,
  sameValue,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableGroupBy,
  type DataTableGroupItem,
  type DataTableHeader,
  type DataTableItem,
  type DataTableItemPerPageOption,
  type DataTableSortItem,
  type DataTableValueGetter
} from './dataTableShared'

defineOptions({ name: 'VtDataTableCore', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    headers?: DataTableHeader[]
    /** 当前页的行：数据行与分组头行（外层已完成过滤 / 排序 / 分组 / 分页） */
    items?: Array<DataTableItem | DataTableGroupItem>
    /** 当前排序（用于 data-sorted / aria-sort / 排序图标） */
    sortBy?: DataTableSortItem[]
    /** 当前页（1 起） */
    page?: number
    /** 每页条数；<= 0 表示不分页 */
    itemsPerPage?: number
    /** 总页数 */
    pageCount?: number
    /** 页脚信息文案（如 "1-10 of 42"） */
    infoText?: string
    /** 每页条数选项 */
    itemsPerPageOptions?: DataTableItemPerPageOption[]
    /** 显示选择列 */
    showSelect?: boolean
    /** 选择列全选是否可用（single 策略为 false） */
    showSelectAll?: boolean
    /** 全选 / 半选状态 */
    allSelected?: boolean
    someSelected?: boolean
    /** 已选中的 itemValue 数组 */
    selectedValues?: unknown[]
    /** 行值取值（默认 item.id），与 itemValueOf 配套 */
    itemValueOf?: (item: DataTableItem) => unknown
    /** 行是否可选（默认全部可选） */
    itemSelectable?: DataTableValueGetter | null
    /** 显示展开列 */
    showExpand?: boolean
    /** 已展开行的 itemValue 数组 */
    expandedValues?: unknown[]
    /** 分组声明：非空时渲染 data-table-group 列（列与组头行都依赖它） */
    groupBy?: DataTableGroupBy[]
    /** 已展开的组 id；不传时 depth 0 的组默认展开 */
    openedGroups?: string[]
    /** 点击行时切换展开（需 showExpand） */
    expandOnClick?: boolean
    /** 加载中：true 或字符串（字符串同时作为加载文案） */
    loading?: boolean | string
    /** 无数据文案 */
    noDataText?: string
    /** 移动端布局（隐藏表头、单元格堆叠并显示列名） */
    mobile?: boolean
    /** 密度 */
    density?: DataTableDensity
    /** 表头吸顶 */
    fixedHeader?: boolean
    /** 行悬停 */
    hover?: boolean
    /** 隐藏内置表头 */
    hideDefaultHeader?: boolean
    /** 隐藏内置页脚 */
    hideDefaultFooter?: boolean
    /** 包裹层高度 */
    height?: number | string
    /** 当前搜索词（仅透传给 top / bottom 插槽） */
    search?: string
  }>(),
  {
    headers: () => [],
    items: () => [],
    sortBy: () => [],
    page: 1,
    itemsPerPage: 10,
    pageCount: 1,
    infoText: '',
    itemsPerPageOptions: () => [],
    showSelect: false,
    showSelectAll: false,
    allSelected: false,
    someSelected: false,
    selectedValues: () => [],
    itemValueOf: undefined,
    itemSelectable: null,
    showExpand: false,
    expandedValues: () => [],
    groupBy: () => [],
    openedGroups: () => [],
    expandOnClick: false,
    loading: false,
    noDataText: 'No data available',
    mobile: false,
    density: 'default',
    fixedHeader: false,
    hover: false,
    hideDefaultHeader: false,
    hideDefaultFooter: false,
    height: undefined,
    search: undefined
  }
)

const emit = defineEmits<{
  'update:page': [value: number]
  'update:itemsPerPage': [value: number]
  toggleSort: [column: DataTableColumn]
  toggleSelect: [item: DataTableItem, value?: boolean]
  toggleSelectAll: [value: boolean]
  toggleExpand: [item: DataTableItem, value?: boolean]
  /** 组头点击：外层翻转 opened */
  toggleGroup: [group: DataTableGroupItem]
  /** 组头选择框：外层把组内全部行设为选中 / 取消 */
  toggleGroupSelect: [group: DataTableGroupItem, value: boolean]
  'click:row': [event: MouseEvent, data: { item: DataTableItem; index: number; value: unknown }]
}>()

provide(dataTablePaginationDefaultsKey, dataTablePaginationDefaults)

function isGroupItem(item: DataTableItem | DataTableGroupItem): item is DataTableGroupItem {
  return (item as DataTableGroupItem).type === 'group'
}

const columns = computed<DataTableColumn[]>(() =>
  resolveColumns(props.headers, props.items as DataTableItem[], {
    showSelect: props.showSelect,
    showExpand: props.showExpand,
    groupBy: props.groupBy
  })
)

const isLoading = computed(() => Boolean(props.loading))
const hasItems = computed(() => props.items.length > 0)
const loadingText = computed(() =>
  typeof props.loading === 'string' && props.loading ? props.loading : 'Loading items...'
)

function valueOf(item: DataTableItem): unknown {
  return props.itemValueOf ? props.itemValueOf(item) : item?.id
}

function cellValueOf(item: DataTableItem, column: DataTableColumn): unknown {
  if (!column.value) return undefined
  return getFieldValue(item, column.value)
}

function cellText(value: unknown): string {
  return value == null ? '' : String(value)
}

function isSelected(item: DataTableItem): boolean {
  const value = valueOf(item)
  return props.selectedValues.some((selected) => sameValue(selected, value))
}

function isExpanded(item: DataTableItem): boolean {
  const value = valueOf(item)
  return props.expandedValues.some((expanded) => sameValue(expanded, value))
}

function isSelectable(item: DataTableItem): boolean {
  if (props.itemSelectable == null) return true
  const value = getFieldValue(item, props.itemSelectable, true)
  return value !== false && value != null
}

function columnStyle(column: DataTableColumn): CSSProperties | undefined {
  const width = convertToUnit(column.width)
  return width ? { width } : undefined
}

const wrapperStyle = computed<CSSProperties | undefined>(() => {
  const height = convertToUnit(props.height)
  return height ? { height } : undefined
})

function sortOrderOf(column: DataTableColumn): DataTableSortItem['order'] {
  return props.sortBy.find((item) => item.key === column.key)?.order
}

/** 与 Vuetify aria-sort 一致：可排序列为 none / ascending / descending，不可排序列不输出 */
function ariaSortOf(column: DataTableColumn): 'ascending' | 'descending' | 'none' | undefined {
  if (!column.sortable) return undefined
  const order = sortOrderOf(column)
  if (order === 'asc') return 'ascending'
  if (order === 'desc') return 'descending'
  return 'none'
}

function isSorted(column: DataTableColumn): boolean {
  return props.sortBy.some((item) => item.key === column.key)
}

function sortIconOf(column: DataTableColumn): string {
  const order = sortOrderOf(column)
  if (order === 'asc') return defaultIcons.sortAsc
  if (order === 'desc') return defaultIcons.sortDesc
  return defaultIcons.sort
}

/** 行键：分组头用组 id，数据行用 itemValue（缺省退回页内序号） */
function rowKey(item: DataTableItem | DataTableGroupItem, index: number): string | number {
  if (isGroupItem(item)) return `group_${item.id}`
  const value = valueOf(item)
  return value === undefined ? `row_${index}` : String(value)
}

/** 数据行序号：组头行不占序号（插槽里的 index 始终是数据行序号） */
const dataIndexMap = computed<Map<DataTableItem, number>>(() => {
  const map = new Map<DataTableItem, number>()
  let index = 0
  for (const entry of props.items) {
    if (!isGroupItem(entry)) map.set(entry, index++)
  }
  return map
})

function dataIndexOf(item: DataTableItem): number {
  return dataIndexMap.value.get(item) ?? 0
}

function onHeaderClick(column: DataTableColumn): void {
  if (!column.sortable) return
  if (
    column.key === SELECT_COLUMN_KEY ||
    column.key === EXPAND_COLUMN_KEY ||
    column.key === GROUP_COLUMN_KEY
  ) {
    return
  }
  emit('toggleSort', column)
}

function onSelectAll(value: boolean): void {
  emit('toggleSelectAll', value)
}

function onRowClick(event: MouseEvent, item: DataTableItem): void {
  if (props.expandOnClick && props.showExpand) emit('toggleExpand', item)
  emit('click:row', event, { item, index: dataIndexOf(item), value: valueOf(item) })
}
function onItemsPerPageChange(value: unknown): void {
  const next = Number(value)
  emit('update:itemsPerPage', Number.isFinite(next) ? Math.trunc(next) : 10)
}

function setPage(value: number): void {
  const next = Math.min(Math.max(1, Math.trunc(value)), Math.max(1, props.pageCount))
  if (next !== props.page) emit('update:page', next)
}

/** 组头展开状态：仅 openedGroups 里的组展开（对齐 Vuetify：默认全部收起） */
function isGroupOpen(group: DataTableGroupItem): boolean {
  return props.openedGroups.includes(group.id)
}

function groupCount(group: DataTableGroupItem): number {
  return extractGroupRows(group).length
}

function groupIcon(group: DataTableGroupItem): string {
  return isGroupOpen(group) ? defaultIcons.expand : defaultIcons.next
}

function groupSlotProps(group: DataTableGroupItem) {
  return {
    item: group,
    group,
    count: groupCount(group),
    props: {
      icon: groupIcon(group),
      onClick: () => emit('toggleGroup', group)
    }
  }
}

/** 组选中状态：组内全部行选中 → 选中；部分选中 → 半选 */
const groupSelectionState = computed<Map<string, { modelValue: boolean; indeterminate: boolean }>>(
  () => {
    const state = new Map<string, { modelValue: boolean; indeterminate: boolean }>()
    const walk = (entries: Array<DataTableItem | DataTableGroupItem>) => {
      for (const entry of entries) {
        if (!isGroupItem(entry)) continue
        const rows = extractGroupRows(entry)
        const selected = rows.filter(isSelected).length
        state.set(entry.id, {
          modelValue: rows.length > 0 && selected === rows.length,
          indeterminate: selected > 0 && selected < rows.length
        })
        walk(entry.items)
      }
    }
    walk(props.items)
    return state
  }
)

function groupModelValue(group: DataTableGroupItem): boolean {
  return groupSelectionState.value.get(group.id)?.modelValue ?? false
}

function groupIndeterminate(group: DataTableGroupItem): boolean {
  return groupSelectionState.value.get(group.id)?.indeterminate ?? false
}

function selectGroup(group: DataTableGroupItem, value: boolean): void {
  emit('toggleGroupSelect', group, value)
}

const headerSlotProps = computed(() => ({
  columns: columns.value,
  sortBy: props.sortBy,
  toggleSort: (column: DataTableColumn) => emit('toggleSort', column),
  isSorted
}))

const footerSlotProps = computed(() => ({
  page: props.page,
  itemsPerPage: props.itemsPerPage,
  pageCount: props.pageCount,
  sortBy: props.sortBy,
  search: props.search,
  infoText: props.infoText,
  setPage,
  setItemsPerPage: (value: number | string) =>
    emit('update:itemsPerPage', Number.isFinite(Number(value)) ? Math.trunc(Number(value)) : 10)
}))
</script>

<template>
  <div
    v-bind="$attrs"
    class="vt-data-table"
    data-vt-part="data-table"
    :data-density="density"
    :data-mobile="mobile ? '' : undefined"
    :data-fixed-header="fixedHeader ? '' : undefined"
    :data-hover="hover ? '' : undefined"
    :data-loading="isLoading ? '' : undefined"
    :data-hide-header="hideDefaultHeader ? '' : undefined"
    :aria-busy="isLoading || undefined"
  >
    <div v-if="$slots.top" class="vt-data-table__top" data-vt-part="data-table-top">
      <slot name="top" v-bind="footerSlotProps" />
    </div>

    <div class="vt-data-table__wrapper" :style="wrapperStyle">
      <table class="vt-data-table__table">
        <thead v-if="!hideDefaultHeader" data-vt-part="data-table-header">
          <slot name="header" v-bind="headerSlotProps">
            <tr>
              <th
                v-for="column in columns"
                :key="column.key"
                scope="col"
                data-vt-part="data-table-header-cell"
                :data-key="column.key"
                :data-align="column.align"
                :data-sortable="column.sortable ? '' : undefined"
                :data-sorted="sortOrderOf(column) || undefined"
                :style="columnStyle(column)"
                :aria-sort="ariaSortOf(column)"
              >
                <slot
                  :name="`header.${column.key}`"
                  :column="column"
                  :sort-by="sortBy"
                  :is-sorted="isSorted(column)"
                  :toggle-sort="onHeaderClick"
                >
                  <span v-if="column.key === SELECT_COLUMN_KEY" class="vt-data-table__select">
                    <VtCheckbox
                      v-if="showSelectAll"
                      :model-value="allSelected"
                      :indeterminate="someSelected && !allSelected"
                      aria-label="Select all rows"
                      density="default"
                      @update:model-value="onSelectAll"
                    />
                  </span>
                  <span
                    v-else-if="column.key === EXPAND_COLUMN_KEY"
                    class="vt-data-table__select"
                  />
                  <button
                    v-else-if="column.sortable"
                    type="button"
                    class="vt-data-table__sort-btn"
                    :aria-label="`Sort by ${column.title}`"
                    @click="onHeaderClick(column)"
                  >
                    <span class="vt-data-table__header-title">{{ column.title }}</span>
                    <VtIcon
                      class="vt-data-table__sort-icon"
                      :data-order="sortOrderOf(column)"
                      :icon="sortIconOf(column)"
                    />
                  </button>
                  <span v-else class="vt-data-table__header-title">{{ column.title }}</span>
                </slot>
              </th>
            </tr>
            <tr v-if="isLoading" class="vt-data-table__progress" aria-hidden="true">
              <th :colspan="columns.length">
                <span class="vt-data-table__progress-track" />
              </th>
            </tr>
          </slot>
        </thead>

        <tbody data-vt-part="data-table-body">
          <tr
            v-if="isLoading && !hasItems"
            class="vt-data-table__status"
            data-vt-part="data-table-row"
          >
            <td :colspan="columns.length" data-vt-part="data-table-cell" aria-live="polite">
              <span class="vt-data-table__spinner" aria-hidden="true" />
              <slot name="loading">{{ loadingText }}</slot>
            </td>
          </tr>
          <tr
            v-else-if="!isLoading && !hasItems"
            class="vt-data-table__status"
            data-vt-part="data-table-row"
          >
            <td :colspan="columns.length" data-vt-part="data-table-cell">
              <slot name="no-data">{{ noDataText }}</slot>
            </td>
          </tr>
          <slot v-else name="body" :items="items" :columns="columns" :page="page">
            <template v-for="(item, index) in items" :key="rowKey(item, index)">
              <slot
                v-if="isGroupItem(item)"
                name="group-header"
                v-bind="groupSlotProps(item)"
                :columns="columns"
              >
                <tr
                  class="vt-data-table__group-row"
                  data-vt-part="data-table-group-row"
                  :data-depth="item.depth"
                  :data-open="isGroupOpen(item) ? '' : undefined"
                  :style="{ '--vt-data-table-group-depth': item.depth }"
                >
                  <template v-for="column in columns" :key="column.key">
                    <!-- 分组列 / 选择列插槽自己返回整段 <td>（对齐 Vuetify VDataTableGroupHeaderRow） -->
                    <slot
                      v-if="column.key === GROUP_COLUMN_KEY"
                      name="data-table-group"
                      v-bind="groupSlotProps(item)"
                    >
                      <td
                        data-vt-part="data-table-group-cell"
                        :data-key="column.key"
                        :data-align="column.align"
                      >
                        <button
                          type="button"
                          class="vt-data-table__group-btn"
                          :aria-expanded="isGroupOpen(item)"
                          @click="emit('toggleGroup', item)"
                        >
                          <VtIcon :icon="groupIcon(item)" />
                        </button>
                        <span class="vt-data-table__group-value">{{ item.value }}</span>
                        <span class="vt-data-table__group-count">({{ groupCount(item) }})</span>
                      </td>
                    </slot>
                    <slot
                      v-else-if="column.key === SELECT_COLUMN_KEY"
                      name="data-table-select"
                      :group="item"
                      :props="{
                        modelValue: groupModelValue(item),
                        indeterminate: groupIndeterminate(item),
                        'onUpdate:modelValue': (value: boolean) => selectGroup(item, value)
                      }"
                    >
                      <td
                        data-vt-part="data-table-group-cell"
                        :data-key="column.key"
                        :data-align="column.align"
                      >
                        <span class="vt-data-table__select">
                          <VtCheckbox
                            :model-value="groupModelValue(item)"
                            :indeterminate="groupIndeterminate(item)"
                            aria-label="Select group"
                            density="default"
                            @update:model-value="(value) => selectGroup(item, Boolean(value))"
                          />
                        </span>
                      </td>
                    </slot>
                    <td
                      v-else
                      data-vt-part="data-table-group-cell"
                      :data-key="column.key"
                      :data-align="column.align"
                    />
                  </template>
                </tr>
              </slot>
              <template v-else>
                <tr
                  data-vt-part="data-table-row"
                  :data-selected="isSelected(item) ? '' : undefined"
                  :data-expanded="isExpanded(item) ? '' : undefined"
                  :data-clickable="expandOnClick && showExpand ? '' : undefined"
                  @click="onRowClick($event, item)"
                >
                  <td
                    v-for="column in columns"
                    :key="column.key"
                    data-vt-part="data-table-cell"
                    :data-key="column.key"
                    :data-align="column.align"
                    :data-label="column.title"
                    :style="columnStyle(column)"
                  >
                    <span v-if="column.key === SELECT_COLUMN_KEY" class="vt-data-table__select">
                      <slot
                        name="item.data-table-select"
                        :item="item"
                        :index="index"
                        :value="valueOf(item)"
                        :column="column"
                        :is-selected="isSelected(item)"
                        :toggle-select="
                          (row: DataTableItem, value?: boolean) => emit('toggleSelect', row, value)
                        "
                      >
                        <VtCheckbox
                          :model-value="isSelected(item)"
                          :disabled="!isSelectable(item)"
                          aria-label="Select row"
                          density="default"
                          @update:model-value="
                            (value) => emit('toggleSelect', item, Boolean(value))
                          "
                        />
                      </slot>
                    </span>
                    <span
                      v-else-if="column.key === EXPAND_COLUMN_KEY"
                      class="vt-data-table__select"
                    >
                      <slot
                        name="item.data-table-expand"
                        :item="item"
                        :index="index"
                        :value="valueOf(item)"
                        :is-expanded="isExpanded(item)"
                        :toggle-expand="
                          (row: DataTableItem, value?: boolean) => emit('toggleExpand', row, value)
                        "
                      >
                        <button
                          type="button"
                          class="vt-data-table__expand-btn"
                          :aria-label="isExpanded(item) ? 'Collapse row' : 'Expand row'"
                          :aria-expanded="isExpanded(item)"
                          @click.stop="emit('toggleExpand', item)"
                        >
                          <VtIcon
                            :icon="isExpanded(item) ? defaultIcons.expand : defaultIcons.next"
                            :size="20"
                          />
                        </button>
                      </slot>
                    </span>
                    <slot
                      v-else
                      :name="`item.${column.key}`"
                      :item="item"
                      :index="index"
                      :value="cellValueOf(item, column)"
                      :column="column"
                      :is-selected="isSelected(item)"
                      :is-expanded="isExpanded(item)"
                      :toggle-select="
                        (row: DataTableItem, value?: boolean) => emit('toggleSelect', row, value)
                      "
                      :toggle-expand="
                        (row: DataTableItem, value?: boolean) => emit('toggleExpand', row, value)
                      "
                    >
                      {{ cellText(cellValueOf(item, column)) }}
                    </slot>
                  </td>
                </tr>
                <!-- expanded-row 插槽自己返回整段 <tr>（对齐 Vuetify VDataTableRows） -->
                <slot
                  v-if="showExpand && isExpanded(item)"
                  name="expanded-row"
                  :item="item"
                  :index="index"
                  :value="valueOf(item)"
                  :columns="columns"
                  :is-expanded="isExpanded(item)"
                  :toggle-expand="
                    (row: DataTableItem, value?: boolean) => emit('toggleExpand', row, value)
                  "
                />
              </template>
            </template>
          </slot>
        </tbody>
      </table>
    </div>

    <div v-if="$slots.bottom" class="vt-data-table__bottom" data-vt-part="data-table-bottom">
      <slot name="bottom" v-bind="footerSlotProps" />
    </div>
    <template v-else-if="!hideDefaultFooter">
      <VtDivider />
      <div class="vt-data-table__footer" data-vt-part="data-table-footer">
        <div class="vt-data-table__items-per-page">
          <span>Items per page:</span>
          <VtSelect
            :model-value="itemsPerPage"
            :items="itemsPerPageOptions"
            density="compact"
            variant="outlined"
            hide-details
            aria-label="Items per page"
            @update:model-value="onItemsPerPageChange"
          />
        </div>

        <div class="vt-data-table__info">
          <div>{{ infoText }}</div>
        </div>

        <div class="vt-data-table__pagination" data-vt-part="data-table-pagination">
          <VtPagination
            :model-value="page"
            :length="pageCount"
            show-first-last-page
            :first-icon="defaultIcons.first"
            :last-icon="defaultIcons.last"
            :total-visible="0"
            variant="plain"
            rounded
            @update:model-value="setPage"
          />
        </div>
      </div>
    </template>
  </div>
</template>
