# NavigationDrawer 导航抽屉

导航抽屉是侧边栏导航；面包屑显示当前位置；遮罩用于需要盖住页面的浮层。

## 何时使用

- **后台侧边导航**：可以在桌面常驻，在手机上临时滑出。
- **显示页面层级**：用面包屑告诉用户当前在哪个位置。
- **自定义浮层遮罩**：需要自己控制遮罩显示和点击关闭时。

## 安装

```ts
import { VtNavigationDrawer, VtBreadcrumbs, VtOverlay } from '@vuetique/ui'
```

## 基础用法

<Demo src="navigation-drawer/basic" title="基础抽屉">

非 `temporary` 抽屉留在文档流中，默认展开；`border` 显示四边细边框并去掉阴影，`width` 控制宽度。

`VtNavigationDrawer` 默认非 `temporary`、展开、`location="start"`、`width="256"`，留在文档流中；加 `temporary` 后默认收起，打开时以 `VtOverlay` 浮层呈现（带遮罩、Esc 关闭与焦点管理）；加 `permanent` 则始终展开并忽略 `v-model` 的关闭。`VtBreadcrumbs` 既接受 `items` 数组，也提供 `#item` / `#divider` 插槽。`VtOverlay` 可单独使用：`v-model` 控制显隐，点击遮罩或按 Esc 关闭。

</Demo>

## 常见场景

### 临时抽屉与遮罩

<Demo src="navigation-drawer/temporary" title="临时抽屉">

`temporary` 抽屉默认收起；打开时使用 `VtOverlay` 渲染遮罩（`scrim` 可传布尔或颜色），按 Esc 或点击遮罩关闭。打开时焦点移入抽屉并限制在抽屉内，关闭后归还给打开前的元素。

</Demo>

### 浮层遮罩

<Demo src="navigation-drawer/overlay" title="浮层遮罩">

`VtOverlay` 独立使用：默认传送到 `body` 并居中内容；`persistent` 禁止点击遮罩 / Esc 关闭；`color`、`opacity` 调整遮罩外观；`absolute` / `contained` 时不传送，改为局部定位。

</Demo>

### 面包屑

<Demo src="navigation-drawer/breadcrumbs" title="面包屑">

`items` 支持字符串或 `{ title, href, to, disabled, class }`；最后一项自动标记 `aria-current="page"`。`bgColor` 接受语义色名或任意 CSS 颜色，`divider` 与 `#item` / `#divider` 插槽可定制外观。

</Demo>

## 无障碍

- `VtBreadcrumbs` 输出 `<nav aria-label="Breadcrumb">`（可覆盖）与有序列表 `<ol>`；最后一项同时标记 `aria-current="page"`，分隔符为装饰性 `<li aria-hidden="true">`；禁用条目带 `aria-disabled="true"` 并从 Tab 顺序移除。
- `VtNavigationDrawer` 根元素是 `<nav>`；`temporary` 打开时记录触发元素、把焦点移入抽屉首个可聚焦元素、Tab 焦点逃出时拉回，关闭后归还焦点；`Escape` 与遮罩点击可关闭（`persistent` 时除外）。
- `VtOverlay` 根元素 `role="presentation"`，遮罩 `aria-hidden="true"`；内容保持可聚焦与可读，关闭后卸载。
- `aria-label` 等外部属性透传到 `VtNavigationDrawer` 的 `<nav>` 与 `VtBreadcrumbs` 的 `<nav>`，便于区分多个地标。

## API

