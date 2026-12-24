<script setup lang="ts">
/**
 * 首页实时交互工作台：直接使用 @vuetique/ui 与 @vuetique/core 的真实组件和运行时主题切换。
 */
import { computed, onMounted, reactive, ref, watchEffect } from 'vue'
import { useData } from 'vitepress'
import { useTheme } from '@vuetique/core'
import {
  VtBtn,
  VtCheckbox,
  VtFormField,
  VtTextField,
  VtRadioGroup,
  VtSelect,
  VtSwitch
} from '@vuetique/ui'

const { theme, setTheme } = useTheme()
const { isDark } = useData()
const rootRef = ref<HTMLElement>()

onMounted(() => {
  watchEffect(() => {
    rootRef.value?.classList.toggle('vt-theme-dark', isDark.value)
  })
})

const themes: { key: string; label: string; value: string | null; swatch: string }[] = [
  { key: 'default', label: '默认 · Vuetique', value: null, swatch: '#7367F0' },
  { key: 'ocean', label: '海蓝 · #0284c7', value: '#0284c7', swatch: '#016fa8' },
  { key: 'violet', label: '紫罗兰 · #7c3aed', value: '#7c3aed', swatch: '#7e3fed' },
  { key: 'rose', label: '玫红 · #e11d48', value: '#e11d48', swatch: '#cd1941' }
]

const activeTheme = computed(() => theme.value ?? 'default')

// 左卡：真实表单 + 校验
const envs: RadioOption[] = [
  { label: '开发', value: 'dev' },
  { label: '预发', value: 'staging' },
  { label: '生产', value: 'prod' }
]

const form = reactive<{
  project: string
  env: string
  strictA11y: boolean
}>({
  project: 'vuetique-console',
  env: 'staging',
  strictA11y: true
})
const touched = ref(false)
const submittedSummary = ref('')

const projectError = computed(() => {
  if (!touched.value) return ''
  if (!form.project.trim()) return '请输入项目名称'
  if (form.project.trim().length < 2) return '名称至少 2 个字符'
  return ''
})

function onSubmit() {
  touched.value = true
  if (projectError.value) {
    submittedSummary.value = ''
    return
  }
  submittedSummary.value = `${form.project.trim()} · ${form.env} · a11y=${form.strictA11y === true}`
}

function resetForm() {
  form.project = 'vuetique-console'
  form.env = 'staging'
  form.strictA11y = true
  touched.value = false
  submittedSummary.value = ''
}

// 右卡：实时控件状态与下拉
const autoPublish = ref(true)
const dangerGuard = ref(false)
const region = ref('west')

const regions = [
  { title: '西南 · 成都', value: 'west' },
  { title: '华东 · 上海', value: 'east' },
  { title: '华北 · 北京', value: 'north' },
  { title: '华南 · 深圳', value: 'south' }
]

const regionLabel = computed(() => regions.find((item) => item.value === region.value)?.title ?? '')
</script>

