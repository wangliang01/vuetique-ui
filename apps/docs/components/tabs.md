# Tabs 标签页

用于在同一区域内切换不同内容视图。

## 基础示例

<Demo src="tabs/basic" title="Basic">

基础标签页，点击标签切换对应内容。

</Demo>

<Demo src="tabs/stacked" title="Stacked">

图标与文字上下堆叠的标签样式。

</Demo>

<Demo src="tabs/vertical" title="Vertical">

纵向排列的标签页。

</Demo>

<Demo src="tabs/alignment" title="Alignment">

控制标签在容器中的对齐方式。

</Demo>

<Demo src="tabs/pagination" title="Pagination">

标签过多时显示分页导航。

</Demo>

<Demo src="tabs/custom-icons" title="Custom Icons">

使用自定义图标替换默认前后导航按钮。

</Demo>

<Demo src="tabs/fixed" title="Fixed">

固定宽度标签，均分容器空间。

</Demo>

<Demo src="tabs/grow" title="Grow">

标签自动增长以填满容器。

</Demo>

<Demo src="tabs/programmatic-navigation" title="Programmatic Navigation">

通过代码主动切换当前标签。

</Demo>

<Demo src="tabs/dynamic" title="Dynamic">

动态增删标签页。

</Demo>

<Demo src="tabs/basic-pill" title="Basic Pill">

胶囊样式的标签页。

</Demo>

<Demo src="tabs/vertical-pill" title="Vertical Pill">

纵向胶囊样式标签页。

</Demo>

## 无障碍

- `VtTabs` 根元素固定输出 `role="tablist"` 与 `aria-orientation`（`horizontal` / `vertical`）。
- 键盘：横向使用 `ArrowLeft` / `ArrowRight`（RTL 下反向），纵向使用 `ArrowUp` / `ArrowDown`，均循环移动并自动激活；`Home` / `End` 跳到首尾可用标签；`Enter` / `Space` 由原生按钮触发点击。
- roving tabindex：仅激活标签 `tabindex="0"`；无激活项时首个可用标签为 `0`；禁用标签 `tabindex="-1"` 且带 `disabled` / `aria-disabled`，键盘导航跳过。
- `VtTab` 渲染为原生 `<button type="button">` 或 `<a>`（带 `role="tab"`、`aria-selected`、`aria-controls`）；禁用链接不会设置原生 `disabled`，而是 `aria-disabled="true"` 并阻止激活。
- 指示条与图标是装饰内容（图标由 `VtIcon` 在无 `label` 时 `aria-hidden`），不参与可访问名称；`VtTab` 的可访问名称来自文本或插槽。
- `VtWindowItem` 默认不输出 `role`，请按需传入 `role="tabpanel"` 并配对 `aria-labelledby`；把 `VtWindow` 作为 `VtTabs` 兄弟节点并显式接线是推荐做法。
- 所有交互元素都有 `:focus-visible` 焦点环；系统开启 `prefers-reduced-motion: reduce` 时窗口过渡动画被禁用。

## API

### VtTabs

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | — | 当前激活标签值（`v-model`） |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向，同时决定 `aria-orientation` 与方向键 |
| `alignTabs` | `'start' \| 'title' \| 'center' \| 'end'` | `'start'` | 标签对齐方式 |
| `grow` | `boolean` | `false` | 标签平分可用宽度 |
| `sliderColor` | `string` | — | 指示条颜色：语义色（`primary` / `secondary` / `success` / `info` / `warning` / `danger` / `error`）或 CSS 颜色；不传沿用文字色 |
| `color` | `string` | `'primary'` | 激活标签文字与指示条颜色（语义色或 CSS 颜色，`danger` 与 `error` 等价） |
| `showArrows` | `boolean \| 'always' \| 'desktop' \| 'mobile' \| 'never'` | `'never'` | 溢出滚动箭头显示策略；`true` 等价 `'always'`，`false` 等价 `'never'` |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'comfortable'` | 标签高度：`default` 48px、`comfortable` 44px、`compact` 36px |
| `height` | `number \| string` | — | 覆盖密度决定的标签高度；数字按 px，字符串按 CSS 长度 |
| `mandatory` | `boolean \| 'force'` | `'force'` | `true` 始终保留一项；`'force'` 未选中时挂载后自动选中首个可用标签；`false` 允许全部未选中 |
| `centerActive` | `boolean` | `false` | 激活标签滚动到容器中间（需要真实布局或横向滚动容器） |

事件：

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: string \| number` | 选中值变化；受控模式下用于配合 `v-model` 更新父级 |

插槽：

| 插槽 | 说明 |
| --- | --- |
| `default` | 放置 `VtTab` 列表 |

