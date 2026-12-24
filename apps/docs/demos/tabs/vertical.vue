<script setup>
import { ref } from 'vue'
import { VtCard, VtCardText, VtIcon, VtTab, VtTabs, VtWindow, VtWindowItem } from '@vuetique/ui'

const currentTab = ref('tab-1')
</script>

<template>
  <VtCard>
    <div class="d-flex">
      <div>
        <VtTabs v-model="currentTab" direction="vertical">
          <VtTab>
            <VtIcon start icon="tabler-user" />
            Option 1
          </VtTab>

          <VtTab>
            <VtIcon start icon="tabler-lock" />
            Option 2
          </VtTab>

          <VtTab>
            <VtIcon start icon="tabler-access-point" />
            Option 3
          </VtTab>
        </VtTabs>
      </div>

      <VtCardText>
        <VtWindow v-model="currentTab" class="ms-3">
          <VtWindowItem value="tab-1">
            <p>
              Sed aliquam ultrices mauris. Donec posuere vulputate arcu. Morbi ac felis. Etiam
              feugiat lorem non metus. Sed a libero.
            </p>

            <p class="mb-0">
              Phasellus dolor. Fusce neque. Fusce fermentum odio nec arcu. Pellentesque libero
              tortor, tincidunt et, tincidunt eget.
            </p>
          </VtWindowItem>

          <VtWindowItem value="tab-2">
            <p class="mb-0">
              Morbi nec metus. Suspendisse faucibus, nunc et pellentesque egestas, lacus ante
              convallis tellus, vitae iaculis lacus elit id tortor. Sed mollis, eros et ultrices
              tempus, mauris ipsum aliquam libero.
            </p>
          </VtWindowItem>

          <VtWindowItem value="tab-3">
            <p class="mb-0">
              Fusce a quam. Phasellus nec sem in justo pellentesque facilisis. Nam eget dui. Proin
              viverra, ligula sit amet ultrices semper.
            </p>
          </VtWindowItem>
        </VtWindow>
      </VtCardText>
    </div>
  </VtCard>
</template>
