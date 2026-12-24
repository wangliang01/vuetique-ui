<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCardText,
  VtCol,
  VtDivider,
  VtForm,
  VtRow,
  VtTab,
  VtTabs,
  VtWindow,
  VtWindowItem
} from '@vuetique/ui'
const tab = ref('personal-info')
const firstName = ref('')
const lastName = ref('')
const country = ref()
const birthDate = ref('')
const phoneNo = ref()

const countryList = ['USA', 'Canada', 'UK', 'Denmark', 'Germany', 'Iceland', 'Israel', 'Mexico']

const languageList = ['English', 'German', 'French', 'Spanish', 'Portuguese', 'Russian', 'Korean']

const username = ref('')
const email = ref('')
const password = ref('')
const cPassword = ref('')
const twitterLink = ref('')
const facebookLink = ref('')
const googlePlusLink = ref('')
const linkedInLink = ref('')
const instagramLink = ref('')
const quoraLink = ref('')
const languages = ref([])
const isPasswordVisible = ref(false)
const isCPasswordVisible = ref(false)
</script>

<template>
  <VtTabs v-model="tab">
    <VtTab value="personal-info"> Personal Info </VtTab>
    <VtTab value="account-details"> Account Details </VtTab>
    <VtTab value="social-links"> Social Links </VtTab>
  </VtTabs>

  <VtCard flat>
    <VtCardText>
      <VtWindow v-model="tab" class="disable-tab-transition">
        <VtWindowItem value="personal-info">
          <VtForm class="mt-2">
            <VtRow>
              <VtCol md="6" cols="12">
                <AppTextField v-model="firstName" label="First name" placeholder="John" />
              </VtCol>

              <VtCol md="6" cols="12">
                <AppTextField v-model="lastName" label="Last name" placeholder="Doe" />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppSelect
                  v-model="country"
                  :items="countryList"
                  label="Country"
                  placeholder="Select Country"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppSelect
                  v-model="languages"
                  :items="languageList"
                  multiple
                  chips
                  clearable
                  label="Language"
                  placeholder="Select Language"
                />
              </VtCol>
              <VtCol cols="12" md="6">
                <AppDateTimePicker
                  v-model="birthDate"
                  label="Birth Date"
                  placeholder="Select Birth Date"
                />
              </VtCol>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="phoneNo"
                  type="number"
                  label="Phone No."
                  placeholder="+1 123 456 7890"
                />
              </VtCol>
            </VtRow>
          </VtForm>
        </VtWindowItem>

        <VtWindowItem value="account-details">
          <VtForm class="mt-2">
            <VtRow>
              <VtCol cols="12" md="6">
                <AppTextField v-model="username" label="Username" placeholder="Johndoe" />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="email"
                  label="Email"
                  suffix="@example.com"
                  placeholder="johndoe@email.com"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="password"
                  label="Password"
                  placeholder="············"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="cPassword"
                  label="Confirm Password"
                  placeholder="············"
                  :type="isCPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isCPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isCPasswordVisible = !isCPasswordVisible"
                />
              </VtCol>
            </VtRow>
          </VtForm>
        </VtWindowItem>

        <VtWindowItem value="social-links">
          <VtForm class="mt-2">
            <VtRow>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="twitterLink"
                  label="Twitter"
                  placeholder="https://twitter.com/username"
                />
              </VtCol>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="facebookLink"
                  label="Facebook"
                  placeholder="https://facebook.com/username"
                />
              </VtCol>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="googlePlusLink"
                  label="Google+"
                  placeholder="https://plus.google.com/username"
                />
              </VtCol>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="linkedInLink"
                  label="LinkedIn"
                  placeholder="https://linkedin.com/username"
                />
              </VtCol>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="instagramLink"
                  label="Instagram"
                  placeholder="https://instagram.com/username"
                />
              </VtCol>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="quoraLink"
                  label="Quora"
                  placeholder="https://quora.com/username"
                />
              </VtCol>
            </VtRow>
          </VtForm>
        </VtWindowItem>
      </VtWindow>
    </VtCardText>

    <VtDivider />

    <VtCardText class="d-flex gap-4">
      <VtBtn>Submit</VtBtn>
      <VtBtn color="secondary" variant="tonal"> Cancel </VtBtn>
    </VtCardText>
  </VtCard>
</template>
