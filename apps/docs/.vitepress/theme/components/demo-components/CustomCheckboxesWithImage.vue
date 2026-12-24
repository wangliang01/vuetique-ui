<script setup>
import { VtCheckbox, VtCol, VtLabel, VtRow } from '@vuetique/ui'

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
    <VtCol v-for="item in props.checkboxContent" :key="item.value" v-bind="gridColumn">
      <VtLabel
        class="custom-input custom-checkbox rounded cursor-pointer w-100 v-label"
        :class="props.selectedCheckbox.includes(item.value) ? 'active' : ''"
      >
        <div>
          <VtCheckbox
            :id="`custom-checkbox-with-img-${item.value}`"
            :model-value="props.selectedCheckbox.includes(item.value)"
            @update:model-value="(checked) => updateSelectedOption(item.value, checked)"
          />
        </div>
        <img :src="item.bgImage" alt="bg-img" class="custom-checkbox-image" />
      </VtLabel>

      <VtLabel
        v-if="item.label || $slots.label"
        :for="`custom-checkbox-with-img-${item.value}`"
        class="cursor-pointer v-label"
      >
        <slot name="label" :label="item.label">
          {{ item.label }}
        </slot>
      </VtLabel>
    </VtCol>
  </VtRow>
</template>

<style scoped>
.custom-checkbox {
  position: relative;
  padding: 0;

  .custom-checkbox-image {
    block-size: 100%;
    inline-size: 100%;
    min-inline-size: 100%;
  }

  .vt-checkbox {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    visibility: hidden;
  }

  &:hover,
  &.active {
    .vt-checkbox {
      visibility: visible;
    }
  }
}
</style>
