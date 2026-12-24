<script setup>
import { VtCard, VtCardText, VtTab, VtTabs } from '@vuetique/ui'
</script>

<template>
  <VtCard>
    <VtCardText class="d-flex flex-column gap-4">
      <!-- Default -->
      <div>
        <VtTabs>
          <VtTab>Home</VtTab>
          <VtTab>Service</VtTab>
          <VtTab>Account</VtTab>
        </VtTabs>
      </div>

      <!-- Center -->
      <div>
        <VtTabs align-tabs="center">
          <VtTab>Home</VtTab>
          <VtTab>Service</VtTab>
          <VtTab>Account</VtTab>
        </VtTabs>
      </div>

      <!-- End -->
      <div>
        <VtTabs align-tabs="end">
          <VtTab>Home</VtTab>
          <VtTab>Service</VtTab>
          <VtTab>Account</VtTab>
        </VtTabs>
      </div>
    </VtCardText>
  </VtCard>
</template>
