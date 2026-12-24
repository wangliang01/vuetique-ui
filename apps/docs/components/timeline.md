# Timeline 时间线

用于按时间顺序展示事件、动态或流程记录。

## 基础示例

<Demo src="timeline/basic" title="Basic">

基础时间线，展示事件、用户头像与附件。

</Demo>

<Demo src="timeline/outlined" title="Outlined">

描边风格的时间线。

</Demo>

<Demo src="timeline/with-icons" title="With Icons">

结合图标、头像与品牌标识的时间线。

</Demo>

## 无障碍

- 连线前段、后段纯装饰，均带 `aria-hidden="true"`；圆点本身不使用图片替代语义，正文按普通文档流被辅助技术读取。
- 图标由 `VtIcon` 渲染为装饰性 SVG，不添加可访问名称；若图标承载必要信息，请在正文中提供等价文字。
- 隐藏圆点（`hide-dot`）与隐藏对侧内容（`hide-opposite`）只影响视觉，不改变剩余内容的读取顺序。
- 时间线顺序与 DOM 顺序一致；`reverse` 只镜像视觉布局，不重排 DOM。

## API

### VtTimeline

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `side` | `'start' \| 'end'` | — | 正文相对连线的位置；未传时奇偶交替，`density` 非 `default` 时取 `end` |
| `align` | `'start' \| 'center'` | `'center'` | 连线对齐：`center` 在圆点中心断开，`start` 从条目起始端贯穿 |
| `direction` | `'vertical' \| 'horizontal'` | `'vertical'` | 时间线方向 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 行高密度；`compact` 不渲染对侧占位 |
| `justify` | `'auto' \| 'center'` | `'auto'` | 网格主轴分配：`auto` 自动，`center` 居中 50% / 50% |
| `truncateLine` | `'start' \| 'end' \| 'both'` | — | 截断连线：隐藏首条之前 / 末条之后 / 两端的连线并去掉对应内边距 |
| `lineThickness` | `number \| string` | `2` | 连线粗细；数字与数字字符串按 px，其他 CSS 长度原样输出 |
| `lineInset` | `number \| string` | `0` | 连线与圆点中心的间距；数字与数字字符串按 px |
| `lineColor` | `string` | — | 连线颜色：语义色名或任意 CSS 颜色 |
| `dotColor` | `string` | — | 下传给条目的圆点默认颜色 |
| `fillDot` | `boolean` | — | 下传给条目：填充圆点 |
| `hideOpposite` | `boolean` | — | 下传给条目：隐藏对侧内容（保留网格占位） |
| `iconColor` | `string` | — | 下传给条目的图标默认颜色 |
| `size` | `'x-small' \| 'small' \| 'default' \| 'large' \| 'x-large' \| number \| string` | `'default'` | 下传给条目的圆点尺寸默认值 |
| `reverse` | `boolean` | `false` | 本库扩展：镜像布局（翻转 `side` 与奇偶交替方向），不改变 DOM 顺序 |
| `tag` | `string` | `'div'` | 根标签名 |

### VtTimelineItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `density` | `'default' \| 'comfortable' \| 'compact'` | 继承 `VtTimeline` | 条目密度；`compact` 不渲染对侧占位 |
| `dotColor` | `string` | 继承 `VtTimeline` | 圆点颜色：语义色名或任意 CSS 颜色 |
| `fillDot` | `boolean` | 继承 `VtTimeline`，否则 `false` | 填充圆点：内圈铺满整个圆点 |
| `hideDot` | `boolean` | `false` | 隐藏圆点与圆点内图标，保留前后连线 |
| `hideOpposite` | `boolean` | 继承 `VtTimeline`，否则 `false` | 隐藏对侧插槽内容（保留网格占位） |
| `icon` | `string` | — | 圆点内图标（Iconify 名称，经 `VtIcon` 渲染）；`#icon` 插槽优先 |
| `iconColor` | `string` | 继承 `VtTimeline` | 图标颜色：语义色名或任意 CSS 颜色 |
| `lineInset` | `number \| string` | 继承 `VtTimeline`，否则 `0` | 连线与圆点中心的间距 |
| `elevation` | `number \| string` | `0` | 圆点阴影档位 0–24；越界或非法值按 0 处理 |
| `size` | `'x-small' \| 'small' \| 'default' \| 'large' \| 'x-large' \| number \| string` | 继承 `VtTimeline`，否则 `'default'` | 圆点尺寸：档位名或自定义 CSS 长度 / 数字（px） |

