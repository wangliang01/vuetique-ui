<div align="center" style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 32px 20px; border-radius: 12px; margin-bottom: 24px; border: 1px solid #334155; color: #f8fafc;">
  <span style="background: #3b82f6; color: white; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Zero to One · Architecture Tutorial</span>
  <h1 style="color: #ffffff; margin: 16px 0 8px; font-size: 28px; font-weight: 800; border: none;">从零手搓工业级 Headless 组件库与自驱动文档</h1>
  <p style="color: #94a3b8; font-size: 15px; margin: 0; max-width: 680px;">30 分钟打通：状态机逻辑底座 ➔ WAI-ARIA 键盘无障碍 ➔ CVA 样式解耦 ➔ Vite 产物构建 ➔ VitePress 实时交互文档</p>
</div>

---

## 1. 这玩意到底解决什么？

<div style="background: #f8fafc; border-left: 5px solid #3b82f6; padding: 16px 20px; border-radius: 0 8px 8px 0; margin: 16px 0;">
  <strong style="color: #1e293b; font-size: 16px;">💡 一句大白话：</strong><br>
  传统组件库把<strong>「行为逻辑」</strong>和<strong>「视觉样式」</strong>焊死在一起；而 <strong>Headless（无头）架构</strong>只提供没有 CSS 的“交互与无障碍发动机”，配合 <strong>CVA 变体</strong>换皮肤、配合 <strong>VitePress</strong> 做代码即文档，让一套业务逻辑能在 10 个不同品牌的子系统中 100% 复用且永不撞车。
</div>

### 核心架构全景图

```
┌────────────────────────────────────────────────────────────────────────┐
│                        现代组件库 4 层解耦架构                         │
└────────────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│ 1. 骨架逻辑层 (Headless Primitive)                      │  ◄── 一行 CSS 都不写
│    • 状态机 (Open / Closed / Disabled)                   │      只负责: 键盘导航 (Enter/Space/ESC)
│    • 无障碍协议 (role="switch", aria-checked="true")    │      焦点捕获 (Focus Management)
└────────────────────────────┬────────────────────────────┘
                             │ 提供 v-bind / bindings
                             ▼
┌─────────────────────────────────────────────────────────┐
│ 2. 视觉变体层 (CVA + Design Tokens)                     │  ◄── 样式完全自由
│    • 纯函数驱动: switchVariants({ size: 'sm', intent }) │      支持 Tailwind / UnoCSS / 原生 CSS
│    • 状态与样式映射: data-[state="checked"] 伪类选择器   │      业务按需换皮，绝不污染底层
└────────────────────────────┬────────────────────────────┘
                             │ 打包发布
                             ▼
┌─────────────────────────────────────────────────────────┐
│ 3. 工程契约层 (Vite Library Mode)                       │  ◄── 干净安全的产物
│    • 双产物: ESM (现代浏览器) + DTS (类型提示)          │      package.json exports 严格收口
│    • 树摇契约: sideEffects: ["*.css"] 防止样式被误抹杀  │      外部化 vue，防止打入多份 runtime
└────────────────────────────┬────────────────────────────┘
                             │ 门面消费
                             ▼
┌─────────────────────────────────────────────────────────┐
│ 4. 门面展厅层 (VitePress 交互文档体系)                  │  ◄── 代码即文档
│    • Markdown 原生嵌入 Vue 组件，实现实时“活体试驾”     │      AST 静态分析提取 Props 表格
│    • 一次编写，同时作为示例与自动化测试用例             │      彻底杜绝“文档与代码脱节”
└─────────────────────────────────────────────────────────┘
```

---

## 2. 5 分钟最小闭环（最少代码见结果）

我们先用最精简的代码，亲手打造一个符合 **WAI-ARIA 规范、支持全键盘操控、零样式绑定** 的无头开关组件（Headless Switch）。

### 步骤 1：目录与文件准备

在终端中执行以下命令（单行命令，极速就绪）：

```bash
# 确认当前在仓库根目录
npm init -y
npm i vue@latest
```

### 步骤 2：写一个纯逻辑的 Headless Switch

新建 `SwitchRoot.vue`：

```vue
<script setup lang="ts">
/**
 * Headless Switch 核心：
 * 1. 没有任何 class 和 style
 * 2. 负责状态切换 (v-model)
 * 3. 严格暴露标准 WAI-ARIA 属性与全键盘交互 (Enter / Space)
 */
const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
  }>(),
  {
    modelValue: false,
    disabled: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function toggle() {
  if (props.disabled) return
  emit('update:modelValue', !props.modelValue)
}

function handleKeyDown(event: KeyboardEvent) {
  if (props.disabled) return
  // WAI-ARIA 规范：Switch 必须支持 Enter 与 Space 键触发切换
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault()
    toggle()
  }
}
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :aria-disabled="disabled"
    :data-state="modelValue ? 'checked' : 'unchecked'"
    :data-disabled="disabled ? '' : undefined"
    :tabindex="disabled ? -1 : 0"
    @click="toggle"
    @keydown="handleKeyDown"
  >
    <!-- 通过作用域插槽将内部状态暴露给使用者 -->
    <slot :checked="modelValue" :disabled="disabled" />
  </button>
</template>
```

