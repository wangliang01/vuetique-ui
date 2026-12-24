<script setup>
import { ref } from 'vue'
import { VtBtn, VtCheckbox, VtCol, VtForm, VtLabel, VtRow } from '@vuetique/ui'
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
        <VtRow no-gutters>
          <!-- 👉 First Name -->
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="firstName">First Name</VtLabel>
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="firstName"
              v-model="firstName"
              placeholder="John"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <VtCol cols="12">
        <VtRow no-gutters>
          <!-- 👉 Email -->
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="email">Email</VtLabel>
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="email"
              v-model="email"
              placeholder="johndoe@email.com"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <VtCol cols="12">
        <VtRow no-gutters>
          <!-- 👉 Mobile -->
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="mobile">Mobile</VtLabel>
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="mobile"
              v-model="mobile"
              type="number"
              placeholder="+1 123 456 7890"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <VtCol cols="12">
        <VtRow no-gutters>
          <!-- 👉 Password -->
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="password">Password</VtLabel>
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="password"
              v-model="password"
              autocomplete="on"
              type="password"
              placeholder="············"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <!-- 👉 Remember me -->
      <VtCol cols="12">
        <VtRow no-gutters>
          <VtCol cols="12" md="3" />
          <VtCol cols="12" md="9">
            <VtCheckbox v-model="checkbox" label="Remember me" />
          </VtCol>
        </VtRow>
      </VtCol>

      <!-- 👉 submit and reset button -->
      <VtCol cols="12">
        <VtRow no-gutters>
          <VtCol cols="12" md="3" />
          <VtCol cols="12" md="9">
            <VtBtn type="submit" class="me-4"> Submit </VtBtn>
            <VtBtn color="secondary" variant="tonal" type="reset"> Reset </VtBtn>
          </VtCol>
        </VtRow>
      </VtCol>
    </VtRow>
  </VtForm>
</template>
