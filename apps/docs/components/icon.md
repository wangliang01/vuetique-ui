# Icon 图标

图标组件把内置的图标数据渲染成 SVG，不依赖网络，开箱就能用。

## 何时使用

- **按钮或菜单图标**：给操作配上直观的图形。
- **状态提示**：成功、警告、错误旁边的小图标。
- **离线环境**：不想额外加载网络图标资源时使用自带图标集。

## 安装

```ts
import { VtIcon } from '@vuetique/ui'
```

`@iconify/vue` 是 `@vuetique/ui` 的运行时依赖，安装皮肤包时会一并安装，无需额外配置。

## 基础用法

<Demo src="icon/basic" title="tabler / mdi / fa 图标">

三个内置图标集（tabler / mdi / fa）都走同一套离线图标存储，字符串写法与规范写法等价。

</Demo>

## 常见场景

### 尺寸

`size` 支持 Vuetify 的五个档位、数字（按 px）与任意 CSS 长度；不传时继承父级字号（`1em`）：

| 取值 | 字号 |
| --- | --- |
| `'x-small'` | `1em` |
| `'small'` | `1.25em` |
| `'default'` | `1.5em` |
| `'large'` | `1.75em` |
| `'x-large'` | `2em` |
| `20` / `'20'` | `20px`（数字或数字字符串按 px） |
| `'1.25rem'` 等 CSS 长度 | 原样使用 |

<Demo src="icon/sizes" title="尺寸档位与自定义尺寸">

演示「尺寸档位与自定义尺寸」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

### 颜色

`color` 传语义色名时输出 `data-color`，由 `--vt-color-*` 语义令牌着色，亮 / 暗主题自动切换：

| 语义色 | 令牌 |
| --- | --- |
| `primary` / `secondary` / `success` / `info` / `warning` / `danger` | `--vt-color-{name}` |
| `high-emphasis` | `--vt-color-text` |
| `medium-emphasis` | `--vt-color-text-muted` |
| `disabled` | `--vt-color-text-disabled` |

<Demo src="icon/colors" title="语义色与任意 CSS 颜色">

其余取值视为任意 CSS 颜色（`#hex`、`rgb()`、`hsl()`、`var(--*)` 等），写入内联变量 `--vt-icon-color`。图标默认使用 `currentColor`，不传 `color` 时继承父级文字色。

</Demo>

### 布局、状态与回退

- `start` / `end`：在图标右侧 / 左侧留出 8px 间距（`margin-inline-end` / `margin-inline-start`），用于按钮与文字前后。
- 绑定 `@click` 等点击监听后，根元素输出 `data-clickable`、`role="button"` 与 `tabindex="0"`，鼠标指针变为 `pointer`。
- `disabled`：不透明度 0.38、禁止指针事件（`pointer-events: none`），并输出 `aria-disabled="true"`；可点击图标的 `tabindex` 变为 `-1`。
- 图标名不可用时回退渲染默认插槽。

<Demo src="icon/states" title="start / end、点击、disabled 与未知图标回退">

演示「start / end、点击、disabled 与未知图标回退」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

## 无障碍

- 默认按装饰性图标处理：根元素与内部 `<svg>` 都带 `aria-hidden="true"`，不进入无障碍树。
- 传 `label`（或外部 `aria-label`）后，根元素变为 `role="img"` 并输出 `aria-label`，同时移除 `aria-hidden`。
- 绑定点击监听后，根元素变为 `role="button"`、`tabindex="0"`；`disabled` 时 `tabindex="-1"` 且 `aria-disabled="true"`。组件不接管键盘事件——可点击图标请提供 `label`，需要 Enter / Space 激活时请监听 `keydown` 或改用原生 `<button>` 包裹。
- 显式传入 `aria-hidden` / `role` / `tabindex` 时以外部属性为准。
- 纯装饰用途（按钮内与文字并排的图标）不要传 `label`，避免屏幕阅读器重复朗读。

## API

### VtIcon

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `icon` | `string` | — | Iconify 图标名：`tabler-home` 或 `tabler:home`；也可由默认插槽纯文本提供 |
| `size` | `number \| string` | — | 尺寸：数字 / 数字字符串按 px；CSS 长度原样；档位 `x-small` / `small` / `default` / `large` / `x-large`；不传时继承父级字号 |
| `color` | `string` | — | 语义色名或任意 CSS 颜色 |
| `label` | `string` | — | 可访问名称；传后 `role="img"` + `aria-label`，不再 `aria-hidden` |
| `start` | `boolean` | `false` | 前置间距（`margin-inline-end: 8px`） |
| `end` | `boolean` | `false` | 后置间距（`margin-inline-start: 8px`） |
| `disabled` | `boolean` | `false` | 禁用视觉与指针交互；可点击时 `tabindex="-1"` |
| `tag` | `string` | `'i'` | 根标签名 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 纯文本时作为图标名（`icon` 优先）；图标不可用时作为回退内容渲染 |

