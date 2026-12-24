# 实现原理

本页面向想给组件库贡献代码、或者需要深度定制的开发者，说明共享底座的职责、各组件的内部实现与 SSR 约定。只是想先把组件用起来的话，看 [快速上手](/guide/getting-started) 就够了，不需要先读这一页。

## 目录结构

```
packages/core/src/
  internal/        共享底座：Primitive / Slot、useControllableState、useVtId、
                   Collection、useDismissableLayer、Portal、formField 上下文
  config/          VtConfigProvider 与 useConfig
  theme/           createVuetique / useTheme / applyTheme / deriveTheme
  primitives/      无头组件：Button、Input、Checkbox、RadioGroup、Switch、Select
packages/ui/src/
  components/      Vt* 组件壳（无头组件 + 类名与插槽）
  styles/          tokens.css 与各组件样式
```

## 共享底座

### Primitive 与 Slot

`Primitive` 是渲染根元素的最小抽象：默认渲染 `as` 指定的标签（默认 `div`）；`asChild` 为真时不渲染自身元素，而是把落在组件上的全部属性与事件合并到唯一的子元素上。

```vue
<!-- 默认：渲染 <button role="switch" ...> -->
<SwitchRoot />

<!-- asChild：把 role / aria-* / 事件合并到子元素上 -->
<SwitchRoot as-child>
  <RouterLink to="/settings">通知</RouterLink>
</SwitchRoot>
```

属性合并由内部的 `Slot` 完成：

- 通过 `cloneVNode(child, attrs, true)` 合并：`class` / `style` 合并，同名事件按 Vue 规则合并为数组并全部执行，其余属性由外层覆盖子元素。
- 递归展开插槽中的 `Fragment`，取第一个元素节点；插槽经 `<slot />` 转发后外层会多包一层 `Fragment`，直接合并会导致属性与事件无法落到 DOM。
- 仅接受单个元素子节点，多元素属于用法错误，只会处理第一个。

`Primitive` 使用渲染函数（`inheritAttrs: false`）而不是模板：模板中的 `<slot />` 在父组件未传内容时会渲染注释占位节点，落到 `<input>` 这类空元素上会造成服务端与客户端子节点不一致（详见后文「服务端渲染」）。

### 受控与非受控：useControllableState

```ts
const [value, setValue] = useControllableState<T>({
  prop: () => props.modelValue, // 非 undefined 即受控
  defaultProp: props.defaultValue,
  onChange: (next) => emit('update:modelValue', next)
})
```

- `prop()` 返回非 `undefined` 时为受控模式：`setValue` 不修改内部状态，只在值变化时调用 `onChange` 通知外层。
- 未传 `prop` 时为非受控模式：先更新内部 `ref`，再调用 `onChange`。
- 读取结果是 `ComputedRef`，保证受控与非受控两种模式下子组件读取到同一个响应式来源。

**Props 默认值约定**：Vue 会把未传的 Boolean prop 自动转换为 `false`，导致 `prop() !== undefined` 恒为真，无法区分「未传」与「受控为 `false`」。因此 `modelValue`、`open` 等可受控的 Boolean prop 必须在 `withDefaults` 中显式声明 `undefined`：

```ts
withDefaults(defineProps<{ modelValue?: boolean; open?: boolean }>(), {
  modelValue: undefined,
  open: undefined,
  defaultValue: false,
  defaultOpen: false
})
```

同一约定也用于从 FormField 继承的 `disabled` / `invalid` / `required`：显式传入 `false` 表示关闭继承，未传表示跟随字段上下文。解析方式统一为：

```ts
const isDisabled = computed(() => props.disabled ?? field?.disabled.value ?? false)
```

### useVtId

`useVtId(prefix)` 是对 Vue 3.5 `useId()` 的简单封装，返回 `${prefix}-${useId()}`，用于生成服务端与客户端一致的组件 ID（例如 Select 的触发器、浮层与选项 ID）。这是 `peerDependencies` 要求 `vue ^3.5.0` 的原因。

### Collection

Collection 是按 DOM 顺序维护选项的注册表，供 Select 与 RadioGroup 使用。每个选项以 `{ id, getValue, getTextValue, getDisabled, getElement }` 注册，组件卸载时注销。

- **不可变数组 + `shallowRef`**：注册与注销时整体替换数组，依赖它的 `watch` 一定被触发。
- **按 DOM 顺序排序**：通过 `compareDocumentPosition` 判断先后，键盘导航顺序与视觉顺序一致，不受 `v-for`、条件渲染或插槽结构影响。
- **字段为 getter**：`disabled`、`value` 等运行时变化立即生效，无需重新注册。
- **身份基于 id**：使用 `useVtId` 生成的稳定 ID 而非 `value`，重复的 value 不会互相误删。