<template>
  <section ref="rootRef" class="vt-showcase">
    <div class="vt-showcase__panel">
      <header class="vt-showcase__header">
        <div class="vt-showcase__intro">
          <span class="vt-showcase__eyebrow">
            <i aria-hidden="true" />
            在线体验 · 点一下就能看到变化
          </span>
          <h2>点一下，整套组件一起换主题色</h2>
          <p>
            下面的表单、下拉框和开关都是真实组件。点右侧色块，
            页面里所有组件的配色会立刻跟着变，不需要改任何业务代码。
          </p>
        </div>

        <div class="vt-showcase__switcher" role="group" aria-label="实时主题切换">
          <button
            v-for="item in themes"
            :key="item.key"
            type="button"
            class="vt-showcase__skin-btn"
            :class="{ 'is-active': theme === item.value }"
            @click="setTheme(item.value)"
          >
            <span
              class="vt-showcase__swatch"
              :style="{ background: item.swatch }"
              aria-hidden="true"
            />
            <span>{{ item.label }}</span>
          </button>
        </div>
      </header>

      <div class="vt-showcase__grid">
        <article class="vt-showcase__card">
          <div class="vt-showcase__meta">
            <span class="vt-showcase__name">FormField · TextField · RadioGroup · Checkbox</span>
            <code class="vt-showcase__badge" data-on>{{ form.env }}</code>
          </div>

          <form class="vt-showcase__form" novalidate @submit.prevent="onSubmit">
            <VtFormField label="项目名称" :error="projectError" required>
              <VtTextField
                v-model="form.project"
                placeholder="输入项目名称"
                @blur="touched = true"
                @input="submittedSummary = ''"
              >
                <template #prepend-inner>
                  <span class="vt-showcase__prefix">@vt/</span>
                </template>
              </VtTextField>
            </VtFormField>

            <VtFormField label="目标环境">
              <VtRadioGroup
                v-model="form.env"
                :options="envs"
                inline
                direction="horizontal"
                density="compact"
              />
            </VtFormField>

            <VtCheckbox
              v-model="form.strictA11y"
              density="compact"
              label="启用 WAI-ARIA 严格键盘与焦点校验"
            />

            <div class="vt-showcase__form-foot">
              <div class="vt-showcase__btn-row">
                <VtBtn type="submit" size="small">确认创建</VtBtn>
                <VtBtn
                  type="button"
                  variant="tonal"
                  color="secondary"
                  size="small"
                  @click="resetForm"
                >
                  恢复默认
                </VtBtn>
              </div>
              <output v-if="submittedSummary" class="vt-showcase__output">
                {{ submittedSummary }}
              </output>
            </div>
          </form>
        </article>

        <article class="vt-showcase__card vt-showcase__card--stack">
          <div class="vt-showcase__meta">
            <span class="vt-showcase__name">Select · Switch · Button Variants</span>
            <code class="vt-showcase__badge" :data-on="autoPublish">{{ regionLabel }}</code>
          </div>

          <div class="vt-showcase__field-group">
            <div class="vt-showcase__row">
              <span class="vt-showcase__label">部署区域</span>
              <VtSelect v-model="region" :items="regions" size="sm" aria-label="部署区域" />
            </div>

            <div class="vt-showcase__switch-list">
              <label class="vt-showcase__switch-item">
                <span>自动同步主题令牌</span>
                <VtSwitch v-model="autoPublish" size="sm" aria-label="自动同步主题令牌" />
              </label>
              <label class="vt-showcase__switch-item">
                <span>高危操作确认保护</span>
                <VtSwitch
                  v-model="dangerGuard"
                  intent="danger"
                  size="sm"
                  aria-label="高危操作确认保护"
                />
              </label>
            </div>

            <div class="vt-showcase__variants">
              <VtBtn variant="elevated" size="small">Elevated</VtBtn>
              <VtBtn variant="tonal" size="small">Tonal</VtBtn>
              <VtBtn variant="outlined" size="small">Outlined</VtBtn>
              <VtBtn variant="text" size="small">Text</VtBtn>
            </div>
          </div>

          <div class="vt-showcase__runtime">
            <span class="vt-showcase__runtime-chip">
              <i class="vt-showcase__token-dot" aria-hidden="true" />
              <span
                >theme: <code>{{ activeTheme }}</code></span
              >
            </span>
            <span class="vt-showcase__runtime-hint">
              主色随 <code>--vt-color-primary</code> 实时映射
            </span>
          </div>
        </article>
      </div>

      <footer class="vt-showcase__foot">
        <span>ButtonRoot</span>
        <span>InputRoot</span>
        <span>CheckboxRoot</span>
        <span>RadioGroupRoot</span>
        <span>SwitchRoot</span>
        <span>SelectRoot</span>
        <span>Portal + Floating UI</span>
        <span>useTheme()</span>
        <span>deriveTheme()</span>
      </footer>
    </div>
  </section>
</template>

<style scoped>
.vt-showcase {
  max-width: var(--vp-layout-max-width, 1520px);
  margin: 24px auto 112px;
  padding: 0 24px;
}

