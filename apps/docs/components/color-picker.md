# ColorPicker 颜色选择器

颜色选择器让用户可视化地选颜色，并得到规范化的 HEX 值。

## 何时使用

- **主题色或标签颜色设置**：让用户直接拖动选色。
- **表单里的颜色字段**：需要拿到标准 HEX 值提交给后端。
- **需要颜色面板、色相滑杆或预设色**：统一在弹层或面板里选择。

## 安装

```ts
import { VtColorPicker } from '@vuetique/ui'
```

## 基础用法

<Demo src="color-picker/basic" title="基础用法">

最简写法只绑定 `v-model`：上方是饱和 / 明度面板，下方是色相、透明度滑杆与 HEX 输入，最底部是预设色。

`v-model` 接受 HEX 字符串（如 `#7367F0`），也接受 `rgb()` / `rgba()` / `hsl()` / `hsla()` 作为初始值；交互回写统一为**大写** HEX。透明度小于 1 时回写 8 位 `#RRGGBBAA`。不传 `modelValue` 时为非受控，组件维护内部颜色并照常触发 `update:modelValue`。

</Demo>

## 常见场景

### 模式切换与透明度

<Demo src="color-picker/modes" title="模式切换、透明与阴影">

`mode` 决定当前输入模式，`modes` 限定可切换的列表；模式按钮点击后在 `modes` 中循环并触发 `update:mode`，可配合 `v-model:mode` 受控。`mode` 不在 `modes` 中时自动回退到 `modes` 第一项；只有一个模式时不显示切换按钮。`hide-alpha` 可隐藏透明度滑杆，`elevation` 控制阴影档位。

</Demo>

### 预设色、隐藏输入与禁用

<Demo src="color-picker/swatches" title="预设色、隐藏输入与禁用">

`swatches` 支持单行字符串数组或多行二维数组，无效颜色会被过滤；`swatches-max-height` 限制预设色区域最大高度（默认 150px）。`show-swatches` 默认 `true`，设为 `false` 可隐藏预设区。`hide-inputs` 隐藏 HEX / RGB / HSL 输入与模式按钮，`hide-canvas` 隐藏饱和 / 明度面板，`disabled` 禁用全部交互。

</Demo>

## 无障碍

- 饱和 / 明度面板是一个可聚焦的 `role="slider"`：`aria-label="饱和度与明度"`，`aria-valuenow` 为饱和度百分比，`aria-valuetext` 同时播报饱和度与明度；方向键每步 1%，按住 Shift 每步 10%，`disabled` 时 `tabindex="-1"` 并忽略交互。
- 色相与透明度滑杆是原生 `<input type="range">`，分别带 `aria-label="色相"` 与 `aria-label="不透明度"`，键盘操作、最小值 / 最大值由浏览器原生提供。
- 模式切换按钮文本即当前模式（`HEX` / `RGB` / `HSL`），并用 `aria-label` 说明行为；输入框各自带 `aria-label`（`HEX`、`R` / `G` / `B`、`H` / `S` / `L`）。
- 预设色是原生 `<button type="button">`，带 `aria-label="选择颜色 #XXXXXX"`，当前选中项带 `aria-pressed="true"` 与对勾图标，前景对勾颜色按亮度自动选择黑或白。
- 聚焦时显示 2px 焦点环；`disabled` 时所有控件禁用或移除交互。

## API

### VtColorPicker

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `string` | —（非受控，初始 `#000000`） | 颜色字符串，HEX 或 `rgb()` / `rgba()` / `hsl()` / `hsla()`；配合 `v-model` 使用 |
| `mode` | `'hex' \| 'rgb' \| 'hsl'` | `'hex'` | 当前输入模式；不在 `modes` 中时回退到 `modes` 第一项 |
| `modes` | `('hex' \| 'rgb' \| 'hsl')[]` | `['hex', 'rgb', 'hsl']` | 允许切换的模式列表，自动去重并过滤无效项；为空时回退默认三项 |
| `showSwatches` | `boolean` | `true` | 是否显示预设色区域；Vuetify 默认 `false`，本组件按票据要求默认 `true` |
| `swatches` | `string[] \| string[][]` | 主题语义色（兜底固定六色） | 预设色，一维为单行、二维为多行；默认挂载时读取 `--vt-color-primary` / `secondary` / `success` / `info` / `warning` / `danger`，不可读时使用 `#7367F0`、`#808390`、`#28C76F`、`#00BAD1`、`#FF9F43`、`#FF4C51` |
| `hideInputs` | `boolean` | `false` | 隐藏 HEX / RGB / HSL 输入与模式切换按钮 |
| `hideCanvas` | `boolean` | `false` | 隐藏饱和 / 明度面板（色相与透明度滑杆仍保留） |
| `hideAlpha` | `boolean` | `false` | 隐藏透明度滑杆 |
| `elevation` | `number \| string` | `2` | 阴影档位 0–24，对应 `--vt-elevation-*`；0 移除阴影，越界或非法值回退 2 |
| `disabled` | `boolean` | `false` | 禁用全部交互与输入，并降低不透明度 |
| `swatchesMaxHeight` | `number \| string` | `150` | 预设色区域最大高度，数字按 px 处理 |