### useDismissableLayer

负责「点击外部关闭」与 `Escape` 关闭，Select 的浮层使用该能力。

- 模块级层栈（`symbol[]`）：多个浮层同时打开时，只有最上层响应外部点击与 `Escape`。
- 监听挂在 `document` 的捕获阶段，避免被页面内其他元素的 `stopPropagation` 阻止。
- 目标位于浮层内部，或位于触发器内部时不触发关闭：一次点击依次产生 `pointerdown → pointerup → click`，触发器内部的点击交由触发器自身的 `click` 切换展开状态，避免关闭后又被重新打开。
- 通过 `watchEffect` 跟随展开状态：展开时入栈并挂载监听，关闭或卸载时在 `onCleanup` 中移除。
- `Escape` 由最上层调用 `preventDefault()` 并触发 `onDismiss('escape')`，焦点恢复由调用方处理（Select 会将焦点还给触发器）。

### Portal 与 Floating UI

`Portal` 把浮层传送到 `to ?? ConfigProvider.portalContainer ?? 'body'`，避免受祖先元素的 `overflow: hidden`、`transform` 与 `z-index` 影响。

- `mounted` 标记在 `onBeforeMount` 中置为 `true`：服务端不执行该钩子，SSR 输出保持内联结构；客户端首帧起启用 `Teleport`。
- 定位由 Floating UI 的 `useFloating` 完成：`strategy: 'absolute'`，中间件为 `offset(offset)`、`flip({ padding: 8 })`、`shift({ padding: 8 })`，并通过 `whileElementsMounted: autoUpdate` 在滚动与窗口尺寸变化时自动更新。
- `floatingStyles` 以行内 `style` 输出（包含 `transform: translate(x, y)`）；最终方向写入 `data-side` 与 `data-align`，供皮肤调整动画原点。
- 入场动画应避免占用 `transform`：默认皮肤使用独立的 CSS 属性 `translate`，与 Floating UI 的行内 `transform` 互不干扰。
- 浮层内容绑定 `@pointerdown.prevent` 与 `@mousedown.prevent`，点击选项时焦点保持在触发器上（符合 APG 的 Select-Only Combobox 模式）。

### FormField 上下文

`internal/formField.ts` 提供字段上下文。字段外壳（`VtFormField`）生成 ID 并向下提供：

```ts
export interface FormFieldContext {
  id: ComputedRef<string>
  labelId: ComputedRef<string | undefined>
  describedBy: ComputedRef<string | undefined>
  invalid: ComputedRef<boolean>
  required: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
}
```

- `provideFormField(context)` / `useFormField()` 是对 `provide` / `inject` 的封装，注入键为 `FORM_FIELD_KEY`；不在字段内时返回 `undefined`，控件独立工作。
- 各控件按语义接入：`InputRoot` 关联 `id`、`aria-describedby`、`aria-invalid`、`aria-required`；`CheckboxRoot` 额外关联 `aria-required`；`RadioGroupRoot` 使用 `aria-labelledby = labelId`（单选组没有可与之 `for` 关联的单一 input）。
- 控件自身显式传入的同名 prop 优先于上下文，取值顺序为 `props.x ?? field?.x.value ?? false`。

## 组件实现

### Button

`ButtonRoot` 默认渲染 `<button type="button">`，`asChild` 或 `as` 不是 `button` 时可渲染为链接等任意元素。`loading` 为真时派生禁用状态：`disabled`、`aria-disabled`、`aria-busy="true"` 与 `data-loading` 同时生效；默认皮肤的 `VtBtn` 会隐藏按钮内容并显示加载指示器。`asChild` 与链接形态不输出 `type` 与原生 `disabled`，由元素语义决定。

### TextField / InputRoot

`VtTextField` 负责外观、标签、校验与消息区，并用 `useControllableState` 管理文本值；它把 `id`、状态和原生属性传给底层 `InputRoot`。当独立使用 `InputRoot` 且未传 `id` 时，后者回退到 `useVtId('vt-input')`；`VtTextField` 则生成 `vt-text-field` 前缀的 ID。`aria-describedby` 会组合 TextField 自身消息、FormField 上下文和调用方传入的 ID。

`InputRoot` 将 `type`、`placeholder`、`name`、`autocomplete`、`aria-*` 等原生属性透传到 `<input>`。输入法组合期间不提交中间值：组件监听 `compositionstart` / `compositionend` / `input`，`composing` 为真时忽略 `input`，组合结束后读取 `event.target.value` 提交最终文本，避免受控模式下中间拼音被写回输入框。

