<script setup>
import { ref } from 'vue'
import { VtBtn, VtCheckbox, VtCol, VtForm, VtRow } from '@vuetique/ui'
const firstName = ref('')
const email = ref('')
const mobile = ref()
const password = ref()
const checkbox = ref(false)
</script>

<template>
  <VtForm @submit.prevent="() => {}">
    <VtRow>
      <VtCol cols="12">
        <AppTextField v-model="firstName" label="First Name" placeholder="John" />
      </VtCol>

      <VtCol cols="12">
        <AppTextField
          v-model="email"
          label="Email"
          type="email"
          placeholder="johndoe@example.com"
        />
      </VtCol>

      <VtCol cols="12">
        <AppTextField v-model="mobile" label="Mobile" placeholder="+1 123 456 7890" type="number" />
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
