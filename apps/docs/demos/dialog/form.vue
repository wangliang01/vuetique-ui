<script setup>
import { ref } from 'vue'
import { VtBtn, VtCard, VtCardText, VtCol, VtDialog, VtRow } from '@vuetique/ui'
const isDialogVisible = ref(false)
const firstName = ref('')
const middleName = ref('')
const lastName = ref('')
const email = ref('')
const password = ref('')
const age = ref()
const interest = ref([])
</script>

<template>
  <VtDialog v-model="isDialogVisible" max-width="600">
    <!-- Dialog Activator -->
    <template #activator="{ props }">
      <VtBtn v-bind="props"> Open Dialog </VtBtn>
    </template>

    <!-- Dialog close btn -->
    <DialogCloseBtn @click="isDialogVisible = !isDialogVisible" />

    <!-- Dialog Content -->
    <VtCard title="User Profile">
      <VtCardText>
        <VtRow>
          <VtCol cols="12" sm="6" md="4">
            <AppTextField v-model="firstName" label="First Name" placeholder="John" />
          </VtCol>
          <VtCol cols="12" sm="6" md="4">
            <AppTextField v-model="middleName" label="Middle Name" placeholder="peter" />
          </VtCol>
          <VtCol cols="12" sm="6" md="4">
            <AppTextField v-model="lastName" label="Last Name" persistent-hint placeholder="Doe" />
          </VtCol>
          <VtCol cols="12">
            <AppTextField v-model="email" label="Email" placeholder="johndoe@email.com" />
          </VtCol>
          <VtCol cols="12">
            <AppTextField
              v-model="password"
              label="Password"
              autocomplete="on"
              type="password"
              placeholder="············"
            />
          </VtCol>
          <VtCol cols="12" sm="6">
            <AppTextField v-model="age" label="Age" type="number" placeholder="18" />
          </VtCol>
          <VtCol cols="12" sm="6">
            <AppTextField
              v-model="interest"
              label="Interests"
              placeholder="Sports, Music, Movies"
            />
          </VtCol>
        </VtRow>
      </VtCardText>

      <VtCardText class="d-flex justify-end flex-wrap gap-3">
        <VtBtn variant="tonal" color="secondary" @click="isDialogVisible = false"> Close </VtBtn>
        <VtBtn @click="isDialogVisible = false"> Save </VtBtn>
      </VtCardText>
    </VtCard>
  </VtDialog>
</template>