其他属性（`class`、`style`、`aria-*`、`data-*` 与 `@click` 等监听器）透传到根元素；外部 `style` 会与内部尺寸 / 颜色变量合并。

### 数据属性与类名

| 部件 | 类名 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-icon` | `data-vt-part="icon"`、`data-color`（仅语义色）、`data-start`、`data-end`、`data-clickable`、`data-disabled`（均为存在即生效）；自定义颜色写入内联 `--vt-icon-color` |
| 图标 | `svg` | 由 `@iconify/vue/offline` 渲染的真实 `<svg>`，`width` / `height` 为 `1em`、`aria-hidden="true"` |

## 进阶说明

### 离线图标集

`VtIcon` 使用 `@iconify/vue/offline` 的图标存储渲染 SVG，**不发任何网络请求**，SSR 与单元测试同样可用。

内置的 `preset.json` 由 `packages/ui/scripts/build-icons.mjs` 从 `@iconify-json/{tabler,mdi,fa}` 裁剪生成，随 `@vuetique/ui` 一起打包：

- 收录 431 个图标（tabler 417 / mdi 9 / fa 5）：管理后台模板源码实际用到的 425 个图标 + 组件内部默认图标 + 文档示例。
- 文件约 140 KB（gzip 约 21 KB）；作为对比，三个集合全量约 5.3 MB（gzip 约 1.1 MB）。
- tabler 图标的 `stroke-width` 按 默认主题`build-icons.js` 的做法统一从 `2` 调整为 `1.5`。
- 每个图标记录自身宽高，`fa` 的 1536 网格与 `tabler` / `mdi` 的 24 网格可以共存。

### 补充图标

**方式一：加入内置集（推荐，随库离线可用）** —— 在组件、`apps/docs/demos` 或 管理后台模板源码里使用新的图标名后重新生成：

```bash
npm run build:icons -w @vuetique/ui
```

脚本会扫描 `packages/ui/src`、`apps/docs/demos` 中的 `tabler-*` / `mdi-*` / `fa-*` 字符串，以及脚本内 `REQUIRED_ICONS` 清单。

**方式二：运行时注册完整集合** —— 需要内置集之外的任意图标时，安装对应 `@iconify-json/*` 包并注册：

```ts
import { registerIconifyCollection } from '@vuetique/ui'
import { icons as tablerIcons } from '@iconify-json/tabler'

registerIconifyCollection(tablerIcons)
```

之后即可使用 `tabler-rocket` 等全部 tabler 图标（`tabler:rocket` 同样可用）。`registerIconifyCollection(collection, prefix?)` 的第二个参数可覆盖集合前缀；集合里的别名会一并注册。

### 组件内部默认图标

其他组件（Checkbox、RadioGroup、Select 等）的内部默认图标统一使用同一套 Iconify 图标，定义在 `defaultIcons` 中（对齐 默认主题对 Vuetify `icons` / `defaults` 的覆盖），可通过 `import { defaultIcons } from '@vuetique/ui'` 读取：

| 名称 | 图标 | 名称 | 图标 |
| --- | --- | --- | --- |
| `calendar` | `tabler-calendar` | `menu` | `tabler-menu-2` |
| `collapse` | `tabler-chevron-up` | `subgroup` | `tabler-caret-down` |
| `complete` | `tabler-check` | `dropdown` | `tabler-chevron-down` |
| `cancel` | `tabler-x` | `edit` | `tabler-pencil` |
| `close` | `tabler-x` | `loading` | `tabler-refresh` |
| `delete` | `tabler-circle-x-filled` | `first` | `tabler-player-skip-back` |
| `clear` | `tabler-circle-x` | `last` | `tabler-player-skip-forward` |
| `success` | `tabler-circle-check` | `unfold` | `tabler-arrows-move-vertical` |
| `info` | `tabler-info-circle` | `file` | `tabler-paperclip` |
| `warning` | `tabler-alert-triangle` | `plus` | `tabler-plus` |
| `error` | `tabler-alert-circle` | `minus` | `tabler-minus` |
| `prev` | `tabler-chevron-left` | `sortAsc` | `tabler-arrow-up` |
| `ratingEmpty` | `tabler-star` | `sortDesc` | `tabler-arrow-down` |
| `ratingFull` | `tabler-star-filled` | `checkboxOn` | `mdi-checkbox-marked` |
| `ratingHalf` | `tabler-star-half-filled` | `checkboxOff` | `mdi-checkbox-blank-outline` |
| `next` | `tabler-chevron-right` | `checkboxIndeterminate` | `mdi-minus-box` |
| `delimiter` | `tabler-circle` | `radioOn` | `mdi-radiobox-marked` |
| `sort` | `tabler-arrow-up` | `radioOff` | `mdi-radiobox-blank` |
| `expand` | `tabler-chevron-down` |  |  |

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
