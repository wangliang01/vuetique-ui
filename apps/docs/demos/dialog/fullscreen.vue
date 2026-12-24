<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCheckbox,
  VtDialog,
  VtDivider,
  VtIcon,
  VtList,
  VtListItem,
  VtListItemAction,
  VtListSubheader,
  VtSpacer,
  VtToolbar,
  VtToolbarItems,
  VtToolbarTitle
} from '@vuetique/ui'
const isDialogVisible = ref(false)
const selected = ref([])
</script>

<template>
  <VtDialog
    v-model="isDialogVisible"
    fullscreen
    :scrim="false"
    transition="dialog-bottom-transition"
  >
    <!-- Dialog Activator -->
    <template #activator="{ props }">
      <VtBtn v-bind="props"> Open Dialog </VtBtn>
    </template>

    <!-- Dialog Content -->
    <VtCard>
      <!-- Toolbar -->
      <div>
        <VtToolbar color="primary">
          <VtBtn icon variant="plain" @click="isDialogVisible = false">
            <VtIcon color="white" icon="tabler-x" />
          </VtBtn>

          <VtToolbarTitle>Settings</VtToolbarTitle>

          <VtSpacer />

          <VtToolbarItems>
            <VtBtn variant="text" @click="isDialogVisible = false"> Save </VtBtn>
          </VtToolbarItems>
        </VtToolbar>
      </div>

      <!-- List -->
      <VtList lines="two">
        <VtListSubheader>User Controls</VtListSubheader>
        <VtListItem
          title="Content filtering"
          subtitle="Set the content filtering level to restrict apps that can be downloaded"
        />
        <VtListItem
          title="Password"
          subtitle="Require password for purchase or use password to restrict purchase"
        />
      </VtList>

      <VtDivider />

      <!-- List -->
      <VtList v-model:selected="selected" lines="two" class="full-screen-dialog-list">
        <VtListSubheader>General</VtListSubheader>

        <VtListItem
          title="Notifications"
          subtitle="Notify me about updates to apps or games that I downloaded"
          value="Notifications"
        >
          <template #prepend>
            <VtListItemAction start>
              <VtCheckbox :model-value="selected.includes('Notifications')" color="primary" />
            </VtListItemAction>
          </template>
        </VtListItem>

        <VtListItem
          title="Sound"
          subtitle="Auto-update apps at any time. Data charges may apply"
          value="Sound"
        >
          <template #prepend>
            <VtListItemAction start>
              <VtCheckbox :model-value="selected.includes('Sound')" color="primary" />
            </VtListItemAction>
          </template>
        </VtListItem>

        <VtListItem
          title="Auto-add widgets"
          subtitle="Automatically add home screen widgets"
          value="Auto-add widgets"
        >
          <template #prepend>
            <VtListItemAction start>
              <VtCheckbox :model-value="selected.includes('Auto-add widgets')" color="primary" />
            </VtListItemAction>
          </template>
        </VtListItem>
      </VtList>
    </VtCard>
  </VtDialog>
</template>

<style>
.dialog-bottom-transition-enter-active,
.dialog-bottom-transition-leave-active {
  transition: transform 0.2s ease-in-out;
}
</style>
