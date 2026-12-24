# Form 校验与 VtFormField

表单组件负责统一收集、校验和提交字段，配合 VtFormField 可以自动显示错误提示。

## 何时使用

- **登录、注册、设置页**：一组字段需要统一校验后再提交。
- **需要整表校验**：提交时统一检查所有字段，并定位到错误项。
- **字段较多**：用 `VtForm` + `VtFormField` 管理标签、必填和错误信息。

## 安装

```ts
import { VtForm, VtFormField, VtTextField } from '@vuetique/ui'
```

## 基础用法

<Demo src="formfield/form-rules" title="VtForm + VtFormField 校验">

演示「VtForm + VtFormField 校验」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

## API

### VtForm

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `validateOn` | `string` | `'input'` | 表单级校验时机；控件可用自身 `validateOn` 覆盖 |
| `fastFail` | `boolean` | `false` | 遇到第一个错误字段后跳过剩余字段 |

| 方法 | 返回 | 说明 |
| --- | --- | --- |
| `validate()` | `Promise<{ valid: boolean; errors: { id: string; errorMessages: string[] }[] }>` | 校验所有注册字段，返回与 Vuetify VForm 一致的结构 |
| `reset()` | `Promise<void>` | 调用所有字段的 reset |
| `resetValidation()` | `Promise<void>` | 只清空错误，不重置值 |

### VtFormField

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 标签文字（也可使用 `label` 插槽） |
| `hint` | `string` | — | 辅助说明 |
| `description` | `string` | — | 兼容旧 API，等价于 `hint` |
| `error` | `string` | — | 显式错误文案；非空即视为校验失败 |
| `counter` | `boolean \| number \| string` | — | 计数器：数字 / 字符串为上限；`true` 仅显示字符数 |
| `required` | `boolean` | `false` | 必填：显示 `*`，控件继承 `required` |
| `disabled` | `boolean` | `false` | 字段级禁用，控件继承 `disabled` |
| `id` | `string` | 自动生成 | 覆盖字段 `id` |

### VtTextField（校验相关）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rules` | `((value: unknown) => boolean \| string \| Promise<boolean \| string>)[]` | `[]` | Vuetify 风格规则；返回 `true` 通过，字符串为错误文案 |
| `validateOn` | `string` | 继承 `VtForm`（默认 `'input'`） | `input`、`blur`、`lazy`，空格分隔可组合 |
| `maxErrors` | `number` | `1` | 最多收集几条规则错误 |
| `counter` | `boolean \| number \| string` | — | 开启字符计数（由 `VtFormField` 展示） |

规则错误写入字段上下文，由 `VtFormField` 统一展示错误文案 / `role="alert"` / `aria-describedby` / `aria-invalid`。控件上的显式 `id`、`disabled`、`error`、`required`、`aria-describedby` 优先于字段上下文。

### VtFileInput（校验相关）

`VtFileInput` 也会注册到 `VtForm`，并支持 `rules`、`validateOn`、`maxErrors`。规则接收内部文件列表 `File[]`（单选同样是数组），错误展示与 `VtTextField` 一致；`VtForm.reset()` 会清空已选文件并重置校验状态。

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { VtFileInput, VtFormField } from '@vuetique/ui'

const file = ref<File | null>(null)
const rules = [(files: unknown) => (Array.isArray(files) && files.length > 0) || '请选择文件']
</script>

<template>
  <VtFormField label="附件" required>
    <VtFileInput v-model="file" accept=".pdf,application/pdf" :rules="rules" />
  </VtFormField>
</template>
```

完整 props 与文件选择示例见 [FileInput 文件选择框](/components/file-input)。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

## 另请参阅

- [TextField 文本输入框](/components/text-field)
- [Checkbox 复选框](/components/checkbox)
- [RadioGroup 单选组](/components/radiogroup)
