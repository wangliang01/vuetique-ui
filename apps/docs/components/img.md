# Img 图片与 Responsive 响应式容器

图片组件负责图片的尺寸、裁切和懒加载，响应式容器可以按比例占位。

## 何时使用

- **固定比例图片**：头像、封面、缩略图需要保持宽高比。
- **图片懒加载**：长页面滚动到附近时再加载图片。
- **避免加载时页面跳动**：用响应式容器先占好位置。

## 安装

```ts
import { VtImg, VtResponsive } from '@vuetique/ui'
```

## 基础用法

<Demo src="img/basic" title="宽高比与尺寸限制">

`aspect-ratio` 会写入占位 sizer 的 `padding-bottom`（比例 = `100 / aspect-ratio`%），让图片在加载前就占据正确高度。`width`、`height`、`max-width`、`max-height`、`min-width`、`min-height` 与 Vuetify 一致：数字按 px 处理，字符串保留原单位（`px` / `%` / `rem` / `auto`）。

</Demo>

## 常见场景

### cover 与 contain

<Demo src="img/cover" title="cover 与默认 contain">

默认使用 `object-fit: contain`，完整显示图片；传 `cover` 后改为 `object-fit: cover`，铺满容器并裁切超出部分。宽高比由 `aspect-ratio` 或图片自然尺寸决定。

</Demo>

### 懒加载

`VtImg` 默认懒加载：支持 `IntersectionObserver` 时，图片进入视口后才渲染 `<img>` 并开始请求；传 `eager` 则在挂载后立即加载。运行环境不支持 `IntersectionObserver` 时自动降级为立即加载。`src` 为空时保持 `idle`，不会发起请求。

<Demo src="img/lazy" title="默认懒加载与 eager">

加载过程通过 `loadstart` / `load` / `error` 事件与根元素的 `data-state`（`idle` / `loading` / `loaded` / `error`）暴露。未指定 `aspect-ratio` 时，加载完成后会用图片的自然宽高比撑起容器；显式 `aspect-ratio` 优先。

</Demo>

### 默认主题的常见用法

管理后台模板里的 `VImg` 主要用到以下写法，迁移时只需替换前缀：

| 默认主题/ Vuetify 写法 | 说明 |
| --- | --- |
| `<VImg :src="avatar" />` | 头像、列表缩略图；默认 contain，随父容器拉伸 |
| `<VImg :src="img" cover />` | 卡片封面、个人资料页头图；加载后按自然比例撑起高度 |
| `<VImg :src="img" :aspect-ratio="1" max-height="24" max-width="24" />` | 固定比例的小缩略图（如附件列表） |
| `<VImg :src="img" width="200px" height="150px" />` | 固定尺寸预览 |
| `<VImg :src="{ src, srcset, aspect }" />` | 对象形式的图片源，`aspect` 与 `aspect-ratio` 等价 |

<Demo src="img/responsive" title="VtResponsive：宽高比容器与 inline">

演示「VtResponsive：宽高比容器与 inline」的效果；点击卡片右上角的代码按钮可以展开完整代码。

</Demo>

## 无障碍

- 传 `alt` 时，根元素输出 `role="img"` 与 `aria-label="alt"`，内部 `<img>` 同样带 `alt`；未传 `alt` 时根元素不带 `role` / `aria-label`。
- 纯装饰图片请传空 `alt`（`alt=""`）或在外层使用 `aria-hidden`。
- `VtResponsive` 本身不添加 `role`、不接管焦点，内容按默认插槽原样输出。

## API

