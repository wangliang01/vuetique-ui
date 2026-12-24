<script setup>
import { ref, watch, nextTick } from 'vue'
import { VtListItem, VtListItemTitle } from '@vuetique/ui'

const items = ['Gaming', 'Programming', 'Vue', 'Vuetify']

const selectedList = ref(['Vuetify'])
const search = ref(null)

watch(selectedList, (value) => {
  if (value.length > 5) nextTick(() => selectedList.value.pop())
})
</script>

<template>
  <AppCombobox
    v-model="selectedList"
    v-model:search="search"
    :items="items"
    placeholder="deployment"
    hint="Maximum of 5 tags"
    label="Add some tags"
    multiple
    persistent-hint
  >
    <template #menu="{ items: menuItems, select, close }">
      <template v-if="menuItems.length">
        <VtListItem
          v-for="item in menuItems"
          :key="item.raw"
          :title="item.title"
          @click="
            () => {
              select(item)
              close()
            }
          "
        />
      </template>
      <VtListItem v-else>
        <VtListItemTitle>
          No results matching "<strong>{{ search }}</strong
          >". Press <kbd>enter</kbd> to create a new one
        </VtListItemTitle>
      </VtListItem>
    </template>
  </AppCombobox>
</template>
