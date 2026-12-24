# 设计令牌

如果你只想把颜色、圆角或间距统一调一下，改设计令牌就够了。默认皮肤里所有视觉值都来自 `--vt-*` CSS 变量，分为**原始色板**和**语义令牌**两层：色板存具体颜色，语义令牌描述用途（主色、背景、边框、文字等），组件样式只引用语义令牌。

所以想切换深浅模式或自定义主题色，只需覆盖语义令牌，不用碰组件样式。默认主题对齐 Vuetique 默认主题（色板取自 `src/plugins/vuetify/theme.js`，字体 Public Sans，排版档位与 6px 圆角基准取自 默认主题源码 SCSS）。

## 优先级

从低到高，后者覆盖前者：

```
色板 --vt-palette-* → 语义令牌 :root → 深色主题类 .vt-theme-dark → 运行时主题（applyTheme 注入的 <style data-vt-theme>，覆盖 6 个品牌令牌）
```

- **局部或全局换色**：在 `:root` 或任意容器上覆盖语义令牌。
- **切换深浅模式**：在容器或 `<html>` 上添加 `.vt-theme-dark` / `.vt-theme-light`。
- **自定义主题色**：`createVuetique({ theme: '#0284c7' })` 或 `useTheme().setTheme()`，自动派生亮 / 暗两套品牌令牌，详见 [主题](/guide/theming)。

## 原始色板

原始色板是整个库中**唯一出现具体色值**的位置（`packages/ui/src/styles/tokens.css` 顶部）。品牌色在亮 / 暗两套中取值相同；灰阶与表面色分成 light / dark 两套。

### 品牌与功能色

| 令牌 | 值 | 令牌（darken-1） | 值 |
| --- | --- | --- | --- |
| `--vt-palette-primary` | `#7367F0` | `--vt-palette-primary-darken-1` | `#675DD8` |
| `--vt-palette-secondary` | `#808390` | `--vt-palette-secondary-darken-1` | `#737682` |
| `--vt-palette-success` | `#28C76F` | `--vt-palette-success-darken-1` | `#24B364` |
| `--vt-palette-info` | `#00BAD1` | `--vt-palette-info-darken-1` | `#00A7BC` |
| `--vt-palette-warning` | `#FF9F43` | `--vt-palette-warning-darken-1` | `#E68F3C` |
| `--vt-palette-error` | `#FF4C51` | `--vt-palette-error-darken-1` | `#E64449` |

另有 `--vt-palette-white: #ffffff`。

### 灰度与表面色

| 色阶 | 亮色 `--vt-palette-light-grey-*` | 深色 `--vt-palette-dark-grey-*` |
| --- | --- | --- |
| 50 | `#FAFAFA` | `#26293A` |
| 100 | `#F5F5F5` | `#2F3349` |
| 200 | `#EEEEEE` | `#26293A` |
| 300 | `#E0E0E0` | `#4A5072` |
| 400 | `#BDBDBD` | `#5E6692` |
| 500 | `#9E9E9E` | `#7983BB` |
| 600 | `#757575` | `#AAB3DE` |
| 700 | `#616161` | `#B6BEE3` |
| 800 | `#424242` | `#CFD3EC` |
| 900 | `#212121` | `#E7E9F6` |

| 原始令牌 | 亮色 | 深色 | 来源 |
| --- | --- | --- | --- |
| `grey-light` | `#FAFAFA` | `#353A52` | 默认主题`grey-light` |
| `background` | `#F8F7FA` | `#25293C` | 默认主题`background` |
| `on-background` | `#2F2B3D` | `#E1DEF5` | 默认主题`on-background` |
| `surface` | `#FFFFFF` | `#2F3349` | 默认主题`surface` |
| `on-surface` | `#2F2B3D` | `#E1DEF5` | 默认主题`on-surface` |
| `border` | `rgb(47 43 61 / 0.12)` | `rgb(225 222 245 / 0.12)` | `border-color` × `border-opacity` |
| `table-header` | `#EAEAEC` | `#535876` | 默认主题`table-header-color` |
| `track` | `#F1F0F2` | `#3A3F57` | 默认主题`track-bg` |
| `shadow` | `47 43 61`（`#2F2B3D`） | `19 17 32`（`#131120`） | 默认主题`shadow-key-umbra-color` |

## 语义令牌

组件只使用语义令牌。「深色」列为 `.vt-theme-dark` / `[data-vt-theme='dark']` 覆盖后的值；标注「同亮色」表示深色主题下不变。

