<script setup>
import { VtCol, VtIcon, VtLabel, VtRadio, VtRadioGroup, VtRow } from '@vuetique/ui'

const props = defineProps({
  selectedRadio: {
    type: String,
    required: true
  },
  radioContent: {
    type: Array,
    required: true
  },
  gridColumn: {
    type: null,
    required: false
  }
})

const emit = defineEmits(['update:selectedRadio'])

const updateSelectedOption = (value) => {
  if (value !== null) emit('update:selectedRadio', value)
}
</script>

<template>
  <VtRadioGroup
    v-if="props.radioContent"
    :model-value="props.selectedRadio"
    class="custom-input-wrapper"
    @update:model-value="updateSelectedOption"
  >
    <VtRow>
      <VtCol v-for="item in props.radioContent" :key="item.title" v-bind="gridColumn">
        <VtLabel
          class="custom-input custom-radio-icon rounded cursor-pointer v-label"
          :class="props.selectedRadio === item.value ? 'active' : ''"
        >
          <slot :item="item">
            <div class="d-flex flex-column align-center text-center gap-2">
              <VtIcon v-bind="item.icon" class="text-high-emphasis v-icon" />
              <h6 class="text-h6">
                {{ item.title }}
              </h6>

              <p class="text-body-2 mb-0">
                {{ item.desc }}
              </p>
            </div>
          </slot>

          <div class="d-flex justify-center">
            <VtRadio :value="item.value" />
          </div>
        </VtLabel>
      </VtCol>
    </VtRow>
  </VtRadioGroup>
</template>

<style scoped>
.custom-radio-icon {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  .vt-radio {
    margin-block-end: -0.5rem;
  }
}
</style>

<style>
.custom-radio-icon {
  .vt-radio {
    min-width: 36px;
    min-height: 36px;
    justify-content: center;
    margin-block-end: -0.25rem;
  }

  .vt-radio__indicator {
    width: 24px;
    height: 24px;
  }
}
</style>
