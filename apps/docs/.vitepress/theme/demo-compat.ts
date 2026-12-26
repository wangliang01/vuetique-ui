import { defineComponent, h } from 'vue'
import * as UI from '@vuetique/ui'
import IconBtn from './components/demo-components/IconBtn.vue'
import AppCardActions from './components/demo-components/AppCardActions.vue'
import CustomCheckboxes from './components/demo-components/CustomCheckboxes.vue'
import CustomCheckboxesWithIcon from './components/demo-components/CustomCheckboxesWithIcon.vue'
import CustomCheckboxesWithImage from './components/demo-components/CustomCheckboxesWithImage.vue'
import CustomRadios from './components/demo-components/CustomRadios.vue'
import CustomRadiosWithIcon from './components/demo-components/CustomRadiosWithIcon.vue'
import CustomRadiosWithImage from './components/demo-components/CustomRadiosWithImage.vue'

const ok = (v: unknown) => v !== null && v !== undefined && String(v).trim() !== ''

export const validators = {
  avatarText: (name: string) =>
    String(name || '')
      .trim()
      .split(/\s+/)
      .map((w) => w[0] || '')
      .slice(0, 2)
      .join('')
      .toUpperCase(),
  requiredValidator: (v: unknown) => ok(v) || '此项为必填项',
  emailValidator: (v: unknown) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '')) || '请输入有效的邮箱',
  urlValidator: (v: unknown) =>
    /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/.test(String(v || '')) ||
    '请输入有效的 URL',
  integerValidator: (v: unknown) => /^-?\d+$/.test(String(v || '')) || '请输入整数',
  alphaValidator: (v: unknown) => /^[A-Za-z]+$/.test(String(v || '')) || '只能输入字母',
  alphaDashValidator: (v: unknown) =>
    /^[A-Za-z0-9_-]+$/.test(String(v || '')) || '只能输入字母、数字、下划线和连字符',
  passwordValidator: (v: unknown) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(String(v || '')) ||
    '密码需包含大小写字母和数字，且至少 8 位',
  betweenValidator: (_field: unknown, min: number, max: number) => (v: unknown) => {
    const n = Number(v)
    return (!Number.isNaN(n) && n >= min && n <= max) || `数值需在 ${min} 到 ${max} 之间`
  },
  confirmedValidator: (field: unknown, target: unknown) => () =>
    field === target || '两次输入不一致',
  regexValidator: (_field: unknown, pattern: string) => (v: unknown) =>
    new RegExp(pattern).test(String(v || '')) || '格式不正确',
  lengthValidator: (_field: unknown, length: number) => (v: unknown) =>
    String(v ?? '').length === length || `长度需为 ${length}`
}

const AppStepper = defineComponent({
  name: 'AppStepper',
  props: {
    currentStep: { type: Number, default: 0 },
    items: {
      type: Array as () => Array<{ title?: string; icon?: string; subtitle?: string }>,
      default: () => []
    },
    direction: { type: String, default: 'horizontal' },
    align: { type: String, default: 'start' },
    iconSize: { type: [Number, String], default: 38 },
    isActiveStepValid: { type: [Boolean, Function], default: true }
  },
  emits: ['update:currentStep'],
  setup(props, { emit }) {
    return () =>
      h(
        'div',
        { class: ['app-stepper', `app-stepper--${props.direction}`, `align-${props.align}`] },
        props.items.map((item, i) => {
          const active = i === props.currentStep
          const done = i < props.currentStep
          return h(
            'button',
            {
              type: 'button',
              class: ['app-stepper__item', { 'is-active': active, 'is-done': done }],
              onClick: () => emit('update:currentStep', i)
            },
            [
              h(
                'span',
                { class: 'app-stepper__icon' },
                item.icon ? h('img', { src: item.icon, alt: '' }) : String(i + 1)
              ),
              h('span', { class: 'app-stepper__label' }, [
                h('span', { class: 'app-stepper__title' }, item.title || ''),
                item.subtitle ? h('span', { class: 'app-stepper__subtitle' }, item.subtitle) : null
              ])
            ]
          )
        })
      )
  }
})

export function installDemoCompat(app: any) {
  const map: Record<string, any> = {
    AppTextField: UI.VtTextField,
    AppTextarea: UI.VtTextarea,
    AppSelect: UI.VtSelect,
    AppAutocomplete: UI.VtAutocomplete,
    AppDateTimePicker: UI.VtDateTimePicker,
    AppStepper,
    IconBtn,
    AppCardActions,
    CustomCheckboxes,
    CustomCheckboxesWithIcon,
    CustomCheckboxesWithImage,
    CustomRadios,
    CustomRadiosWithIcon,
    CustomRadiosWithImage
  }
  for (const [name, comp] of Object.entries(map)) {
    if (comp) app.component(name, comp)
  }
  Object.assign(app.config.globalProperties, validators)
}
