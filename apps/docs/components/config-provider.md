# ConfigProvider 全局配置

全局配置用来一次性给组件树设置文案、文字方向和弹层挂载位置，不用每个组件重复传。

## 何时使用

- **统一界面文案**：批量修改输入框、选择器等组件里的默认提示文字。
- **切换文字方向**：需要 RTL 布局时在顶层统一设置。
- **指定弹层容器**：把菜单、弹窗挂到指定的页面容器里。

## 安装

```ts
import { VtConfigProvider } from '@vuetique/core'
```

## 基础用法

<Demo src="config/locale" title="locale.selectPlaceholder">

当前可配置的文案为 `locale.selectPlaceholder`，用于 `VtSelect` 未传 `placeholder` 时的占位文本（默认「请选择」）。

</Demo>

## 常见场景

### 嵌套合并

<Demo src="config/nested" title="嵌套：内层覆盖声明字段，其余继承">

内层 Provider 只覆盖自己声明的字段，未声明的字段继承外层；`locale` 按字段合并。

</Demo>

### 浮层容器

<Demo src="config/portal" title="portalContainer 限制浮层归属">

`portalContainer` 指定 `Select` 等浮层的默认传送目标（CSS 选择器或元素），默认为 `body`。适合需要在特定容器内（如 `overflow: hidden` 的弹窗、微前端沙箱）渲染浮层的场景。

</Demo>

## API

### VtConfigProvider

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `locale` | `Partial<VuetiqueLocale>` | — | 局部覆盖文案，与父级合并 |
| `dir` | `'ltr' \| 'rtl'` | 继承（默认 `'ltr'`） | 文本方向，输出为包裹元素的 `dir` 属性 |
| `zIndex` | `number` | 继承（默认 `1000`） | 浮层 z-index 基准值；当前版本尚无组件消费，预留给后续浮层组件 |
| `portalContainer` | `string \| HTMLElement \| null` | 继承（默认 `null`，即 `body`） | 浮层默认传送容器 |
| `nonce` | `string` | 继承 | 动态注入样式时的 CSP nonce；当前版本尚无组件消费（注入主题样式的 nonce 来自 `createVuetique({ nonce })`） |
| `tag` | `string` | `'div'` | 包裹元素标签名 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 被配置的组件树 |

包裹元素带有类名 `.vt-config-provider`、`dir` 属性，并始终为 `display: contents`（只承载属性，不产生布局盒子）。

### 类型

```ts
interface VuetiqueLocale {
  /** Select 未传 placeholder 时的占位文案 */
  selectPlaceholder: string
  /** Autocomplete 无匹配结果时的文案 */
  noDataText: string
  /** SlideGroup 上一组箭头的可访问名称 */
  slideGroupPrev: string
  /** SlideGroup 下一组箭头的可访问名称 */
  slideGroupNext: string
  /** Rating 分组（radiogroup）的默认可访问名称 */
  ratingAriaLabel: string
  /** Rating 每档的可访问名称（{0}=分值，{1}=总档数） */
  ratingItemAriaLabel: string
}

interface VuetiqueConfig {
  locale: VuetiqueLocale
  dir: 'ltr' | 'rtl'
  zIndex: number
  portalContainer: string | HTMLElement | null
  nonce?: string
}

function useConfig(): ComputedRef<VuetiqueConfig>
```

`useConfig()` 返回当前最近一层 Provider 合并后的配置；没有 Provider 时返回默认配置（`selectPlaceholder: '请选择'`、`dir: 'ltr'`、`zIndex: 1000`、`portalContainer: null`）。

```ts
import { useConfig } from '@vuetique/core'

const config = useConfig()
console.log(config.value.locale.selectPlaceholder)
```

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

## 另请参阅

- [Select 选择器](/components/select)：占位文案与浮层容器
- [主题](/guide/theming)：`createVuetique({ nonce })` 与 `applyTheme`
- [快速上手](/guide/getting-started)：全局配置示例
