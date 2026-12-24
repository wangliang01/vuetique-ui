# FileInput 文件选择框

用于选择文件并展示文件名、大小与校验信息。

## 基础示例

<Demo src="file-input/basic" title="Basic">

基础文件选择框。

</Demo>

<Demo src="file-input/density" title="Density">

调整文件选择框密度。

</Demo>

<Demo src="file-input/variant" title="Variant">

切换输入框外观变体。

</Demo>

<Demo src="file-input/accept" title="Accept">

通过 `accept` 限制可选文件类型。

</Demo>

<Demo src="file-input/chips" title="Chips">

以标签形式展示已选文件。

</Demo>

<Demo src="file-input/counter" title="Counter">

显示已选文件数量。

</Demo>

<Demo src="file-input/multiple" title="Multiple">

支持选择多个文件。

</Demo>

<Demo src="file-input/prepend-icon" title="Prepend icon">

在输入框前添加图标。

</Demo>

<Demo src="file-input/show-size" title="Show size">

显示文件大小。

</Demo>

<Demo src="file-input/validation" title="Validation">

文件校验与错误提示。

</Demo>

<Demo src="file-input/selection-slot" title="Selection slot">

自定义已选文件的展示方式。

</Demo>

<Demo src="file-input/loading" title="Loading">

加载状态下的文件选择框。

</Demo>

## 无障碍

- 使用 `label`、`VtFormField` 或 `aria-label` / `aria-labelledby` 提供可访问名称。
- `required`、`disabled` 与错误状态会同步到原生文件输入框；字段说明和错误会通过 `aria-describedby` 关联。
- 文件名来自用户选择，以文本节点显示，不作为 HTML 注入。

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `File \| File[] \| null` | `undefined` | 受控值；单选为 `File \| null`，多选为 `File[]` |
| `defaultValue` | `File \| File[] \| null` | `null` | 非受控初始值 |
| `label` | `string` | — | 输入框标签；也可使用 `label` 插槽 |
| `placeholder` | `string` | — | 尚未选择文件时显示的占位文字 |
| `accept` | `string` | — | 原生文件筛选提示，如 `.pdf,image/*` |
| `multiple` | `boolean` | `false` | 允许一次选择多个文件 |
| `chips` | `boolean` | `false` | 每个文件名显示为一个小标签 |
| `clearable` | `boolean` | `true` | 选中文件后显示清空操作 |
| `prependIcon` | `string` | `'$file'` | 前置图标；设为空字符串可隐藏 |
| `variant` | `'outlined' \| 'underlined' \| 'plain' \| 'solo' \| 'filled'` | `'filled'` | 外观变体 |
| `density` | `'default' \| 'comfortable' \| 'compact'` | `'default'` | 控件密度 |
| `rules` | `FormRule[]` | `[]` | 校验规则，接收 `File[]` |
| `validateOn` | `string` | 继承 Form（默认 `'input'`） | `input`、`blur`、`lazy` 等校验时机 |
| `maxErrors` | `number \| string` | `1` | 最多收集几条规则错误 |
| `hint` / `persistentHint` | `string` / `boolean` | — / `false` | 辅助提示及常驻显示 |
| `messages` / `errorMessages` | `string \| string[]` | `[]` | 常驻消息 / 显式错误消息 |
| `error` | `boolean` | 继承 FormField | 强制错误状态；显式 `false` 可关闭继承 |
| `hideDetails` | `boolean \| 'auto'` | 自动 | 隐藏底部消息区 |
| `readonly` / `disabled` / `required` | `boolean` | — | 原生输入状态；未传时可继承 FormField |
| `id` | `string` | 自动生成 | 覆盖 FormField 分配或自动生成的输入框 ID |

其余原生输入属性（如 `name`、`capture`、`aria-*`）会透传到内部 `<input type="file">`。

### Events

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `File \| File[] \| null` | 文件选择或清空时触发 |
| `update:focused` | `focused: boolean` | 焦点状态变化时触发 |
| `click:control` | `event: MouseEvent` | 点击控件区域时触发 |
| `mousedown:control` | `event: MouseEvent` | 控件区域收到 mousedown 时触发 |

前置图标和清空回调可用 `@click:prepend`、`@click:clear` 监听。

### Slots

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `label` | — | 自定义标签内容 |
| `details` | 字段状态与校验方法 | 在底部详情区追加内容 |

### 暴露方法

通过组件 `ref` 可调用 `focus()`、`blur()`、`reset()`、`resetValidation()`、`validate()`；也可读取 `files`、`isValid`、`errorMessages` 与 `inputRef`。

## 进阶说明

### 值与文件筛选

- 单选时，`v-model` 是 `File | null`；选中文件发出 `File`，清空发出 `null`。
- 多选时，`v-model` 是 `File[]`；每次选择发出原生 `FileList` 转换后的数组。
- `accept` 直接传给原生 `<input type="file">`，例如 `.pdf,application/pdf` 或 `image/*`。它提示文件选择器筛选文件，不代替服务端校验。
- `chips` 将每个文件名显示为一个小标签；未启用时文件名以逗号分隔。
- `clearable` 默认开启；选中文件后显示清空操作。清空会将原生输入值重置，允许再次选择同一个文件。
- 默认 `prependIcon="$file"`（纸夹图标）；传空字符串可隐藏。`@click:prepend` 可监听点击，前置图标会打开原生文件选择器。

### 表单校验

规则收到 `File[]`，无论单选或多选都保持数组形态，与组件内部文件列表一致。规则可返回 `true`、`false` 或错误字符串，也可以返回 Promise；`validate-on` 的触发规则与 `VtTextField` 相同。位于 `VtFormField` 内时，字段标签、错误、禁用、必填与 `aria-describedby` 会自动关联。

```vue
<VtFormField label="附件" required>
  <VtFileInput
    v-model="file"
    accept=".pdf,application/pdf"
    :rules="[(files) => (Array.isArray(files) && files.length > 0) || '请选择文件']"
  />
</VtFormField>
```

更多校验触发方式见 [Form 表单校验](/components/form)。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [TextField 文本输入框](/components/text-field)
- [FormField 表单字段](/components/formfield)
- [Form 表单校验](/components/form)
