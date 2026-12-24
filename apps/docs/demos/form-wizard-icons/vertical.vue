<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCardText,
  VtCol,
  VtForm,
  VtIcon,
  VtRow,
  VtWindow,
  VtWindowItem
} from '@vuetique/ui'
const numberedSteps = [
  {
    title: 'Account Details',
    icon: 'tabler-file-description',
    subtitle: 'Setup account details'
  },
  {
    title: 'Personal Info',
    icon: 'tabler-user',
    subtitle: 'Add personal info'
  },
  {
    title: 'Social Links',
    icon: 'tabler-link',
    subtitle: 'Add social links'
  }
]

const currentStep = ref(0)
const isPasswordVisible = ref(false)
const isCPasswordVisible = ref(false)

const formData = ref({
  username: '',
  email: '',
  password: '',
  cPassword: '',
  firstName: '',
  lastName: '',
  country: undefined,
  language: undefined,
  twitter: '',
  facebook: '',
  googlePlus: '',
  linkedIn: ''
})

const onSubmit = () => {
  console.log(formData.value)
}
</script>

<template>
  <VtCard>
    <VtRow>
      <VtCol cols="12" md="4" :class="false ? 'border-b' : 'border-e'">
        <VtCardText>
          <!-- 👉 Stepper -->
          <AppStepper
            v-model:current-step="currentStep"
            direction="vertical"
            :items="numberedSteps"
            icon-size="24"
            class="stepper-icon-step-bg"
          />
        </VtCardText>
      </VtCol>
      <!-- 👉 stepper content -->
      <VtCol cols="12" md="8">
        <VtCardText>
          <VtForm>
            <VtWindow v-model="currentStep" class="disable-tab-transition">
              <VtWindowItem>
                <VtRow>
                  <VtCol cols="12">
                    <h6 class="text-h6 font-weight-medium">Account Details</h6>
                    <p class="mb-0">Enter your Account Details</p>
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.username"
                      placeholder="CarterLeonardo"
                      label="Username"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.email"
                      placeholder="carterleonardo@gmail.com"
                      label="Email"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.password"
                      label="Password"
                      placeholder="············"
                      :type="isPasswordVisible ? 'text' : 'password'"
                      :append-inner-icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                      @click:append-inner="isPasswordVisible = !isPasswordVisible"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.cPassword"
                      label="Confirm Password"
                      placeholder="············"
                      :type="isCPasswordVisible ? 'text' : 'password'"
                      :append-inner-icon="isCPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                      @click:append-inner="isCPasswordVisible = !isCPasswordVisible"
                    />
                  </VtCol>
                </VtRow>
              </VtWindowItem>

              <VtWindowItem>
                <VtRow>
                  <VtCol cols="12">
                    <h6 class="text-h6 font-weight-medium">Personal Info</h6>
                    <p class="mb-0">Setup Information</p>
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.firstName"
                      label="First Name"
                      placeholder="Leonard"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.lastName"
                      label="Last Name"
                      placeholder="Carter"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppSelect
                      v-model="formData.country"
                      label="Country"
                      placeholder="Select Country"
                      :items="['UK', 'USA', 'Canada', 'Australia', 'Germany']"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppSelect
                      v-model="formData.language"
                      label="Language"
                      placeholder="Select Language"
                      :items="['English', 'Spanish', 'French', 'Russian', 'German']"
                    />
                  </VtCol>
                </VtRow>
              </VtWindowItem>

              <VtWindowItem>
                <VtRow>
                  <VtCol cols="12">
                    <h6 class="text-h6 font-weight-medium">Social Links</h6>
                    <p class="mb-0">Add Social Links</p>
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.twitter"
                      placeholder="https://twitter.com/abc"
                      label="Twitter"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.facebook"
                      placeholder="https://facebook.com/abc"
                      label="Facebook"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.googlePlus"
                      placeholder="https://plus.google.com/abc"
                      label="Google+"
                    />
                  </VtCol>

                  <VtCol cols="12" md="6">
                    <AppTextField
                      v-model="formData.linkedIn"
                      placeholder="https://linkedin.com/abc"
                      label="LinkedIn"
                    />
                  </VtCol>
                </VtRow>
              </VtWindowItem>
            </VtWindow>

            <div class="d-flex flex-wrap gap-4 justify-sm-space-between justify-center mt-8">
              <VtBtn
                color="secondary"
                variant="tonal"
                :disabled="currentStep === 0"
                @click="currentStep--"
              >
                <VtIcon icon="tabler-arrow-left" start class="flip-in-rtl" />
                Previous
              </VtBtn>

              <VtBtn
                v-if="numberedSteps.length - 1 === currentStep"
                color="success"
                @click="onSubmit"
              >
                submit
              </VtBtn>

              <VtBtn v-else @click="currentStep++">
                Next

                <VtIcon icon="tabler-arrow-right" end class="flip-in-rtl" />
              </VtBtn>
            </div>
          </VtForm>
        </VtCardText>
      </VtCol>
    </VtRow>
  </VtCard>
</template>