### 步骤 3：业务方如何一秒穿上漂亮皮肤？

新建 `App.vue`（消费方）：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import SwitchRoot from './SwitchRoot.vue'

const isNotificationEnabled = ref(false)
</script>

<template>
  <div style="font-family: sans-serif; padding: 24px; max-width: 400px;">
    <h3>无头开关组件演示（纯逻辑 + 外部自由换皮）</h3>

    <!-- 业务 A 风格：极简纯 CSS 胶囊开关 -->
    <SwitchRoot
      v-model="isNotificationEnabled"
      v-slot="{ checked }"
      class="custom-switch"
    >
      <span class="thumb" />
    </SwitchRoot>

    <p>当前开关状态：<strong>{{ isNotificationEnabled ? '已开启' : '已关闭' }}</strong></p>
    <p style="color: #64748b; font-size: 13px;">💡 尝试用键盘按 <code>Tab</code> 键聚焦该开关，并按下 <code>Space</code> 或 <code>Enter</code>，观察无鼠标下的无障碍体验！</p>
  </div>
</template>

<style scoped>
/* 外部业务方编写样式，完全不侵入 SwitchRoot 内部 */
.custom-switch {
  all: unset;
  width: 52px;
  height: 28px;
  background-color: #cbd5e1;
  border-radius: 9999px;
  position: relative;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  padding: 2px;
  transition: background-color 0.2s ease;
}

.custom-switch:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

.custom-switch[data-state="checked"] {
  background-color: #22c55e;
}

.thumb {
  display: block;
  width: 24px;
  height: 24px;
  background-color: white;
  border-radius: 50%;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  transform: translateX(0);
}

.custom-switch[data-state="checked"] .thumb {
  transform: translateX(24px);
}
</style>
```

<div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 14px 18px; margin: 16px 0;">
  <span style="color: #065f46; font-weight: 700;">✅ 预期长什么样：</span><br>
  页面出现一个绿/灰平滑滑动的 iOS 风格胶囊开关。按下 <code>Tab</code> 键会出现清晰的聚焦蓝圈，按下键盘 <code>Space</code> 键能流畅开合。<br>
  <strong>核心验证点</strong>：检查 DOM 结构，你会发现按钮上自带 <code>role="switch"</code> 和 <code>aria-checked="true/false"</code>。屏幕阅读器读到它时，会明确播报“开关，已开启/已关闭”，而不是读成普通的“按钮”！
</div>

---

## 3. 逐层拆解（通关四大核心架构柱）

---

### 第一关：【骨架】WAI-ARIA 与键盘状态机

<table style="width: 100%; border-collapse: collapse; margin: 14px 0;">
  <tr style="background: #f1f5f9;">
    <th style="padding: 10px; border: 1px solid #cbd5e1; text-align: left;">维度</th>
    <th style="padding: 10px; border: 1px solid #cbd5e1; text-align: left;">普通前端写的 Button</th>
    <th style="padding: 10px; border: 1px solid #cbd5e1; text-align: left;">工业级 Headless Primitive</th>
  </tr>
  <tr>
    <td style="padding: 10px; border: 1px solid #cbd5e1;"><strong>语义声明</strong></td>
    <td style="padding: 10px; border: 1px solid #cbd5e1;">只有 <code>&lt;div @click="toggle"&gt;</code></td>
    <td style="padding: 10px; border: 1px solid #cbd5e1;"><code>role="switch"</code> + <code>aria-checked</code> 动态映射</td>
  </tr>
  <tr>
    <td style="padding: 10px; border: 1px solid #cbd5e1;"><strong>键盘支持</strong></td>
    <td style="padding: 10px; border: 1px solid #cbd5e1;">必须用鼠标点，键盘无反应</td>
    <td style="padding: 10px; border: 1px solid #cbd5e1;">支持 <code>Tab</code> 聚焦、<code>Space/Enter</code> 触发切换</td>
  </tr>
  <tr>
    <td style="padding: 10px; border: 1px solid #cbd5e1;"><strong>状态暴露</strong></td>
    <td style="padding: 10px; border: 1px solid #cbd5e1;">通过 class="is-active" 写死样式</td>
    <td style="padding: 10px; border: 1px solid #cbd5e1;">通过 <code>data-state="checked"</code> 暴露状态属性</td>
  </tr>
</table>

#### 🎯 为什么使用 `data-state` 而不是 class？
* **解耦规范**：class 是属于使用者的权利，组件库如果写死 `class="active"`，很容易被业务全局 CSS 覆盖或产生命名冲突。
* **属性选择器标准**：现代 CSS 支持 `[data-state="checked"]`、`[data-disabled]`，这既作为样式的钩子（Hook），又在控制台审查元素时一目了然。

---

### 第二关：【皮肤】CVA（Class Variance Authority）类型安全变体

当我们要为组件提供官方推荐样式时，千万不要在 template 里写上一堆晦涩的 `computed(() => ['btn', props.type === 'primary' ? 'btn-primary' : ...])`。

业界标准是采用 **CVA** 将样式与变体参数进行数学映射：

```ts
// packages/theme/src/switch.ts
import { cva, type VariantProps } from 'class-variance-authority'

