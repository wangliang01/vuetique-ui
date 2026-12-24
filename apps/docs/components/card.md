# Card 卡片

用于承载一组相关信息和操作，支持基础、导航、纯色与可折叠卡片。

## 基础示例

<Demo src="card/basic" title="Basic">

基础卡片示例集合，包含多种卡片布局与操作。

</Demo>

<Demo src="card/navigation" title="Navigation">

带导航标签页的卡片。

</Demo>

<Demo src="card/solid" title="Solid">

纯色背景卡片。

</Demo>

<Demo src="card/actions" title="Card Actions">

带折叠、刷新、移除等操作栏的卡片。

</Demo>

## 无障碍

- 根元素默认是 `<div>`，不添加额外 role；需要语义容器时可用 `tag` 渲染为 `<section>` / `<article>`。标题需要参与页面标题层级时，给 `VtCardTitle` 传 `tag="h2"` 等标签。
- `loading` 时根元素输出 `aria-busy="true"`；进度条与 `tonal` 叠层（`.vt-card__underlay`）是纯装饰，带 `aria-hidden="true"`。
- `disabled` 时输出 `aria-disabled="true"` 与 `tabindex="-1"`；卡片本身不接管内部焦点，内部交互控件仍需自行禁用。
- 卡片不绑定键盘事件；`VtCardActions` 中的操作请使用原生语义元素（如 `<button>`）或按钮组件。
- `VtCardTitle` 默认 `white-space: nowrap` 并单行省略，超长标题会显示省略号。

## API

### VtCard

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `'elevated' \| 'flat' \| 'tonal' \| 'outlined' \| 'text' \| 'plain'` | `'elevated'` | 视觉变体 |
| `elevation` | `number \| string` | 见说明 | 阴影档位 0–24；不传时 `elevated` 为 6、其余变体为 0；显式值优先于 `flat` / `border`；非法值回退默认 |
| `color` | `string` | — | 语义色名或任意 CSS 颜色；语义色通过令牌着色，自定义颜色在 `elevated` / `flat` 下作背景、其余变体作文字色 |
| `rounded` | `boolean \| number \| string` | `undefined` | 圆角：默认 6px；`true` 同默认；`false` / `0` 直角；`sm` / `lg` / `xl` / `pill` / `circle` / `shaped` |
| `flat` | `boolean` | `false` | 去掉阴影，等价于 Vuetify `flat` |
| `border` | `boolean` | `false` | 添加 thin 边框，未传 `elevation` 时去掉阴影 |
| `loading` | `boolean` | `false` | 显示顶部 2px 进度条并标记 `aria-busy="true"` |
| `disabled` | `boolean` | `false` | 禁用视觉与指针交互 |
| `title` | `string \| number` | — | 标题；等价于在 `VtCardItem` 中放 `VtCardTitle` |
| `subtitle` | `string \| number` | — | 副标题；等价于在 `VtCardItem` 中放 `VtCardSubtitle` |
| `text` | `string \| number` | — | 正文；等价于放一个 `VtCardText` |
| `width` / `height` | `number \| string` | — | 尺寸；数字或数字字符串按 px，其余字符串原样（如 `'100%'`、`'auto'`） |
| `minWidth` / `minHeight` | `number \| string` | — | 最小尺寸，单位规则同上 |
| `maxWidth` / `maxHeight` | `number \| string` | — | 最大尺寸，单位规则同上；常用 `maxWidth="300"` 限制卡片宽度 |
| `tag` | `string` | `'div'` | 渲染的标签名 |

其他属性（`class`、`style`、`aria-*`、`data-*` 等）透传到根元素；外部 `style` 会与内部的阴影样式变量合并。

| 插槽 | 说明 |
| --- | --- |
| `default` | 默认主体内容，通常放 `VtCardItem` / `VtCardText` / `VtCardActions` 等子组件 |
| `prepend` | 头部区前置内容；传入后会自动渲染 `VtCardItem` |
| `title` | 标题内容，覆盖 `title` 属性 |
| `subtitle` | 副标题内容，覆盖 `subtitle` 属性 |
| `append` | 头部区后置内容 |
| `item` | 追加在 `VtCardItem` 内容区末尾（标题、副标题之后）；仅在渲染 `VtCardItem` 时生效 |
| `text` | 正文内容，覆盖 `text` 属性 |
| `actions` | 操作区内容；传入后才渲染 `VtCardActions` |
| `loader` | 替换 `loading` 时的默认进度条 |