### VtTab

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| number` | 注册顺序索引 | 标签值，与 `VtTabs` 的 `v-model` 和 `VtWindowItem` 的 `value` 对应 |
| `text` | `string` | — | 标签文本；默认插槽优先 |
| `icon` | `string` | — | 图标（Iconify 名，如 `tabler-home`）；有 `icon` 或 `prependIcon` 时前置渲染 |
| `prependIcon` | `string` | — | 前置图标，优先级高于 `icon` |
| `disabled` | `boolean` | `false` | 禁用：不可点击、不可聚焦，键盘导航跳过 |
| `to` | `string \| Record<string, unknown>` | — | 路由目标；项目安装 `vue-router` 时渲染为 `<a>` 并走 `RouterLink` 客户端导航 |
| `href` | `string` | — | 原生链接地址；与 `to` 同时存在时 `to` 优先 |
| `selectedClass` | `string` | — | 激活时附加的类名（皮肤自身用 `data-state="active"` 表达激活态） |

插槽：

| 插槽 | 说明 |
| --- | --- |
| `default` | 标签内容，覆盖 `text` 属性 |

`VtTab` 不派发自定义事件，点击或键盘激活会直接更新所属 `VtTabs` 的分组状态。

### VtWindow

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string \| number` | — | 当前激活窗口项值（`v-model`） |
| `direction` | `'horizontal' \| 'vertical'` | `'horizontal'` | 决定默认过渡轴向与触摸滑动方向 |
| `transition` | `boolean \| string` | 按方向自动 | Vuetify 过渡名（如 `v-window-x-transition`）会映射为 `vt-*`；`false` 关闭全部子项过渡；未传时按 `direction` 与切换方向选择 `vt-window-x-transition` / `vt-window-y-transition` 及反向变体 |
| `reverse` | `boolean` | `false` | 反转切换方向（影响默认反向过渡与触摸方向） |
| `touch` | `boolean` | `true` | 是否启用触摸滑动切换；`false` 时忽略滑动 |
| `eager` | `boolean` | `false` | 所有子项首次渲染后保留内容，非激活仅 `display:none` |
| `continuous` | `boolean` | `false` | 到达首尾时是否循环切换 |
| `mandatory` | `boolean \| 'force'` | `'force'` | 始终保留一项；`'force'` 挂载后自动选中首个可用项 |
| `selectedClass` | `string` | — | 选中项附加的类名 |

暴露方法（通过模板 `ref` 调用）：

| 方法 | 说明 |
| --- | --- |
| `next()` | 切换到下一项；未开启 `continuous` 且已在末项时不派发事件 |
| `prev()` | 切换到上一项；未开启 `continuous` 且已在首项时不派发事件 |

事件：

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `value: string \| number` | 选中窗口项变化，配合 `v-model` 更新父级 |

插槽：

| 插槽 | 说明 |
| --- | --- |
| `default`（作用域参数 `group`） | 放置 `VtWindowItem` 列表 |

### VtWindowItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| number` | 注册顺序索引 | 窗口项值，与 `VtWindow` 的 `v-model` 对应 |
| `eager` | `boolean` | `false` | 首次渲染后保留内容（非激活时 `display:none`）；与 `VtWindow` 的 `eager` 任一为 `true` 即生效 |
| `transition` | `boolean \| string` | 继承 `VtWindow` | 本项过渡名，同样把 `v-*` 映射为 `vt-*`；`false` 关闭本项过渡 |
| `selectedClass` | `string` | — | 激活时附加的类名 |

插槽：

| 插槽 | 说明 |
| --- | --- |
| `default` | 窗口项内容；非激活时默认不渲染（惰性），`eager` 或首次激活后保留 |