### VtNavigationDrawer

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | —（非受控） | 受控显隐；配合 `v-model` 使用 |
| `defaultOpen` | `boolean` | 按 `permanent` / `temporary` 推导 | 非受控初始状态；非 temporary 默认展开，temporary 默认收起 |
| `temporary` | `boolean` | `false` | 临时抽屉：打开时使用 `VtOverlay` 浮层、遮罩与焦点管理 |
| `permanent` | `boolean` | `false` | 永久抽屉：始终展开，忽略 `modelValue=false` |
| `width` | `number \| string` | `256` | 抽屉宽度（数字按 px）；`location` 为 `top` / `bottom` 时占满宽度 |
| `location` | `'start' \| 'end' \| 'top' \| 'bottom'` | `'start'` | 抽屉所在边；兼容 `'left'` / `'right'` 别名并归一化为 `start` / `end` |
| `border` | `boolean \| number \| string` | `false` | `true` 四边细边框且无阴影；`'none'` 无边框；`'0'` 边框宽度 0；也接受 `'thin'` / `'md'` / `'lg'` / `'xl'` |
| `absolute` | `boolean` | `false` | 相对最近定位祖先绝对定位（temporary 时由遮罩层承担） |
| `floating` | `boolean` | `false` | 去掉所有边框 |
| `scrim` | `boolean \| string` | `true` | temporary 遮罩：`false` 不渲染；字符串作为遮罩颜色 |
| `touchless` | `boolean` | `false` | 兼容 默认主题默认值；无滑动手势实现，接受但无行为 |
| `elevation` | `number \| string` | 见说明 | 阴影档位 0–24；不传时 temporary 打开为 8（默认主题），其余为 0 |
| `order` | `number \| string` | — | 布局顺序（CSS `order`） |
| `persistent` | `boolean` | `false` | temporary 下点击遮罩 / Esc 不关闭 |
| `zIndex` | `number \| string` | `2000` | temporary 遮罩层级（透传 `VtOverlay`） |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 显隐变化（Esc、遮罩点击、`toggle()`）时发出；受控 / 非受控都会触发 |

插槽 `default`：抽屉内容。组件暴露 `drawerEl` 与 `toggle()`。其他属性（`class`、`style`、`aria-label`、`data-*`）透传到 `<nav>` 根元素。

### VtBreadcrumbs

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `(string \| { title?, href?, to?, disabled?, class? })[]` | `[]` | 面包屑条目；字符串 / 数字会归一化为 `{ title }` |
| `divider` | `string` | `'/'` | 分隔符文本 |
| `activeClass` | `string` | — | 最后一项（当前页）附加的类名 |
| `bgColor` | `string` | — | 背景色：语义色名映射到 `--vt-color-*`，任意 CSS 颜色原样使用 |
| `ariaLabel` | `string` | `'Breadcrumb'` | 导航地标的 `aria-label`；直接传 `aria-label` 属性优先 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| — | — | 无对外事件；`to` 为路由对象且存在全局 `$router` 时，点击会调用 `router.push(to)` |

| 插槽 | 作用域 | 说明 |
| --- | --- | --- |
| `item` | `{ item, index, raw, isLast }` | 覆盖条目内容（仍包在 `<li>` 内，保留 `aria-current="page"`） |
| `divider` | `{ item, index }` | 覆盖分隔符内容（外层 `<li aria-hidden="true">` 保留） |
| `default` | — | 追加到 `<ol>` 末尾的自定义 `<li>` |

其他属性透传到 `<nav>` 根元素。

