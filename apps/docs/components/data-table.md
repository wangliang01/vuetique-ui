# DataTable 数据表格

功能完整的数据表格，支持排序、筛选、分页、行选择、展开与分组。

## 基础示例

<Demo src="data-table/basic" title="Basic">

基础数据表格。

</Demo>

<Demo src="data-table/dense" title="Dense">

紧凑密度模式。

</Demo>

<Demo src="data-table/cell-slot" title="Cell Slot">

自定义单元格渲染。

</Demo>

<Demo src="data-table/row-selection" title="Row Selection">

选择表格行。

</Demo>

<Demo src="data-table/fixed-header" title="Fixed Header">

固定表头。

</Demo>

<Demo src="data-table/expandable-rows" title="Expandable Rows">

可展开行内容。

</Demo>

<Demo src="data-table/grouping-rows" title="Grouping Rows">

按字段分组展示行。

</Demo>

<Demo src="data-table/row-editing-via-dialog" title="Row Editing via Dialog">

通过对话框编辑行数据。

</Demo>

<Demo src="data-table/external-pagination" title="External Pagination">

外部分页控制。

</Demo>


## API

### VtDataTable

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `headers` | `DataTableHeader[]` | `[]` | 表头列：`{ title?, key, sortable?, align?, width?, value?, children? }`；`children` 仅展开叶子列 |
| `items` | `Record<string, any>[]` | `[]` | 数据行 |
| `page` | `number \| string` | 非受控初始 `1` | 当前页（`v-model:page`） |
| `itemsPerPage` | `number \| string` | `10` | 每页条数，`-1` 表示不分页（`v-model:items-per-page`） |
| `sortBy` | `{ key: string; order?: 'asc' \| 'desc' }[]` | `[]` | 排序项（`v-model:sort-by`） |
| `search` | `string` | — | 搜索词 |
| `itemValue` | `string \| string[] \| (item) => unknown` | `'id'` | 行值取值路径 / 函数，用于行选择 |
| `itemSelectable` | `string \| string[] \| (item) => unknown \| null` | `null` | 行是否可选，默认全部可选 |
| `showSelect` | `boolean` | `false` | 显示选择列 |
| `modelValue` / `selected` | `unknown[]` | — | 选中值数组；两者同时存在时 `selected` 优先 |
| `selectStrategy` | `'page' \| 'all' \| 'single'` | `'page'` | 全选策略 |
| `loading` | `boolean \| string` | `false` | 加载中；字符串同时作为加载文案（默认 `Loading items...`） |
| `noDataText` | `string` | `'No data available'` | 无数据文案 |
| `itemsPerPageOptions` | `Array<{ title: string; value: number } \| number \| string>` | `10 / 25 / 50 / 100 / All(-1)` | 每页条数选项 |
| `mobile` | `boolean` | `false` | 移动端布局：隐藏表头，单元格上下堆叠并显示列名 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 行高 / 表头高度档位：56 / 48 / 40、50 / 42 / 34 |
| `fixedHeader` | `boolean` | `false` | 表头吸顶（配合 `height` 使用） |
| `hover` | `boolean` | `false` | 行悬停叠层 |
| `multiSort` | `boolean` | `false` | 点击新列时追加排序而不是替换 |
| `mustSort` | `boolean` | `false` | 排序列在 `desc` 后回到 `asc`（否则取消排序） |
| `filterKeys` | `string \| string[]` | 全部列 key | 搜索字段 |
| `customFilter` | `(value, query, item) => unknown` | — | 自定义过滤函数 |
| `hideDefaultHeader` | `boolean` | `false` | 隐藏内置表头 |
| `hideDefaultFooter` | `boolean` | `false` | 隐藏内置页脚 |
| `height` | `number \| string` | — | 包裹层高度；数字按 px |
| `groupBy` | `{ key: string; order?: 'asc' \| 'desc' \| false }[]` | `[]` | 分组配置；组间顺序缺省 `asc`，`false` 保持原始顺序 |
| `opened` | `string[]` | 非受控默认 `[]` | 已展开的组 id（`v-model:opened`，组 id 形如 `root_<key>_<value>`） |
| `showExpand` | `boolean` | `false` | 显示展开列 |
| `expanded` | `unknown[]` | 非受控默认 `[]` | 已展开行的 `itemValue` 数组（`v-model:expanded`） |
| `expandOnClick` | `boolean` | `false` | 点击行切换展开（需 `showExpand`） |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` / `update:selected` | `unknown[]` | 选中值变化时同时触发 |
| `update:page` | `number` | 当前页变化 |
| `update:itemsPerPage` | `number` | 每页条数变化（同时回到第 1 页） |
| `update:sortBy` | `DataTableSortItem[]` | 排序变化 |
| `update:options` | `{ page, itemsPerPage, sortBy, search }` | 挂载与每次选项变化时触发 |
| `update:opened` | `string[]` | 展开的组变化 |
| `update:expanded` | `unknown[]` | 展开的行变化 |

插槽：`top` / `bottom`（接收 `{ page, itemsPerPage, sortBy, search, pageCount, setPage, setItemsPerPage }`）、`header.<key>`、`item.<key>`、`item.data-table-select`、`item.data-table-expand`、`data-table-group`（组头列，插槽返回整段 `<td>`）、`data-table-select`（组头选择列）、`expanded-row`（接收 `{ item, index, internalItem, toggleExpand }`，返回整段 `<tr>`）、`loading`、`no-data`。

### VtDataTableServer

属性与 `VtDataTable` 一致，另加：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `Record<string, any>[]` | `[]` | 当前页数据（服务端已分页 / 排序 / 过滤） |
| `itemsLength` | `number` | `items.length` | 数据总数，用于计算页数与 `start-stop of total` |
| `search` | `string` | — | 搜索词，仅透传给插槽与 `update:options` |

事件同 `VtDataTable`；`selectStrategy: 'all'` 的全选只作用于已加载的当前页数据。

## 进阶说明

### 默认样式与结构

- 根元素 `.vt-data-table`（`data-vt-part="data-table"`），数据属性 `data-density` / `data-mobile` / `data-fixed-header` / `data-hover` / `data-loading` / `data-hide-header`。
- 结构：`.vt-data-table__top` → `.vt-data-table__wrapper > table.vt-data-table__table`（`thead` / `tbody`）→ `.vt-data-table__footer`（`__items-per-page` / `__info` / `__pagination`）或 `__bottom`。
- 排序图标 `.vt-data-table__sort-icon` 未排序时 38% 不透明度，`th[data-sorted]` 时为 1；`th` 带 `aria-sort`（`ascending` / `descending` / `none`）。
- 选中行 `tr[data-selected]` 使用 primary 8% 底色；hover 叠层为 on-surface 6%；颜色全部走 `--vt-*` 语义令牌。
- 分页器为自绘（上一页 / 下一页按钮 + 原生 `<select>` 每页条数），不依赖 `VtPagination`。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

## 另请参阅

- [Table 表格](/components/table)
- [Pagination 分页](/components/pagination)
- [Checkbox 复选框](/components/checkbox)
