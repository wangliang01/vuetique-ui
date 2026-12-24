# Pagination 分页

用于在大量数据或页面之间切换。

## 基础示例

<Demo src="pagination/basic" title="Basic">

基础分页，展示页码与前后翻页按钮。

</Demo>

<Demo src="pagination/outline" title="Outline">

使用描边风格的分页按钮。

</Demo>

<Demo src="pagination/circle" title="Circle">

圆形分页按钮。

</Demo>

<Demo src="pagination/outline-circle" title="Outline Circle">

描边圆形分页按钮。

</Demo>

<Demo src="pagination/disabled" title="Disabled">

禁用状态下的分页样式。

</Demo>

<Demo src="pagination/icons" title="Icons">

使用图标替代默认的前后翻页文字。

</Demo>

<Demo src="pagination/length" title="Length">

通过 `length` 设置总页数。

</Demo>

<Demo src="pagination/total-visible" title="Total visible">

通过 `total-visible` 控制同时显示的页码数量。

</Demo>

<Demo src="pagination/color" title="Color">

使用 `color` 属性设置分页的语义色。

</Demo>

<Demo src="pagination/size" title="Size">

通过 `size` 调整分页控件尺寸。

</Demo>

## 无障碍

- 根元素固定输出 `nav[role="navigation"]` 与 `aria-label`（默认 `Pagination Navigation`），可用 `aria-label` 属性覆盖为更具体的名称。
- 内部使用原生 `ul > li` 列表与原生 `<button type="button">`，键盘可逐页聚焦；按钮复用 `VtBtn` 的焦点环。
- 当前页带 `aria-current="page"`；每个页码按钮都有可访问名称（`Go to page N` / `Page N, Current page`），翻页按钮也有独立名称。
- 图标与省略号是装饰或占位，均带 `aria-hidden="true"`；省略号按钮禁用，不会进入 Tab 顺序。
- 根元素监听 `ArrowLeft` / `ArrowRight`：非禁用时翻到上一页 / 下一页，并把焦点移到新的当前页按钮；到达边界时不动作。
- `disabled` 时所有按钮均为原生禁用状态，点击、键盘与方向键都不会触发事件。
- 单元测试包含 `vitest-axe` 检查（默认、带首末页、禁用与空数据场景）。

## API

### VtPagination

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `length` | `number \| string` | —（必填） | 总页数；非法值（`<= 0` / `NaN`）时不渲染页码 |
| `modelValue` | `number` | —（非受控初始 `1`） | 当前页；配合 `v-model` 使用 |
| `totalVisible` | `number \| string` | `7` | 最多显示的页码数量；超出时用省略号占位，`<= 1` 时只显示当前页 |
| `showFirstLastPage` | `boolean` | `false` | 显示首页 / 末页按钮 |
| `disabled` | `boolean` | `false` | 禁用全部按钮与键盘导航 |
| `activeColor` | `string` | —（当前页默认 `primary`） | 当前页按钮颜色 |
| `color` | `string` | —（沿用 `VtBtn` 默认色） | 非当前页按钮与翻页按钮颜色 |
| `variant` | `'elevated' \| 'flat' \| 'tonal' \| 'outlined' \| 'text' \| 'plain'` | `'tonal'` | 视觉变体；默认值取自 默认主题`defaults.js` |
| `size` | `'x-small' \| 'small' \| 'default' \| 'large' \| 'x-large'` | `'default'` | 按钮尺寸 |
| `rounded` | `boolean \| number \| string` | — | 圆角：`true` / `'circle'`、`false` / `0`、`sm` / `lg` / `xl` / `pill` / `shaped` |
| `prevIcon` | `string` | `'tabler-chevron-left'` | 上一页图标 |
| `nextIcon` | `string` | `'tabler-chevron-right'` | 下一页图标 |
| `firstIcon` | `string` | `'tabler-player-skip-back'` | 首页图标 |
| `lastIcon` | `string` | `'tabler-player-skip-forward'` | 末页图标 |
| `ariaLabel` | `string` | `'Pagination Navigation'` | 根导航的可访问名称 |

