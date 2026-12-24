<script setup>
import { ref } from 'vue'
import { VtBtn, VtCheckbox, VtCol, VtForm, VtRow } from '@vuetique/ui'
const name = ref('')
const email = ref('')

const items = ['Item 1', 'Item 2', 'Item 3', 'Item 4']

const select = ref()
const checkbox = ref(false)
const form = ref()
</script>

<template>
  <VtForm ref="form" validate-on="lazy">
    <VtRow>
      <VtCol cols="12">
        <AppTextField
          v-model="name"
          :rules="[requiredValidator]"
          label="Name"
          placeholder="John Doe"
          required
        />
      </VtCol>

      <VtCol cols="12">
        <AppTextField
          v-model="email"
          :rules="[emailValidator, requiredValidator]"
          label="E-mail"
          placeholder="johndoe@email.com"
          required
        />
      </VtCol>

      <VtCol cols="12">
        <AppSelect
          v-model="select"
          :items="items"
          :rules="[requiredValidator]"
          placeholder="Select an Item"
          label="Item"
          name="select"
          require
        />
      </VtCol>

      <VtCol cols="12">
        <VtCheckbox
          v-model="checkbox"
          :rules="[requiredValidator]"
          label="Do you agree?"
          required
        />
      </VtCol>

      <VtCol cols="12" class="d-flex flex-wrap gap-4">
        <VtBtn color="success" @click="form?.validate()"> Validate </VtBtn>

        <VtBtn color="error" @click="form?.reset()"> Reset Form </VtBtn>

        <VtBtn color="warning" @click="form?.resetValidation()"> Reset Validation </VtBtn>
      </VtCol>
    </VtRow>
  </VtForm>
</template>