### Checkbox

`CheckboxRoot` 渲染 `<button type="button" role="checkbox">`，支持 `true`、`false` 与 `'indeterminate'` 三种状态，并输出 `aria-checked="true|false|mixed"` 与 `data-state="checked|unchecked|indeterminate"`。

- 切换规则：当前为 `true` 时变为 `false`，其余状态（`false` 或 `'indeterminate'`）变为 `true`；`'indeterminate'` 只能通过 `modelValue` / `defaultValue` 传入。
- 键盘：`Space` 阻止默认滚动并切换，`Enter` 走原生按钮的点击行为。
- 传入 `name` 且非 `asChild` 时，并列渲染隐藏的 `<input type="checkbox">` 参与原生表单提交；该 input 仅在状态为 `true` 时选中，半选不视为选中。
- `CheckboxIndicator` 仅在选中、半选或 `forceMount` 时渲染，并带 `aria-hidden="true"`。

### RadioGroup

`RadioGroupRoot` 维护当前值，子项通过 `Collection` 注册，并实现 roving tabindex：Tab 键在整组中只停留一次。

- 选中且可用的项 `tabindex="0"`；没有可用的选中项时，第一个可用项为 `0`；禁用项恒为 `-1`。
- 方向键根据 `orientation` 映射：`vertical` 使用 `ArrowUp` / `ArrowDown`，`horizontal` 使用 `ArrowLeft` / `ArrowRight`。移动时跳过禁用项，`loop` 为 `true` 时首尾循环，为 `false` 时到达边界停止；焦点移动的同时更新选中值。
- 选项身份使用 `useVtId('vt-radio')` 生成的 ID，而不是 `value`。
- 传入 `name`、非 `asChild` 且当前值非空时，渲染隐藏的 `<input type="hidden">`；未选择时不提交任何值。

### Select

Select 遵循 WAI-ARIA APG 的「Select-Only Combobox」模式：DOM 焦点始终停留在触发器上，触发器为 `role="combobox"`，浮层为 `role="listbox"`，高亮选项通过 `aria-activedescendant` 指向。

**状态归属**：`SelectRoot` 持有 `value` 与 `isOpen`（均为受控 / 非受控双模式）、`highlightedId`、`collection` 与 typeahead 缓冲；触发器、浮层与选项通过 `useSelectContext()` 共享状态。`VtSelect` 把 `items` 与 `item-title` / `item-value` 映射为内核选项，并在外部模型中保留原始值。

**展开时序**：

```
用户点击触发器 / 按 ↓ / 输入字符
  → setOpen(true)
  → Portal 挂载 SelectContent 与 SelectItem
  → 各 SelectItem 在 onMounted 中注册进 Collection
  → watch(isOpen, { flush: 'post' }) 中的 ensureHighlight() 执行
       1) 存在 pendingTypeahead（关闭态输入）→ 匹配第一个对应选项
       2) 否则：当前选中项 → 第一个可用项
```

`ensureHighlight` 在两个前提下保持稳定：已有高亮且对应选项仍在集合中时不覆盖（鼠标高亮不会被重新抢走）；`pendingTypeahead` 在集合为空时保留而不清空，等待选项注册完成后的监听再匹配。

**键盘处理**：

| 按键 | 关闭状态 | 展开状态 |
| --- | --- | --- |
| `Enter` / `Space` | 打开 | 选中高亮项并关闭 |
| `↓` / `↑` | 打开 | 移动到下 / 上一项，跳过禁用项，首尾循环 |
| `Home` / `End` | 不拦截 | 移动到第一个 / 最后一个可用项 |
| `Escape` | 不拦截 | 由 DismissableLayer 关闭，焦点返回触发器 |
| `Tab` | 不拦截 | 关闭菜单但不阻止默认行为，焦点正常移出 |
| 可打印字符 | 打开并定位到匹配项 | typeahead |

**Typeahead**：缓冲窗口为 500ms。关闭状态下输入字符时缓冲重置为当前字符并记为 `pendingTypeahead`，不会继承上一次菜单的残留；展开状态下连续输入未命中且长度大于 1 时，退回用最后一个字符重新匹配。

**指针与焦点**：鼠标划过选项时通过 `@pointermove` 调用 `setHighlighted(id)`，与键盘共享同一个 `highlightedId`；点击选项后更新值、关闭浮层并清除高亮；高亮项通过 `scrollIntoView({ block: 'nearest' })` 滚动到可见区域。

