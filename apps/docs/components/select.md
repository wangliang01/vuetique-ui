# Select 选择器

用于从选项列表中选择单个或多个值。

## 基础示例

<Demo src="select/basic" title="Basic">

基础选择器。

</Demo>

<Demo src="select/density" title="Density">

调整选择器的密度。

</Demo>

<Demo src="select/variant" title="Variant">

切换选择器外观变体。

</Demo>

<Demo src="select/custom-text-and-value" title="Custom text and value">

自定义选项显示文本与值。

</Demo>

<Demo src="select/icons" title="Icons">

在选择器中添加图标。

</Demo>

<Demo src="select/chips" title="Chips">

多选时以标签展示已选项。

</Demo>

<Demo src="select/menu-props" title="Menu Props">

透传属性配置下拉菜单。

</Demo>

<Demo src="select/multiple" title="Multiple">

支持选择多个选项。

</Demo>

<Demo src="select/selection-slot" title="Selection slot">

自定义已选内容的展示方式。

</Demo>

## 无障碍与键盘

- 触发器为 `role="combobox"`，浮层为 `role="listbox"`，选项为 `role="option"`。
- `VtFormField` 的 label 通过 `aria-labelledby` 关联触发器；hint 与校验错误通过 `aria-describedby` 关联。
- 多选 listbox 输出 `aria-multiselectable="true"`；每项的 `aria-selected` 反映选中状态。
- 触发器保持 DOM 焦点，高亮项通过 `aria-activedescendant` 表示。

| 按键 | 行为 |
| --- | --- |
| `Enter` / `Space` | 关闭时打开；展开时选中高亮项（多选保持打开，单选关闭） |
| `ArrowDown` / `ArrowUp` | 打开菜单或在可用选项间移动，跳过禁用项 |
| `Home` / `End` | 展开时移动到第一个 / 最后一个可用选项 |
| `Escape` | 关闭菜单并把焦点还给触发器 |
| `Tab` | 关闭菜单并让焦点按正常顺序移出 |
| 可打印字符 | 单选时按文本前缀定位；连续输入缓冲约 1000ms，多选不启用 typeahead |
| 点击外部 | 关闭菜单 |

## API

### VtSelect 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` / `unknown[]` | `undefined` | 受控选中值；`multiple` 时为数组 |
| `defaultValue` | `unknown` / `unknown[]` | `null` / `[]` | 非受控初始值 |
| `open` | `boolean` | `undefined` | 受控菜单状态（`v-model:open`） |
| `defaultOpen` | `boolean` | `false` | 非受控初始菜单状态 |
| `items` | `unknown[]` | `[]` | 选项数据 |
| `itemTitle` | `string \| string[] \| (item) => unknown` | `'title'` | 选项标题字段或取值函数 |
| `itemValue` | `string \| string[] \| (item) => unknown` | `'value'` | 模型值字段或取值函数；字段缺失时回退到标题 |
| `multiple` | `boolean` | `false` | 启用多选；模型值变为数组 |
| `chips` | `boolean` | `false` | 将选择显示为 chips |
| `clearable` | `boolean` | `false` | 显示清空按钮；单选清为 `null`，多选清为空数组 |
| `placeholder` | `string` | ConfigProvider 文案 | 未选中时显示的文案 |
| `menuProps` | `MenuProps` | `{}` | 菜单属性；支持 `location`、`offset`、`maxHeight`、`width`、`minWidth`、`maxWidth`、`class`、`contentClass`、`style` 及额外 DOM 属性 |
| `disabled` | `boolean` | 继承字段上下文 | 禁用控件 |
| `required` | `boolean` | 继承字段上下文 | 输出必填状态 |
| `name` | `string` | — | 原生表单字段名；多选会为每个值生成同名隐藏 input |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| `rules` | `FormRule[]` | `[]` | 校验规则，返回 `true` 通过、字符串失败 |
| `validateOn` | `string` | 继承 VtForm，默认 `'input'` | 校验时机，如 `input`、`blur`、`lazy` |
| `error` | `boolean` | 继承字段上下文 | 显式控制错误态 |
| `returnObject` | `boolean` | `false` | 为 `true` 时 `modelValue` 保存原始选项对象（Vuetify `return-object`） |
| `prependIcon` | `string` | — | 控件前置图标（Iconify 名或 `$name`） |
| `appendIcon` | `string` | — | 控件后置图标 |
| `hint` | `string` | — | 辅助提示文案 |
| `persistentHint` | `boolean` | `false` | 常驻显示 `hint` |
| `messages` | `string \| string[]` | — | 额外提示消息 |
| `errorMessages` | `string \| string[]` | — | 额外错误消息 |
| `hideDetails` | `boolean \| 'auto'` | 继承字段上下文 | 隐藏 messages 区域；`'auto'` 时有内容才显示 |

`menuProps` 默认定位为 `bottom`，间距为 `6px`，最大高度为 `310px`。`aria-label` / `aria-labelledby` 会落到触发器，其他常规 attrs 落在 Select 根节点。

### 插槽

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `menu` | `{ items, selected, select, close }` | 替换默认选项列表；`items` 中每项包含 `key`、`item`、`title`、`value`、`disabled`。使用核心 `SelectItem` 并传入 `key` 可保留内核的选中与键盘行为。 |
| `prepend` / `append` | — | 控件前后外部区域内容 |
| `prepend-inner` / `append-inner` | — | 控件内部前后缀内容 |
| `selection` | `{ item, index }` | 自定义选中项展示 |
| `details` | — | 自定义 messages 区域 |

### 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `unknown` / `unknown[]` | 选中值变化 |
| `update:open` | `boolean` | 菜单状态变化 |
| `blur` | `FocusEvent` | 触发器失焦 |

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [FormField](/components/formfield)：label、说明与校验错误展示
- [ConfigProvider](/components/config-provider)：默认占位文案与浮层容器
- [设计令牌](/guide/tokens)：表面、边框、焦点环与浮层样式
