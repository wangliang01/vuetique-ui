# Table 表格

用于展示结构化数据，支持主题、密度、高度与固定表头。

## 基础示例

<Demo src="table/basic" title="Basic">

基础表格。

</Demo>

<Demo src="table/theme" title="Theme">

切换表格主题配色。

</Demo>

<Demo src="table/density" title="Density">

调整表格单元格密度。

</Demo>

<Demo src="table/height" title="Height">

限制表格高度并滚动。

</Demo>

<Demo src="table/fixed-header" title="Fixed Header">

固定表头，滚动时保持可见。

</Demo>

## 无障碍

- 表格语义完全来自原生元素：请使用 `<th scope="col">` / `<th scope="row">`，并用 `<caption>` 或外围标题说明表格内容（示例中的 `caption` 即为可访问名称）。
- 组件不添加 `role`，不接管键盘；排序、行选择等交互需要由使用方补充原生按钮及对应的 `aria-sort` / `aria-selected` 等状态。
- `theme` 只切换颜色令牌，不改变语义与结构。
- 纵向滚动由包裹层负责；如果表格是页面的主要阅读区域且在窄屏下需要横向滚动，建议在外层提供可聚焦容器，便于键盘用户滚动。

## API

### VtTable

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 行高密度，映射到表头 / 行高 CSS 变量 |
| `fixedHeader` | `boolean` | `false` | 表头在滚动包裹层内吸顶 |
| `fixedFooter` | `boolean` | `false` | 表尾在滚动包裹层内吸底 |
| `height` | `number \| string` | — | 包裹层高度；数字与数字字符串按 px，其余带单位字符串原样使用 |
| `hover` | `boolean` | `false` | 行悬停叠层 |
| `striped` | `boolean` | `false` | 奇数行斑马纹（本组件的补充项，Vuetify 3.6.13 无此 prop） |
| `theme` | `string` | — | 局部主题名（`light` / `dark`），输出 `data-vt-theme` |
| `tag` | `string` | `'div'` | 根元素标签名 |

其他属性（`class`、`style`、`aria-*`、`data-*` 等）透传到根元素，`class` / `style` 与组件自身的合并。

| 插槽 | 说明 |
| --- | --- |
| `default` | 原生表格内容（`caption` / `colgroup` / `thead` / `tbody` / `tfoot`）；存在时才渲染内置包裹层与 `<table>` |
| `top` | 根元素内、包裹层之前（如表格工具栏） |
| `bottom` | 包裹层之后（如分页） |
| `wrapper` | 替代包裹层与 `<table>`；默认插槽存在时被忽略 |

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-table` | `data-vt-part="table"`、`data-density`（始终输出）、`data-fixed-height`、`data-fixed-header`、`data-fixed-footer`、`data-hover`、`data-striped`、`data-vt-theme`（传 `theme` 时） |
| 滚动包裹层 | `.vt-table__wrapper` | `data-vt-part="table-wrapper"`；`height` 内联样式 |

`data-fixed-height`、`data-fixed-header`、`data-fixed-footer`、`data-hover`、`data-striped` 为存在即生效的布尔钩子。

### 与 Vuetify VTable 的差异

- 组件名 `VTable` → `VtTable`，根元素的修饰类改为 `data-*` 钩子（如 `v-table--fixed-header` → `data-fixed-header`）。
- `density` / `height` / `fixedHeader` / `fixedFooter` / `hover` / `tag` / `theme` 语义一致；`theme` 只支持默认皮肤的 `light` / `dark` 两套令牌。
- Vuetify 3.6.13 的 `VTable` 没有 `striped` prop，本组件补充；`divider` 在 VTable 中从来不是 prop（Vuetify 只有 `.v-table-divider` 单元格辅助类），默认主题也未使用，故未实现。
- 组件只做视觉与结构，不包含 Vuetify 的全局默认 props / 主题注册机制。

## 进阶说明

### 行为与 DOM 结构

```html
<div class="vt-table" data-vt-part="table" data-density="default">
  <!-- top 插槽 -->
  <div class="vt-table__wrapper" data-vt-part="table-wrapper" style="height: 250px">
    <table>
      <!-- default 插槽：caption / thead / tbody / tfoot -->
    </table>
  </div>
  <!-- bottom 插槽 -->
</div>
```

- 包裹层负责滚动（`overflow: auto`）并继承圆角，表格自身宽度 100%、`border-spacing: 0`。
- `height` 只写到包裹层；根元素保持纵向 flex，`top` / `bottom` 插槽可放工具栏与分页等附加内容。
- 传入 `wrapper` 插槽且没有默认插槽时，直接渲染 `wrapper` 插槽，不输出内置包裹层与 `<table>`（与 Vuetify 行为一致）；默认插槽存在时 `wrapper` 插槽被忽略。
- 所有状态都通过 `data-*` 钩子输出，皮肤样式只认这些属性，不依赖修饰类名。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Grid 栅格布局](/components/grid)
- [Card 卡片](/components/card)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