`VtWindowItem` 根元素默认不带 `role`，需要时可透传 `role="tabpanel"`、`id`、`aria-labelledby` 等属性。未放在 `VtWindow` 内使用会抛出错误。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 标签栏根元素 | `.vt-tabs` | `data-vt-part="tabs"`、`role="tablist"`、`aria-orientation`、`data-direction`、`data-density`、`data-align-tabs`、`data-grow`（有值时）、`data-color`（仅语义色）、`data-slider-color`（仅语义色）、`data-show-arrows`、`data-has-affixes`、`data-overflowing`、`data-center-active` |
| 滚动容器 / 内容区 | `.vt-tabs__container` / `.vt-tabs__content` | `data-vt-part="tabs-container"` / `data-vt-part="tabs-content"` |
| 溢出箭头 | 无独立类名（按钮带 `data-vt-part`） | `data-vt-part="tabs-prev"` / `data-vt-part="tabs-next"`；`data-disabled`、原生 `disabled` |
| 标签 | `.vt-tab` | `data-vt-part="tab"`、`role="tab"`、`data-state="active"`（激活时）、`data-disabled`、`aria-selected`、`aria-controls`、`aria-disabled`（禁用时）、`id`、`tabindex`、`data-vt-tab-id` |
| 标签图标 / 内容 | `.vt-tab__icon` / `.vt-tab__content` | `data-vt-part="tab-icon"` / `data-vt-part="tab-content"` |
| 指示条 | `.vt-tab__slider` | `data-vt-part="tabs-slider"`，仅激活的 `VtTab` 显示；`aria-hidden="true"` |
| 窗口根 / 容器 | `.vt-window` / `.vt-window__container` | `data-vt-part="window"` / `data-vt-part="window-container"`；`data-direction`、`data-reverse`、`data-touch`、`data-transition`（`'none'` 或解析后的过渡名） |
| 窗口项 | `.vt-window-item` | `data-vt-part="window-item"`、`data-state="active"`（激活时）；`v-show` 控制非激活项隐藏，过渡激活时带 `vt-window-*-transition-*` 类 |

## 进阶说明

### 组件组成

| 组件 | 作用 |
| --- | --- |
| `VtTabs` | 标签栏容器：`role="tablist"`、分组选择状态、键盘导航、溢出箭头、对齐与密度 |
| `VtTab` | 标签项：`role="tab"`、指示条、图标与文本、链接渲染、禁用状态 |
| `VtWindow` | 窗口容器：分组选择状态、过渡方向、`next()` / `prev()`、触摸滑动 |
| `VtWindowItem` | 窗口项：惰性渲染 / `eager` 保留、激活态、过渡类、面板属性透传 |

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 标签高度 | `default` 48px、`comfortable` 44px、`compact` 36px | Vuetify `VTabs` / 呼应 默认主题默认 `comfortable` |
| 激活色 | 默认 `primary`；滑块默认沿用 `currentColor`，`sliderColor` 可覆盖 | Vuetify `VTab` 投影 + 默认主题主题 |
| 标签最小 / 最大宽度 | 90px / 360px（`grow` 时平分宽度） | Vuetify `VTabs` |
| 指示条 | 横向 3px 高（`tabs.css`），纵向 2px 宽；默认 2px；模板 `.v-tabs-pill` 变体隐藏指示条 | 默认主题`_tabs.scss` 把 `.v-tab__slider` 提到 `block-size: 3px`；`v-tabs-pill` 等模板类样式不在皮肤内实现（模板侧钩子见 `_components.scss` 的 `.vt-tabs.v-tabs-pill`） |
| 溢出箭头宽度 | 52px，仅在 `showArrows` 策略需要且存在前后缀时渲染 | Vuetify `VSlideGroup` |
| `alignTabs="title"` | 首项左侧保留前置图标对齐空间（约 42px 偏移） | Vuetify `VTabs` 的 `title` 对齐语义 |
| 窗口过渡 | `vt-window-x-transition`、`vt-window-y-transition` 及 `-reverse` 变体：`transform` 平移 ±100%；`v-window-x-transition` 等名称自动映射为 `vt-*` | Vuetify `VWindow` + 皮肤 `styles/tabs.css` |
| 其他过渡 | `v-fade-transition` 映射为 `vt-fade-transition`（定义在 `styles/transitions.css`）；不存在的自定义名需自行提供对应 `vt-*` 类 | 皮肤 `styles/transitions.css` |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子，不写具体色值；状态与方向全部通过数据属性表达。

> 迁移提示：`class="disable-tab-transition"`、`v-tabs-pill` 等是某些模板的 SCSS 类名，**皮肤不识别任何类名**。关闭切换过渡请改传 `:transition="false"`（对应 `VtWindow` / `VtWindowItem`）；`v-tabs-pill` 一类胶囊样式不在本组件子集内，如需定制请基于 `data-vt-part` 与 `data-state` 自行编写样式。`to` 只负责链接导航，不会根据当前路由自动同步标签选中态，选中态仍由 `VtTabs` 的 `v-model` 控制。

> 当前实现为 Vuetify 常用子集，未包含：`VSlideGroup` 的 `scrollTo` / `scrollBy` 公开方法、`nextIcon` / `prevIcon`、`VTab` 的 `variant` / `flat` / `rounded` / `stacked` / `hideSlider` / `activeClass` / `exact` / `replace`、`VWindow` 的 `windowClass` / `disableTransition` 及手势拖动实时跟手反馈。窗口触摸滑动只按阈值判定 `next()` / `prev()`。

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