### 品牌与意图

亮 / 暗两套的品牌与功能色取值相同。

| 令牌 | 亮 / 暗色值 | 说明 |
| --- | --- | --- |
| `--vt-color-primary` | `#7367F0` | 主色（与白字 4.26:1，低于 AA；见 ADR-0005） |
| `--vt-color-primary-hover` | `#675DD8` | `primary-darken-1` |
| `--vt-color-primary-active` | `#675DD8` | `primary-darken-1`（默认主题按钮 hover / active / focus 共用） |
| `--vt-color-primary-soft` | `rgb(115 103 240 / 0.16)` | 主色 16% 透明底 |
| `--vt-color-on-primary` | `#FFFFFF` | 主色上的文字 |
| `--vt-color-secondary` | `#808390` | 次品牌色 |
| `--vt-color-secondary-hover` | `#737682` | `secondary-darken-1` |
| `--vt-color-secondary-active` | `#737682` | `secondary-darken-1` |
| `--vt-color-secondary-soft` | `rgb(128 131 144 / 0.16)` | 16% 透明底 |
| `--vt-color-on-secondary` | `#FFFFFF` | 次要色上的文字 |
| `--vt-color-success` | `#28C76F` | 管理后台模板 success |
| `--vt-color-success-hover` | `#24B364` | `success-darken-1` |
| `--vt-color-success-active` | `#24B364` | `success-darken-1` |
| `--vt-color-success-soft` | `rgb(40 199 111 / 0.16)` | 16% 透明底 |
| `--vt-color-on-success` | `#FFFFFF` | 成功色上的文字 |
| `--vt-color-info` | `#00BAD1` | 管理后台模板 info |
| `--vt-color-info-hover` | `#00A7BC` | `info-darken-1` |
| `--vt-color-info-active` | `#00A7BC` | `info-darken-1` |
| `--vt-color-info-soft` | `rgb(0 186 209 / 0.16)` | 16% 透明底 |
| `--vt-color-on-info` | `#FFFFFF` | 信息色上的文字 |
| `--vt-color-warning` | `#FF9F43` | 管理后台模板 warning |
| `--vt-color-warning-hover` | `#E68F3C` | `warning-darken-1` |
| `--vt-color-warning-active` | `#E68F3C` | `warning-darken-1` |
| `--vt-color-warning-soft` | `rgb(255 159 67 / 0.16)` | 16% 透明底 |
| `--vt-color-on-warning` | `#FFFFFF` | 警告色上的文字 |
| `--vt-color-danger` | `#FF4C51` | 对齐 管理后台模板 error |
| `--vt-color-danger-hover` | `#E64449` | `error-darken-1` |
| `--vt-color-danger-active` | `#E64449` | `error-darken-1` |
| `--vt-color-danger-soft` | `rgb(255 76 81 / 0.16)` | 16% 透明底 |
| `--vt-color-on-danger` | `#FFFFFF` | 危险色上的文字 |

### 表面

| 令牌 | 亮色 | 深色 | 用途 |
| --- | --- | --- | --- |
| `--vt-color-background` | `#F8F7FA` | `#25293C` | 页面底色 |
| `--vt-color-on-background` | `#2F2B3D` | `#E1DEF5` | 页面底色上的文字 |
| `--vt-color-surface` | `#FFFFFF` | `#2F3349` | 卡片 / 控件表面 |
| `--vt-color-on-surface` | `#2F2B3D` | `#E1DEF5` | 表面上的文字 |
| `--vt-color-surface-raised` | `#FFFFFF` | `#2F3349` | 浮层底色（SelectContent） |
| `--vt-color-surface-muted` | `#F5F5F5` | `#353A52` | 次级表面 |
| `--vt-color-surface-sunken` | `#F8F7FA` | `#25293C` | 凹陷区域 |
| `--vt-color-fill` | `#F1F0F2` | `#3A3F57` | 控件关闭态实色填充（开关轨道） |
| `--vt-color-fill-hover` | `#E0E0E0` | `#5E6692` | 上面的 hover 态 |
| `--vt-color-knob` | `#FFFFFF` | `#FFFFFF` | 开关滑块 |

### 边框与文字

