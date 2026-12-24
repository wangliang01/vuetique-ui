<script setup>
import { ref } from 'vue'
import { VtBtn, VtCheckbox, VtCol, VtForm, VtRow } from '@vuetique/ui'
const firstName = ref('')
const lastName = ref('')
const city = ref('')
const country = ref('')
const company = ref('')
const email = ref('')
const checkbox = ref(false)
</script>

<template>
  <VtForm @submit.prevent="() => {}">
    <VtRow>
      <!-- 👉 First Name -->
      <VtCol cols="12" md="6">
        <AppTextField v-model="firstName" label="First Name" placeholder="John" />
      </VtCol>

      <!-- 👉 Last Name -->
      <VtCol cols="12" md="6">
        <AppTextField v-model="lastName" label="Last Name" placeholder="Doe" />
      </VtCol>

      <!-- 👉 Email -->
      <VtCol cols="12" md="6">
        <AppTextField v-model="email" label="Email" placeholder="johndoe@email.com" />
      </VtCol>

      <!-- 👉 City -->
      <VtCol cols="12" md="6">
        <AppTextField v-model="city" label="City" placeholder="New York" />
      </VtCol>

      <!-- 👉 Country -->
      <VtCol cols="12" md="6">
        <AppTextField v-model="country" label="Country" placeholder="United States" />
      </VtCol>

      <!-- 👉 Company -->
      <VtCol cols="12" md="6">
        <AppTextField v-model="company" label="Company" placeholder="Pixinvent" />
      </VtCol>

      <!-- 👉 Remember me -->
      <VtCol cols="12">
        <VtCheckbox v-model="checkbox" label="Remember me" />
      </VtCol>

      <VtCol cols="12" class="d-flex gap-4">
        <VtBtn type="submit"> Submit </VtBtn>

        <VtBtn type="reset" color="secondary" variant="tonal"> Reset </VtBtn>
      </VtCol>
    </VtRow>
  </VtForm>
</template>
