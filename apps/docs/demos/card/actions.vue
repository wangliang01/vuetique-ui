<script setup>
import { ref } from 'vue'
import { VtCardText, VtChip, VtCol, VtIcon, VtRow, VtTable } from '@vuetique/ui'
const tableData = [
  {
    action: 'Collapse',
    icon: 'tabler-chevron-up',
    details: 'Collapse card content using collapse action.'
  },
  {
    action: 'Refresh Content',
    icon: 'tabler-refresh',
    details: 'Refresh your card content using refresh action.'
  },
  {
    action: 'Remove Card',
    icon: 'tabler-x',
    details: 'Remove card from page using remove card action'
  }
]

const isLoading = ref(true)

setTimeout(() => {
  isLoading.value = false
}, 3000)

const refetchData = (hideOverlay) => {
  setTimeout(hideOverlay, 3000)
}
</script>

<template>
  <VtRow>
    <VtCol cols="12">
      <!-- 👉 Main Card  -->
      <AppCardActions title="Cards Actions" @refresh="refetchData">
        <VtCardText>
          <VtTable>
            <thead>
              <tr>
                <th scope="col">ACTION</th>
                <th scope="col">ICON</th>
                <th scope="col">DETAILS</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="data in tableData" :key="data.icon">
                <td>
                  {{ data.action }}
                </td>
                <td>
                  <VtIcon size="20" :icon="data.icon" />
                </td>
                <td>
                  {{ data.details }}
                </td>
              </tr>
            </tbody>
          </VtTable>
        </VtCardText>
      </AppCardActions>
    </VtCol>

    <VtCol cols="12" md="6">
      <!-- 👉 Initial Load -->
      <AppCardActions v-model:loading="isLoading" title="Initial Load" no-actions>
        <VtCardText>
          <p>You can specifically add Initial Load action using <code>loading</code> prop</p>
          <span>Refresh the page to see it again in action.</span>
        </VtCardText>
      </AppCardActions>
    </VtCol>

    <VtCol cols="12" md="6">
      <!-- 👉 Collapsible -->
      <AppCardActions action-collapsed title="Collapsible">
        <VtCardText>
          <p>You can specifically add collapsible action using <code>actionCollapse</code> prop</p>
          <span
            >Click on <VtIcon size="20" icon="tabler-chevron-up" /> icon to see it in action</span
          >
        </VtCardText>
      </AppCardActions>
    </VtCol>

    <VtCol cols="12" md="6">
      <!-- 👉 Refresh Content -->
      <AppCardActions title="Refresh Content" action-refresh @refresh="refetchData">
        <VtCardText>
          <p>You can specifically add refresh action using <code>actionRefresh</code> prop</p>
          <span>Click on <VtIcon size="20" icon="tabler-refresh" /> icon to see it in action</span>
        </VtCardText>
      </AppCardActions>
    </VtCol>

    <VtCol cols="12" md="6">
      <!-- 👉 Remove Card -->
      <AppCardActions title="Remove Card" action-remove>
        <VtCardText>
          <p>You can specifically add remove action using <code>actionRemove</code> prop</p>
          <span>Click on <VtIcon size="20" icon="tabler-x" /> icon to see it in action</span>
        </VtCardText>
      </AppCardActions>
    </VtCol>

    <VtCol cols="12" md="6">
      <!-- 👉 Slots -->
      <AppCardActions title="Slots" @refresh="refetchData">
        <template #before-actions>
          <VtChip class="me-3" color="primary" size="small"> 3 Updates </VtChip>
        </template>

        <VtCardText>
          <p>
            <code>app-card-actions</code> also provides <code>before-actions</code> and
            <code>after-actions</code> slot
          </p>
          <span>You can find more details in our documentation</span>
        </VtCardText>
      </AppCardActions>
    </VtCol>
  </VtRow>
</template>
