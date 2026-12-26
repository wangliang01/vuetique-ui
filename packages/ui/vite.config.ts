import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

/**
 * @vuetique/ui —— 库模式构建
 * 产物：dist/index.js + dist/index.css（styles 合成一个）+ d.ts
 * external：vue、@vuetique/*、flatpickr 由消费方的依赖树提供
 */
export default defineConfig({
  plugins: [
    vue(),
    dts({ entryRoot: 'src', include: ['src/**/*.ts', 'src/**/*.d.ts', 'src/**/*.vue'] })
  ],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'index'
    },
    rollupOptions: {
      external: ['vue', /^@vuetique\//, /^@iconify/, 'flatpickr'],
      output: {
        // Vite 5 的 lib 模式把抽出的 CSS 固定叫 style.css；改名成 index.css 与 exports 对齐
        assetFileNames: (asset) => {
          const name = asset.names?.[0] ?? asset.name ?? ''
          return name === 'style.css' ? 'index.css' : '[name][extname]'
        }
      }
    }
  }
})