| 插槽 | 说明 |
| --- | --- |
| `default` | 正文内容 |
| `opposite` | 连线另一侧内容；`compact` 密度不渲染，`hideOpposite` 为真时不渲染内容 |
| `icon` | 圆点内内容，覆盖 `icon` 属性 |

其他属性（`class`、`style`、`id`、`aria-*`、`data-*` 等）透传到根元素。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-timeline` | `data-vt-part="timeline"`、`data-direction`、`data-align`、`data-justify`、`data-density`、`data-side`（仅解析出具体侧时）、`data-truncate-line`、`data-reverse`（仅反转时）、`data-line-color`（仅语义色） |
| 条目根 | `.vt-timeline-item` | `data-vt-part="timeline-item"`，`display: contents` |
| 正文 | `.vt-timeline-item__body` | `data-vt-part="timeline-item-body"` |
| 分隔线 | `.vt-timeline-divider` | `data-vt-part="timeline-divider"`、`data-fill-dot="true"`（填充时） |
| 连线前段 / 后段 | `.vt-timeline-divider__before` / `__after` | `data-vt-part="timeline-divider-before"` / `"timeline-divider-after"`，`aria-hidden="true"` |
| 圆点 | `.vt-timeline-divider__dot` | `data-vt-part="timeline-divider-dot"`、`data-size`（档位名）、`data-elevation`（阴影档位 > 0 时） |
| 圆点内圈 | `.vt-timeline-divider__inner-dot` | `data-vt-part="timeline-divider-inner-dot"`、`data-color`（语义色圆点） |
| 对侧 | `.vt-timeline-item__opposite` | `data-vt-part="timeline-item-opposite"` |

样式只认 `data-vt-part` 部件钩子与上述 `data-*` 状态属性（以及 Vuetify 兼容的 `:nth-child` 奇偶交替与首尾位置），不按组件名或状态类名书写。

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtTimeline` | `VTimeline` | 根容器：方向、对齐、密度、连线样式，并向下提供条目默认值 |
| `VtTimelineItem` | `VTimelineItem` | 单条记录：正文、分隔线（前段 / 圆点 / 后段）与对侧内容 |

`VtTimeline` 使用 CSS grid 布局，`VtTimelineItem` 的根节点为 `display: contents`，因此正文、分隔线与对侧内容直接成为时间线的网格项。连线由分隔线内的三个真实元素（前段、圆点、后段）组成，而不是伪元素，这样 `fill-dot`、`hide-dot`、图标与 `line-inset` 都能复用同一结构。

### 默认样式与语义

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 布局 | 根 `display: grid; grid-auto-flow: dense`，条目 `display: contents`，正文 / 分隔线 / 对侧为网格项 | Vuetify `VTimeline` |
| 纵向 / 横向间距 | 行间距 24px / 列间距 24px；条目内容内边距 24px | Vuetify `VTimeline` |
| 网格模板（纵向） | `justify="auto"`：`auto min-content auto`；`justify="center"`：`minmax(auto, 50%) min-content minmax(auto, 50%)` | Vuetify `VTimeline` |
| 网格模板（横向） | 同上，行方向；`comfortable` 非活跃侧为 `auto`，`compact` 非活跃侧为 `0` | Vuetify `VTimeline` |
| 圆点档位 | 22 / 30 / 38 / 46 / 54px，内圈间距 6 / 8 / 8 / 8 / 10px | Vuetify `VTimelineItem` |
| 默认圆点 / 连线颜色 | `--vt-color-on-surface` / `--vt-color-border`（圆点外圈为 `--vt-color-surface`） | Vuetify 语义色映射到本库令牌 |
| 语义色 | `primary`、`secondary`、`success`、`info`、`warning`、`danger` / `error` 映射到 `--vt-color-*` | Vuetify 调色板 |
| 阴影 | `elevation` 1–24 映射到 `--vt-elevation-*` | Vuetify `elevation` |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子，不写具体色值。

> 当前实现为 Vuetify `VTimeline` / `VTimelineItem` 的常用子集，未包含：`rounded`（圆点外圈圆角变体）、`theme`、`tag`（条目）、`line-color` 的 Vuetify 调色板色阶名（如 `primary-darken-2`），以及 `VTimeline` 的 `$vuetify` 默认 density 读取逻辑（本库显式默认 `default`）。`reverse` 是本库扩展，Vuetify 3.6.13 没有该属性。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Divider 分割线](/components/divider)
- [Card 卡片](/components/card)
- [Avatar 头像](/components/avatar)
- [设计令牌](/guide/tokens)
