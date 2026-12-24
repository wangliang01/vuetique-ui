<script setup>
import { ref } from 'vue'
import { VtBtn, VtCheckbox, VtCol, VtForm, VtRow } from '@vuetique/ui'
const username = ref('')
const email = ref('')
const password = ref()
const checkbox = ref(false)

const items = ['foo', 'bar', 'fizz', 'buzz']

const values = ref([])
</script>

<template>
  <VtForm @submit.prevent="() => {}">
    <VtRow>
      <VtCol cols="12">
        <!-- 👉 Username -->
        <AppTextField v-model="username" label="Username" placeholder="Johndoe" />
      </VtCol>

      <VtCol cols="12">
        <!-- 👉 Email -->
        <AppTextField v-model="email" label="Email" type="email" placeholder="johndoe@email.com" />
      </VtCol>

      <VtCol cols="12">
        <!-- 👉 Password -->
        <AppTextField
          v-model="password"
          label="Password"
          autocomplete="on"
          type="password"
          persistent-hint
          placeholder="············"
          hint="Your password must be 8-20 characters long."
        />
      </VtCol>

      <VtCol cols="12">
        <!-- 👉 Autocomplete -->
        <AppAutocomplete
          v-model="values"
          :items="items"
          chips
          multiple
          label="Autocomplete"
          placeholder="Select"
        />
      </VtCol>

      <VtCol cols="12">
        <!-- 👉 Checkbox -->
        <VtCheckbox v-model="checkbox" label="Remember me" />
      </VtCol>

      <VtCol cols="12" class="d-flex gap-4">
        <!-- 👉 submit and reset button -->
        <VtBtn type="submit"> Submit </VtBtn>

        <VtBtn color="secondary" type="reset" variant="tonal"> Reset </VtBtn>
      </VtCol>
    </VtRow>
  </VtForm>
</template>
