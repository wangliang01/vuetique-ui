# Tooltip 悬浮提示

鼠标悬停或聚焦时展示简短的补充说明。

## 基础示例

<Demo src="tooltip/location" title="Location">

使用 `location` 设置提示出现的位置。

</Demo>

<Demo src="tooltip/events" title="Events">

通过事件控制提示的显示与隐藏。

</Demo>

<Demo src="tooltip/delay-on-hover" title="Delay On Hover">

配置悬停后延迟显示提示。

</Demo>

<Demo src="tooltip/v-model-support" title="V-Model Support">

使用 `v-model` 手动控制提示显隐。

</Demo>

<Demo src="tooltip/transition" title="Transition">

自定义提示的过渡动画。

</Demo>

<Demo src="tooltip/tooltip-on-various-elements" title="Tooltip on Various Elements">

在按钮、图标、文字等多种元素上使用提示。

</Demo>

## 无障碍

- 浮层元素为 `role="tooltip"`，`id` 与触发元素的 `aria-describedby` 关联；只在展开期间输出 `aria-describedby`，避免指向不存在的节点。
- 键盘聚焦触发（`:focus-visible`）时会随 focus 展开，失焦关闭。
- `Escape` 关闭已展开的提示；外部 `pointerdown` 也会关闭（复用 `useDismissableLayer` 浮层层栈，嵌套浮层只关最上层）。
- 提示内容 `pointer-events: none`，不承载交互；如需交互式内容请使用菜单或对话框。
- `activator="parent"` 绑定到非交互元素时，请确保该元素本身可聚焦（如 `<button>`），否则键盘用户无法触发。

### 键盘交互

| 按键 | 行为 |
| --- | --- |
| `Tab` 聚焦触发元素 | 展开（当 `openOnFocus` 生效且聚焦可见时） |
| `Tab` 离开 / `blur` | 延迟后关闭 |
| `Escape` | 关闭已展开的提示 |

## API

### VtTooltip

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `undefined` | 受控展开状态（`v-model`）；不传时为非受控 |
| `defaultOpen` | `boolean` | `false` | 非受控初始展开状态 |
| `activator` | `string` | — | `'parent'` 绑定到父元素；其它字符串按 CSS 选择器查找触发元素 |
| `location` | `TooltipLocation` | `'top'` | 弹出方向（Vuetify 的 `start` / `end` 为逻辑方向，RTL 互换） |
| `offset` | `number \| string` | `10` | 与触发元素的间距（px） |
| `openDelay` | `number \| string` | `0` | 展开前的延迟（ms） |
| `closeDelay` | `number \| string` | `0` | 关闭前的延迟（ms） |
| `openOnHover` | `boolean` | `true` | 悬停触发 |
| `openOnFocus` | `boolean` | 跟随 `openOnHover` | 聚焦触发 |
| `openOnClick` | `boolean` | 仅当 hover / focus 都关闭时为 `true` | 点击切换展开 |
| `scrollStrategy` | `'reposition' \| 'close'` | `'reposition'` | 滚动时重新定位或关闭 |
| `transition` | `TooltipTransition` | 进场 scale、离场 fade | 过渡名（`fade-transition` / `scale-transition` / `scroll-x-transition` / `scroll-y-transition`），`false` 关闭过渡 |
| `text` | `string` | — | 提示文案（插槽为空时使用） |
| `id` | `string` | 自动生成 | 提示内容元素 id（`aria-describedby` 的目标） |

其它属性（`class`、`style`、`data-*` 等）透传到提示内容元素（`role="tooltip"` 的 `.vt-tooltip`）。

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `default` | — | 提示内容 |
| `content` | — | 提示内容（优先于默认插槽） |
| `activator` | `{ props: Record<string, unknown>; isActive: boolean }` | 自定义触发元素，`props` 含事件、`aria-describedby` 与 `ref`，用 `v-bind="props"` 绑定 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: boolean` | 展开 / 关闭时触发（受控模式下通知外部） |

| 类型 | 定义 |
| --- | --- |
| `TooltipLocation` | `'top' \| 'bottom' \| 'start' \| 'end' \| 'left' \| 'right'`，以及方向 + `start \| center \| end` 组合 |
| `TooltipTransition` | `false \| 'fade-transition' \| 'scale-transition' \| 'scroll-x-transition' \| 'scroll-y-transition'` |

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 提示内容 | `.vt-tooltip` | `role="tooltip"`、`data-vt-part="tooltip"`、`data-state="open"`、`data-side`（`top` / `bottom` / `left` / `right`，翻转后的实际方向）、`data-align`（`start` / `center` / `end`）、`id`（与触发器 `aria-describedby` 关联）；仅展开（含离场过渡）时存在于 `body` |
| 父元素锚点 | `.vt-tooltip-anchor` | `activator="parent"` / 选择器时渲染的隐藏 `<span>`，只用于定位父元素，不参与布局（`display: none`） |
| 触发元素 | — | 展开期间带 `aria-describedby="<内容 id>"`；`#activator` 插槽作用域 `isActive` 反映展开状态 |

