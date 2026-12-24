<script setup>
import { ref } from 'vue'
import { VtBtn, VtCard, VtCardText, VtDialog } from '@vuetique/ui'
const isDialogVisible = ref(false)
</script>

<template>
  <VtDialog v-model="isDialogVisible" width="500">
    <!-- Activator -->
    <template #activator="{ props }">
      <VtBtn v-bind="props"> Click Me </VtBtn>
    </template>

    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogVisible = !isDialogVisible" />

    <!-- Dialog Content -->
    <VtCard title="Privacy Policy">
      <VtCardText>
        Bear claw pastry cotton candy jelly toffee. Pudding chocolate cake shortbread bonbon biscuit
        sweet. Lemon drops cupcake muffin brownie fruitcake. Pastry pastry tootsie roll jujubes
        chocolate cake gummi bears muffin pudding caramels. Jujubes lollipop gummies croissant
        shortbread. Cupcake dessert marzipan topping gingerbread apple pie chupa chups powder. Cake
        croissant halvah candy canes gummies.
      </VtCardText>

      <VtCardText class="d-flex justify-end">
        <VtBtn @click="isDialogVisible = false"> I accept </VtBtn>
      </VtCardText>
    </VtCard>
  </VtDialog>
</template>