### VtCardItem

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string \| number` | — | 标题文字 |
| `subtitle` | `string \| number` | — | 副标题文字 |
| `tag` | `string` | `'div'` | 根标签名 |

| 插槽 | 说明 |
| --- | --- |
| `prepend` | 前置区内容（图标、头像等） |
| `default` | 追加在内容区标题、副标题之后的内容 |
| `title` | 标题内容，覆盖 `title` 属性 |
| `subtitle` | 副标题内容，覆盖 `subtitle` 属性 |
| `append` | 后置区内容 |

### VtCardTitle

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tag` | `string` | `'div'` | 根标签名；需要标题层级时可传 `'h2'` / `'h3'` 等 |

插槽 `default`：标题内容。

### VtCardSubtitle

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `opacity` | `number \| string` | —（1） | 写入 `--vt-card-subtitle-opacity`，调整副标题整体不透明度 |
| `tag` | `string` | `'div'` | 根标签名 |

插槽 `default`：副标题内容。

### VtCardText

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `opacity` | `number \| string` | —（1） | 写入 `--vt-card-text-opacity`，调整正文整体不透明度 |
| `tag` | `string` | `'div'` | 根标签名 |

插槽 `default`：正文内容。

### VtCardActions

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `tag` | `string` | `'div'` | 根标签名 |

插槽 `default`：操作内容。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-card` | `data-vt-part="card"`、`data-variant`、`data-color`（仅语义色）、`data-elevation`（解析后的档位）、`data-rounded`、`data-flat`、`data-border`、`data-loading`、`data-disabled`；`disabled` 时输出 `aria-disabled="true"` 与 `tabindex="-1"`，`loading` 时输出 `aria-busy="true"` |
| 加载条 | `.vt-card__loader`、`.vt-card__loader-bar` | `aria-hidden="true"` |
| 叠层 | `.vt-card__underlay` | `aria-hidden="true"` |
| 头部区 | `.vt-card-item`、`.vt-card-item__prepend`、`.vt-card-item__content`、`.vt-card-item__append` | `data-vt-part="card-item"` |
| 标题 | `.vt-card-title` | `data-vt-part="card-title"` |
| 副标题 | `.vt-card-subtitle` | `data-vt-part="card-subtitle"` |
| 正文 | `.vt-card-text` | `data-vt-part="card-text"` |
| 操作区 | `.vt-card-actions` | `data-vt-part="card-actions"` |

`data-flat`、`data-border`、`data-loading`、`data-disabled` 为存在即生效的布尔钩子；`data-rounded` 在默认圆角时不输出。

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtCard` | `VCard` | 卡片容器根节点，承载 `variant` / `elevation` / `color` / `rounded` / `flat` / `border` / `loading` / `disabled` / 尺寸属性 |
| `VtCardItem` | `VCardItem` | 头部区：`prepend` / `content` / `append` 三栏网格，统一 24px 内边距；`content` 内依次是标题、副标题与默认插槽 |
| `VtCardTitle` | `VCardTitle` | 标题：h5 字号、90% `--vt-color-on-background`；独立使用时内边距 `8px 16px`，放在 `VtCardItem` 内时去掉内边距 |
| `VtCardSubtitle` | `VCardSubtitle` | 副标题：subtitle-1 字号、55% `--vt-color-on-background`，可设 `opacity` |
| `VtCardText` | `VCardText` | 正文区：body-1 字号、24px 内边距；相邻正文区自动去掉上方内边距 |
| `VtCardActions` | `VCardActions` | 底部操作区：横向 flex 排列，内边距 `0 12px 12px` |

渲染顺序与 Vuetify 一致：`VtCardItem` → `VtCardText` → 默认插槽 → `VtCardActions`。`VtCard` 的 `prepend` / `title` / `subtitle` / `append` / `item` 插槽由内部 `VtCardItem` 承载（存在 `title`、`subtitle` 属性或 `prepend` / `title` / `subtitle` / `append` 插槽之一时才渲染头部区），`text` 插槽由内部 `VtCardText` 承载，传入 `actions` 插槽时才渲染 `VtCardActions`。

默认样式取自 默认主题对 Vuetify 的覆盖值（标题 1.125rem、正文 0.9375rem、卡片文字为 70% `--vt-color-on-surface`、item 与 text 内边距 24px 等），全部通过 `--vt-*` 语义令牌与 `data-*` 属性实现，样式源码不写具体色值。多张卡片相邻排列时，可使用外部 `class` 或工具类控制间距。

> 当前实现为 Vuetify `VCard` 的常用视觉与状态子集：未包含 `prependAvatar` / `prependIcon` / `appendAvatar` / `appendIcon`、`image`、`link`、`hover`、`density` 等属性；这些场景可用 `prepend` / `append` 插槽与透传属性自行组合。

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
- [主题](/guide/theming)
- [Button 按钮](/components/button)
