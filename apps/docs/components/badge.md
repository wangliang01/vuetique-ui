# Badge 徽标

用于在元素角落展示数字、状态或提示信息。

## 基础示例

<Demo src="badge/style" title="Style">

可使用 `bordered`、`dot`、`inline`、`rounded` 等属性设置徽标样式。

</Demo>

<Demo src="badge/color" title="Color">

使用 `color` 属性创建不同背景色的徽标。

</Demo>

<Demo src="badge/position" title="Position">

使用 `location` 属性改变徽标位置，可选 `top-end`、`bottom-end`、`bottom-start`、`top-start`。

</Demo>

<Demo src="badge/icon" title="Icon">

使用 `icon` 属性或插槽渲染图标。

</Demo>

<Demo src="badge/avatar-status" title="Avatar Status">

徽标可以与头像组合表示在线状态。

</Demo>

<Demo src="badge/dynamic-notifications" title="Dynamic notifications">

徽标可结合动态内容实现通知系统。

</Demo>

<Demo src="badge/show-on-hover" title="Show on hover">

通过可见性控制实现悬停时显示徽标等效果。

</Demo>

<Demo src="badge/tabs" title="Tabs">

徽标可以帮助以多种方式向用户传递信息。

</Demo>

<Demo src="badge/maximum-value" title="Maximum Value">

使用 `max` 属性限制徽标数字的上限。

</Demo>

<Demo src="badge/tonal" title="Tonal">

使用 `badge-tonal` 类启用柔和风格徽标。

</Demo>

## 无障碍

- 徽标 `.vt-badge__badge` 默认输出 `role="status"`、`aria-live="polite"`、`aria-atomic="true"` 与 `aria-label="Badge"`（与 Vuetify 默认文案一致），可被读屏作为实时状态区域感知。
- 与 Vuetify 一致，传入的 `aria-label`、`aria-live`、`aria-atomic`、`role`、`title` 会落到徽标上（例如 `aria-label="未读消息"` 覆盖默认名称）；其余属性（`class`、`style`、`data-*`、事件等）落在根元素。
- 默认插槽里的锚点内容（按钮、图标等）保持自身语义；徽标不会接管焦点或键盘交互。
- `dot` 徽标没有文本内容，但仍有默认 `aria-label`；需要明确含义时请传 `aria-label`。

## API

### VtBadge

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `content` | `number \| string` | — | 徽标内容；文本与数字，数字 `0` 正常显示 |
| `color` | `string` | `'primary'` | 语义色名（`primary` / `secondary` / `success` / `info` / `warning` / `danger` / `error`）或任意 CSS 颜色 |
| `dot` | `boolean` | `false` | 圆点模式：隐藏内容与图标，只显示 8px 圆点 |
| `inline` | `boolean` | `false` | 行内模式：徽标回到行内，忽略 `location` 与偏移 |
| `location` | `string` | `'top end'` | 位置锚点：`side align`（如 `bottom right`、`start center`）或单轴（`top`） |
| `offset` | `[number \| string, number \| string]` | — | 偏移便捷写法 `[x, y]`，分别对应 `offsetX` / `offsetY`；显式属性优先 |
| `offsetX` | `number \| string` | — | 水平偏移（px）：数字或数字字符串，叠加在基准偏移上 |
| `offsetY` | `number \| string` | — | 垂直偏移（px）：数字或数字字符串，叠加在基准偏移上 |
| `bordered` | `boolean` | `false` | 添加 2px surface 色描边 |
| `icon` | `string` | — | 徽标图标（Iconify 名称，经 `VtIcon` 渲染）；优先于 `content` |

| 插槽 | 说明 |
| --- | --- |
| `default` | 锚点内容，渲染在 `.vt-badge__wrapper` 内、徽标之前 |
| `badge` | 替换徽标内容；优先级低于 `dot`、高于 `icon` 与 `content` |

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-badge` | `data-vt-part="badge"`、`data-color`（仅语义色）、`data-dot`、`data-inline`、`data-bordered`（存在即生效） |
| 包裹层 | `.vt-badge__wrapper` | `data-vt-part="badge-wrapper"` |
| 徽标 | `.vt-badge__badge` | `data-vt-part="badge-indicator"`、`role="status"`、`aria-live="polite"`、`aria-atomic="true"`、`aria-label`；位置 / 偏移与自定义颜色写入内联样式 |

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 根元素 | `display: inline-block`、`line-height: 1` | Vuetify `VBadge` |
| 徽标尺寸 | `height: 1.5rem`、`min-width: 24px`、`padding: 4px 6px` | 默认主题`$badge-height` / `$badge-min-width` |
| 徽标排版 | `font-size: var(--vt-font-size-sm)`（0.8125rem）、`font-weight: var(--vt-font-weight-medium)`（500） | 默认主题`$badge-font-size` |
| 圆角 | `12px` | 默认主题`$badge-border-radius` |
| 圆点 | `8px × 8px`、`padding: 0`、`border-radius: 4.5px` | 默认主题`$badge-dot-height` / `$badge-dot-width` |
| 描边 | `2px solid var(--vt-color-surface)`；`dot` 缩放 1.5、非 `dot` 缩放 1.05 | 默认主题`$badge-border-color` / `_badge.scss` |
| 徽标内图标 | `font-size: var(--vt-font-size-md)`（0.9375rem）、`margin: 0 -2px`、`color: inherit` | 默认主题`_badge.scss` |
| 过渡 | `0.225s cubic-bezier(0.4, 0, 0.2, 1)` | Vuetify `$badge-transition` |
| 默认兜底色 | `--vt-color-surface-muted` / `--vt-color-text` | 无有效 `color` 时的中性兜底 |

### 与 Vuetify VBadge 的差异

- 修饰类改为 `data-*` 钩子：`v-badge--dot` → `data-dot`，`v-badge--inline` → `data-inline`，`v-badge--bordered` → `data-bordered`。
- 未实现以下 Vuetify 属性：`floating`、`max`、`modelValue`（显示 / 隐藏与过渡）、`transition`、`rounded`、`textColor`、`label`、`tag`、`theme`；需要覆盖名称时直接传 `aria-label`，需要改圆角 / 尺寸时可用外部 `class` 覆盖。
- 默认 `color` 直接内置为 `primary`（对应 默认主题`defaults.js`），组件不依赖 Vuetify 的全局 defaults 注册机制。
- `location` 的 `start` / `end` 固定按 LTR 映射为 `left` / `right`，未接入 RTL 语言环境。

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