export const switchVariants = cva(
  // 基础公共样式 (Base)
  'relative inline-flex items-center rounded-full transition-colors focus-visible:outline-2',
  {
    variants: {
      intent: {
        primary: 'data-[state=checked]:bg-blue-600 bg-slate-300',
        success: 'data-[state=checked]:bg-green-600 bg-slate-300',
        danger: 'data-[state=checked]:bg-red-600 bg-slate-300'
      },
      size: {
        sm: 'h-5 w-9 p-0.5',
        md: 'h-7 w-12 p-1',
        lg: 'h-9 w-16 p-1.5'
      }
    },
    defaultVariants: {
      intent: 'primary',
      size: 'md'
    }
  }
)

// 从 cva 中一键提取 TypeScript 类型定义，供 Props 自动提示！
export type SwitchVariantsProps = VariantProps<typeof switchVariants>
```

<div style="background: #f0fdf4; border-left: 4px solid #22c55e; padding: 12px 16px; margin: 12px 0;">
  <strong>💡 收益：</strong><br>
  变体（Size、Intent、Disabled）被抽成了纯配置对象。不仅支持多变体复合规则（<code>compoundVariants</code>），还能自动为 Vue 的 <code>defineProps&lt;SwitchVariantsProps&gt;()</code> 提供 100% 准确的 IDE 自动补全！
</div>

---

### 第三关：【工程】Vite Library Mode 与 package.json 避坑契约

组件库不是普通单页应用，打包要遵守三大铁律：

```javascript
// vite.config.ts
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    vue(),
    dts({ rollupTypes: true }) // 自动生成单一干净的 .d.ts 类型文件
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'CraftUI',
      fileName: (format) => `index.${format}.js`,
      formats: ['es', 'cjs'] // 输出 ESM 与 CJS 双规格
    },
    rollupOptions: {
      // ⚠️ 极其关键：必须把 vue 外部化，绝对不能把 Vue 源码打进你的组件包里！
      external: ['vue'],
      output: {
        globals: {
          vue: 'Vue'
        }
      }
    }
  }
})
```

#### 🚢 对应的 package.json 规范（直接防暴雷）

```json
{
  "name": "@craft-ui/core",
  "version": "0.0.1",
  "type": "module",
  "main": "./dist/index.cjs.js",
  "module": "./dist/index.es.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.es.js",
      "require": "./dist/index.cjs.js"
    },
    "./style.css": "./dist/style.css"
  },
  "sideEffects": [
    "**/*.css"
  ],
  "peerDependencies": {
    "vue": "^3.4.0"
  }
}
```

<div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 14px 18px; margin: 16px 0;">
  <span style="color: #b45309; font-weight: 700;">⚠️ 为什么必须写 <code>sideEffects: ["**/*.css"]</code>？</span><br>
  如果盲目配置 <code>"sideEffects": false</code>，现代 Webpack/Vite 在进行生产 Tree-shaking 时，发现你的 CSS 文件没有导出任何 JS 变量，就会<strong>直接把引入的 CSS 整个物理删除</strong>！导致业务方引入组件库时“样式全白”。
</div>

---

### 第四关：【门面】VitePress 打造自驱动交互文档

没有好文档的组件库寸步难行。而好文档的核心是**“Markdown 原生运行 Vue 组件”**。

#### 1. 在 VitePress 中全局注册组件库
在 `.vitepress/theme/index.ts` 中挂载你的组件：

```ts
import DefaultTheme from 'vitepress/theme'
import { SwitchRoot } from '../../src/components'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 全局注册，使得任何 .md 文档都能直接当标签使用
    app.component('SwitchRoot', SwitchRoot)
  }
}
```

#### 2. 在 Markdown 里直接写“活体试驾代码”
在 `docs/components/switch.md` 中：

<pre><code class="language-markdown"># Switch 开关

Switch 用于在两种相反状态之间进行即时切换。

## 实时交互演示

&lt;script setup&gt;
import { ref } from 'vue'
const state = ref(true)
&lt;/script&gt;

&lt;div class="demo-card"&gt;
  &lt;SwitchRoot v-model="state" v-slot="{ checked }" class="my-switch"&gt;
    &lt;span class="dot" /&gt;
  &lt;/SwitchRoot&gt;
  &lt;span&gt;当前值: {{ state }}&lt;/span&gt;
&lt;/div&gt;

## 代码示例

```vue
&lt;template&gt;
  &lt;SwitchRoot v-model="state" v-slot="{ checked }"&gt;
    &lt;span class="thumb" /&gt;
  &lt;/SwitchRoot&gt;