| 令牌 | 亮色 | 深色 | 用途 |
| --- | --- | --- | --- |
| `--vt-color-border` | `rgb(47 43 61 / 0.12)` | `rgb(225 222 245 / 0.12)` | 默认边框 |
| `--vt-color-border-strong` | `#E0E0E0` | `#4A5072` | 输入控件边框 |
| `--vt-color-border-hover` | `#BDBDBD` | `#5E6692` | 边框 hover |
| `--vt-color-text` | `#2F2B3D` | `#E1DEF5` | 正文 |
| `--vt-color-text-muted` | `#616161` | `#AAB3DE` | 次要文字 / 图标 |
| `--vt-color-text-subtle` | `#9E9E9E` | `#7983BB` | 占位文案 |
| `--vt-color-text-disabled` | `#9E9E9E` | `#5E6692` | 禁用文字 |
| `--vt-color-text-on-accent` | `#FFFFFF` | `#FFFFFF` | 强调色上的文字 |

### 交互反馈与灰阶

| 令牌 | 亮色 | 深色 | 用途 |
| --- | --- | --- | --- |
| `--vt-color-highlight` | `#F5F5F5` | `#4A5072` | 选项高亮背景、hover 反馈 |
| `--vt-color-focus-ring` | `#7367F0` | `#7367F0` | 焦点环 |

| 灰阶令牌 | 亮色 | 深色 |
| --- | --- | --- |
| `--vt-color-grey-50` | `#FAFAFA` | `#26293A` |
| `--vt-color-grey-100` | `#F5F5F5` | `#2F3349` |
| `--vt-color-grey-200` | `#EEEEEE` | `#26293A` |
| `--vt-color-grey-300` | `#E0E0E0` | `#4A5072` |
| `--vt-color-grey-400` | `#BDBDBD` | `#5E6692` |
| `--vt-color-grey-500` | `#9E9E9E` | `#7983BB` |
| `--vt-color-grey-600` | `#757575` | `#AAB3DE` |
| `--vt-color-grey-700` | `#616161` | `#B6BEE3` |
| `--vt-color-grey-800` | `#424242` | `#CFD3EC` |
| `--vt-color-grey-900` | `#212121` | `#E7E9F6` |

### 字体与排版

| 令牌 | 值 |
| --- | --- |
| `--vt-font-family` | `'Public Sans', sans-serif, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'` |
| `--vt-font-size-xs` / `sm` / `md` / `lg` | `0.75rem` / `0.8125rem` / `0.9375rem` / `1.125rem`（映射到 overline / body-2 / body-1 / h5） |
| `--vt-font-weight-normal` / `medium` / `semibold` | `400` / `500` / `600` |
| `--vt-line-height-tight` | `1.25` |

排版档位照搬 默认主题`$typography`，每个档位提供 `--vt-typography-<role>-size` / `-weight` / `-line-height` / `-letter-spacing`：

| 档位 | size | weight | line-height | letter-spacing |
| --- | --- | --- | --- | --- |
| `h1` | `2.875rem` | `500` | `4.25rem` | `normal` |
| `h2` | `2.375rem` | `500` | `3.5rem` | `normal` |
| `h3` | `1.75rem` | `500` | `2.625rem` | `normal` |
| `h4` | `1.5rem` | `500` | `2.375rem` | `normal` |
| `h5` | `1.125rem` | `500` | `1.75rem` | `normal` |
| `h6` | `0.9375rem` | `500` | `1.375rem` | `normal` |
| `subtitle-1` | `0.9375rem` | `400` | `1.375rem` | `0.009375em` |
| `subtitle-2` | `0.8125rem` | `400` | `1.25rem` | `normal` |
| `body-1` | `0.9375rem` | `400` | `1.375rem` | `normal` |
| `body-2` | `0.8125rem` | `400` | `1.25rem` | `normal` |
| `button` | `0.9375rem` | `500` | `1.125rem` | `0.0269rem` |
| `caption` | `0.8125rem` | `400` | `1.125rem` | `0.025rem` |
| `overline` | `0.75rem` | `400` | `0.875rem` | `0.05rem` |

另有 `--vt-typography-button-text-transform: capitalize` 与 `--vt-typography-overline-text-transform: uppercase`（Vuetify 默认，默认主题未覆盖）。

### 尺寸与圆角

| 令牌 | 值 |
| --- | --- |
| `--vt-control-height-sm` / `md` / `lg` | `28px` / `36px` / `44px` |
| `--vt-radius-xs` / `sm` / `md` / `lg` / `full` | `4px` / `4px` / `6px` / `8px` / `9999px` |

