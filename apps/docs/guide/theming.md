# 主题

换肤比你想象的简单：只需要给组件库一个主色（`#rgb` 或 `#rrggbb`），它会自动算出亮色和暗色两套配色，并在整套组件里生效。不传就使用默认皮肤自带的 Vuetique 默认主题。

深浅模式仍由 `.vt-theme-dark` / `.vt-theme-light` 主题类控制，同一个主色已经提前准备好了两套值。

## 使用

### 初始化时指定主题色

在应用入口把主色交给 `createVuetique`：

```ts
// main.ts
import { createApp } from 'vue'
import { createVuetique } from '@vuetique/core'
import '@vuetique/ui/index.css'
import App from './App.vue'

createApp(App)
  .use(createVuetique({ theme: '#0284c7' }))
  .mount('#app')
```

不传 `theme` 时不会注入任何样式，直接使用默认皮肤自带的 Vuetique 默认主题。

### 运行时切换

`useTheme()` 返回当前主题与切换方法，可在任意组件中调用：

```vue
<script setup lang="ts">
import { useTheme } from '@vuetique/core'

const { theme, setTheme } = useTheme()

setTheme('#7c3aed') // 立即全局生效
setTheme(null) // 回到 createVuetique 传入的初始主题（未传则内置默认）
</script>
```

`setTheme` 作用于整个应用：页面中所有 `Vt*` 组件同时换色。点击下方示例的按钮即可切换（`setTheme(null)` 恢复默认）：

<Demo src="theme/switch" title="运行时切换主题色">

点几个按钮，页面里的按钮、输入框、开关会一起换色；点「恢复默认」调用 `setTheme(null)`，回到初始主题。

</Demo>

## 配色规则

### 种子：只取色相与彩度

传入的颜色是**种子**，算法只取它的色相（Hue）与彩度比例，不沿用它原本的明度：

- 先把种子从 sRGB 转到感知均匀的 **OKLCH** 色彩空间，得到 `L`（明度）、`C`（彩度）、`H`（色相）。
- 彩度比例 = 种子彩度 ÷ 种子明度下 sRGB 色域的彩度上限；各目标色再把这个比例乘到自身明度对应的色域上限上。
- 每个目标色都保证落在 sRGB 色域内（超出时沿同一色相、明度裁低彩度），所以过饱和输入也不会溢出或断层。

这样，任何色相都能得到同样的鲜艳度；同色相的深色、浅色种子会派生出几乎一致的主题，而偏灰的种子会得到一套低饱和的主题。

### 派生目标

亮色以「与白色的对比度」定明度，保证白底上的文字与实心按钮都清晰；暗色以固定的感知明度定档，hover 提亮、active 压暗：

| 令牌 | CSS 变量 | 亮色 | 暗色 |
| --- | --- | --- | --- |
| 主色 | `--vt-color-primary` | 与白色对比度 5.5:1 | OKLCH 明度 0.785（与 默认主题暗色表面 `#2F3349` 对比约 5.8–6.9:1） |
| 悬停 | `--vt-color-primary-hover` | 提亮至与白色对比度 4.55:1（仍满足 AA） | 明度 +0.07 |
| 按下 | `--vt-color-primary-active` | 压暗至与白色对比度 7.6:1（接近 AAA） | 明度 −0.04（对 `#2F3349` 仍 ≥ 4.5:1） |
| 浅色底 | `--vt-color-primary-soft` | 明度 0.975、彩度为主色的 16% 的浅色调 | 主色以 14% 不透明度叠加 |
| 主色上的文字 | `--vt-color-on-primary` | `#ffffff` | 同色相深色，与主色对比度 7.8:1 |
| 焦点环 | `--vt-color-focus-ring` | 同 hover（对白底 ≥ 4.5:1） | 同主色 |

由此保证的可用性：

- 亮色实心按钮的白字在默认、悬停、按下三态都满足 WCAG AA（≥ 4.5:1）；浅色（soft）按钮上的主色文字 ≥ 4.5:1。
- 暗色实心按钮上的深色文字在默认态满足 AAA（≥ 7:1），在按下态仍满足 AA；主色作为深色表面上的文字或焦点环也有充足对比。
- 深色 primary / hover / active 对 默认主题暗色表面 `#2F3349` 分别为约 5.8–6.9:1、7.6–8.8:1、4.9–6.0:1（均 ≥ 4.5:1），hover 与 active 和默认态可明显区分。

切换种子可以查看 6 个令牌在亮 / 暗两套下的实际取值：

<Demo src="theme/palette" title="派生结果预览">

切换种子颜色，对比 6 个品牌令牌在亮色和暗色下实际算出来的值。

</Demo>

### 与默认主题的关系

默认主题是内置色板，不经过派生：亮 / 暗两套的品牌色相同（primary `#7367F0`、secondary `#808390`、success `#28C76F`、info `#00BAD1`、warning `#FF9F43`、danger `#FF4C51`），hover / active 用各自的 darken-1（primary 为 `#675DD8`）。默认主题连同 默认主题自身的对比度取舍一起照搬：主色配白字 4.26:1、所有 `on-*` 均为白字、`soft` 为 16% tonal 叠底、暗色 primary 同为 `#7367F0`，低于 WCAG AA 属还原预期；ADR-0005 只对传入 `theme` 种子派生的主题保留 AA 约束，正文与次要文字令牌（`--vt-color-text` / `--vt-color-text-muted`）仍满足 AA。

传入种子后只覆盖 6 个品牌令牌，其余的 background / surface / secondary / info / warning / success / danger 等令牌保持不变。种子只决定色相与彩度比例，明度会重新按对比度目标求解，所以即使传入 `#7367f0`，派生结果也与 默认主题原值不同（亮色 primary 对白 5.5:1）：