### VtImg

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string \| { src, srcset, aspect }` | `''` | 图片地址；对象形式对齐 Vuetify 的 `src` 对象 |
| `alt` | `string` | — | 替代文本；存在时根元素作为 `role="img"` |
| `cover` | `boolean` | `false` | `object-fit: cover`；默认 `contain` |
| `aspect-ratio` | `number \| string` | — | 宽高比（宽 / 高）；不传时加载后使用自然比例 |
| `eager` | `boolean` | `false` | 跳过懒加载，挂载后立即加载 |
| `srcset` | `string` | — | 传给 `<img srcset>`；对象形式中的 `srcset` 可被覆盖 |
| `sizes` | `string` | — | 传给 `<img sizes>` |
| `position` | `string` | — | `object-position`，如 `top right`、`center` |
| `width` / `height` | `number \| string` | — | 容器尺寸；数字补 px |
| `max-width` / `max-height` | `number \| string` | — | 容器最大尺寸 |
| `min-width` / `min-height` | `number \| string` | — | 容器最小尺寸 |

其余属性（`class`、`style`、`aria-*`、`data-*` 等）透传到根元素。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `loadstart` | `src` | 开始请求图片 |
| `load` | `src` | 加载完成；`src` 为浏览器实际使用的地址（`currentSrc`） |
| `error` | `src` | 加载失败 |

| 插槽 | 说明 |
| --- | --- |
| `default` | 叠加在图片上的内容，渲染在 `.vt-responsive__content` 层（如渐变遮罩、标题） |

| 暴露 | 说明 |
| --- | --- |
| `currentSrc` | 浏览器实际使用的地址 |
| `image` | 内部 `<img>` 元素 |
| `state` | `idle` / `loading` / `loaded` / `error` |
| `naturalWidth` / `naturalHeight` | 加载后的自然尺寸 |

### VtResponsive

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `aspect-ratio` | `number \| string` | — | 宽高比，写入 sizer 的 `padding-bottom` |
| `content-class` | `string` | — | 追加到内容层的类名 |
| `inline` | `boolean` | `false` | `display: inline-flex; flex: 0 0 auto` |
| `width` / `height` | `number \| string` | — | 容器尺寸；数字补 px |
| `max-width` / `max-height` | `number \| string` | — | 容器最大尺寸 |
| `min-width` / `min-height` | `number \| string` | — | 容器最小尺寸 |
| `tag` | `string` | `'div'` | 根标签名（Vuetify `VResponsive` 无此属性，本库按惯例提供） |

| 插槽 | 说明 |
| --- | --- |
| `default` | 内容层；存在时才渲染 `.vt-responsive__content` |
| `additional` | 绝对定位层，渲染在 sizer 与内容层之间 |

### 数据属性与类名

| 部件 | 类名 | 数据属性 |
| --- | --- | --- |
| 图片根元素 | `.vt-img.vt-responsive` | `data-vt-part="img"`、`data-state`、`data-cover`（仅 cover） |
| 图片 | `.vt-img__img`、`.vt-img__img--contain` / `.vt-img__img--cover` | — |
| 响应式容器根元素 | `.vt-responsive` | `data-vt-part="responsive"`、`data-inline` |
| 宽高比占位 | `.vt-responsive__sizer` | 内联 `padding-bottom` |
| 内容层 | `.vt-responsive__content` | — |

`data-cover`、`data-inline` 为存在即生效的布尔钩子。

> 当前实现是 默认主题用法的子集：未包含 Vuetify 的 `gradient`、`lazy-src`、`placeholder` / `error` / `sources` 插槽、`transition`、`color`、`rounded` / `tile`、`options`（IntersectionObserver 配置）、`draggable` / `crossorigin` / `referrerpolicy`。圆角、阴影等可在模板层用工具类或外部 `class` 控制。

## 进阶说明

### 响应式容器

`VtResponsive` 是 `VtImg` 的底座，也可以单独使用：根元素是弹性容器，内部的 `.vt-responsive__sizer` 用 `aspect-ratio` 撑高，默认插槽包在 `.vt-responsive__content` 中，并通过负边距与占位层重叠，因此内容会填满整个比例区域。

```vue
<VtResponsive :aspect-ratio="2">
  <div class="banner">宽高比 2:1 的内容区</div>
</VtResponsive>
```

- `inline`：切换为 `inline-flex`，容器按内容宽度排列（常用于小色块、色板预览）。
- `content-class`：追加到内容层的类名。
- `additional` 插槽：渲染在 sizer 与内容层之间的绝对定位层，`VtImg` 用它放 `<img>`。
- 没有默认插槽时不渲染内容层，方便只画一个比例占位块。

### 加载与占位细节

- 根元素的状态写在 `data-state` 上；`img` 在 `idle` 时不渲染，与 Vuetify 一致仅 `loaded` 时显示，其余状态隐藏（`display: none`）。
- sizer 在 `idle` / `loading` 阶段禁用 `padding-bottom` 过渡，加载完成后恢复 0.2s 过渡；遵循 `prefers-reduced-motion: reduce`。
- SSR 首帧固定输出 `idle`（不输出 `<img>`），保证 hydration 一致；挂载后才开始观察或加载。因此服务端 HTML 中不包含图片标签，需要图片参与服务端渲染时请使用原生 `<img>`。
- 替换 `src` 时保留旧自然尺寸（容器高度不塌陷），重新进入 `loading` 并再次触发 `loadstart`，新图加载完成后更新自然尺寸；`src` 清空时回到 `idle`。
- `width="auto"` 时按图片自然宽度换算像素（与 Vuetify 一致）。

## 常见问题

### 怎么修改颜色、圆角或间距？

组件样式由 CSS 变量令牌驱动。可以在组件上传入 `color`、`variant`、`density` 等属性，也可以通过 [主题定制](/guide/theming) 统一修改全局配色与圆角。

### 和 Vuetify 的用法一样吗？

常用属性与事件尽量保持和 Vuetify 一致；差异与实现范围见下方「进阶说明」，完整属性以 API 表为准。

### 支持无障碍和键盘操作吗？

支持。组件使用语义化标签与 ARIA 属性，具体按键与说明见下方「无障碍」一节。

## 另请参阅

- [Grid 栅格布局](/components/grid)
- [Card 卡片](/components/card)
- [设计令牌](/guide/tokens)