圆角以 默认主题`$border-radius-root: 6px` 为基准（`--vt-radius-md`），`sm` 4px、`lg` 8px。

### 阴影与动效

多档 elevation 照搬 默认主题`$shadow-key-umbra` 的 0–24 档（penumbra / ambient 均为 transparent，只保留可见的 umbra），提供 `--vt-elevation-0` … `--vt-elevation-24`。阴影色与不透明度随主题切换：

| 令牌 | 亮色 | 深色 |
| --- | --- | --- |
| `--vt-shadow-key-umbra-color` | `47 43 61`（`#2F2B3D`） | `19 17 32`（`#131120`） |
| `--vt-shadow-xs-opacity` | `0.1` | `0.16` |
| `--vt-shadow-sm-opacity` | `0.12` | `0.18` |
| `--vt-shadow-md-opacity` | `0.14` | `0.2` |
| `--vt-shadow-lg-opacity` | `0.16` | `0.22` |
| `--vt-shadow-xl-opacity` | `0.18` | `0.24` |

常用别名为 `--vt-elevation-2`（xs）、`-4`（sm）、`-6`（md）、`-8`（lg / popover）、`-10`（xl）：

| 令牌 | 亮色 | 深色 |
| --- | --- | --- |
| `--vt-shadow-xs` | `0 1px 6px rgb(47 43 61 / 0.1)` | `0 1px 6px rgb(19 17 32 / 0.16)` |
| `--vt-shadow-sm` | `0 2px 8px rgb(47 43 61 / 0.12)` | `0 2px 8px rgb(19 17 32 / 0.18)` |
| `--vt-shadow-md` | `0 3px 12px rgb(47 43 61 / 0.14)` | `0 3px 12px rgb(19 17 32 / 0.2)` |
| `--vt-shadow-lg` | `0 4px 18px rgb(47 43 61 / 0.16)` | `0 4px 18px rgb(19 17 32 / 0.22)` |
| `--vt-shadow-xl` | `0 5px 30px rgb(47 43 61 / 0.18)` | `0 5px 30px rgb(19 17 32 / 0.24)` |
| `--vt-shadow-popover` | 同 `--vt-shadow-lg` | 同 `--vt-shadow-lg` |

| 令牌 | 值 |
| --- | --- |
| `--vt-duration-fastest` / `fast` / `normal` / `slow` | `100ms` / `120ms` / `180ms` / `240ms` |
| `--vt-duration-slower` / `slowest` | `300ms` / `500ms`（Vuetify 过渡与 move 时长） |
| `--vt-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--vt-ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` |
| `--vt-disabled-opacity` | `0.4` |

## 组件层局部变量

各组件样式内部还定义了只在该组件生效的局部变量，用于把 `data-size`、`data-intent` 等属性映射为具体值，例如：

```css
.vt-switch { --vt-switch-width: 44px; --vt-switch-height: 24px; /* md 默认 */ }
.vt-switch[data-size='sm'] { --vt-switch-width: 36px; --vt-switch-height: 20px; }
.vt-switch[data-intent='danger'] { --vt-switch-color: var(--vt-color-danger); }
```

这些变量属于组件实现细节，不属于公共 API。需要定制时优先覆盖语义令牌，或通过 `data-size` / `data-intent` 等属性选择器追加样式。

## 覆盖方式

**① 容器级覆盖**：在任意容器上声明同名变量，只影响该容器及其子树：

<Demo src="theme/token-override" title="容器级覆盖语义令牌">
在容器上改写几个语义令牌，就能局部调整这块区域的颜色或圆角，外面的组件保持原样。
</Demo>

**② 深色主题**：给容器或 `<html>` 添加 `.vt-theme-dark`（或 `data-vt-theme="dark"`）；在暗色容器中需要局部切回浅色时，添加 `.vt-theme-light`（或 `data-vt-theme="light"`）。下方示例的浅色面板带有 `.vt-theme-light`，因此在文档站切换为暗色模式时仍保持浅色：

<Demo src="theme/dark" title="浅色与深色令牌">
同一组组件在浅色和深色下分别取到的语义令牌效果。
</Demo>

**③ 运行时主题**：`applyTheme` 注入的 `<style data-vt-theme>` 与 `:root` / `.vt-theme-dark` 同选择器、同优先级，靠排在文档末尾后写覆盖，只改 6 个品牌令牌，见 [主题](/guide/theming)。
