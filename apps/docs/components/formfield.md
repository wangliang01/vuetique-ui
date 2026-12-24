# FormField 表单字段

表单字段容器把标签、输入控件、帮助文字和错误提示组合在一起，并自动把它们关联起来。

## 何时使用

- **包装任意输入控件**：给输入框统一加上标签、必填星号和说明。
- **显示校验错误**：字段校验失败时自动把错误信息展示在控件下方。
- **自定义表单组合**：需要自己控制输入控件时，用字段容器保证可访问性。

## 安装

```ts
import { VtFormField, VtTextField } from '@vuetique/ui'
```

## 基础用法

<Demo src="formfield/basic" title="标签、说明与必填">

`label` 的 `for` 指向控件 `id`，`description`、`required`、`disabled`、`error` 自动关联到内部控件。

</Demo>

## 常见场景

### 校验提示

<Demo src="formfield/validation" title="校验提示">

`error` 非空即视为校验失败：显示错误文案（`role="alert"`），同时内部控件获得 `aria-invalid="true"` 与 `data-invalid`，`aria-describedby` 会同时包含 `description` 与 `error` 的 ID。校验时机与错误文案由业务逻辑决定。

</Demo>

### 配合 RadioGroup

<Demo src="formfield/radio" title="FormField 与 VtRadioGroup">

单选组没有可与之 `for` 关联的单一输入框，字段上下文通过 `aria-labelledby` 指向标签。

</Demo>

### 配合 Checkbox

<Demo src="formfield/checkbox" title="FormField 与 VtCheckbox">

演示「FormField 与 VtCheckbox」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

### 完整表单

<Demo src="formfield/full-form" title="完整表单：校验与提交">

演示「完整表单：校验与提交」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

## 无障碍

- `<label for>` 关联到控件 `id`（`VtTextField` 的内部 `input`、`VtCheckbox` 的根按钮等），读屏在聚焦控件时朗读标签。
- `aria-describedby` 同时包含 `description` 与 `error` 的 ID，读屏依次朗读。
- 错误文案使用 `role="alert"` 播报；`required` 通过控件属性表达，红色的 `*` 仅作视觉提示并设置 `aria-hidden="true"`。
- 字段的 `disabled` 会传递给内部控件与 `data-disabled` 状态。

## API

### VtFormField

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 标签文字（也可使用 `label` 插槽） |
| `description` | `string` | — | 辅助说明 |
| `error` | `string` | — | 错误文案；非空即视为校验失败 |
| `required` | `boolean` | `false` | 必填：显示 `*`，控件继承 `required` |
| `disabled` | `boolean` | `false` | 字段级禁用，控件继承 `disabled` |
| `id` | `string` | 自动生成（`vt-field-…`） | 覆盖字段 `id` |

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `default` | `{ id: string; invalid: boolean; describedBy: string \| undefined }` | 表单控件 |
| `label` | — | 自定义标签内容（替代 `label` 属性，仍会显示必填星号） |

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 根元素 `.vt-field` | `data-invalid`、`data-disabled` | 存在即生效 |

默认皮肤类名：`.vt-field`、`.vt-field__label`、`.vt-field__required`、`.vt-field__description`、`.vt-field__error`。

### 共享底座：provideFormField / useFormField

以下导出位于 `@vuetique/core`，供自定义字段外壳或自定义控件复用：

| 导出 | 说明 |
| --- | --- |
| `provideFormField(context)` | 提供表单字段上下文（通常由字段外壳组件调用） |
| `useFormField()` | 读取最近的字段上下文；不在字段内时返回 `undefined` |
| `FORM_FIELD_KEY` | 注入键（`InjectionKey<FormFieldContext>`） |
| `type FormFieldContext` | `{ id, labelId, describedBy, invalid, required, disabled }`，各字段为 `ComputedRef` |

## 进阶说明

### 自动关联

以下控件会自动接入字段上下文：

| 控件 | 自动关联 |
| --- | --- |
| `VtTextField` / `VtTextarea` / `VtFileInput` / `InputRoot` | `id`、`aria-describedby`、`aria-invalid`、`required`、`disabled` |
| `VtCheckbox` / `CheckboxRoot` | `id`、`aria-describedby`、`aria-invalid`、`aria-required`、`required`、`disabled` |
| `VtRadioGroup` / `RadioGroupRoot` | `aria-labelledby`（指向标签）、`aria-describedby`、`aria-invalid`、`aria-required`、`required`、`disabled` |
| `VtSelect` / `SelectRoot` | `id`、`aria-labelledby`、`aria-describedby`、`aria-invalid`、`aria-required`、`required`、`disabled`；`rules` 错误写回字段详情 |
| `VtOtpInput` | `id`、`required`、`disabled`、错误状态；`aria-describedby` 关联提示与错误，`rules` 错误写回字段详情 |

解析规则为「控件自身属性优先，其次字段上下文」：

- 未传 `disabled` / `invalid` / `required` 时继承字段值；
- 显式传入 `false` 可关闭继承（例如字段整体禁用时让某个只读控件保持可用）。

`VtSwitch` 尚未接入字段上下文；`VtSelect` 会自动关联字段标签、说明、错误、必填与禁用状态，也可通过 `rules` 参与 `VtForm` 校验。

### 自定义控件

不使用上述控件时，可通过默认插槽的作用域手动绑定字段信息（下例中的 `MyControl` 代表任意自定义控件）：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VtFormField } from '@vuetique/ui'

const error = ref('域名不能为空')
</script>

<template>
  <VtFormField v-slot="field" label="域名" :error="error" required>
    <MyControl
      :id="field.id"
      :aria-describedby="field.describedBy"
      :aria-invalid="field.invalid"
    />
  </VtFormField>
</template>
```

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [TextField 文本输入框](/components/text-field)
- [Checkbox 复选框](/components/checkbox)
- [RadioGroup 单选组](/components/radiogroup)
- [Button 按钮](/components/button)
