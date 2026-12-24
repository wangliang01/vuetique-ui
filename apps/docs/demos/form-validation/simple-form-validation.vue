<script setup>
import { ref } from 'vue'
import { VtBtn, VtCol, VtForm, VtRow } from '@vuetique/ui'
const firstName = ref('')
const email = ref('')
const refForm = ref()
</script>

<template>
  <VtForm ref="refForm" @submit.prevent="() => {}">
    <VtRow>
      <VtCol cols="12" md="6">
        <AppTextField
          v-model="firstName"
          label="First Name"
          placeholder="John"
          :rules="[requiredValidator]"
        />
      </VtCol>

      <VtCol cols="12" md="6">
        <AppTextField
          v-model="email"
          label="Email"
          placeholder="john@email.com"
          :rules="[requiredValidator, emailValidator]"
        />
      </VtCol>

      <VtCol cols="12">
        <VtBtn type="submit" @click="refForm?.validate()"> Submit </VtBtn>
      </VtCol>
    </VtRow>
  </VtForm>
</template>
