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
  <VtForm @submit.prevent="{}">
    <VtRow>
      <VtCol cols="12">
        <AppTextField
          v-model="firstName"
          prepend-inner-icon="tabler-user"
          label="First Name"
          placeholder="John"
        />
      </VtCol>

      <VtCol cols="12">
        <AppTextField
          v-model="email"
          prepend-inner-icon="tabler-mail"
          label="Email"
          type="email"
          placeholder="johndoe@example.com"
        />
      </VtCol>

      <VtCol cols="12">
        <AppTextField
          v-model="mobile"
          prepend-inner-icon="tabler-device-mobile"
          label="Mobile"
          placeholder="+1 123 456 7890"
          type="number"
        />
      </VtCol>

      <VtCol cols="12">
        <AppTextField
          v-model="password"
          prepend-inner-icon="tabler-lock"
          label="Password"
          autocomplete="on"
          type="password"
          placeholder="············"
        />
      </VtCol>

      <VtCol cols="12">
        <VtCheckbox v-model="checkbox" label="Remember me" />
      </VtCol>

      <VtCol cols="12">
        <VtBtn type="submit" class="me-2"> Submit </VtBtn>

        <VtBtn color="secondary" type="reset" variant="tonal"> Reset </VtBtn>
      </VtCol>
    </VtRow>
  </VtForm>
</template>
