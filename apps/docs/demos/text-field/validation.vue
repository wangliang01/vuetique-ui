<script setup>
import { ref } from 'vue'
import { VtForm } from '@vuetique/ui'

const email = ref('')
</script>

<template>
  <VtForm>
    <AppTextField
      v-model="email"
      :rules="[requiredValidator, emailValidator]"
      placeholder="johnedoe@email.com"
      label="E-mail"
    />
  </VtForm>
</template>
