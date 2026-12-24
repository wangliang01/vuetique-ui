# Alert 提示条

用于向用户展示需要关注的信息，支持语义类型、变体、边框、图标和关闭操作。

## 基础示例

<Demo src="alert/basic" title="Basic">

基础提示条，支持标题与可关闭按钮。

</Demo>

<Demo src="alert/colors" title="Colors">

`color` 属性用于改变提示条的背景颜色。

</Demo>

<Demo src="alert/icons" title="Icons">

`icon` 属性用于在内容开头添加图标；指定 `type` 时会覆盖默认图标，设为 `false` 可完全隐藏图标。

</Demo>

<Demo src="alert/border" title="Border">

`border` 属性可为提示条四个边之一添加边框，并与 `color`、`type`、`icon` 组合使用。

</Demo>

<Demo src="alert/colored-border" title="Colored Border">

`colored-border` 属性会去掉背景以突出边框；设置了 `type` 时使用类型默认色，否则使用当前主题的反色。

</Demo>

<Demo src="alert/density" title="Density">

`density` 属性支持 `default`、`comfortable`、`compact` 三档，用于降低提示条高度。

</Demo>

<Demo src="alert/type" title="Type">

`type` 属性提供 `success`、`info`、`warning`、`error` 四种预设样式，每种都有默认图标与颜色。

</Demo>

<Demo src="alert/closable" title="Closable">

`closable` 属性会在提示条末尾添加关闭按钮，点击后把值设为 `false` 并隐藏提示。

</Demo>

<Demo src="alert/v-model-support" title="v-model support">

点击关闭后会把绑定值设为 `false`；通过 `v-model` 重新设为 `true` 即可恢复显示。

</Demo>

<Demo src="alert/outlined" title="Outlined">

`variant="outlined"` 会反转样式：背景透明，颜色作用在文字和边框上。

</Demo>

<Demo src="alert/tonal" title="Tonal">

`variant="tonal"` 使用柔和的浅色背景来表现语义色。

</Demo>

<Demo src="alert/elevation" title="Elevation">

`elevation` 属性用于控制提示条的阴影层级。

</Demo>

<Demo src="alert/prominent" title="Prominent">

添加 `alert-prominent` 类可让提示条更醒目，并放大图标。

</Demo>

## 无障碍

- 根元素固定输出 `role="alert"`，提示出现时会被辅助技术播报；需要其他语义时可传 `role` 覆盖。
- 图标（`prepend`）与 `tonal` 叠层是纯装饰，均带 `aria-hidden="true"`。
- 内置关闭按钮是原生 `<button type="button">`，默认 `aria-label="关闭"`，可用 `close-label` 改成更具体的文案；键盘可聚焦，聚焦时显示 2px 焦点环。
- 语义色、密度与变体只影响视觉，不改变内容顺序与可访问名称。

## API

### VtAlert

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'success' \| 'info' \| 'warning' \| 'error'` | — | 提示类型：决定默认图标与语义色 |
| `variant` | `'elevated' \| 'flat' \| 'tonal' \| 'outlined' \| 'text' \| 'plain'` | `'flat'` | 视觉变体 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'comfortable'` | 行高密度；默认值取自 默认主题`defaults.js` |
| `color` | `string` | — | 语义色名或任意 CSS 颜色；不传时取 `type` |
| `closable` | `boolean` | `false` | 显示内置关闭按钮 |
| `closeLabel` | `string` | `'关闭'` | 关闭按钮的可访问名称 |
| `icon` | `boolean \| string` | — | `false` 隐藏默认图标；字符串覆盖默认图标；不传时按 `type` 取默认图标 |
| `modelValue` | `boolean` | —（非受控，初始可见） | 受控显示状态；配合 `v-model` 使用 |
| `title` | `string \| number` | — | 标题，自动渲染为 `VtAlertTitle` |
| `text` | `string \| number` | — | 正文 |
| `elevation` | `number \| string` | 见说明 | 阴影档位 0–24；`elevated` 默认 1，其余变体默认 0；显式值优先 |

