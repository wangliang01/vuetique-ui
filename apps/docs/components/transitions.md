# Transitions 过渡

过渡组件给显示和隐藏加上动画，比如展开、淡入、滑动和缩放。

## 何时使用

- **折叠或展开内容**：面板、抽屉、手风琴展开时更自然。
- **弹窗淡入淡出**：提示、对话框、状态图标切换。
- **列表或页面切换**：需要滑动、缩放过渡时。

## 安装

```ts
import {
  VtExpandTransition,
  VtFadeTransition,
  VtSlideXReverseTransition,
  VtScaleTransition
} from '@vuetique/ui'
```

## 基础用法

<Demo src="transitions/expand" title="高度展开 / 收起">

`VtExpandTransition` 用 JS 钩子测量内容高度：入场先从 0 过渡到实际高度，离场反向收到 0；内容高度未知时也能正确动画。

默认插槽放一个由 `v-if` / `v-show` / `:key` 控制的元素或组件；过渡组件本身不渲染额外包裹元素：

</Demo>

## 常见场景

### 淡入淡出

<Demo src="transitions/fade" title="淡入淡出">

`VtFadeTransition` 只过渡 `opacity`，适合提示条、加载态替换等不改变布局的内容。

</Demo>

### 横向滑入（反向）

<Demo src="transitions/slide-x-reverse" title="slide-x-reverse 与 mode=out-in">

`VtSlideXReverseTransition` 从右侧 15px 处滑入（`translateX(15px)`），离场滑回右侧并淡出。配合 `mode="out-in"` 与 `:key` 可做状态图标 / 徽章的替换，与 默认主题的 autocomplete 编辑态用法一致。

</Demo>

### 缩放

<Demo src="transitions/scale" title="缩放与 transform-origin">

`VtScaleTransition` 从 `scale(0)` 放大入场，离场在 100ms 内淡出；可用 `origin` 指定缩放中心，适合悬浮操作按钮。

</Demo>

## 无障碍

- 内容显隐仍由子元素的 `v-if` / `v-show` 决定；过渡只负责动画，不改变可访问树与 DOM 语义。
- `prefers-reduced-motion: reduce` 下动画时长降为瞬时，不影响功能。
- 用 `v-if` 或 `v-show` 时请确保隐藏内容不需要被辅助技术读取；若只是视觉折叠，可同时设置 `aria-hidden`。
- `group` 模式要求每个子元素有稳定的 `key`，否则 Vue 会告警且无法正确匹配进出场元素。

## API

### VtExpandTransition

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 关闭过渡 |
| `group` | `boolean` | `false` | 使用 `TransitionGroup` |
| `mode` | `string` | `'in-out'` | 保留属性；Vuetify 3.6.13 未将其传入 `Transition` |

插槽 `default`：一个由 `v-show` / `v-if` 控制显隐的元素或组件。

### VtFadeTransition / VtSlideXReverseTransition / VtScaleTransition

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 关闭过渡 |
| `group` | `boolean` | `false` | 使用 `TransitionGroup` |
| `mode` | `string` | — | 传给 `Transition` 的过渡模式 |
| `origin` | `string` | — | 写入 `transform-origin` |
| `leaveAbsolute` | `boolean` | `false` | 离场时绝对定位 |
| `hideOnLeave` | `boolean` | `false` | 离场时 `display: none !important` |

插槽 `default`：单个元素，或多个带 `key` 的子元素（`group` 时）。

### 类名与令牌

Vue 会按过渡名生成 `vt-expand-transition-enter-from`、`vt-fade-transition-leave-active`、`vt-scale-transition-move` 等类名，具体规则见 `styles/transitions.css`。时长与缓动只引用动效令牌：`--vt-duration-slower`（300ms）、`--vt-duration-slowest`（500ms）、`--vt-duration-fastest`（100ms）、`--vt-ease-in-out`。过渡组件不输出 `data-vt-part`，也不产生额外 DOM。

## 进阶说明

### 过渡行为

| 组件 | CSS 过渡名 | 入场 | 离场 | 时长 |
| --- | --- | --- | --- | --- |
| `VtExpandTransition` | `vt-expand-transition` | 高度 0 → 内容高度（JS 钩子） | 内容高度 → 0 | 300ms（`--vt-duration-slower`） |
| `VtFadeTransition` | `vt-fade-transition` | `opacity: 0` → 1 | 1 → `opacity: 0` | 300ms |
| `VtSlideXReverseTransition` | `vt-slide-x-reverse-transition` | `translateX(15px)` + `opacity: 0` → 原位 | 原位 → `translateX(15px)` + `opacity: 0` | 300ms |
| `VtScaleTransition` | `vt-scale-transition` | `scale(0)` + `opacity: 0` → 原位 | 原位 → `opacity: 0` | 入场 300ms / 离场 100ms（`--vt-duration-fastest`） |

- 缓动统一使用 `--vt-ease-in-out`（`cubic-bezier(0.4, 0, 0.2, 1)`，与 Vuetify 一致）。
- `group` 时使用 Vue 的 `TransitionGroup`，每个子元素需要 `key`；子项的移动过渡用 `<name>-move` 类，时长 500ms（`--vt-duration-slowest`）。
- 系统开启「减少动效」时（`prefers-reduced-motion: reduce`），所有过渡时长降为 `0.01ms`，显隐行为不变。

### 通用属性

`VtFadeTransition` / `VtSlideXReverseTransition` / `VtScaleTransition` 共享以下属性；`VtExpandTransition` 只支持 `disabled`、`group` 与 `mode`：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | 关闭过渡：不输出类名、不挂载钩子，元素立即显隐 |
| `group` | `boolean` | `false` | 改用 `TransitionGroup` 渲染多个带 `key` 的子元素；此时 `mode` 不生效 |
| `mode` | `string` | — | 传给 Vue `Transition` 的过渡模式（如 `out-in`） |
| `origin` | `string` | — | 入场前写入 `transform-origin` |
| `leaveAbsolute` | `boolean` | `false` | 离场时把元素设为绝对定位并锁定当前尺寸，避免兄弟元素位移；离场结束后恢复原内联样式 |
| `hideOnLeave` | `boolean` | `false` | 离场开始时设置 `display: none !important`（Vuetify 行为） |

`VtExpandTransition` 的 `mode` 默认值为 `in-out`，但 Vuetify 3.6.13 的展开过渡没有把它传给 Vue 的 `Transition`（上游 vuejs/core#3104），因此与其他组件一样不影响实际行为，保留该属性只为 API 对齐。

`appear`、`duration`、`tag`、`enter-from-class` 等 Vue 内置 `Transition` / `TransitionGroup` 属性未在组件中声明，会按属性透传直接生效。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [默认皮肤](/skins/default)
- [设计令牌](/guide/tokens)
- [Card 卡片](/components/card)
