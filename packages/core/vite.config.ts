import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

/**
 * @vuetique/core —— 库模式构建
 * 产物：dist/index.js（ESM）+ dist/index.d.ts
 * external：vue（宿主提供）与 @floating-ui/vue（普通依赖，不重复打包）
 */
export default defineConfig({
  plugins: [
    vue(),
    dts({ entryRoot: 'src', include: ['src/**/*.ts', 'src/**/*.d.ts', 'src/**/*.vue'] })
  ],
  build: {
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: 'index'
    },
    rollupOptions: {
      external: ['vue', '@floating-ui/vue']
    }
  }
})
