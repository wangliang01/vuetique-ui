<script setup>
import { VtCheckbox, VtCol, VtIcon, VtLabel, VtRow } from '@vuetique/ui'

const props = defineProps({
  selectedCheckbox: {
    type: Array,
    required: true
  },
  checkboxContent: {
    type: Array,
    required: true
  },
  gridColumn: {
    type: null,
    required: false
  }
})

const emit = defineEmits(['update:selectedCheckbox'])

const updateSelectedOption = (value, checked) => {
  const next = props.selectedCheckbox.filter((item) => item !== value)

  if (checked) next.push(value)

  emit('update:selectedCheckbox', next)
}
</script>

<template>
  <VtRow v-if="props.checkboxContent && props.selectedCheckbox" class="custom-input-wrapper">
    <VtCol v-for="item in props.checkboxContent" :key="item.title" v-bind="gridColumn">
      <VtLabel
        class="custom-input custom-checkbox-icon rounded cursor-pointer v-label"
        :class="props.selectedCheckbox.includes(item.value) ? 'active' : ''"
      >
        <slot :item="item">
          <div class="d-flex flex-column align-center text-center gap-2">
            <VtIcon v-bind="item.icon" class="text-high-emphasis v-icon" />

            <h6 class="cr-title text-base">
              {{ item.title }}
            </h6>
            <p class="text-sm clamp-text mb-0">
              {{ item.desc }}
            </p>
          </div>
        </slot>
        <div>
          <VtCheckbox
            :model-value="props.selectedCheckbox.includes(item.value)"
            @update:model-value="(checked) => updateSelectedOption(item.value, checked)"
          />
        </div>
      </VtLabel>
    </VtCol>
  </VtRow>
</template>

<style scoped>
.custom-checkbox-icon {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .vt-checkbox {
    margin-block-end: -0.375rem;
  }

  .cr-title {
    font-weight: 500;
    line-height: 1.375rem;
  }
}
</style>

<style>
.custom-checkbox-icon {
  .vt-checkbox {
    margin-block-end: -0.375rem;
  }
}
</style>