### VtOverlay

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` | `boolean` | —（非受控，默认关闭） | 受控显隐；配合 `v-model` 使用 |
| `scrim` | `boolean \| string` | `true` | `false` 不渲染遮罩；字符串作为遮罩颜色 |
| `persistent` | `boolean` | `false` | 点击遮罩 / Esc 不关闭 |
| `zIndex` | `number \| string` | `2000` | 层级（对齐 Vuetify `VOverlay`） |
| `color` | `string` | — | 遮罩颜色（语义色名、CSS 颜色或 `var(--*)`），优先于 `scrim` 字符串 |
| `opacity` | `number \| string` | `0.32` | 遮罩不透明度（对齐 Vuetify `--v-overlay-opacity`） |
| `absolute` | `boolean` | `false` | 相对最近定位祖先绝对定位，不传送到 `body` |
| `contained` | `boolean` | `false` | 由父容器裁剪，不传送到 `body` |
| `contentClass` | `string` | — | 附加到内容包裹元素（`data-vt-part="overlay-content"`）的类名 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `boolean` | 点击遮罩或按 Esc 关闭时发出 `false` |
| `click:outside` | `MouseEvent` | 点击遮罩关闭时触发 |

插槽 `default`（作用域 `{ isActive }`）：浮层内容，默认在视口内居中。其他属性透传到浮层根元素。

### 数据属性与类名

| 组件 | 部件 | 数据属性与状态 |
| --- | --- | --- |
| `VtNavigationDrawer` | 根 `<nav>` `.vt-navigation-drawer` | `data-vt-part="navigation-drawer"`、`data-state="open" \| "closed"`、`data-location`、`data-temporary`、`data-permanent`、`data-absolute`、`data-floating`、`data-border`、`data-elevation` |
|  | 内容 `.vt-navigation-drawer__content` | `data-vt-part="navigation-drawer-content"` |
| `VtBreadcrumbs` | 根 `<nav>` `.vt-breadcrumbs` | `data-vt-part="breadcrumbs"`、`aria-label` |
|  | 列表 `<ol>` | `data-vt-part="breadcrumbs-list"` |
|  | 条目 `<li>` | `data-vt-part="breadcrumbs-item"`、`data-active`、`data-disabled`、`aria-current="page"`（最后一项） |
|  | 链接 / 文本 | `data-vt-part="breadcrumbs-link"` / `data-vt-part="breadcrumbs-text"` |
|  | 分隔符 `<li>` | `data-vt-part="breadcrumbs-divider"`、`aria-hidden="true"` |
| `VtOverlay` | 根 `.vt-overlay` | `data-vt-part="overlay"`、`role="presentation"`、`data-state`、`data-absolute`、`data-contained`、`data-persistent` |
|  | 遮罩 `.vt-overlay__scrim` | `data-vt-part="overlay-scrim"`、`aria-hidden="true"` |
|  | 内容包裹 `.vt-overlay__content` | `data-vt-part="overlay-content"` |

## 进阶说明

### 组件组成

| 组件 | 对应 Vuetify | 说明 |
| --- | --- | --- |
| `VtNavigationDrawer` | `VNavigationDrawer` | 导航抽屉：非 temporary 在文档流中，temporary 借助 `VtOverlay` 呈现 |
| `VtBreadcrumbs` | `VBreadcrumbs` / `VBreadcrumbsItem` / `VBreadcrumbsDivider` | 面包屑：`nav[aria-label] > ol > li` 语义结构 |
| `VtOverlay` | `VOverlay` | 遮罩与传送底座：点击遮罩 / Esc 关闭、`persistent`、`zIndex`、`color`、`opacity` |

### 默认样式与 默认主题映射

| 项目 | 取值 | 来源 |
| --- | --- | --- |
| 抽屉宽度 | 默认 256px | Vuetify `VNavigationDrawer` 默认 `width: 256` |
| 抽屉基础外观 | surface 背景、on-surface 文字、所在边细边框、内容区纵向滚动 | Vuetify `VNavigationDrawer.css` |
| `border` | `true` 四边 `thin` 且去掉阴影；`'none'` 无边框；`'0'` 宽度 0 | Vuetify `useBorder` |
| `floating` | 去掉所有边框 | Vuetify `.v-navigation-drawer--floating` |
| temporary 阴影 | 默认档位 8 | 默认主题`$navigation-drawer-temporary-elevation: 8` |
| 遮罩 | 背景 `--vt-color-overlay-scrim`，默认不透明度 0.32 | Vuetify `VOverlay.css` / `--v-overlay-opacity` |
| 遮罩（默认主题） | 令牌 `--vt-color-overlay-scrim` 与 `--vt-color-overlay-scrim-opacity` 随主题切换 | 默认主题`_variables.scss` 覆盖 |
| 面包屑布局 | 内边距 16px 12px、行高 1.6、条目左右 4px、分隔符左右 8px | Vuetify `VBreadcrumbs.css` |
| 禁用条目 | `opacity: var(--vt-disabled-opacity)`、`pointer-events: none` | Vuetify `.v-breadcrumbs-item--disabled` |

样式源码只使用 `--vt-*` 语义令牌与 `data-*` 钩子，不写具体色值。

> 当前实现为 Vuetify 的常用子集，未包含：`VNavigationDrawer` 的 `rail`、`expand-on-hover`、`mini-variant`、`sticky`、`tag`、`theme`、`layout` 联动与滑动手势（`touchless` 仅接受属性）；`VBreadcrumbs` 的 `density`、`rounded`、`icon` / `prepend`、`color` / `activeColor`、`disabled` 全局属性与路由 `exact` 匹配；`VOverlay` 的 `activator`、`attach`、`locationStrategy` / `scrollStrategy`、过渡动画、滚动锁定与 `closeOnBack`。`VtOverlay` 的 `color` 在 Vuetify `VOverlay` 中并不存在，这里按票据要求用作遮罩颜色。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 支持受控模式吗？

支持。用 `v-model` 双向绑定值；具体属性名与默认值以下方 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [List 列表](/components/list)
- [Dialog 对话框](/components/dialog)
- [Btn 按钮](/components/button)
- [设计令牌](/guide/tokens)
- [主题](/guide/theming)