其他属性（`class`、`style`、`id`、`aria-*`、`data-*` 等）透传到根元素；外部 `style` 会与内部的阴影变量合并。外部 `role` 可覆盖默认的 `role="alert"`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 点击关闭按钮时发出 `false`；受控 / 非受控都会触发 |
| `click:close` | `MouseEvent` | 点击内置关闭按钮时触发 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 追加在标题与正文之后的主体内容 |
| `title` | 标题内容，覆盖 `title` 属性 |
| `text` | 正文内容，覆盖 `text` 属性 |

### VtAlertTitle

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tag` | `string` | `'div'` | 根标签名；需要标题层级时可传 `'h2'` / `'h3'` 等 |

插槽 `default`：标题内容。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-alert` | `data-vt-part="alert"`、`role="alert"`、`data-type`、`data-variant`、`data-density`、`data-color`（仅语义色）、`data-elevation`（解析后的档位） |
| 图标区 | `.vt-alert__prepend`、`.vt-alert__icon` | `data-vt-part="alert-prepend"`；图标是纯装饰（`aria-hidden="true"`） |
| 内容区 | `.vt-alert__content` | `data-vt-part="alert-content"` |
| 关闭区 | `.vt-alert__close`、`.vt-alert__close-btn` | `data-vt-part="alert-close"`；按钮带 `aria-label` |
| 叠层 | `.vt-alert__underlay` | `aria-hidden="true"`，仅 `tonal` 变体显示 16% 叠色 |
| 标题 | `.vt-alert-title` | `data-vt-part="alert-title"` |

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtAlert` | `VAlert` | 根节点，承载类型、变体、密度、颜色、关闭、图标与阴影 |
| `VtAlertTitle` | `VAlertTitle` | 标题：h5 字号（1.125rem）、行高 1.5rem、字重 500；默认 `div`，可用 `tag` 更换标签 |

渲染顺序与 Vuetify 一致：`prepend`（图标）→ `content`（标题 → 正文 → 默认插槽）→ `close`。`VtAlert` 的 `title` 属性或 `title` 插槽会自动生成 `VtAlertTitle`。

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 布局 | `prepend content append close` 两行网格，内容区跨两行垂直居中 | Vuetify `VAlert` |
| 基础内边距 / 圆角 | 16px / 4px | Vuetify `VAlert` |
| density | `default` 16px、`comfortable` 12px、`compact` 8px | Vuetify `VAlert` |
| density 圆角 | `default` 8px；`comfortable` / `compact` 4px | 默认主题`_alert.scss` |
| prepend 方块 | 30px × 30px，圆角 6px，图标 22px | 默认主题`_alert.scss` |
| flat / elevated 彩色 prepend | 反白底（`--vt-color-text-on-accent`）+ elevation 2 + 语义色图标 | 默认主题`_alert.scss` |
| tonal 彩色 prepend | 语义色实底 + 反白图标 | 默认主题`_alert.scss` |
| outlined 彩色 prepend | 16% 语义色底（`--vt-color-*-soft`） | 默认主题`_alert.scss` |
| 标题 | 1.125rem / 行高 1.5rem / 下边距 4px | 默认主题`$alert-title-font-size` / `$alert-title-line-height` |
| 正文 | 行高 22px | 默认主题`_alert.scss` |
| 关闭图标 | 20px | 默认主题`_alert.scss` |
| `plain` 不透明度 | 0.62，悬停 / 聚焦恢复 1 | Vuetify `VAlert` |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子，不写具体色值。

> 当前实现为 Vuetify `VAlert` 的常用子集，未包含：`border` / `borderColor`、`prominent`、`closeIcon`、`rounded`、`tag`、`theme`、`location` / `position`、`width` / `height` / `min-*` / `max-*` 尺寸属性，以及 `prepend` / `append` / `close` 插槽。管理后台模板里的 `border` 与 `prominent` 用法不在本票据范围内；如有需要可后续按同样模式补充。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Card 卡片](/components/card)
- [Btn 按钮](/components/button)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
