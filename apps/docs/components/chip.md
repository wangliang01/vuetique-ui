# Chip 标签

用于以紧凑形式展示标签、分类或可交互的选择项。

## 基础示例

<Demo src="chip/color" title="Color">

使用 `color` 属性设置标签的背景色或边框色。

</Demo>

<Demo src="chip/elevated" title="Elevated">

使用 `variant="elevated"` 为标签添加阴影。

</Demo>

<Demo src="chip/outlined" title="Outlined">

使用 `variant="outlined"` 创建描边标签。

</Demo>

<Demo src="chip/rounded" title="Rounded">

使用 `rounded` 属性控制标签圆角。

</Demo>

<Demo src="chip/closable" title="Closable">

添加 `closable` 属性后可在标签末尾显示关闭按钮。

</Demo>

<Demo src="chip/with-icon" title="With Icon">

通过图标插槽或 `prependIcon` 在标签内加入图标。

</Demo>

<Demo src="chip/with-avatar" title="With Avatar">

在标签左侧放入头像，适用于人员标签。

</Demo>

<Demo src="chip/sizes" title="Sizes">

`size` 属性提供多种预设尺寸。

</Demo>

<Demo src="chip/in-selects" title="In Selects">

标签可与选择器组合，在输入框中显示已选项。

</Demo>

<Demo src="chip/expandable" title="Expandable">

支持展开/收起内容，适合展示较长文本。

</Demo>

## 无障碍

- 关闭按钮是原生 `<button type="button">`，带 `aria-label="关闭"`，内部图标为装饰性（`aria-hidden="true"`）；禁用时使用原生 `disabled`。
- 可点击态（绑定了 `@click`）输出 `tabindex="0"`，Enter / Space 触发 `click` 并阻止默认行为；与 Vuetify 一致不添加 `role`，避免与内部关闭按钮形成嵌套交互。关闭按钮上的键盘事件不会冒泡触发根元素点击。
- 禁用时不输出 `tabindex`，不响应点击与键盘；绑定 `@click` 时输出 `aria-disabled="true"`。
- 默认 tonal 无 color 的 8% 叠层与语义色文字用于状态标识，属于非正文内容；如需更高对比度可改用 `elevated` / `flat` 实底或自定义颜色。

## API

### VtChip

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `color` | `string` | — | 语义色名或任意 CSS 颜色 |
| `variant` | `'elevated' \| 'flat' \| 'tonal' \| 'outlined' \| 'text' \| 'plain'` | `'tonal'` | 视觉变体 |
| `size` | `'x-small' \| 'small' \| 'default' \| 'large' \| 'x-large' \| number \| string` | `'default'` | 尺寸档位或自定义宽高 |
| `label` | `boolean` | `true` | 直角标签圆角（6px）；默认主题默认值 默认开启，`false` 为胶囊 |
| `closable` | `boolean` | `false` | 显示关闭按钮 |
| `prepend-icon` | `string` | — | 前置 Iconify 图标名 |
| `append-icon` | `string` | — | 后置 Iconify 图标名 |
| `disabled` | `boolean` | `false` | 禁用交互与键盘聚焦 |
| `modelValue` | `boolean` | `true` | 是否显示（`v-model`）；点击关闭按钮后置为 `false` |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `MouseEvent \| KeyboardEvent` | 点击或按 Enter / Space（可点击态） |
| `click:close` | `MouseEvent` | 点击关闭按钮；禁用时不触发 |
| `update:modelValue` | `boolean` | 关闭按钮点击后触发 `false` |

| 插槽 | 说明 |
| --- | --- |
| `default` | 标签内容 |
| `prepend` / `append` | 替换前置 / 后置图标 |
| `close` | 替换关闭按钮内的图标 |

其他属性（`class`、`style`、`aria-*`、`data-*` 与事件监听）透传到根元素；外部 `style` 与内部尺寸 / 颜色变量合并。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-chip` | `data-vt-part="chip"`、`data-variant`、`data-color`（仅语义色）、`data-size`、`data-label`、`data-clickable`、`data-disabled`（存在即生效）；`tabindex="0"`（可点击时）、`aria-disabled="true"`（禁用且绑定了点击时） |
| 叠层 | `.vt-chip__overlay` | 仅可点击时渲染，悬停 6% / 聚焦 10% 叠层 |
| 底叠层 | `.vt-chip__underlay` | 始终渲染，`tonal` 变体使用（8% / 16%） |
| 前置 / 后置 | `.vt-chip__prepend` / `.vt-chip__append` | 存在图标或插槽时渲染；图标类名 `.vt-chip__icon` |
| 内容 | `.vt-chip__content` | 默认插槽；内部 `VtIcon` 固定 20px（默认主题覆盖） |
| 关闭按钮 | `.vt-chip__close` | `data-vt-part="chip-close"`、`type="button"`、`aria-label="关闭"`、禁用时原生 `disabled` |

## 进阶说明

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 字重 / 行高 | 500 / 20px | 默认主题`$chip-font-weight: 500`、`_chip.scss` |
| 圆角 | 非 label 9999px；label 6px；small / x-small label 4px | Vuetify 胶囊 + 默认主题`$chip-label-border-radius: 0.375rem` |
| 尺寸 | 见上方尺寸表 | Vuetify `chip-sizes` + 管理后台模板 small / x-small 覆写 |
| 默认文字色 | `on-surface` 90% | 默认主题`high-emphasis-opacity: 0.9` |
| 无 color 叠层 | 8% `currentColor` | 默认主题`--v-activated-opacity: 0.08` |
| 有 color 叠层 | 16% 语义色 / 自定义色 | Vuetify `activated-opacity: 0.16` |
| 悬停 / 聚焦叠层 | 6% / 10% | 默认主题`hover-opacity` / `focus-opacity` |
| 关闭按钮 | 20px（small / x-small 16px）、`margin-inline: 4px -6px`、图标 70% 不透明 | 默认主题`$chip-close-size: 1.25rem`、`_chip.scss` |
| 图标尺寸 | `1.5em × (18/21)` ≈ 1.2857em；内容区插槽图标 20px | Vuetify `$chip-icon-size-multiplier`、默认主题`_chip.scss` |
| 禁用 | `opacity: 0.3`、`pointer-events: none` | Vuetify `$chip-disabled-opacity` |

### 未实现的 Vuetify 属性

`VtChip` 只覆盖票据与 管理后台模板实际用到的子集，以下 `VChip` 属性 / 能力未实现：

- `pill`、`density`、`elevation`、`border`、`rounded`、`theme`、`tag`
- `prepend-avatar` / `append-avatar`（头像），`text` 便利属性
- `close-icon` / `close-label`（关闭图标固定为 `defaultIcons.close`，`aria-label` 固定为「关闭」）
- `filter` / `filter-icon`、`VChipGroup` 分组（`group:selected`、`value`、`selected-class`）
- `link` / `to` / `href` / `active-class` / `replace` / `exact`（路由链接与 `<a>` 渲染）
- `draggable`、`ripple`、`modelValue` 之外的激活态样式

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Icon 图标](/components/icon)
- [Card 卡片](/components/card)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