其他属性（`class`、`style`、`id`、`aria-*`、`data-*` 等）通过 `$attrs` 透传到根元素 `nav`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `number` | 当前页变化时触发；受控 / 非受控都会触发 |
| `next` | `number` | 点击「下一页」时触发，参数为目标页 |
| `prev` | `number` | 点击「上一页」时触发，参数为目标页 |
| `first` | `number` | 点击「首页」时触发，参数恒为 `1` |
| `last` | `number` | 点击「末页」时触发，参数恒为 `length` |

当前页已在边界（第 1 页点「上一页」、最后一页点「下一页」）或点击已激活页码时不会重复触发事件；禁用状态下所有事件都不会触发。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-pagination` | `data-vt-part="pagination"`、`role="navigation"`、`aria-label`、`data-variant`、`data-size`、`data-rounded`、`data-disabled`；圆角内联变量 `--vt-pagination-radius` |
| 列表 | `.vt-pagination__list` | `data-vt-part="pagination-list"` |
| 首页 / 上一页 | `.vt-pagination__item`、`.vt-pagination__first` / `__prev` | `data-vt-part="pagination-first"` / `"pagination-prev"`；按钮带 `aria-label`，边界或禁用时 `disabled` |
| 页码 / 省略号 | `.vt-pagination__item` | `data-vt-part="pagination-item"`；当前页 `data-active`，省略号 `data-ellipsis`，显式 `active-color` 的当前页 `data-active-color` |
| 下一页 / 末页 | `.vt-pagination__item`、`.vt-pagination__next` / `__last` | `data-vt-part="pagination-next"` / `"pagination-last"`；按钮带 `aria-label`，边界或禁用时 `disabled` |

页码按钮的 `aria-label` 为 `Go to page N`，当前页为 `Page N, Current page` 并带 `aria-current="page"`；翻页按钮的 `aria-label` 固定为 `First page`、`Previous page`、`Next page`、`Last page`。

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtPagination` | `VPagination` | 根节点 `nav` + 内部 `ul` 列表，承载页码计算、受控状态、事件与键盘导航 |

DOM 结构与 Vuetify 3.6 一致：`nav.vt-pagination[role="navigation"] > ul.vt-pagination__list > li > button.vt-btn`。按钮由 `VtBtn` 渲染为原生 `<button type="button">`，图标由 `VtIcon` 渲染并带 `aria-hidden="true"`。

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 布局 | `nav` 内 `ul` 横向居中，每个 `li` 外边距 `0.3rem` | Vuetify `VPagination` |
| 按钮排版 | `0.8125rem` / 字重 `400` / 行高 `1`；`large` 档 `0.9375rem` | 默认主题`_pagination.scss` |
| 翻页图标 | `small` 1rem、默认 1.125rem、`large` 1.5rem | 默认主题`_pagination.scss` |
| 禁用不透明度 | `0.45`（覆盖 `VtBtn` 的 `0.65`） | 默认主题`_pagination.scss` |
| 页码按压缩放 | 禁用按压缩放动画，过渡时长 `0s` | 默认主题`_pagination.scss` |
| 显式 `active-color` | 当前页实心主题色、反白文字、elevation 2 | 默认主题`_pagination.scss` |
| 默认变体 | `tonal` | 默认主题`defaults.js` |
| 默认当前页色 | `primary` | 默认主题`defaults.js` |
| 默认图标 | `tabler-chevron-left` / `tabler-chevron-right` / `tabler-player-skip-back` / `tabler-player-skip-forward` | 默认主题图标映射 |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子，不写具体色值。

> 当前实现为 Vuetify `VPagination` 的常用子集，未包含：`firstAriaLabel` / `prevAriaLabel` / `nextAriaLabel` / `lastAriaLabel`、`ariaControls`、`density`、`elevation`、`tag`、`theme`，以及插槽。翻页按钮的 `aria-label` 固定为英文文案；如后续需要本地化，可按同样模式补充属性。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Btn 按钮](/components/button)
- [Alert 提示](/components/alert)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
