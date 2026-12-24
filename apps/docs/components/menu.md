# Menu 菜单

用于展示一组操作或导航选项的浮层菜单。

## 基础示例

<Demo src="menu/basic" title="Basic">

基础菜单，点击触发器展开选项列表。

</Demo>

<Demo src="menu/custom-transitions" title="Custom transitions">

为菜单展开和收起配置自定义过渡动画。

</Demo>

<Demo src="menu/location" title="Location">

使用 `location` 属性设置菜单弹出的方位。

</Demo>

<Demo src="menu/open-on-hover" title="Open on hover">

鼠标悬停在触发器上时自动展开菜单。

</Demo>

<Demo src="menu/popover" title="Popover">

将菜单作为浮层气泡展示，可包含自定义内容。

</Demo>

<Demo src="menu/activator-and-tooltip" title="Activator and tooltip">

菜单触发器与 Tooltip 组合使用。

</Demo>

## 无障碍

- 触发器（插槽绑定或 `activator` 外部元素）：`aria-haspopup="menu"`、`aria-expanded`、`aria-controls`（仅展开时指向浮层 `id`）、`aria-disabled`（禁用时）
- 浮层：`id`（与触发器 `aria-controls` 关联）、`tabindex="-1"`（无可用项时接收焦点）；与 Vuetify `VMenu` 一致，浮层内容可以是任意卡片 / 列表，因此不加 `role="menu"`
- 打开后焦点落到浮层内第一个可聚焦子元素（无可用项时聚焦浮层容器本身）
- 点击外部关闭（`pointerdown`），触发器与浮层内部不算外部；多层浮层叠加时只关闭最上层

### 键盘交互

| 按键 | 触发器上（关闭） | 触发器上（展开） | 浮层内 |
| --- | --- | --- | --- |
| `Enter` / `Space` | 打开（原生按钮行为） | — | `Enter`：`close-on-content-click` 开启时关闭（表单文本输入框除外） |
| `ArrowDown` | 打开并聚焦第一个可聚焦项 | 聚焦第一个可聚焦项 | 聚焦下一项，末尾回到第一项 |
| `ArrowUp` | 打开并聚焦最后一个可聚焦项 | 聚焦最后一个可聚焦项 | 聚焦上一项，开头回到最后一项 |
| `Home` / `End` | — | — | 聚焦第一项 / 最后一项 |
| `Tab` / `Shift+Tab` | 不拦截 | 把焦点移入浮层（首项 / 末项） | 在可聚焦项间顺序移动；到达边界时关闭并归还焦点到触发器 |
| `Escape` | 不拦截 | 关闭并归还焦点 | 关闭并归还焦点 |
| 点击外部 | — | — | 关闭 |

## API

### VtMenu

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | `undefined` | 受控展开状态（`v-model`）；不传时为非受控 |
| `activator` | `'parent' \| string \| HTMLElement \| ComponentPublicInstance` | — | 外部触发器：`'parent'`、CSS 选择器、元素或组件实例；设置后不渲染 `#activator` 插槽 |
| `location` | `string` | `'bottom'` | 弹出位置（见「弹出位置」） |
| `offset` | `number \| string \| [number \| string, number \| string]` | `2` | 与触发器的间距（默认主题默认值 `VMenu: { offset: '2px' }`） |
| `width` | `number \| string` | — | 浮层宽度（数字按 px） |
| `maxWidth` | `number \| string` | — | 浮层最大宽度 |
| `minWidth` | `number \| string` | — | 浮层最小宽度 |
| `contentClass` | `string` | — | 追加到浮层根元素的类名 |
| `closeOnContentClick` | `boolean` | `true` | 点击内容（或内容内按 Enter）后关闭 |
| `openOnHover` | `boolean` | `false` | 悬停触发器打开 |
| `openOnClick` | `boolean` | `!openOnHover` | 点击触发器切换 |
| `openOnFocus` | `boolean` | 同 `openOnHover` | 聚焦触发器打开 |
| `openDelay` | `number` | `300` | 悬停 / 聚焦打开的延迟（ms） |
| `closeDelay` | `number` | `250` | 移出 / 失焦后的关闭延迟（ms） |
| `disabled` | `boolean` | `false` | 禁用：不能打开，触发器输出 `aria-disabled` |
| `transition` | `string` | `'dialog-transition'` | 过渡名，输出为 `data-transition` |
| `locationStrategy` | `'connected' \| 'static'` | `'connected'` | `static` 时不写内联定位样式，交给 `content-class` 的 CSS |

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `activator` | `{ props: Record<string, unknown>; isActive: boolean }` | 触发器；把 `props` 绑定到任意元素 / 组件 |
| `default` | `{ isActive: boolean; close: () => void }` | 浮层内容 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `open: boolean` | 展开状态变化（受控 / 非受控都会触发） |

### 数据属性与类名