其他属性（`class`、`style`、`id`、`aria-*`、`data-*` 等）透传到根元素；外部 `style` 会与内部的 CSS 变量合并。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `string`（大写 HEX，含透明度时为 8 位） | 颜色变化时触发；受控 / 非受控都会触发 |
| `update:mode` | `'hex' \| 'rgb' \| 'hsl'` | 点击模式按钮切换模式时触发 |

### 数据属性与部件

| 部件 | 选择器 | 数据属性与状态 |
| --- | --- | --- |
| 根元素 | `.vt-color-picker` | `data-vt-part="color-picker"`、`data-mode`、`data-elevation`、`data-disabled`（仅禁用） |
| 面板 | `.vt-color-picker__canvas` | `data-vt-part="color-picker-canvas"`、`role="slider"`、`aria-label="饱和度与明度"`、`aria-valuenow` / `aria-valuetext`、`aria-disabled` |
| 面板圆点 | `.vt-color-picker__dot` | `data-vt-part="color-picker-dot"`，内联 `left` / `top` 为百分比位置 |
| 预览与滑杆 | `.vt-color-picker__preview`、`.vt-color-picker__slider` | `data-vt-part="color-picker-preview"`、`color-picker-hue`、`color-picker-alpha` |
| 色相 / 透明度输入 | `input[type="range"]` | `data-vt-part="color-picker-hue-input"` / `color-picker-alpha-input`，原生范围输入 |
| 输入区 | `.vt-color-picker__edit` | `data-vt-part="color-picker-edit"`，`hideInputs` 时不渲染 |
| 输入框 | `.vt-color-picker__input` | `data-vt-part="color-picker-input"`、`data-channel="hex" \| "r" \| "g" \| "b" \| "h" \| "s" \| "l"` |
| 模式按钮 | `.vt-color-picker__mode` | `data-vt-part="color-picker-mode"`，文本为当前模式大写 |
| 预设色区 | `.vt-color-picker__swatches` | `data-vt-part="color-picker-swatches"`、`role="group"`、`aria-label="预设颜色"` |
| 预设色块 | `.vt-color-picker__swatch` | `data-vt-part="color-picker-swatch"`、`data-color`、`data-selected`（仅当前颜色）、`aria-pressed` |

## 进阶说明

### 组件组成

| 部件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| 饱和 / 明度面板 | `VColorPickerCanvas` | 用 CSS 渐变绘制色相底色 + 明度 / 饱和度遮罩，圆点指示当前位置；支持指针拖动与方向键 |
| 预览与滑杆 | `VColorPickerPreview` | 左侧圆形预览点，右侧色相滑杆与透明度滑杆 |
| 输入区 | `VColorPickerEdit` | 依当前模式渲染 HEX / RGB / HSL 输入框，以及模式切换按钮 |
| 预设色 | `VColorPickerSwatches` | 按行渲染色块，当前颜色高亮并带对勾 |

### 默认样式与 Vuetify 映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 宽度 / 圆角 | 300px / `--vt-radius-xs`（4px） | Vuetify `VColorPicker` |
| 默认阴影 | `--vt-elevation-2` | Vuetify `$color-picker-elevation: 2` |
| 面板高度 / 指示点 | 150px / 15px | Vuetify `VColorPickerCanvas` |
| 面板底色 | 当前色相 HSL 纯色 + 纵向黑 → 透明 + 横向白 → 透明 | Vuetify canvas 绘制逻辑（改用 CSS 渐变） |
| 预览点 | 30px 圆形 + 棋盘格透明底 | Vuetify `VColorPickerPreview` |
| 滑杆轨道 / 滑块 | 16px 高，轨道 8px；滑块 14px | Vuetify `VSlider` 默认值 |
| 控制区 / 输入区间距 | 内边距 16px；输入区间距 8px、与滑杆间距 24px | Vuetify `VColorPicker` |
| 预设色块 / 行间距 | 45px × 18px、圆角 2px、居中换行、区间距 8px | Vuetify `VColorPickerSwatches` |
| 主题预设色 | primary、secondary、success、info、warning、danger 的 `--vt-color-*` | 默认主题`theme.js` 默认色板 |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子；色相彩虹与黑白遮罩属于色彩空间本身的光谱，保留固定渐变值。透明度轨道与预设色块使用统一棋盘格变量 `--vt-color-picker-checkerboard`。

> 当前实现为 Vuetify `VColorPicker` 的核心子集，未包含：吸管（eyedropper）、`rgba` / `hsla` / `hexa` 独立模式、Canvas 2D 像素绘制、`hideSliders`、`width` / `canvasHeight` / `dotSize` / `modeSwitch` 等尺寸与布局属性；模式切换采用单按钮循环而非下拉菜单。管理后台模板没有直接使用 `VColorPicker`，因此以上能力不在本票据范围内。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Alert 提示](/components/alert)
- [Btn 按钮](/components/button)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
