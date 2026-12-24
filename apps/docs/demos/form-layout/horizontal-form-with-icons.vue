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
      <!-- 👉 First Name -->
      <VtCol cols="12">
        <VtRow no-gutters>
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="firstNameHorizontalIcons"
              >First Name</VtLabel
            >
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="firstNameHorizontalIcons"
              v-model="firstName"
              prepend-inner-icon="tabler-user"
              placeholder="John"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <!-- 👉 Email -->
      <VtCol cols="12">
        <VtRow no-gutters>
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="emailHorizontalIcons"
              >Email</VtLabel
            >
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="emailHorizontalIcons"
              v-model="email"
              prepend-inner-icon="tabler-mail"
              placeholder="johndoe@email.com"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <!-- 👉 Mobile -->
      <VtCol cols="12">
        <VtRow no-gutters>
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="mobileHorizontalIcons"
              >Mobile</VtLabel
            >
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="mobileHorizontalIcons"
              v-model="mobile"
              type="number"
              prepend-inner-icon="tabler-device-mobile"
              placeholder="+1 123 456 7890"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <!-- 👉 Password -->
      <VtCol cols="12">
        <VtRow no-gutters>
          <VtCol cols="12" md="3" class="d-flex align-items-center">
            <VtLabel class="text-body-2 text-high-emphasis" for="passwordHorizontalIcons"
              >Password</VtLabel
            >
          </VtCol>

          <VtCol cols="12" md="9">
            <AppTextField
              id="passwordHorizontalIcons"
              v-model="password"
              prepend-inner-icon="tabler-lock"
              autocomplete="on"
              type="password"
              placeholder="············"
              persistent-placeholder
            />
          </VtCol>
        </VtRow>
      </VtCol>

      <!-- 👉 Checkbox -->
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
