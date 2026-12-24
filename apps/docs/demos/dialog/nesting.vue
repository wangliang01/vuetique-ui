<script setup>
import { ref } from 'vue'
import { VtBtn, VtCard, VtCardText, VtDialog, VtSpacer } from '@vuetique/ui'
const isDialogVisible = ref(false)
const isDialogTwoShow = ref(false)
</script>

<template>
  <VtBtn @click="isDialogVisible = true"> Open Dialog </VtBtn>

  <!-- Dialog -->
  <VtDialog v-model="isDialogVisible" width="565">
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogVisible = false" />

    <VtCard title="Dialog">
      <VtCardText>
        Biscuit fruitcake marshmallow jelly beans jujubes halvah cupcake topping. Chocolate cookie
        jelly-o toffee tart oat cake. Tart sugar plum gingerbread halvah muffin sweet. Cake halvah
        tart soufflé pudding.
      </VtCardText>

      <VtCardText class="d-flex justify-end flex-wrap gap-3">
        <VtBtn variant="tonal" color="secondary" @click="isDialogVisible = false"> Close </VtBtn>
        <VtBtn @click="isDialogTwoShow = !isDialogTwoShow"> Open Dialog 2 </VtBtn>
      </VtCardText>
    </VtCard>
  </VtDialog>

  <!-- Dialog 2 -->
  <VtDialog v-model="isDialogTwoShow" width="565">
    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogTwoShow = false" />

    <VtCard title="Dialog 2">
      <VtCardText>I'm a nested dialog.</VtCardText>
      <VtCardText class="d-flex flex-wrap gap-3">
        <VtSpacer />
        <VtBtn @click="isDialogTwoShow = false"> Close </VtBtn>
      </VtCardText>
    </VtCard>
  </VtDialog>
</template>
