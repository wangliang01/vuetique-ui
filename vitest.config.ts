import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const uiIndex = fileURLToPath(new URL('./packages/ui/src/index.ts', import.meta.url))

// 全仓单测配置：直接跑 packages 下各包的 src 源码（alias 不依赖 dist，改完源码不用先 build）。
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@vuetique/core': fileURLToPath(new URL('./packages/core/src/index.ts', import.meta.url)),
      '@vuetique/ui': uiIndex
    }
  },
  test: {
    environment: 'happy-dom',
    include: ['packages/*/tests/**/*.spec.ts'],
    setupFiles: ['./tests/setup.ts'],
    css: false
  }
})
