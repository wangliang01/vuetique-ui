# SlideGroup 滑动组

滑动组把一长排内容横向或纵向滚动，并支持选中分组和自动滚动到选中项。

## 何时使用

- **横向标签或卡片**：一排内容放不下，需要左右滑动。
- **需要滚动到选中项**：当前项在视野外时自动滚过去。
- **单选或多选分组**：用 `v-model` 管理当前选中的项。

## 安装

```ts
import { VtSlideGroup, VtSlideGroupItem } from '@vuetique/ui'
```

## 基础用法

<Demo src="slide-group/basic" title="横向滑动选择">

一组月份按钮，选中后自动滚入视口。宽度不够时 `show-arrows="always"` 保证箭头常驻，滚到两端时对应箭头自动禁用。

`VtSlideGroupItem` 是 renderless 的：不产生额外 DOM，只把 `{ isSelected, select, toggle, selectedClass }` 通过插槽传出来，按钮 / 卡片的样子完全由你的内容决定。

</Demo>

## 常见场景

### CRM 报告卡：最后一项索引兜底

<Demo src="slide-group/cards" title="报告卡片与新增入口">

CRM 收入报告概览的写法：`mandatory` + `show-arrows`，卡片内容用插槽的 `isSelected` / `toggle`。最后一项不传 `value`，会用注册索引 `4` 作为值（与 Vuetify 一致）。

</Demo>

### 纵向步骤

<Demo src="slide-group/vertical" title="纵向步骤条">

`direction="vertical"` 把内容改为纵向滚动；配合 `max-height` 控制可视高度。AppStepper 的步骤条就是这种用法（`show-arrows` 默认在溢出时出现）。

</Demo>

## 无障碍与键盘

- 根元素渲染 `role="group"`（Vuetify 根元素没有 role，本库为了 `aria-label` / `aria-labelledby` 可被读屏识别而补上），请为每组提供可访问名称。
- 根元素初始 `tabindex="0"`，`Tab` 聚焦时会自动落到内容区第一个可聚焦子项；有选中项或已聚焦后根元素回到 `tabindex="-1"`。
- 水平方向：`ArrowLeft` / `ArrowRight` 在内容区直接子项之间移动焦点（`dir="rtl"` 时方向反转）；垂直方向：`ArrowUp` / `ArrowDown`。`Home` 到第一项，`End` 到最后一项，到边界时回绕。
- 聚焦某个子项时若容器溢出，会把它滚入视口。`prev` / `next` 箭头是原生 `<button>`，带 `aria-label`（默认取 locale 的「上一组」/「下一组」），到达边界时 `disabled`。
- 组内项本身的可访问性由插槽内容负责：示例里的按钮都输出了 `aria-pressed`。

## API

### VtSlideGroup

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` | — | 受控值（`v-model`）。单选为单个值，`multiple` 时为数组 |
| `defaultValue` | `unknown` | — | 非受控初始值 |
| `multiple` | `boolean` | `false` | 多选模式 |
| `mandatory` | `boolean \| 'force'` | `false` | `true` 禁止取消最后一项；`'force'` 未选中时挂载后自动选第一项可用项 |
| `max` | `number` | — | 多选模式下最多可选数量 |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `selectedClass` | `string` | `'vt-slide-group-item--active'` | 传给子项插槽 `selectedClass` 的默认类名 |
| `centerActive` | `boolean` | `false` | 选中项滚动时居中，而不是只滚入视口 |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 滚动方向 |
| `showArrows` | `boolean \| 'always' \| 'desktop' \| 'mobile'` | `false` | 箭头显示策略：`always` 常驻；`desktop` 桌面端显示；`mobile` 移动端或溢出时显示；`true` 溢出或已滚动时显示；`false` 非移动端且溢出或已滚动时显示 |
| `tag` | `string` | `'div'` | 根元素标签 |
| `prevIcon` / `nextIcon` | `string` | `'$prev'` / `'$next'` | 箭头图标；别名映射到 `tabler-chevron-left` / `tabler-chevron-right`，RTL 下对调 |
| `prevLabel` / `nextLabel` | `string` | — | 箭头按钮 `aria-label`；不传取 locale 的「上一组」/「下一组」 |
| `mobileBreakpoint` | `number \| string` | `1280` | 移动端断点：像素值，或 `sm` / `md` / `lg` / `xl` / `xxl`（600 / 960 / 1280 / 1920 / 2560） |

### 事件、方法与插槽

| 名称 | 类型 / 作用域 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: unknown) => void` | 选择变化；单选取消时为 `undefined`，多选为数组 |
| `scrollTo(location)` | `'prev' \| 'next'` | 实例方法：按容器一屏的步长滚动 |
| `focus(location?)` | `'next' \| 'prev' \| 'first' \| 'last'` | 实例方法：移动焦点；不传聚焦第一个可聚焦子项 |
| `selected` | `unknown[]` | 实例只读属性：当前选中值数组 |
| `default` 插槽 | `{ isSelected, next, prev, select }` | `isSelected(id)` 判断内部项是否选中；与 Vuetify 插槽作用域一致 |
| `prev` / `next` 插槽 | `{ disabled }` | 替换默认箭头内容；`disabled` 表示当前是否已到边界 |

### VtSlideGroupItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `unknown` | — | 该项的值；不传用注册索引 |
| `disabled` | `boolean` | `false` | 禁用该项，参与 `mandatory="force"` 与 `next` / `prev` 跳过逻辑 |
| `selectedClass` | `string` | — | 追加到插槽 `selectedClass` 的类名（与组的值以空格拼接） |
| `default` 插槽 | `{ isSelected, select, toggle, selectedClass }` | — | `select(value?)` 选中 / 取消，`toggle()` 翻转，`selectedClass` 为拼接后的类名 |

### 数据属性与类名

| 属性 | 取值 | 说明 |
| --- | --- | --- |
| `data-vt-part="slide-group"` | — | 根元素部件标识 |
| `role="group"` / `aria-disabled` | — | 分组语义与整组禁用 |
| `data-direction` | `horizontal` / `vertical` | 滚动方向 |
| `data-disabled` | 存在即生效 | 整组禁用 |
| `data-has-affixes` | 存在即生效 | 当前显示 prev / next 箭头 |
| `data-overflowing` | 存在即生效 | 内容宽度超过容器 |
| `data-vt-part="slide-group-prev"` / `"slide-group-next"` | — | 箭头按钮，带 `aria-label`、`disabled`、`data-disabled` |
| `data-vt-part="slide-group-container"` | — | 滚动容器（监听 `scroll`） |
| `data-vt-part="slide-group-content"` | — | 内容区（处理键盘 / 焦点，子项直接放在这里） |

默认皮肤类名 `.vt-slide-group`。样式只引用 `--vt-*` 语义令牌：箭头按钮固定 52px、`focus-visible` 用 `--vt-color-focus-ring`、禁用用 `--vt-disabled-opacity`；滚动容器隐藏原生滚动条，垂直方向通过 `data-direction="vertical"` 切换为列布局。`prefers-reduced-motion` 下关闭过渡。

### 与 Vuetify 的对应关系

| Vuetify | Vuetique UI |
| --- | --- |
| `VSlideGroup` 的 `modelValue` / `multiple` / `mandatory` / `max` / `disabled` / `selectedClass` / `centerActive` / `direction` / `showArrows` / `tag` | 同名属性与 `v-model` |
| `VSlideGroup` 的 `prevIcon` / `nextIcon` / `prevLabel` / `nextLabel` / `scrollTo` / `focus` / `selected` | 同名属性、方法或暴露属性 |
| `VSlideGroupItem` 的 `value` / `disabled` / `selectedClass` 与 `isSelected` / `select` / `toggle` | 同名属性与插槽作用域；本库子项为 renderless，不渲染 `.v-slide-group-item` 包装元素 |
| 溢出计算、`calculateUpdatedTarget`（40% 缓冲）、`calculateCenteredTarget`、16px 滚动阈值、RTL 修正 | 与 Vuetify `helpers.mjs` 一致的纯函数（`@vuetique/core` 导出） |
| VFadeTransition + VIcon 箭头 | `VtFadeTransition` + `VtIcon`，可用 `prev` / `next` 插槽替换 |
| `mobile` 属性、display 响应式工具类 | 未实现；移动端判断用 `mobileBreakpoint` + `window.innerWidth` |

与 Vuetify 的一处有意差异：根元素加了 `role="group"`（Vuetify 没有），便于通过 `aria-label` 通过无障碍检查。

### 无头组件：SlideGroupRoot + SlideGroupItem

`@vuetique/core` 导出 `SlideGroupRoot`、`SlideGroupItem`、`SlideGroupKey` 以及滚动计算纯函数（`getScrollSize` / `getClientSize` / `getScrollPosition` / `getOffsetSize` / `getOffsetPosition` / `calculateUpdatedTarget` / `calculateCenteredTarget`），不加载任何视觉样式。`VtSlideGroup` 只是在其上加了类名、默认图标和过渡的皮肤壳：

```vue
<script setup lang="ts">
import { SlideGroupRoot, SlideGroupItem } from '@vuetique/core'
</script>

<template>
  <SlideGroupRoot show-arrows="always" aria-label="示例">
    <SlideGroupItem v-for="item in items" :key="item" :value="item" v-slot="{ isSelected, toggle }">
      <button type="button" :aria-pressed="isSelected" @click="toggle">{{ item }}</button>
    </SlideGroupItem>
  </SlideGroupRoot>
</template>
```

分组的 `useGroup` / `useGroupItem` 与 [BtnToggle](/components/btn-toggle) 共用同一套实现（受控 / 非受控、`mandatory="force"`、`max`、禁用、索引兜底）。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [BtnToggle 按钮组](/components/btn-toggle)
- [Grid 栅格布局](/components/grid)
- [设计令牌](/guide/tokens)
