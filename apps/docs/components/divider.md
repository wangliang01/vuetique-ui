# Divider 分割线

分割线把相邻内容分清楚，可以横着放，也可以竖着分隔工具栏按钮。

## 何时使用

- **表单或详情分组**：在几块内容之间加一条横线。
- **工具栏按钮分隔**：用竖线把不同功能的按钮隔开。
- **列表分节**：在列表项之间做视觉区分。

## 安装

```ts
import { VtDivider } from '@vuetique/ui'
```

## 基础用法

<Demo src="divider/basic" title="水平分割线">

水平分割线默认占满可用宽度（`flex: 1 1 100%`），线宽为 `thin`（1px），颜色跟随当前文字色（`currentColor`），整体不透明度 12%（默认主题`border-opacity: 0.12`）。

垂直分割线放在 flex 行内使用，会自动拉伸到行高：

</Demo>

## 常见场景

### 垂直分割线

<Demo src="divider/vertical" title="垂直分割线">

`vertical` 让分割线变为 1px 竖线：`inline-flex`、`align-self: stretch`、高度自动撑满父级 flex 行（`max-height: 100%`）。适合在统计条、工具栏中分隔相邻内容。

</Demo>

### 厚度

<Demo src="divider/thickness" title="线宽 thickness">

`thickness` 控制线宽：数字或数字字符串按 `px` 处理，其他字符串原样输出为 CSS 宽度（如 `thin`、`medium`）。水平线写入 `border-top-width`，垂直线写入 `border-right-width`；未传时使用默认的 `thin`。

</Demo>

### 长度

<Demo src="divider/length" title="线长 length">

`length` 控制线长：数字或数字字符串按 `px` 处理，其他字符串原样输出为 CSS 长度（如 `50%`、`12rem`）。水平线写入 `width`，垂直线写入 `height`；未传时水平线占满、垂直线撑满父级高度。`0` 与空字符串视为未设置。

</Demo>

### 语义色

<Demo src="divider/color" title="语义色与自定义颜色">

`color` 支持 `primary`、`secondary`、`success`、`info`、`warning`、`danger` 六个语义色名（`danger` 对应 Vuetify / 默认主题的 `error`），通过 `--vt-color-*` 令牌着色；也可以传入任意 CSS 颜色（`#hex`、`rgb()` / `rgba()`、`hsl()` / `hsla()` 或 `var(--*)`）。颜色作用在 `color` 上，边框通过 `currentColor` 继承——与 Vuetify 一致，整条线仍保持 12% 不透明度。

</Demo>

### 内缩（inset）

<Demo src="divider/inset" title="水平 inset 与垂直 inset">

`inset` 让分割线两端留出空间：水平线左侧缩进 72px、最大宽度扣减 72px；垂直线上下各留 8px、最大高度扣减 16px。数值取自 Vuetify `$divider-inset-margin: 72px` 与 `$divider-margin: 8px`。

</Demo>

## 无障碍

- 根元素是语义化的 `<hr>`，并显式输出 `role="separator"` 与 `aria-orientation`（水平 / 垂直），屏幕阅读器可识别为分隔线。
- 纯装饰用途（例如仅用于视觉分隔）可传 `role="presentation"`，此时不输出 `aria-orientation`。
- 分割线不可聚焦，不参与键盘顺序；它只负责视觉与语义分隔，不承载交互。
- 12% 不透明度是 默认主题的视觉取值；分割线属于装饰性图形，不承担文本对比度要求。若页面需要更高对比度的分隔，可通过 `color` 传入语义色或自定义颜色。

## API

### VtDivider

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `vertical` | `boolean` | `false` | 垂直分割线；适合放在 flex 行内，高度自动撑满 |
| `inset` | `boolean` | `false` | 内缩：水平线左侧缩进 72px；垂直线上下各 8px |
| `length` | `number \| string` | — | 线长：数字 / 数字字符串按 `px`，其他按 CSS 长度；水平写 `width`、垂直写 `height` |
| `thickness` | `number \| string` | — | 线宽：数字 / 数字字符串按 `px`，其他按 CSS 线宽；水平写 `border-top-width`、垂直写 `border-right-width` |
| `color` | `string` | — | 语义色名或任意 CSS 颜色；语义色使用令牌，自定义颜色写内联 `color` |

`VtDivider` 不接收插槽。其他属性（`class`、`style`、`id`、`aria-*`、`data-*`、事件监听等）透传到 `<hr>` 根元素；外部 `style` 与内部的 `length` / `thickness` 样式合并，同名属性以外部为准。组件库不提供工具类，垂直居中、间距等请由使用方（模板项目的 UnoCSS 兼容层或自定义 class）处理。

> 当前实现为 Vuetify `VDivider` 的常用子集：未包含 `opacity` 属性与带文字内容的默认插槽（Vuetify 会额外渲染 `div.v-divider__wrapper` 包裹两段线）。默认主题页面里的分割线调用都是纯分隔形态（无插槽内容），常用 `vertical` / `inset` 与外部间距 class，用本页的 props 组合即可覆盖。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-divider` | `data-vt-part="divider"`、`data-vertical`、`data-inset`（存在即生效）、`data-color`（仅语义色）、`role="separator"`、`aria-orientation="horizontal" \| "vertical"` |

- 显式传入 `role="separator"` 时仍输出 `aria-orientation`；传入其他 `role`（如 `presentation`）时不输出 `aria-orientation`，与 Vuetify 一致。
- 非语义色（如 `color="#ff0000"`）不输出 `data-color`，改为内联 `style="color: #ff0000"`；无法识别的颜色名会被忽略。
- 外部 `aria-orientation`、`role` 等属性会覆盖组件生成的同名属性。

## 进阶说明

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 水平线 | `display: block`、`flex: 1 1 100%`、`height: 0`、`border-width: thin 0 0 0` | Vuetify `VDivider` |
| 垂直线 | `inline-flex`、`width: 0`、`border-width: 0 thin 0 0`、`margin-left: -1px`、`max-height: 100%` | Vuetify `VDivider` |
| 不透明度 | `0.12` | 默认主题`variables.border-opacity` |
| 颜色 | `currentColor`，语义色映射到 `--vt-color-*` | Vuetify `useTextColor` + 默认主题令牌 |
| 水平 inset | `margin-inline-start: 72px`、`max-width: calc(100% - 72px)` | `$divider-inset-margin` |
| 垂直 inset | `margin-block: 8px`、`max-height: calc(100% - 16px)` | `$divider-margin` |
| 过渡 | `transition: inherit` | Vuetify `VDivider` |

组件库不带全局 reset，因此 `divider.css` 在根元素上清零 `<hr>` 的浏览器默认外边距，保证与其他组件相邻时不会出现额外间距。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Card 卡片](/components/card)
- [Grid 栅格布局](/components/grid)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
