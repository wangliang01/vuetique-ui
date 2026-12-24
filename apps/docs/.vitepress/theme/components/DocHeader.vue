<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, useRoute } from 'vitepress'

const route = useRoute()
const { frontmatter, page } = useData()

interface DocMeta {
  section: string
  pkg: string
}

const META_BY_PATH: Record<string, DocMeta> = {
  '/guide/getting-started': { section: '指南 · 开始使用', pkg: '@vuetique/ui' },
  '/guide/what-is-vuetique': { section: '指南 · 了解组件库', pkg: '@vuetique/ui' },
  '/guide/internals': { section: '指南 · 实现细节', pkg: '@vuetique/core' },
  '/guide/theming': { section: '指南 · 换肤', pkg: '@vuetique/core' },
  '/guide/tokens': { section: '指南 · 设计变量', pkg: '@vuetique/ui' },
  '/skins/default': { section: '皮肤 · 默认主题', pkg: '@vuetique/ui' },
  '/components/': { section: '组件 · 总览', pkg: '@vuetique/ui' },
  '/components/button': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/btn-toggle': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/text-field': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/textarea': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/file-input': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/otp-input': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/checkbox': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/radiogroup': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/switch': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/slider': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/rating': { section: '组件 · 表单输入', pkg: '@vuetique/ui' },
  '/components/select': { section: '组件 · 选择器', pkg: '@vuetique/ui' },
  '/components/autocomplete': { section: '组件 · 选择器', pkg: '@vuetique/ui' },
  '/components/combobox': { section: '组件 · 选择器', pkg: '@vuetique/ui' },
  '/components/color-picker': { section: '组件 · 选择器', pkg: '@vuetique/ui' },
  '/components/form': { section: '组件 · 表单校验与配置', pkg: '@vuetique/ui' },
  '/components/formfield': { section: '组件 · 表单校验与配置', pkg: '@vuetique/ui' },
  '/components/label-input-field': { section: '组件 · 表单校验与配置', pkg: '@vuetique/ui' },
  '/components/config-provider': { section: '组件 · 表单校验与配置', pkg: '@vuetique/core' },
  '/components/grid': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/layout': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/card': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/divider': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/icon': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/img': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/navigation-drawer': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/slide-group': { section: '组件 · 布局与容器', pkg: '@vuetique/ui' },
  '/components/avatar': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/badge': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/chip': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/list': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/table': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/data-table': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/timeline': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/expansion-panel': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/tabs': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/carousel': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/pagination': { section: '组件 · 数据展示', pkg: '@vuetique/ui' },
  '/components/alert': { section: '组件 · 反馈与提示', pkg: '@vuetique/ui' },
  '/components/snackbar': { section: '组件 · 反馈与提示', pkg: '@vuetique/ui' },
  '/components/skeleton-loader': { section: '组件 · 反馈与提示', pkg: '@vuetique/ui' },
  '/components/progress': { section: '组件 · 反馈与提示', pkg: '@vuetique/ui' },
  '/components/menu': { section: '组件 · 浮层与菜单', pkg: '@vuetique/ui' },
  '/components/dialog': { section: '组件 · 浮层与菜单', pkg: '@vuetique/ui' },
  '/components/tooltip': { section: '组件 · 浮层与菜单', pkg: '@vuetique/ui' },
  '/components/transitions': { section: '组件 · 动效', pkg: '@vuetique/ui' }
}

const meta = computed<DocMeta | null>(() => {
  if (frontmatter.value.layout === 'home' || page.value.isNotFound) return null
  const normalized = route.path.replace(/\.html$/, '').replace(/\/$/, '') || '/'
  if (META_BY_PATH[normalized]) return META_BY_PATH[normalized]
  if (normalized.startsWith('/components/')) {
    return { section: '组件 · 组件', pkg: '@vuetique/ui' }
  }
  if (normalized.startsWith('/guide/')) {
    return { section: '指南 · 指南', pkg: '@vuetique/core' }
  }
  if (normalized.startsWith('/skins/')) {
    return { section: '皮肤 · 主题', pkg: '@vuetique/ui' }
  }
  return null
})

const copiedPkg = ref(false)

async function copyPkg() {
  if (!meta.value) return
  try {
    await navigator.clipboard.writeText(meta.value.pkg)
    copiedPkg.value = true
    setTimeout(() => (copiedPkg.value = false), 1500)
  } catch {
    copiedPkg.value = false
  }
}
</script>

<template>
  <div v-if="meta" class="vt-doc-head">
    <span class="vt-doc-head__cat">{{ meta.section }}</span>
    <button
      type="button"
      class="vt-doc-head__pkg"
      :title="`点击复制包名 ${meta.pkg}`"
      @click="copyPkg"
    >
      <span class="vt-doc-head__dot" aria-hidden="true" />
      <code>{{ copiedPkg ? '已复制 ' + meta.pkg : meta.pkg }}</code>
    </button>
  </div>
</template>