默认皮肤类名：`.vt-tooltip`、`.vt-tooltip-anchor`。过渡类名复用 `transitions.css` 的 `.vt-scale-transition` / `.vt-fade-transition` / `.vt-scroll-x-transition` / `.vt-scroll-y-transition`，并由 `tooltip.css` 覆盖为 Vuetify `VTooltip` 的时长（进场 150ms / 离场 75ms）。

## 进阶说明

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 背景色 | 亮色 `#2F2B3D`（`--vt-color-tooltip`）/ 暗色 `#F7F4FF` | 默认主题`theme.js` `variables.tooltip-background` |
| 文字色 | 亮色 `#FFFFFF` / 暗色 `#2F3349`（`--vt-color-on-tooltip`） | 默认主题`$tooltip-text-color: rgb(var(--v-theme-surface))` |
| 字号 / 字重 / 行高 | `0.8125rem` / `500` / `1.6` | 默认主题`$tooltip-font-size: 0.8125rem`、`_tooltip.scss` |
| 内边距 | `5px 12px` | 默认主题`$tooltip-padding: 5px 12px` |
| 圆角 | `4px`（`--vt-radius-sm`） | 默认主题`$tooltip-border-radius: 0.25rem` |
| 定位 | `position: absolute`，`left` / `top` 由 Floating UI 计算（不用 `transform`，腾给过渡） | — |
| 过渡时长 | 进场 150ms `cubic-bezier(0, 0, 0.2, 1)`；离场 75ms `cubic-bezier(0.4, 0, 1, 1)` | Vuetify `VTooltip.css` |
| 其它 | `pointer-events: none`、`overflow-wrap: break-word`、`z-index: 1000` | Vuetify `VTooltip.css` |

### 未实现的 Vuetify 属性

`VtTooltip` 只覆盖票据与 管理后台模板实际用到的子集，以下 `VTooltip` / `VOverlay` 属性与能力未实现：

- `origin`（弹出来源，固定为与 `location` 相对的方向）、`offset` 的数组 / 两值字符串写法
- `content-class` / `content-props`、`activator-props`、`target="cursor"`、组件引用 / 元素形式的 `activator`（支持 `'parent'` 与 CSS 选择器）
- `attach` / `contained` / `absolute` / `scrim` / `persistent` / `eager` / `lazy`：浮层始终传送到 `body` 或 `ConfigProvider.portalContainer`，无遮罩，非持久化（点击外部与 `Escape` 会关闭）
- `z-index` 属性（固定 `z-index: 1000`）、`min-width` / `max-width` 等尺寸属性
- `theme`、`disabled`、`open-on-hover` 的移动端触控区分、`click:outside` / `after-enter` / `after-leave` 事件
- `transition="scroll-x-reverse-transition"` 等其它过渡名（未知名称回退 `fade-transition`）

### 无头内核：useTooltip

`@vuetique/core` 导出 `useTooltip`，不带任何样式与 Vuetify 词汇，可供其它浮层 / 皮肤复用：

```ts
import { useTooltip } from '@vuetique/core'

const tip = useTooltip({
  open: () => props.modelValue,
  openDelay: 0,
  closeDelay: 0,
  openOnHover: true,
  placement: 'top',
  offset: 10,
  onOpenChange: (open) => emit('update:modelValue', open)
})
```

返回：`isOpen`、`contentId`、`triggerEl`、`contentEl`、`triggerProps`（事件 + `aria-describedby` + `ref`，直接 `v-bind`）、`floatingStyles`、`side`、`align`、`bindElement(el)`（绑定外部元素）、`open()`、`close()`。

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` 或其 getter | `undefined` | 受控展开状态 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `openDelay` / `closeDelay` | `number \| string` 或 getter | `0` | 展开 / 关闭延迟（ms） |
| `openOnHover` / `openOnFocus` / `openOnClick` | `boolean` 或 getter | `true` / 跟随 hover / 仅 hover 与 focus 都关闭时 | 触发方式 |
| `id` | `string` 或 getter | 自动生成 | 内容元素 id |
| `placement` | Floating UI `Placement` | `'top'` | 首选弹出位置 |
| `offset` | `number \| string` | `10` | 与触发元素间距（px） |
| `onOpenChange` | `(open: boolean) => void` | — | 状态变化回调 |

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [ConfigProvider 全局配置](/components/config-provider)：浮层容器
- [Transitions 过渡](/components/transitions)：过渡类与时长
- [设计令牌](/guide/tokens)：浮层表面与阴影
- [实现原理](/guide/internals)：浮层定位与关闭层
