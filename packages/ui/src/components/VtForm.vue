<script setup lang="ts">
/**
 * VtForm —— Vuetify 语义表单容器：原生 form + 控件注册 + validate() / reset()。
 * validate() 返回 { valid, errors: [{ id, errorMessages }] }，与 Vuetify VForm 一致。
 */
import { computed, ref } from 'vue'
import { provideForm, type FormRegistration, type FormValidationResult } from './formContext'

defineOptions({ name: 'VtForm', inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    validateOn?: string
    fastFail?: boolean
  }>(),
  { validateOn: 'input', fastFail: false }
)

const emit = defineEmits<{ submit: [event: Event] }>()

const fields = ref<FormRegistration[]>([])
const errors = ref<FormValidationResult['errors']>([])
const isValidating = ref(false)

provideForm({
  validateOn: computed(() => props.validateOn),
  register(field: FormRegistration) {
    if (fields.value.some((item) => item.id === field.id)) return
    fields.value.push(field)
  },
  unregister(id: string) {
    fields.value = fields.value.filter((item) => item.id !== id)
  }
})

async function validate(): Promise<FormValidationResult> {
  const results: FormValidationResult['errors'] = []
  let valid = true
  errors.value = []
  isValidating.value = true
  try {
    for (const field of fields.value) {
      const messages = await field.validate()
      if (messages.length > 0) {
        valid = false
        results.push({ id: field.id, errorMessages: messages })
      }
      if (!valid && props.fastFail) break
    }
    errors.value = results
    return { valid, errors: errors.value }
  } finally {
    isValidating.value = false
  }
}

async function reset(): Promise<void> {
  for (const field of fields.value) await field.reset()
}

async function resetValidation(): Promise<void> {
  for (const field of fields.value) await field.resetValidation()
}

function onReset(event: Event) {
  event.preventDefault()
  void reset()
}

function onSubmit(event: Event) {
  const ready = validate()
  const promiseEvent = event as Event & {
    then?: Promise<FormValidationResult>['then']
    catch?: Promise<FormValidationResult>['catch']
    finally?: Promise<FormValidationResult>['finally']
  }
  promiseEvent.then = ready.then.bind(ready)
  promiseEvent.catch = ready.catch.bind(ready)
  promiseEvent.finally = ready.finally.bind(ready)
  emit('submit', event)
  if (!event.defaultPrevented) {
    void ready.then(({ valid }) => {
      if (valid && event.target instanceof HTMLFormElement) event.target.submit()
    })
  }
  event.preventDefault()
}

defineExpose({ validate, reset, resetValidation, errors, isValidating })
</script>

<template>
  <form class="vt-form" v-bind="$attrs" novalidate @reset="onReset" @submit="onSubmit">
    <slot :validate="validate" :reset="reset" :reset-validation="resetValidation" />
  </form>
</template>
