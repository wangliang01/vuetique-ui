# Dialog 对话框

用于在页面浮层中展示重要信息、表单或确认操作。

## 基础示例

<Demo src="dialog/basic" title="Basic">

基础对话框示例，点击按钮打开。

</Demo>

<Demo src="dialog/persistent" title="Persistent">

启用 `persistent` 后，点击遮罩或按 Esc 不会关闭对话框。

</Demo>

<Demo src="dialog/scrollable" title="Scrollable">

内容超出高度时，对话框主体可独立滚动。

</Demo>

<Demo src="dialog/loader" title="Loader">

在对话框中加入加载状态，避免重复提交。

</Demo>

<Demo src="dialog/nesting" title="Nesting">

在对话框内再次打开对话框，支持多层嵌套。

</Demo>

<Demo src="dialog/overflowed" title="Overflowed">

内容过长时展示滚动与布局处理。

</Demo>

<Demo src="dialog/fullscreen" title="Fullscreen">

使用 `fullscreen` 让对话框铺满整个视口。

</Demo>

<Demo src="dialog/form" title="Form">

在对话框中放置表单并处理提交操作。

</Demo>

## 无障碍

- 内容元素：`role="dialog"`、`aria-modal="true"`、`tabindex="-1"`；非 prop 属性（含 `aria-label` / `aria-labelledby`）落在它上面
- 打开时锁定页面滚动（`html.vt-dialog-scroll-locked`），关闭时恢复
- `retain-focus`（默认 `true`）把 `Tab` / `Shift+Tab` 圈在对话框内；打开后焦点落到内容元素，关闭后归还给打开前的元素
- `Esc` / 点外关闭，多层浮层叠加时只关闭最上层；`persistent` 时不关闭
- 遮罩颜色与不透明度走 `--vt-color-overlay-scrim` / `--vt-color-overlay-scrim-opacity` 令牌（亮色 `0.5`、暗色 `0.6`）

### 键盘交互

| 按键 | 行为 |
| --- | --- |
| `Escape` | 关闭（`persistent` 时晃动提示） |
| `Tab` / `Shift+Tab` | 在对话框内可聚焦元素间循环（`retain-focus`） |
| 点击遮罩 | 关闭（`persistent` 时晃动提示） |

## API

### VtDialog

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `undefined` | 受控开关（`v-model`）；不传时为非受控 |
| `defaultOpen` | `boolean` | `false` | 非受控初始状态 |
| `scrim` | `boolean \| string` | `true` | 遮罩；`false` 不渲染，字符串作为遮罩颜色 |
| `persistent` | `boolean` | `false` | 点遮罩 / `Esc` 不关闭，改为晃动提示 |
| `scrollable` | `boolean` | `false` | 内容超高时由卡片正文区滚动 |
| `fullscreen` | `boolean` | `false` | 全屏铺满 |
| `retainFocus` | `boolean` | `true` | 打开时把焦点圈在对话框内，关闭后归还 |
| `transition` | `string` | `'vt-dialog-transition'` | Vue `<Transition>` 的 `name`；自底部滑入用 `'vt-dialog-bottom-transition'` |
| `contentClass` | `string` | — | 追加到内容元素的类名 |
| `width` | `number \| string` | — | 内容宽度（数字按 px） |
| `maxWidth` | `number \| string` | — | 内容最大宽度 |
| `minWidth` | `number \| string` | — | 内容最小宽度 |
| `minHeight` | `number \| string` | — | 内容最小高度 |
| `zIndex` | `number \| string` | `2400` | 层级（对齐 Vuetify `VDialog`） |

### 事件

| 事件 | 载荷 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 开关变化（受控 / 非受控都会触发） |
| `click:outside` | `Event` | 点在对话框之外（`persistent` 时也触发，但不关闭） |
| `after-enter` | — | 入场过渡结束 |
| `after-leave` | — | 离场过渡结束 |

### 插槽

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `default` | — | 对话框内容 |
| `activator` | `{ props, isActive }` | 触发器；`props` 含点击切换与 aria 属性 |

### 暴露

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `contentEl` | `Ref<HTMLElement \| null>` | 内容元素 |
| `toggle` | `() => void` | 切换开关 |

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [快速上手](/guide/getting-started)
- [主题定制](/guide/theming)
- [组件总览](/components/)