## 主题与配置

- `createVuetique({ theme, nonce })`：Vue 插件。校验并 provide 主题状态（`theme` / `initialTheme`）；传入 `theme` 时立即 `applyTheme`，在 `effectScope` 内通过 `watch` 跟随切换，并在 `app.onUnmount` 时停止监听并 `applyTheme(null)`。
- `useTheme()`：返回 `{ theme, setTheme }`；`setTheme(null)` 回到 `createVuetique` 传入的初始主题（未传则内置默认）；非法颜色告警并忽略；未安装插件时抛错并提示注册方式。
- `deriveTheme(color)`：纯函数。种子只取色相与「彩度 ÷ 当前明度色域上限」的比例，经 sRGB ↔ OKLCH 换算后，按 WCAG 对比度目标二分求解亮色明度、按固定感知明度取暗色各档，返回 `{ light, dark }` 两套 6 个品牌令牌。规则见 [主题](/guide/theming)。
- `applyTheme(color, { nonce })`：维护单个 `<style data-vt-theme>`，内容为 `:root,.vt-theme-light,[data-vt-theme='light']{…}` 与 `.vt-theme-dark,[data-vt-theme='dark']{…}` 两段（与 `tokens.css` 同选择器、同优先级，靠文档顺序靠后覆盖；暗色段在后）。不写 `<html>` 内联变量，否则会压过深色主题类。无 `document` 时直接返回。
- 优先级从低到高：色板 `--vt-palette-*` → 语义令牌 `:root` → 深色主题类 `.vt-theme-dark` → 运行时主题（注入的 `<style data-vt-theme>`，只覆盖 6 个品牌令牌）。详见 [主题](/guide/theming)。
- `VtConfigProvider` 以计算属性合并父级配置与自身声明的字段；`useConfig()` 在无 Provider 时返回默认配置。包裹元素默认是 `display: contents` 的 `div`，只承载 `dir` 属性，不产生布局盒子。

## 服务端渲染

- 所有组件 ID 来自 `useVtId`（`useId`），服务端与客户端一致。
- `SelectContent` 仅在展开时渲染，关闭状态下服务端不输出 `role="listbox"`。
- `createVuetique` 与 `applyTheme` 在没有 `document` 的环境中为空操作，可在 SSR 入口直接注册。
- `Primitive` 仅在存在默认插槽时向元素传递子节点，避免空元素（如 `<input>`）在 hydration 时出现 children 不一致。
- 主题令牌由客户端 `applyTheme` 注入 `<style data-vt-theme>`；若首屏需要自定义主题且不希望闪烁，可把 `deriveTheme(color)` 的结果输出为静态 CSS 或在服务端 HTML 中内联这 6 个变量，详见 [主题](/guide/theming)。

## 测试

测试栈为 Vitest 3、happy-dom、`@vue/test-utils`、`vitest-axe` 与 `vue/server-renderer`。`vitest.config.ts` 将两个包名别名为各自的 `src/index.ts`，测试直接运行源码，修改后无需先构建。

| 范围 | 覆盖内容 |
| --- | --- |
| 底座（`internals.spec.ts`） | Primitive 与 asChild 的属性合并和事件触发、受控与非受控状态 |
| 无头组件（`button` / `input` / `checkbox` / `radiogroup` / `switch` / `select`） | ARIA 与 `data-*` 输出、受控与非受控、键盘导航、typeahead、运行时禁用、点击外部与 `Escape`、表单集成、axe 检查 |
| 默认皮肤（`ui` / `form-controls`） | 类名与 `data-size` / `data-intent` 钩子、简便写法与复合写法、ConfigProvider 文案、FormField 关联 |
| 主题（`theme.spec.ts`） | 派生配色在多种种子下的对比度不变量（亮 / 暗 AA、AAA、状态可区分）、`<style data-vt-theme>` 注入与清理、`createVuetique` / `useTheme` / SSR |
| SSR 与 hydration（`ssr.spec.ts` / `hydration.spec.ts`） | `renderToString` 输出稳定 ID 与属性、关闭态不渲染 listbox、客户端 hydration 无警告与错误 |

以下边界行为由测试专门锁定：未传的 Boolean prop 保持 `undefined`；`asChild` 插槽经 `Fragment` 转发后属性仍能合并；显式 `false` 关闭 FormField 继承；关闭态 typeahead 不继承旧缓冲；空元素 hydration 无子节点不匹配。

```bash
npm test            # 全部单元测试
npm run typecheck   # 先 build:libs，再对各包执行 vue-tsc --noEmit
npm run build       # build:libs + 文档站构建
```
