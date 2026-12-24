# Avatar 头像

用于展示用户头像、图标或首字母缩写，支持多种尺寸、形状与组合。

## 基础示例

<Demo src="avatar/colors" title="Colors">

使用 `color` 属性改变头像的背景颜色。

</Demo>

<Demo src="avatar/tonal" title="Tonal">

使用 `variant="tonal"` 创建浅色背景头像。

</Demo>

<Demo src="avatar/sizes" title="Sizes">

`size` 属性用于调整头像的高度和宽度。

</Demo>

<Demo src="avatar/icons" title="Icons">

通过 `icon` 属性渲染图标头像。

</Demo>

<Demo src="avatar/rounded" title="Rounded">

`rounded` 属性用于改变头像的圆角。

</Demo>

<Demo src="avatar/images" title="Images">

通过 `image` 属性渲染图片头像。

</Demo>

<Demo src="avatar/group" title="Group">

使用 `avatar-group` 类作为多个头像的容器。

</Demo>

## 无障碍

- 通过默认插槽展示文字时，文字就是头像的可访问名称；纯装饰头像不需要额外标注。
- `image` 的 `alt` 会透传给 `<img>`。默认空字符串表示装饰性图片；展示真实用户时请传 `alt="姓名"` 等文本。
- 仅 `icon` 的头像默认是装饰性的（`VtIcon` 输出 `aria-hidden="true"`）。需要朗读名称时，在 `VtAvatar` 根元素上传 `aria-label`。
- 头像本身不带交互行为；需要点击时请用原生 `<button>` 包裹，或在外层元素上绑定键盘事件并补充焦点样式。
- 示例中的文本头像与带 `alt` 的图片头像均通过 axe 无障碍检查。

## API

### VtAvatar

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `size` | `number \| string` | `'default'` | 五档预设 `x-small` / `small` / `default` / `large` / `x-large`，或数字 / CSS 长度（数字按 px） |
| `color` | `string` | — | 语义色名或任意 CSS 颜色；语义色通过令牌着色，自定义颜色在 `elevated` / `flat` 下作背景、其余变体作文字色 |
| `variant` | `'elevated' \| 'flat' \| 'tonal' \| 'outlined' \| 'text' \| 'plain'` | `'flat'` | 视觉变体 |
| `icon` | `string` | — | Iconify 图标名；无默认插槽且无 `image` 时用 `VtIcon` 渲染 |
| `image` | `string` | — | 图片地址；无默认插槽时渲染 `object-fit: cover` 的 `<img>` |
| `alt` | `string` | `''` | 图片替代文本；空字符串表示装饰性图片 |
| `rounded` | `boolean \| number \| string` | `undefined` | 圆角：默认圆形；`true` 为 6px；`false` / `0` 直角；`sm` / `lg` / `xl` / `pill` / `circle` / `shaped` |
| `square` | `boolean` | `false` | 直角，等价于 `rounded="0"`；显式 `rounded` 优先 |

其他属性（`class`、`style`、`aria-*`、`data-*` 等）透传到根元素；外部 `style` 会与内部的尺寸 / 颜色样式合并。

| 插槽 | 说明 |
| --- | --- |
| `default` | 头像内容（首字母、文字或自定义元素）；存在时覆盖 `image` / `icon` |

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-avatar` | `data-vt-part="avatar"`、`data-variant`、`data-color`（仅语义色）、`data-size`（仅预设档位）、`data-rounded`（默认圆形时不输出） |
| 图片 | `.vt-avatar__image` | 原生 `<img>`，`src` / `alt` 透传 |
| 图标 | `.vt-icon` | 由 `VtIcon` 渲染，默认 `aria-hidden="true"` |
| 叠层 | `.vt-avatar__underlay` | 纯装饰，`aria-hidden="true"`；`tonal` 时显示 |

> 当前实现为 Vuetify `VAvatar` 的常用展示子集：未包含 `text`（可直接用默认插槽）、`start` / `end` 间距、`density`、`tag`、`tile`，也不支持把 `icon` 传成组件或 Iconify 对象；`image` 使用原生 `<img>` 而非 `VtImg`，因此没有懒加载与淡入过渡。`Vuetify` 默认插槽内对 `VImg` / `VIcon` 的 defaults 注入同样未实现。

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
- [Icon 图标](/components/icon)
- [Img 图片与 Responsive](/components/img)
