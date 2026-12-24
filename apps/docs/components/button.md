# Btn 按钮

按钮用来触发一个动作或跳转。可以通过 `color`、`variant`、`size`、`icon`、`loading` 等属性组合出不同样式。

## 基础示例

<Demo src="button/colors" title="Colors">

`color` 属性用来改变按钮的背景颜色。

</Demo>

<Demo src="button/outlined" title="Outlined">

`outlined` 变体用来创建描边按钮。

</Demo>

<Demo src="button/flat" title="Flat">

`flat` 按钮保留背景色，但没有阴影。

</Demo>

<Demo src="button/rounded" title="Rounded">

使用圆角工具类控制按钮的圆角大小。

</Demo>

<Demo src="button/text" title="Text">

`text` 变体用于创建文本按钮：没有背景，也没有阴影。

</Demo>

<Demo src="button/plain" title="Plain">

`plain` 变体用于创建朴素按钮：默认透明度更低，悬停或聚焦时恢复。

</Demo>

<Demo src="button/tonal" title="Tonal">

`tonal` 变体用于创建浅色背景按钮。

</Demo>

<Demo src="button/icon" title="Icon">

按钮内部可以放图标来强调动作。

</Demo>

<Demo src="button/icon-only" title="Icon Only">

使用图标属性或 `VtIcon` 可以创建只有图标的按钮。

</Demo>

<Demo src="button/sizing" title="Sizing">

按钮提供多种尺寸，适配不同场景。

</Demo>

<Demo src="button/block" title="Block">

`block` 属性可以让按钮撑满可用宽度。

</Demo>

<Demo src="button/loaders" title="Loaders">

使用 `loading` 属性可以提示用户操作正在处理中。默认显示进度环，也可以通过插槽自定义。

</Demo>

<Demo src="button/router" title="Router">

使用 `to` 属性可以创建支持路由跳转的按钮。

</Demo>

<Demo src="button/link" title="Link">

标记组件为链接；使用 `href` 或 `to` 时会自动生效。

</Demo>

<Demo src="button/group" title="Group">

用 `VtBtnToggle` 包裹按钮可以创建按钮组，并通过 `divided` 属性在按钮之间添加分隔线。

</Demo>

## 无障碍

- 普通按钮渲染为原生 `<button type="button">`，可用 Enter / Space 触发；可通过 `type="submit"` 参与表单提交。
- 仅图标按钮必须提供可访问名称，例如 `aria-label="搜索"`。
- 加载中的按钮会设置 `aria-busy`、`disabled` 且移出 Tab 顺序，避免重复点击。
- 按钮组内每个按钮会自动维护 `aria-pressed`；按钮组容器提供 `role="group"`。

## API

### VtBtn 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `elevated \| flat \| tonal \| outlined \| text \| plain` | `elevated` | 按钮外观变体；在按钮组内默认继承分组的 `variant` |
| `color` | `string` | `primary` | 语义色（`primary` / `secondary` / `success` / `info` / `warning` / `danger` / `error` / `default` 等）或任意 CSS 颜色，如 `#3B5998` |
| `size` | `x-small \| small \| default \| large \| x-large \| number \| string` | `default` | 预设尺寸；传数字或带单位字符串时按自定义宽高处理 |
| `density` | `default \| comfortable \| compact` | `default` | 按钮内边距密度 |
| `icon` | `boolean \| string` | `false` | `true` 为圆形图标按钮；字符串会渲染对应的 Iconify 图标并进入图标按钮模式 |
| `prependIcon` | `string` | — | 在文字左侧显示 Iconify 图标 |
| `appendIcon` | `string` | — | 在文字右侧显示 Iconify 图标 |
| `block` | `boolean` | `false` | 撑满父容器可用宽度 |
| `to` | `string \| Record<string, unknown>` | — | 路由目标；存在 RouterLink 时渲染为 `<a>` 并走客户端导航 |
| `href` | `string` | — | 普通链接地址；与 `to` 同时存在时以 `to` 为准 |
| `loading` | `boolean` | `false` | 加载状态；显示 loader 并阻止点击 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `type` | `button \| submit \| reset` | `button` | 原生按钮类型（渲染为链接时不生效） |
| `value` | `unknown` | — | 按钮组内的值；未传时以索引兜底 |
| `active` | `boolean` | — | 手动指定选中态；不传时由分组选中态决定 |
| `baseColor` | `string` | — | 未选中（或选中但未传 `color`）时的颜色 |
| `flat` | `boolean` | `false` | 去掉阴影；按钮组内默认启用 |
| `text` | `string \| number` | — | 按钮文本；未提供默认插槽时使用 |
| `rounded` | `boolean \| string \| number` | — | 显式圆角：`true` 为 36px，图标按钮为 6px，字符串为自定义半径 |
| `height` / `width` / `minHeight` / `maxHeight` / `minWidth` / `maxWidth` | `string \| number` | — | 显式尺寸；数字按 px 处理 |

除以上属性外，`class`、`style`、`id`、`aria-*`、`data-*` 等原生属性会透传到根元素。

### VtBtn 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `MouseEvent` | 原生点击事件；禁用时不触发，加载中会阻止默认行为与按钮组切换 |

### VtBtn 插槽

| 插槽 | 说明 |
| --- | --- |
| `default` | 按钮主体内容，可以放文字、图标或任意内容 |
| `prepend` | 内容左侧区域，与 `prependIcon` 二选一 |
| `append` | 内容右侧区域，与 `appendIcon` 二选一 |
| `loader` | 自定义加载态内容，覆盖默认的进度环 |

## 常见问题

### `variant` 应该怎么选？

主操作使用默认的 `elevated` 或 `flat`；需要弱化视觉时用 `tonal` / `outlined`；只作为次要操作时用 `text` / `plain`。同一区域的主次操作保持 1 个主按钮即可。

### 为什么我的自定义颜色没有生效？

`color` 支持任意 CSS 颜色，但透明色或无法解析的颜色会回落到正文色。需要保证颜色值合法，例如 `#3B5998` 或 `rgb(59 89 152)`。

### `to` 和 `href` 有什么区别？

`href` 用于外部链接；`to` 用于应用内路由，存在 RouterLink 时会走客户端导航。两者同时传入时以 `to` 为准。文档站内没有注册命名路由，Router 示例中的 `{ name: components-alert }` 仅作 API 演示。

### 按钮点击后没有反应？

检查是否传入了 `loading` 或 `disabled`：这两种状态都会阻止点击。另外，渲染为链接时原生的 `type="submit"` 不生效，提交表单请使用普通按钮。

### 仅图标按钮需要做什么无障碍处理？

仅图标按钮没有可见文字，必须通过 `aria-label` 提供可访问名称；图标本身是装饰性的，不需要重复朗读。

## 另请参阅

- [VtBtnToggle 按钮组](/components/btn-toggle)
- [Icon 图标](/components/icon)
- [设计令牌](/guide/tokens)
- [主题定制](/guide/theming)
