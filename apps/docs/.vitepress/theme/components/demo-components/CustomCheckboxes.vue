<script setup>
import { VtCheckbox, VtCol, VtLabel, VtRow, VtSpacer } from '@vuetique/ui'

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
        class="custom-input custom-checkbox rounded cursor-pointer v-label"
        :class="props.selectedCheckbox.includes(item.value) ? 'active' : ''"
      >
        <div>
          <VtCheckbox
            :model-value="props.selectedCheckbox.includes(item.value)"
            @update:model-value="(checked) => updateSelectedOption(item.value, checked)"
          />
        </div>
        <slot :item="item">
          <div class="flex-grow-1">
            <div class="d-flex align-center mb-2">
              <h6 class="cr-title text-base">
                {{ item.title }}
              </h6>
              <VtSpacer />
              <span v-if="item.subtitle" class="text-disabled text-body-2">{{
                item.subtitle
              }}</span>
            </div>
            <p class="text-sm mb-0">
              {{ item.desc }}
            </p>
          </div>
        </slot>
      </VtLabel>
    </VtCol>
  </VtRow>
</template>

<style scoped>
.custom-checkbox {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;

  .vt-checkbox {
    margin-block-start: -0.375rem;
  }

  .cr-title {
    font-weight: 500;
    line-height: 1.375rem;
  }
}
</style>
