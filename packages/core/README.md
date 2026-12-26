# @vuetique/core

[Vuetique UI](https://github.com/wangliang01/vuetique-ui) 的无头内核：包含无头 primitives、共享底座（`useControllableState`、`Portal`、`DismissableLayer`、`Collection` 等），以及配置与主题运行时。**0 行视觉 CSS**，只输出 `data-vt-part` / `data-state` / `aria-*` 钩子。

需要开箱即用的带样式 `Vt*` 组件与默认主题，请搭配 [`@vuetique/ui`](https://www.npmjs.com/package/@vuetique/ui) 使用。

## 安装

```bash
npm install @vuetique/core
```

**环境要求**：Vue `^3.5.0`。

## 使用示例

```ts
import { createApp } from 'vue'
import { createVuetique, useTheme } from '@vuetique/core'
import App from './App.vue'

// 传入主色种子，按 WCAG 对比度自动派生亮 / 暗两套令牌
createApp(App).use(createVuetique({ theme: '#0284c7' })).mount('#app')

// 运行时任意组件内切换主色
const { setTheme } = useTheme()
setTheme('#7c3aed')
setTheme(null) // 回到默认主题
```

## 文档与源码

- 在线文档：https://wangliang01.github.io/vuetique-ui/
- GitHub 仓库：https://github.com/wangliang01/vuetique-ui
- 问题反馈：https://github.com/wangliang01/vuetique-ui/issues

## 许可证

[MIT](./LICENSE) © 2026 wangliang01
