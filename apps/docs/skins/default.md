# 默认皮肤

默认皮肤就是 `@vuetique/ui` 自带的那套样式，风格参考 默认主题：紫色主色 `#7367F0`、Public Sans 字体、6px 圆角基准和多档阴影，并准备了亮色 / 暗色两套变量。

常用组件和视觉选项都已经配好，比如按钮有 6 种变体、多种尺寸和语义色；想大幅调整时，换一个主色就能生成整套新配色，也可以按需覆盖颜色、圆角等变量。

## 使用

在应用入口引入样式，并从同一包中导入 `Vt*` 组件：

```ts
// main.ts
import '@vuetique/ui/index.css'
```

```ts
import { VtBtn, VtTextField, VtFileInput, VtSelect, VtAutocomplete, VtCombobox, VtOtpInput } from '@vuetique/ui'
```

`@vuetique/ui` 依赖 `@vuetique/core`；样式入口汇总了设计令牌与全部组件样式。

## 包含的组件

| 组件 | 导出 | 文档 |
| --- | --- | --- |
| 按钮 | `VtBtn` | [Button](/components/button) |
| 输入框 | `VtTextField` | [TextField](/components/text-field) |
| 文件选择 | `VtFileInput` | [FileInput](/components/file-input) |
| 复选框 | `VtCheckbox` | [Checkbox](/components/checkbox) |
| 单选组 | `VtRadioGroup`、`VtRadio` | [RadioGroup](/components/radiogroup) |
| 表单字段 | `VtFormField` | [FormField](/components/formfield) |
| 开关 | `VtSwitch` | [Switch](/components/switch) |
| 滑杆 | `VtSlider`、`VtRangeSlider` | [Slider](/components/slider) |
| 选择器 | `VtSelect` | [Select](/components/select) |
| 自动补全 | `VtAutocomplete` | [Autocomplete](/components/autocomplete) |
| 组合框 | `VtCombobox` | [Combobox](/components/combobox) |
| 验证码输入 | `VtOtpInput` | [OtpInput](/components/otp-input) |

## 组件预览

<Demo src="button/variants" title="VtBtn：6 种变体">
同一套按钮的 6 种外观：`elevated`、`flat`、`tonal`、`outlined`、`text`、`plain`。
</Demo>

<Demo src="text-field/icons" title="VtTextField：前后缀插槽">
给输入框加上前置图标或后置按钮，位置和样式会自动对齐。
</Demo>

<Demo src="file-input/basic" title="VtFileInput：文件选择与校验">
选择文件，并演示选中后的反馈和校验提示。
</Demo>

<Demo src="checkbox/indeterminate" title="VtCheckbox：全选与半选">
选中一部分子项时，父级复选框显示半选状态。
</Demo>

<Demo src="switch/basic" title="VtSwitch：基础用法">
开始 / 停止这类立即生效的开关用法。
</Demo>

<Demo src="select/basic" title="VtSelect：基础用法">
点击展开选项，选中后显示对应标题。
</Demo>

<Demo src="autocomplete/basic" title="VtAutocomplete：基础用法">
输入关键词，自动筛选匹配的选项。
</Demo>

<Demo src="combobox/basic" title="VtCombobox：输入创建新值">
输入列表里没有的内容时，可以直接创建新选项。
</Demo>

<Demo src="otp-input/basic" title="VtOtpInput：分格验证码输入">
逐格输入验证码，支持自动前进、退格和粘贴。
</Demo>

<Demo src="formfield/full-form" title="VtFormField 组合表单">
用 FormField 组合多个控件，标签、说明和错误提示会自动关联。
</Demo>

## 主题

### 深色主题

深色主题是一组同名语义令牌的覆盖。给 `<html>` 或任意容器添加 `.vt-theme-dark`（或 `data-vt-theme="dark"`）；在深色容器中需要局部切回浅色时，添加 `.vt-theme-light`（或 `data-vt-theme="light"`）。

<Demo src="theme/dark" title="浅色与深色令牌">
同一组组件在浅色和深色主题下的对照。
</Demo>

### 自定义主题

- 更换品牌色：传入一个主色种子，自动派生亮 / 暗两套品牌令牌，见 [主题](/guide/theming)。
- 调整圆角等其他令牌：在容器上覆盖语义令牌，见 [设计令牌](/guide/tokens)。

## 样式约定

- **颜色只出现在色板层**：组件样式不写具体色值，只使用 `--vt-color-*`、`--vt-radius-*` 等语义令牌；需要深浅变化时使用 `color-mix()`。
- **状态只认 DOM 属性**：通过 `[data-state='checked']`、`[data-highlighted]`、`[data-disabled]`、`[data-invalid]` 等属性选择状态，不使用 JavaScript 拼接状态类名。
- **变体只认 data 属性**：`data-size`、`data-color`、`data-variant` 在组件样式中重新赋值局部变量（如 `--vt-btn-*`、`--vt-switch-*`、`--vt-select-*`）。
- **动画避开 `transform`**：Select 浮层的入场动画使用独立的 `translate` 属性（Floating UI 占用行内 `transform` 定位）；在 `prefers-reduced-motion` 下关闭动画与过渡。
- **焦点可见**：`:focus-visible` 使用 `--vt-color-focus-ring`；Select 展开状态使用 `color-mix()` 生成外圈。

## 另请参阅

- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