| 部件 | 属性 | 说明 |
| --- | --- | --- |
| 浮层 `.vt-menu-content`（`data-vt-part="menu-content"`） | `data-state` | `open` |
| 浮层 | `data-placement`、`data-side`（`top` / `bottom` / `left` / `right`）、`data-align`（`start` / `center` / `end`） | 实际方向与对齐（Floating UI 解析后的结果） |
| 浮层 | `data-transition` | 过渡名，默认 `dialog-transition` |
| 浮层 | `data-location` | 原始 `location` 属性值 |
| 浮层 | `data-location-strategy` | `connected` / `static` |
| 外部触发器锚点（`data-vt-part="menu-trigger-anchor"`） | `hidden` | 仅在传入 `activator` 时渲染 |

默认皮肤类名：`.vt-menu-content`。浮层带表面背景、边框、圆角、阴影与 `z-index: 1000`，本身不设内边距，内容按需自行留白（如卡片、列表）。

### 无头组件

**MenuRoot**（`@vuetique/core`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | `undefined` | 受控展开状态；不传时为非受控 |
| `defaultOpen` | `boolean` | `false` | 非受控初始展开状态 |
| `disabled` | `boolean` | `false` | 禁用 |
| `closeOnContentClick` | `boolean` | `true` | 点击内容后关闭 |
| `openOnHover` | `boolean` | `false` | 悬停打开 |
| `openOnClick` | `boolean` | `!openOnHover` | 点击切换 |
| `openOnFocus` | `boolean` | 同 `openOnHover` | 聚焦打开 |
| `openDelay` | `number` | `300` | 打开延迟 |
| `closeDelay` | `number` | `250` | 关闭延迟 |

插槽 `default` 作用域：`{ open: boolean; activatorProps: Record<string, unknown>; closeMenu: (options?: { restoreFocus?: boolean }) => void; openMenu: (options?: { focus?: 'first' | 'last' | 'none' }) => void; toggleMenu: () => void }`。事件：`update:open(open: boolean)`。不渲染自己的 DOM。

**MenuTrigger**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `activator` | `'parent' \| string \| HTMLElement \| ComponentPublicInstance` | — | 绑定外部元素；不传则自己渲染触发器 |
| `asChild` | `boolean` | `false` | 无 `activator` 时把属性与事件合并到唯一子元素 |
| `as` | `string` | `'button'` | 无 `activator` 时的标签名 |

无 `activator` 时输出 `aria-haspopup="menu"`、`aria-expanded`、`aria-controls`、`aria-disabled`、`data-vt-part="menu-trigger"`、`data-state`、`data-disabled`；插槽 `default` 作用域 `{ open: boolean }`。

**MenuContent**

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `placement` | Floating UI `Placement` | `'bottom-start'` | 首选方向，空间不足时自动翻转 |
| `offset` | `number \| [number, number]` | `0` | `[mainAxis, crossAxis]`（px） |
| `locationStrategy` | `'connected' \| 'static'` | `'connected'` | `static` 时不写定位样式 |

仅在展开时通过 `Portal` 渲染（目标为 ConfigProvider 的 `portalContainer`，默认 `body`），输出 `id`、`data-vt-part="menu-content"`、`data-state="open"`、`data-side`、`data-align`、`data-placement`、`data-location-strategy`、`tabindex="-1"`，其余 attrs 透传到浮层根元素。

## 进阶说明

### 与 Vuetify VMenu 的差异

为覆盖 默认主题实际用到的 59 处 `VMenu` 与外壳菜单，以下常见能力已实现：`v-model`、`activator`（`parent` / 选择器 / 元素 / 插槽）、`location`、`offset`、`width` / `max-width` / `min-width`、`content-class`、`close-on-content-click`、`open-on-hover`、`open-on-click`、`open-on-focus`、`open-delay`、`close-delay`、`disabled`、`transition`、`location-strategy`。

未实现的 Vuetify 属性（按需再补）：

- `scrim` / `persistent` / `eager` / `retain-focus` / `no-click-animation` / `capture`：默认皮肤不做遮罩层与焦点陷阱，点外即关
- `origin`：浮层变换原点跟随实际 `data-side` 决定，不支持自定义 origin
- `z-index`：固定 `1000`；嵌套使用同一层栈（点外 / Esc 只关最上层）
- `activator` 为函数形式：仅支持字符串 / 元素 / 组件实例
- `transition` 为字符串名映射到 CSS 动画；没有 Vuetify `dialog-transition` 的 JS 目标尺寸形变，也不支持自定义 JS 过渡组件
- `location-strategy` 不接受自定义函数，仅 `connected` / `static`
- `absolute` / `contained` / `attach` / `teleport` 等容器控制：浮层统一传送到 `body`（或 `ConfigProvider` 的 `portalContainer`）

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Select 选择器](/components/select)：同样是触发器 + Portal 浮层的组合控件
- [ConfigProvider 全局配置](/components/config-provider)：`portalContainer` 自定义浮层容器
- [设计令牌](/guide/tokens)：浮层表面、阴影、圆角与动效令牌