@media (min-width: 640px) {
  .vt-showcase {
    padding: 0 48px;
  }
}

@media (min-width: 960px) {
  .vt-showcase {
    padding: 0 64px;
  }
}

.vt-showcase__panel {
  position: relative;
  max-width: 1152px;
  margin: 0 auto;
  padding: 36px;
  border-radius: 22px;
  border: 1px solid var(--vp-c-divider);
  background:
    radial-gradient(90% 110% at 0% 0%, var(--vp-c-brand-soft) 0%, transparent 48%),
    radial-gradient(
      80% 90% at 100% 100%,
      color-mix(in srgb, var(--vp-c-brand-1) 8%, transparent) 0%,
      transparent 55%
    ),
    var(--vp-c-bg-soft);
  box-shadow: var(--vp-shadow-2);
  overflow: hidden;
  transition:
    background-color 0.25s,
    border-color 0.25s,
    box-shadow 0.25s;
}

.vt-showcase__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
}

.vt-showcase__intro {
  max-width: 620px;
}

.vt-showcase__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px 4px 10px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border: 1px solid color-mix(in srgb, var(--vp-c-brand-1) 24%, transparent);
  border-radius: 999px;
}

.vt-showcase__eyebrow i {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 25%, transparent);
}

.vt-showcase__intro h2 {
  margin: 14px 0 8px;
  font-size: 28px;
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--vp-c-text-1);
}

.vt-showcase__intro p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}

.vt-showcase__intro code {
  padding: 2px 6px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border-radius: 6px;
}

.vt-showcase__switcher {
  display: inline-flex;
  flex-wrap: wrap;
  padding: 4px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  gap: 4px;
}

.vt-showcase__skin-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  cursor: pointer;
  transition:
    color 0.2s,
    background-color 0.2s,
    box-shadow 0.2s;
}

.vt-showcase__skin-btn:hover {
  color: var(--vp-c-text-1);
}

.vt-showcase__skin-btn.is-active {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  box-shadow: var(--vp-shadow-1);
}

.vt-showcase__swatch {
  width: 8px;
  height: 8px;
  border-radius: 999px;
}

.vt-showcase__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 18px;
  margin-top: 28px;
}

.vt-showcase__card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  box-shadow: var(--vp-shadow-1);
}

.vt-showcase__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--vp-c-divider);
}

.vt-showcase__name {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.vt-showcase__badge {
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
}

.vt-showcase__badge[data-on] {
  color: var(--vp-c-brand-1);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 35%, transparent);
  background: var(--vp-c-brand-soft);
}

.vt-showcase__form {
  display: grid;
  gap: 16px;
}

.vt-showcase__prefix {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vt-color-text-muted);
}

.vt-showcase__form-foot {
  display: grid;
  gap: 10px;
  padding-top: 4px;
}

.vt-showcase__btn-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.vt-showcase__output {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-brand-1);
}

.vt-showcase__card--stack {
  justify-content: space-between;
}

.vt-showcase__field-group {
  display: grid;
  gap: 18px;
}

.vt-showcase__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.vt-showcase__label {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--vt-color-text);
}

.vt-showcase__switch-list {
  display: grid;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 12px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-alt);
}

.vt-showcase__switch-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  color: var(--vt-color-text-muted);
  cursor: pointer;
}

.vt-showcase__variants {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.vt-showcase__runtime {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px dashed var(--vp-c-divider);
  font-size: 12px;
  color: var(--vp-c-text-3);
}

.vt-showcase__runtime-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.vt-showcase__token-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  background: var(--vt-color-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--vt-color-primary) 24%, transparent);
}

.vt-showcase__runtime code {
  font-family: var(--vp-font-family-mono);
  color: var(--vt-color-text);
}

.vt-showcase__foot {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 24px;
}

.vt-showcase__foot span {
  padding: 4px 11px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
}

@media (max-width: 900px) {
  .vt-showcase__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .vt-showcase__panel {
    padding: 22px 18px;
    border-radius: 16px;
  }
  .vt-showcase__card {
    padding: 18px;
  }
}
</style>
