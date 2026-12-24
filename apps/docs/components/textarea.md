# Textarea 多行文本框

用于接收多行文本输入，支持自动增高、计数与校验。

## 基础示例

<Demo src="textarea/basic" title="Basic">

基础多行文本框。

</Demo>

<Demo src="textarea/auto-grow" title="Auto Grow">

随输入内容自动增高。

</Demo>

<Demo src="textarea/variant" title="Variant">

切换不同输入框变体。

</Demo>

<Demo src="textarea/states" title="States">

展示不同交互状态。

</Demo>

<Demo src="textarea/browser-autocomplete" title="Browser autocomplete">

控制浏览器自动填充行为。

</Demo>

<Demo src="textarea/clearable" title="Clearable">

支持一键清空内容。

</Demo>

<Demo src="textarea/counter" title="Counter">

显示字符计数。

</Demo>

<Demo src="textarea/icons" title="Icons">

在文本框前后添加图标。

</Demo>

<Demo src="textarea/rows" title="Rows">

通过 `rows` 设置默认显示行数。

</Demo>

<Demo src="textarea/no-resize" title="No resize">

禁止用户拖拽调整文本框大小。

</Demo>

<Demo src="textarea/validation" title="Validation">

输入校验与错误提示。

</Demo>

## API

### 专属 Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `autoGrow` | `boolean` | `false` | 根据内容高度自动调整行数 |
| `rows` | `number \| string` | `5` | 固定行数；启用 `autoGrow` 时作为最小行数 |
| `maxRows` | `number \| string` | — | `autoGrow` 的最大行数 |
| `noResize` | `boolean` | `false` | 禁止用户拖动调整大小；`autoGrow` 开启时也会禁止拖动 |

其它 Props、事件、插槽及暴露方法沿用 [TextField](/components/text-field)，包括 `modelValue`、`variant`、`density`、`clearable`、`rules`、`hint`、`counter`、图标插槽和 `focus()` / `blur()` / `validate()`。

原生 textarea 属性（例如 `name`、`autocomplete`、`aria-*`）会透传到内部 `<textarea>`。

## 进阶说明

### 校验与表单字段

`rules`、`counter`、`maxlength` 和提示行为与 `VtTextField` 相同。放进 `VtFormField` 后会继承字段的 `id`、`required`、`disabled` 和错误状态，标签与描述也会关联到原生 textarea。

```vue
<VtFormField label="说明" hint="内容会在提交时校验" required>
  <VtTextarea v-model="message" :rules="[value => Boolean(value) || '请填写说明']" />
</VtFormField>
```

### 默认皮肤部件

根节点仍为 `.vt-text-field`，并额外带有 `.vt-textarea`；实际输入区为 `.vt-text-field__input`。自动增高使用的隐藏测量区带有 `.vt-textarea__sizer`。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

## 另请参阅

- [TextField 文本输入框](/components/text-field)
- [FormField 表单字段](/components/formfield)
- [Form 表单校验](/components/form)
