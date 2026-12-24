# Rating 评分

用于以星级形式进行评分或展示评价。

## 基础示例

<Demo src="rating/basic" title="Basic">

基础评分组件。

</Demo>

<Demo src="rating/density" title="Density">

调整评分密度。

</Demo>

<Demo src="rating/colors" title="Colors">

自定义评分颜色。

</Demo>

<Demo src="rating/size" title="Size">

调整图标尺寸。

</Demo>

<Demo src="rating/length" title="Length">

设置评分总数。

</Demo>

<Demo src="rating/clearable" title="Clearable">

允许清空评分。

</Demo>

<Demo src="rating/readonly" title="Readonly">

只读模式展示评分。

</Demo>

<Demo src="rating/hover" title="Hover">

悬停时高亮评分项。

</Demo>

<Demo src="rating/incremented" title="Incremented">

支持半星或递增评分。

</Demo>

<Demo src="rating/item-slot" title="Item slot">

自定义每个评分项的显示。

</Demo>

## 无障碍

- 根元素为 `role="radiogroup"`，每一档为 `role="radio"` 的按钮，用 `aria-checked` 表达选中态。
- 每档带可访问名称（默认「评分 3 / 5」，可用 `item-aria-label` 或 locale 覆盖），分组默认名称为「评分」，可用 `aria-label` / `aria-labelledby` 覆盖。
- 只读时输出 `aria-readonly="true"` 并禁止指针交互；禁用时输出原生 `disabled` 与 `aria-disabled="true"`。
- Tab 顺序只停留在选中档（没有选中项时是第一档），符合单选组的 roving tabindex 约定。
- 焦点样式由默认皮肤通过 `:focus-visible` 与 `--vt-color-focus-ring` 提供。

### 键盘交互

| 按键 | 行为 |
| --- | --- |
| `Tab` | 聚焦 / 离开评分组 |
| `←` / `↓` | 移到上一档并选中 |
| `→` / `↑` | 移到下一档并选中 |
| `Home` | 移到第一档并选中 |
| `End` | 移到最后一档并选中 |
| `Space` / `Enter` | 选中当前档 |

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number \| string` | `undefined` | 受控值（`v-model`）；不传则为非受控（初始 0） |
| `length` | `number \| string` | `5` | 档位数（星数） |
| `color` | `string` | — | 空档颜色：语义色名或 CSS 颜色 |
| `activeColor` | `string` | — | 填充档颜色；不传则与 `color` 相同 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 密度（档位间距） |
| `size` | `'x-small' \| 'small' \| 'default' \| 'large' \| 'x-large' \| number \| string` | `'default'` | 图标尺寸（数字按 px） |
| `halfIncrements` | `boolean` | `false` | 半星档位 |
| `hover` | `boolean` | `false` | 悬停预览 |
| `clearable` | `boolean` | `false` | 再次点击当前分值归零 |
| `readonly` | `boolean` | `false` | 只读 |
| `disabled` | `boolean` | `false` | 禁用 |
| `name` | `string` | — | 表单字段名；传入后渲染隐藏 radio 参与原生表单提交 |
| `itemLabels` | `string[]` | — | 每颗星的说明文字 |
| `itemLabelPosition` | `'top' \| 'bottom'` | `'top'` | 说明文字位置 |
| `emptyIcon` | `string` | `'tabler-star'` | 空档图标（Iconify 名） |
| `fullIcon` | `string` | `'tabler-star-filled'` | 填充档图标（Iconify 名） |
| `itemAriaLabel` | `string` | locale | 每档的可访问名称模板（`{0}`=分值，`{1}`=总档数） |

原生事件与 `aria-*` 等属性通过 attrs 透传到根元素。

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: number \| string` | 选中分值变化时触发 |

### Slots

| 插槽 | 说明 |
| --- | --- |
| `item` | 自定义每一档的内容；作用域：`{ isFilled: boolean; isHovered: boolean; icon: string; color?: string; props: object; value: number; index: number; rating: number }` |
| `item-label` | 自定义说明文字；作用域：`{ value: number; index: number; label?: string }` |

`item` 插槽作用域里的 `icon` / `color` 是皮肤按当前状态算好的结果（填充档用 `fullIcon` + `activeColor`，空档用 `emptyIcon` + `color`），`props` 是可直接展开到图标组件上的属性包。

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 根元素 `.vt-rating` | `data-density`、`data-color`、`data-hover` | 外观主题 |
| 根元素 `data-vt-part="rating-root"` | `data-state` 相关钩子由子项承载 | — |
| 分组 `data-vt-part="rating-root"` | `data-readonly`、`data-disabled`、`data-half-increments` | 状态自描述 |
| 每颗星 `data-vt-part="rating-wrapper"` | — | 单颗星的容器（说明文字 + 星体） |
| 星体 `data-vt-part="rating-item"` | — | 一颗星的定位上下文（半星档在此叠放） |
| 每一档 `data-vt-part="rating-button"` | `data-state`、`data-value`、`data-half`、`data-disabled` | 档位状态；`data-half` 表示左半档 |

默认皮肤类名：`.vt-rating`；内部部件通过 `data-vt-part` 定位。

### 无头组件

**RatingRoot**（`@vuetique/core`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `number \| string` | `undefined` | 受控值；不传时为非受控 |
| `defaultValue` | `number` | `0` | 非受控初始值 |
| `length` | `number \| string` | `5` | 档位数 |
| `halfIncrements` | `boolean` | `false` | 半星档位 |
| `hover` | `boolean` | `false` | 悬停预览 |
| `clearable` | `boolean` | `false` | 再次点击当前分值归零 |
| `readonly` | `boolean` | `false` | 只读 |
| `disabled` | `boolean` | `false` | 禁用 |
| `name` | `string` | — | 表单字段名（隐藏 radio 参与提交） |
| `itemAriaLabel` | `string` | locale | 每档的可访问名称模板 |
| `itemLabels` | `string[]` | — | 每颗星的说明文字 |
| `itemLabelPosition` | `'top' \| 'bottom'` | `'top'` | 说明文字位置 |
| `as` | `string` | `'div'` | 渲染的标签名 |

事件：`update:modelValue(value: number | string)`。

插槽 `item` 作用域：`{ isFilled: boolean; isHovered: boolean; isHovering: boolean; value: number; index: number; rating: number }`；插槽 `item-label` 作用域：`{ value: number; index: number; label?: string }`。

输出属性：`role="radiogroup"`、`aria-label`、`aria-readonly`、`aria-disabled`、`data-vt-part="rating-root"`、`data-readonly`、`data-disabled`、`data-half-increments`。

RatingRoot 不支持 `asChild`：评分是「组 → 星 → 档」的多层固定结构，把属性合并到外部元素上会丢掉其余星。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Checkbox 复选框](/components/checkbox)
- [RadioGroup 单选组](/components/radiogroup)
- [Icon 图标](/components/icon)
- [设计令牌](/guide/tokens)