| 令牌 | 默认亮色 | `#7367f0` 派生亮色 | 默认暗色 | `#7367f0` 派生暗色 |
| --- | --- | --- | --- | --- |
| primary | `#7367F0` | `#654cee` | `#7367F0` | `#afb1f7` |
| hover | `#675DD8` | `#6f60ef` | `#675DD8` | `#c8cbf9` |
| active | `#675DD8` | `#5529df` | `#675DD8` | `#a1a2f5` |
| soft | 主色 16% 透明 | `#f2f4ff` | 主色 16% 透明 | `rgb(175 177 247 / 0.14)` |
| on-primary | `#ffffff` | `#ffffff` | `#ffffff` | `#240e6a` |
| focus-ring | `#7367F0` | `#6f60ef` | `#7367F0` | `#afb1f7` |

## 令牌映射

主题只覆盖以下 6 个品牌令牌，背景、边框、文字、`secondary`、`info`、`warning`、`success`、`danger` 等其他语义令牌保持不变：

| 令牌 | CSS 变量 |
| --- | --- |
| 主色 | `--vt-color-primary` |
| 悬停 | `--vt-color-primary-hover` |
| 按下 | `--vt-color-primary-active` |
| 浅色底 | `--vt-color-primary-soft` |
| 主色上的文字 | `--vt-color-on-primary` |
| 焦点环 | `--vt-color-focus-ring` |

## 注入机制

`applyTheme` 在 `<head>` 中维护唯一的 `<style data-vt-theme>`，内容形如：

```css
:root,
.vt-theme-light,
[data-vt-theme='light'] {
  --vt-color-primary: #016fa8;
  /* …其余 5 个品牌令牌 */
}
.vt-theme-dark,
[data-vt-theme='dark'] {
  --vt-color-primary: #6ec2ff;
  /* …其余 5 个品牌令牌 */
}
```

- 选择器与默认皮肤的 `tokens.css` 完全相同、优先级相同，靠注入的 `<style>` 排在文档末尾后写覆盖；暗色规则排在亮色规则之后，所以 `<html class="vt-theme-dark">` 取暗色值，暗色容器内的 `.vt-theme-light` 仍能取回亮色值。
- 不写 `<html>` 内联变量：内联样式优先级最高，会压过 `.vt-theme-dark` 等主题类，导致自定义主题在深色模式下失效。
- 再次 `applyTheme` 时原地更新同一个 `<style>`；传 `null` 时移除它，回到默认皮肤自带的默认主题。

## 手动覆盖

- **局部换色**：需要只让某个容器用主题色、或同时调整圆角等非颜色令牌时，直接在容器上覆盖语义令牌即可，不需要调用 `setTheme`：

  <Demo src="theme/token-override" title="容器级覆盖语义令牌">

  只改外层容器里的几个 CSS 变量，就能让这块区域的按钮和输入框换一套颜色或圆角，外面的组件不受影响。

  </Demo>

- **非运行时场景**（静态 CSS、邮件或服务端内联）：`deriveTheme(color)` 是纯函数，返回 `{ light, dark }` 两套令牌对象，可用它生成静态样式或内联变量：

  ```ts
  import { deriveTheme } from '@vuetique/core'

  const { light } = deriveTheme('#0284c7')!
  // { primary: '#016fa8', hover: '#027cbc', active: '#015887', soft: '#ecf9ff', onPrimary: '#ffffff', focusRing: '#027cbc' }
  ```

## 服务端渲染与 CSP

- `createVuetique` 与 `applyTheme` 在无 `document` 的环境中是空操作，可在 SSR 入口直接调用 `app.use(createVuetique({ theme }))`。
- 注入的 `<style>` 只存在于客户端。如果首屏需要自定义主题且不希望闪烁，可用 `deriveTheme` 的结果在服务端输出静态 CSS 或在 `<html>` 上内联同样 6 个变量。
- 启用 CSP 时通过 `createVuetique({ theme, nonce })` 传入 `nonce`，会写到注入的 `<style>` 上。

## API

### createVuetique

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `theme` | `string` | — | 主题主色（`#rgb` / `#rrggbb`）；不传时使用内置默认主题。非法值会告警并回退默认 |
| `nonce` | `string` | — | 注入 `<style data-vt-theme>` 时使用的 CSP nonce |

### useTheme

```ts
function useTheme(): {
  theme: ComputedRef<string | null>
  setTheme: (theme: string | null) => void
}
```

| 成员 | 说明 |
| --- | --- |
| `theme` | 当前生效的自定义主题色；`null` 表示内置默认主题 |
| `setTheme(color)` | 运行时切换主题，立即全局生效；非法颜色告警并忽略 |
| `setTheme(null)` | 回到 `createVuetique` 传入的初始主题；未传则回到内置默认主题 |

未安装 `createVuetique` 插件时调用 `useTheme()` 会抛出错误并提示注册方式。

### 底层函数

| 函数 | 说明 |
| --- | --- |
| `deriveTheme(color)` | 纯函数。返回 `{ light, dark }`，每套包含 `primary / hover / active / soft / onPrimary / focusRing`；非法输入返回 `null` |
| `applyTheme(color, { nonce }?)` | 把主题写入或移除 `<style data-vt-theme>`；无 `document` 时为空操作 |
| `normalizeThemeColor(color)` | 校验并规范化输入（去首尾空白）；无效返回 `null` |

## 另请参阅

- [设计令牌](/guide/tokens)：完整的语义令牌与覆盖方式
- [默认皮肤](/skins/default)：默认主题的视觉约定
- [实现原理](/guide/internals)：主题在内部的实现细节