&lt;/template&gt;
```

## API 属性说明 (由 TypeScript 自动提取)

| 属性名 (Prop) | 类型 (Type) | 默认值 (Default) | 说明 (Description) |
| :--- | :--- | :--- | :--- |
| `modelValue` | `boolean` | `false` | 开关是否处于激活状态 (支持 v-model) |
| `disabled` | `boolean` | `false` | 是否禁用交互与键盘响应 |
</code></pre>

---

## 4. 踩坑速查（最容易卡死的 3 个陷阱）

<div style="display: grid; grid-template-columns: 1fr; gap: 14px; margin: 18px 0;">

  <div style="border: 1px solid #fee2e2; background: #fff5f5; padding: 14px 18px; border-radius: 8px;">
    <strong style="color: #991b1b;">❌ 坑 1：VitePress 构建阶段报 `ReferenceError: window is not defined`</strong><br>
    <span style="font-size: 14px; color: #475569;">
      <strong>成因：</strong>VitePress 构建是基于 Node.js SSR 渲染的，如果在组件的 <code>setup()</code> 顶层直接访问了 <code>window</code>、<code>document</code> 或 <code>localStorage</code>，Node 环境就会直接崩溃。<br>
      <strong>解法：</strong>将所有浏览器 API 放入 <code>onMounted(() =&gt; { ... })</code> 生命周期钩子中，或在文档中给该组件包裹 <code>&lt;ClientOnly&gt;...&lt;/ClientOnly&gt;</code>。
    </span>
  </div>

  <div style="border: 1px solid #fef3c7; background: #fffdf5; padding: 14px 18px; border-radius: 8px;">
    <strong style="color: #92400e;">❌ 坑 2：外部使用组件时发现类型丢失变成 `any`</strong><br>
    <span style="font-size: 14px; color: #475569;">
      <strong>成因：</strong>打包时没有配 <code>vite-plugin-dts</code>，或者 <code>package.json</code> 里的 <code>"types"</code> 路径与实际生成的 <code>dist/index.d.ts</code> 对不上。<br>
      <strong>解法：</strong>执行 <code>npm run build</code> 后检查 <code>dist</code> 目录下是否存在 <code>.d.ts</code> 文件，并在 <code>package.json</code> 中同时配置根 <code>"types"</code> 与 <code>"exports": { ".": { "types": "./dist/index.d.ts" } }</code>。
    </span>
  </div>

  <div style="border: 1px solid #e2e8f0; background: #f8fafc; padding: 14px 18px; border-radius: 8px;">
    <strong style="color: #1e293b;">❌ 坑 3：嵌套在 Form 表单里按回车键导致整页意外刷新提交</strong><br>
    <span style="font-size: 14px; color: #475569;">
      <strong>成因：</strong>原生 <code>&lt;button&gt;</code> 的默认 <code>type</code> 属性是 <code>"submit"</code>！如果不显式写 <code>type="button"</code>，在表单里触发回车就会默认触发表单提交刷新页面。<br>
      <strong>解法：</strong>所有按钮型无头组件根标签必须无条件显式加上 <code>type="button"</code>。
    </span>
  </div>

</div>

---

## 5. 下一步自己改什么？（微改造任务）

<div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px 20px; margin: 16px 0;">
  <strong style="color: #1e40af; font-size: 15px;">🛠️ 5 分钟动手任务：为 Switch 添加“加载中（Loading）”无障碍状态</strong><br>
  <ol style="margin: 10px 0 0 20px; color: #334155; font-size: 14px; line-height: 1.8;">
    <li>在 <code>SwitchRoot.vue</code> 的 Props 中增加 <code>loading?: boolean</code>；</li>
    <li>当 <code>loading === true</code> 时，禁止 <code>click</code> 与键盘触发切换；</li>
    <li>在根 button 标签上添加 WAI-ARIA 属性：<code>:aria-busy="loading"</code>；</li>
    <li>在插槽中透出 <code>&lt;slot :checked="modelValue" :loading="loading" /&gt;</code>，让使用者能在按钮内部渲染一个小转圈加载动画。</li>
  </ol>
</div>
