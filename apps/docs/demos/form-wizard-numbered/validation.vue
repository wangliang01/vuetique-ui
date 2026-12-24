<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCardText,
  VtCol,
  VtDivider,
  VtForm,
  VtIcon,
  VtRow,
  VtWindow,
  VtWindowItem
} from '@vuetique/ui'
const numberedSteps = [
  {
    title: 'Account Details',
    subtitle: 'Setup Account Details'
  },
  {
    title: 'Personal Info',
    subtitle: 'Add personal info'
  },
  {
    title: 'Social Links',
    subtitle: 'Add social links'
  }
]

const currentStep = ref(0)
const isPasswordVisible = ref(false)
const isCPasswordVisible = ref(false)
const isCurrentStepValid = ref(true)
const refAccountForm = ref()
const refPersonalForm = ref()
const refSocialLinkForm = ref()

const accountForm = ref({
  username: '',
  email: '',
  password: '',
  cPassword: ''
})

const personalForm = ref({
  firstName: '',
  lastName: '',
  country: undefined,
  language: undefined
})

const socialForm = ref({
  twitter: '',
  facebook: '',
  googlePlus: '',
  linkedIn: ''
})

const validateAccountForm = () => {
  refAccountForm.value?.validate().then((valid) => {
    if (valid.valid) {
      currentStep.value++
      isCurrentStepValid.value = true
    } else {
      isCurrentStepValid.value = false
    }
  })
}

const validatePersonalForm = () => {
  refPersonalForm.value?.validate().then((valid) => {
    if (valid.valid) {
      currentStep.value++
      isCurrentStepValid.value = true
    } else {
      isCurrentStepValid.value = false
    }
  })
}

const validateSocialLinkForm = () => {
  refSocialLinkForm.value?.validate().then((valid) => {
    if (valid.valid) {
      isCurrentStepValid.value = true
      console.log({
        ...accountForm.value,
        ...personalForm.value,
        ...socialForm.value
      })
    } else {
      isCurrentStepValid.value = false
    }
  })
}
</script>

<template>
  <VtCard>
    <VtCardText>
      <!-- 👉 Stepper -->
      <AppStepper
        v-model:current-step="currentStep"
        :items="numberedSteps"
        :is-active-step-valid="isCurrentStepValid"
      />
    </VtCardText>

    <VtDivider />

    <VtCardText>
      <!-- 👉 stepper content -->

      <VtWindow v-model="currentStep" class="disable-tab-transition">
        <VtWindowItem>
          <VtForm ref="refAccountForm" @submit.prevent="validateAccountForm">
            <VtRow>
              <VtCol cols="12">
                <h6 class="text-h6 font-weight-medium">Account Details</h6>
                <p class="mb-0">Enter your Account Details</p>
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="accountForm.username"
                  placeholder="CarterLeonardo"
                  :rules="[requiredValidator]"
                  label="Username"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="accountForm.email"
                  placeholder="carterleonardo@gmail.com"
                  :rules="[requiredValidator, emailValidator]"
                  label="Email"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="accountForm.password"
                  label="Password"
                  placeholder="············"
                  :rules="[requiredValidator, passwordValidator]"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="accountForm.cPassword"
                  label="Confirm Password"
                  placeholder="············"
                  :rules="[
                    requiredValidator,
                    confirmedValidator(accountForm.cPassword, accountForm.password)
                  ]"
                  :type="isCPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isCPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isCPasswordVisible = !isCPasswordVisible"
                />
              </VtCol>

              <VtCol cols="12">
                <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
                  <VtBtn color="secondary" variant="tonal" disabled>
                    <VtIcon icon="tabler-arrow-left" start class="flip-in-rtl" />
                    Previous
                  </VtBtn>

                  <VtBtn type="submit">
                    Next
                    <VtIcon icon="tabler-arrow-right" end class="flip-in-rtl" />
                  </VtBtn>
                </div>
              </VtCol>
            </VtRow>
          </VtForm>
        </VtWindowItem>

        <VtWindowItem>
          <VtForm ref="refPersonalForm" @submit.prevent="validatePersonalForm">
            <VtRow>
              <VtCol cols="12">
                <h6 class="text-h6 font-weight-medium">Personal Info</h6>
                <p class="mb-0">Setup Information</p>
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="personalForm.firstName"
                  label="First Name"
                  :rules="[requiredValidator]"
                  placeholder="Leonard"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="personalForm.lastName"
                  label="Last Name"
                  :rules="[requiredValidator]"
                  placeholder="Carter"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppSelect
                  v-model="personalForm.country"
                  label="Country"
                  :rules="[requiredValidator]"
                  placeholder="Select Country"
                  :items="['UK', 'USA', 'Canada', 'Australia', 'Germany']"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppSelect
                  v-model="personalForm.language"
                  label="Language"
                  :rules="[requiredValidator]"
                  placeholder="Select Language"
                  :items="['English', 'Spanish', 'French', 'Russian', 'German']"
                />
              </VtCol>

              <VtCol cols="12">
                <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
                  <VtBtn color="secondary" variant="tonal" @click="currentStep--">
                    <VtIcon icon="tabler-arrow-left" start class="flip-in-rtl" />
                    Previous
                  </VtBtn>

                  <VtBtn type="submit">
                    Next
                    <VtIcon icon="tabler-arrow-right" end class="flip-in-rtl" />
                  </VtBtn>
                </div>
              </VtCol>
            </VtRow>
          </VtForm>
        </VtWindowItem>

        <VtWindowItem>
          <VtForm ref="refSocialLinkForm" @submit.prevent="validateSocialLinkForm">
            <VtRow>
              <VtCol cols="12">
                <h6 class="text-h6 font-weight-medium">Social Links</h6>
                <p class="mb-0">Add Social Links</p>
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="socialForm.twitter"
                  placeholder="https://twitter.com/abc"
                  :rules="[requiredValidator, urlValidator]"
                  label="Twitter"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="socialForm.facebook"
                  placeholder="https://facebook.com/abc"
                  :rules="[requiredValidator, urlValidator]"
                  label="Facebook"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="socialForm.googlePlus"
                  placeholder="https://plus.google.com/abc"
                  :rules="[requiredValidator, urlValidator]"
                  label="Google+"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="socialForm.linkedIn"
                  placeholder="https://likedin.com/abc"
                  :rules="[requiredValidator, urlValidator]"
                  label="LinkedIn"
                />
              </VtCol>

              <VtCol cols="12">
                <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
                  <VtBtn color="secondary" variant="tonal" @click="currentStep--">
                    <VtIcon icon="tabler-arrow-left" start class="flip-in-rtl" />
                    Previous
                  </VtBtn>

                  <VtBtn color="success" type="submit"> submit </VtBtn>
                </div>
              </VtCol>
            </VtRow>
          </VtForm>
        </VtWindowItem>
      </VtWindow>
    </VtCardText>
  </VtCard>
</template>
