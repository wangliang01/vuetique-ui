<script setup>
import { computed, ref } from 'vue'
import {
  VtCard,
  VtCardItem,
  VtCardTitle,
  VtExpandTransition,
  VtIcon,
  VtOverlay,
  VtProgressCircular
} from '@vuetique/ui'
const props = defineProps({
  collapsed: {
    type: Boolean,
    required: false,
    default: false
  },
  noActions: {
    type: Boolean,
    required: false,
    default: false
  },
  actionCollapsed: {
    type: Boolean,
    required: false,
    default: false
  },
  actionRefresh: {
    type: Boolean,
    required: false,
    default: false
  },
  actionRemove: {
    type: Boolean,
    required: false,
    default: false
  },
  loading: {
    type: Boolean,
    required: false,
    skipCheck: true,
    default: undefined
  },
  title: {
    type: String,
    required: false,
    default: undefined
  }
})

const emit = defineEmits(['collapsed', 'refresh', 'trash', 'initialLoad', 'update:loading'])

defineOptions({
  inheritAttrs: false
})

const _loading = ref(false)

const $loading = computed({
  get() {
    return props.loading !== undefined ? props.loading : _loading.value
  },
  set(value) {
    props.loading !== undefined ? emit('update:loading', value) : (_loading.value = value)
  }
})

const isContentCollapsed = ref(props.collapsed)
const isCardRemoved = ref(false)

// stop loading
const stopLoading = () => {
  $loading.value = false
}

// trigger collapse
const triggerCollapse = () => {
  isContentCollapsed.value = !isContentCollapsed.value
  emit('collapsed', isContentCollapsed.value)
}

// trigger refresh
const triggerRefresh = () => {
  $loading.value = true
  emit('refresh', stopLoading)
}

// trigger removal
const triggeredRemove = () => {
  isCardRemoved.value = true
  emit('trash')
}
</script>

<template>
  <VtExpandTransition>
    <!-- TODO remove div when transition work with v-card components: https://github.com/vuetifyjs/vuetify/issues/15111 -->
    <div v-if="!isCardRemoved">
      <VtCard v-bind="$attrs">
        <VtCardItem>
          <VtCardTitle v-if="props.title || $slots.title">
            <!-- 👉 Title slot and prop -->
            <slot name="title">
              {{ props.title }}
            </slot>
          </VtCardTitle>

          <template #append>
            <!-- 👉 Before actions slot -->
            <div>
              <slot name="before-actions" />

              <!-- SECTION Actions buttons -->

              <!-- 👉 Collapse button -->
              <IconBtn
                v-if="(!(actionRemove || actionRefresh) || actionCollapsed) && !noActions"
                @click="triggerCollapse"
              >
                <VtIcon
                  size="20"
                  icon="tabler-chevron-up"
                  :style="{ transform: isContentCollapsed ? 'rotate(-180deg)' : undefined }"
                  style="transition-duration: 0.28s"
                />
              </IconBtn>

              <!-- 👉 Overlay button -->
              <IconBtn
                v-if="(!(actionRemove || actionCollapsed) || actionRefresh) && !noActions"
                @click="triggerRefresh"
              >
                <VtIcon size="20" icon="tabler-refresh" />
              </IconBtn>

              <!-- 👉 Close button -->
              <IconBtn
                v-if="(!(actionRefresh || actionCollapsed) || actionRemove) && !noActions"
                @click="triggeredRemove"
              >
                <VtIcon size="20" icon="tabler-x" />
              </IconBtn>
            </div>
            <!-- !SECTION -->
          </template>
        </VtCardItem>

        <!-- 👉 card content -->
        <VtExpandTransition>
          <div v-show="!isContentCollapsed" class="v-card-content">
            <slot />
          </div>
        </VtExpandTransition>

        <!-- 👉 Overlay -->
        <VtOverlay v-model="$loading" contained persistent class="align-center justify-center">
          <VtProgressCircular indeterminate />
        </VtOverlay>
      </VtCard>
    </div>
  </VtExpandTransition>
</template>

<style lang="scss">
.vt-card-item {
  + .v-card-content {
    .vt-card-text:first-child {
      padding-block-start: 0;
    }
  }
}
</style>
