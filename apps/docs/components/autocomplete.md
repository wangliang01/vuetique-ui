# Autocomplete 自动补全

输入时自动匹配并提示可选选项。

## 基础示例

<Demo src="autocomplete/basic" title="Basic">

基础自动补全输入框。

</Demo>

<Demo src="autocomplete/density" title="Density">

调整输入框密度。

</Demo>

<Demo src="autocomplete/variant" title="Variant">

切换输入框外观变体。

</Demo>

<Demo src="autocomplete/multiple" title="Multiple">

支持多选。

</Demo>

<Demo src="autocomplete/clearable" title="Clearable">

支持一键清空。

</Demo>

<Demo src="autocomplete/chips" title="Chips">

多选时以标签展示已选项。

</Demo>

<Demo src="autocomplete/custom-filter" title="Custom-Filter">

自定义选项过滤逻辑。

</Demo>

<Demo src="autocomplete/slots" title="Slots">

使用插槽自定义选项内容。

</Demo>

<Demo src="autocomplete/async-items" title="Async items">

异步加载候选选项。

</Demo>

<Demo src="autocomplete/state-selector" title="State Selector">

结合状态选择器的示例。

</Demo>

<Demo src="autocomplete/validation" title="validation">

输入校验与错误提示。

</Demo>

## 无障碍与键盘

- 触发器为 `role="combobox"` 的输入框
- 浮层为 `role="listbox"`
- 选项为 `role="option"`
- 单选/多选的选中状态通过 `aria-selected`、高亮项通过 `aria-activedescendant` 暴露

| 按键 | 行为 |
| --- | --- |
| `ArrowDown` / `ArrowUp` | 打开菜单或移动高亮（会跳过 disabled 项） |
| `Home` / `End` | 菜单打开时跳到第一个 / 最后一个可用项 |
| `Enter` | 菜单打开时选中高亮项；若开启 `free-solo` 且无高亮，可提交输入文本 |
| `Escape` | 关闭菜单 |
| `Tab` | 关闭菜单并让焦点按正常顺序移出 |

## API

### VtAutocomplete 属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `unknown` \/ `unknown[]` | `undefined` | 受控选中值（`multiple` 时为数组） |
| `defaultValue` | `unknown` \/ `unknown[]` | `null` \/ `[]` | 非受控初始值 |
| `search` | `string` | `undefined` | 受控搜索词；不传则由内部维护。受控时聚焦 / 选中 / 失焦都不会改写它，外部赋值会参与选项过滤 |
| `open` | `boolean` | `undefined` | 受控菜单状态（`v-model:open`） |
| `defaultOpen` | `boolean` | `false` | 非受控初始菜单状态 |
| `items` | `unknown[]` | `[]` | 选项数据 |
| `itemTitle` | `string \| string[] \| (item) => unknown` | `'title'` | 取标题字段（支持点分路径） |
| `itemValue` | `string \| string[] \| (item) => unknown` | `'value'` | 取 value 字段；缺失时回退为标题 |
| `multiple` | `boolean` | `false` | 启用多选 |
| `chips` | `boolean` | `false` | 用 chips 展示当前选择（多选时常用） |
| `closableChips` | `boolean` | `false` | chips 可关闭 |
| `clearable` | `boolean` | `false` | 显示清空按钮 |
| `placeholder` | `string` | ConfigProvider 文案 | 未聚焦且未选中时的占位 |
| `freeSolo` | `boolean` | `false` | 开启 free-solo 子集 |
| `noFilter` | `boolean` | `false` | 始终展示全部选项，不对输入做过滤 |
| `customFilter` | `(value, query, item) => boolean` | `undefined` | 自定义匹配逻辑（返回 `true` 表示命中） |
| `noDataText` | `string` | ConfigProvider 文案 | 菜单为空时的文案 |
| `hideSelected` | `boolean` | `false` | 多选时从候选列表中隐藏已选项 |
| `hideNoData` | `boolean` | `false` | 无匹配项时不渲染空态提示 |
| `prependIcon` / `appendIcon` | `string` | — | 控件前置 / 后置图标 |
| `hint` | `string` | — | 辅助提示文案 |
| `persistentHint` | `boolean` | `false` | 常驻显示 `hint` |
| `messages` | `string \| string[]` | — | 额外提示消息 |
| `errorMessages` | `string \| string[]` | — | 额外错误消息 |
| `hideDetails` | `boolean \| 'auto'` | 继承字段上下文 | 隐藏 messages 区域；`'auto'` 时有内容才显示 |
| `menuProps` | `MenuProps` | `{}` | 菜单浮层属性（如 `location`、`offset`、`maxHeight`、尺寸与 class\/style） |
| `disabled` | `boolean` | 继承字段上下文 | 禁用控件 |
| `readonly` | `boolean` | `false` | 只读（不响应输入与键盘） |
| `name` | `string` | — | 渲染隐藏 input，参与原生表单提交 |
| `required` | `boolean` | 继承字段上下文 | 输出 `required` 语义 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| `rules` | `FormRule[]` | `[]` | 校验规则（返回 `true` 通过，字符串失败） |
| `validateOn` | `string` | `'input'` | 触发校验时机：如 `input` / `blur` / `lazy` |
| `error` | `boolean` | 继承字段上下文 | 显式控制错误态 |

### menu 插槽

`menu` 插槽用于替换默认选项列表。

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `menu` | `{ items, search, selected, select, close }` | `items` 为过滤后的选项（含 `key`、`title`、`value`、`disabled` 以及原始 `item`\/`raw`）；要保留内核键盘与选中状态，请在插槽中使用 `@vuetique/core` 的 `SelectItem`，并把 `:value="item.key"` 作为 value。 |

### 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `unknown` \/ `unknown[]` | 选中值变化 |
| `update:search` | `string` | 搜索词变化 |
| `update:open` | `boolean` | 菜单状态变化 |
| `blur` | `FocusEvent` | 输入框失焦 |

### 其它插槽

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `prepend` / `append` | — | 控件前后外部区域内容 |
| `prepend-inner` / `append-inner` | — | 控件内部前后缀内容 |
| `details` | — | 自定义 messages 区域 |

## 进阶说明

### free-solo（子集）

当 `free-solo` 开启时：

- 用户在输入框输入文本
- 当菜单打开且用户按下 `Enter`
- 若当前没有可匹配选项，会把输入文本作为 value 提交（单选为字符串，或按需叠加到多选数组）

> 说明：该行为是 `VtAutocomplete` 的最小 free-solo 子集，不等价于 Vuetify `VCombobox` 的完整能力。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 怎么接入表单校验？

用 `v-model` 绑定值，并把组件放进 `VtFormField`（或 `VtForm`）里，标签、说明和错误提示会自动关联。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [FormField](/components/formfield)：label、description 与错误信息
- [Form](/components/form)：`validate()` 与 `rules`
- [ConfigProvider](/components/config-provider)：可通过 `locale.noDataText` 自定义无匹配文案，也可通过 `locale.selectPlaceholder` 自定义占位文本
- [Select](/components/select)：同一份菜单内核、不同触发器（选择器 vs 可输入补全）
