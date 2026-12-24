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
import customWizardAccount from '@images/svg/wizard-account.svg'
import customWizardAddress from '@images/svg/wizard-address.svg'
import customWizardPersonal from '@images/svg/wizard-personal.svg'
import customWizardSocialLink from '@images/svg/wizard-social-link.svg'
import customWizardSubmit from '@images/svg/wizard-submit.svg'

const iconsSteps = [
  {
    title: 'Account Details',
    icon: customWizardAccount
  },
  {
    title: 'Personal Info',
    icon: customWizardPersonal
  },
  {
    title: 'Address',
    icon: customWizardAddress
  },
  {
    title: 'Social Links',
    icon: customWizardSocialLink
  },
  {
    title: 'Review & Submit',
    icon: customWizardSubmit
  }
]

const currentStep = ref(0)
const isPasswordVisible = ref(false)
const isCPasswordVisible = ref(false)

const formData = ref({
  username: 'johndoe',
  email: 'john.doe@email.com',
  password: 'johndoe@J2',
  cPassword: 'johndoe@J2',
  firstName: 'John',
  lastName: 'Doe',
  country: 'UK',
  language: 'English',
  address: '98 Borough bridge Road, Birmingham',
  landmark: 'Borough bridge',
  pincode: '658921',
  city: 'Birmingham',
  twitter: 'https://twitter.com/abc',
  facebook: 'https://facebook.com/abc',
  googlePlus: 'https://plus.google.com/abc',
  linkedIn: 'https://linkedin.com/abc'
})

const onSubmit = () => {
  console.log(formData.value)
}
</script>

<template>
  <VtCard>
    <VtCardText>
      <!-- 👉 Stepper -->
      <AppStepper v-model:current-step="currentStep" :items="iconsSteps" align="center" />
    </VtCardText>

    <VtDivider />

    <VtCardText>
      <!-- 👉 stepper content -->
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
                <AppTextField v-model="formData.lastName" label="Last Name" placeholder="Carter" />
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
                <h6 class="text-h6 font-weight-medium">Address</h6>
                <p class="mb-0">Enter Your Address.</p>
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.address"
                  placeholder="98 Borough bridge Road, Birmingham"
                  label="Address"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.landmark"
                  placeholder="Borough bridge"
                  label="Landmark"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.pincode"
                  placeholder="658921"
                  label="Pincode"
                  type="number"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField v-model="formData.city" placeholder="New York" label="City" />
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

          <VtWindowItem>
            <div class="text-base">
              <h6 class="text-base font-weight-medium mb-2">Account</h6>

              <p class="mb-1">
                {{ formData.username }}
              </p>
              <p class="mb-1">
                {{ formData.email }}
              </p>

              <VtDivider class="my-4" />

              <h6 class="text-base font-weight-medium mb-2">Personal Info</h6>

              <p class="mb-1">
                {{ formData.firstName }}
              </p>
              <p class="mb-1">
                {{ formData.lastName }}
              </p>
              <p class="mb-1">
                {{ formData.country }}
              </p>
              <p class="mb-1">
                {{ formData.language }}
              </p>

              <VtDivider class="my-4" />

              <h6 class="text-base font-weight-medium mb-2">Address</h6>

              <p class="mb-1">
                {{ formData.address }}
              </p>
              <p class="mb-1">
                {{ formData.landmark }}
              </p>
              <p class="mb-1">
                {{ formData.pincode }}
              </p>
              <p class="mb-1">
                {{ formData.city }}
              </p>

              <VtDivider class="my-4" />

              <h6 class="text-base font-weight-medium mb-2">Social Links</h6>

              <p class="mb-1">
                {{ formData.twitter }}
              </p>
              <p class="mb-1">
                {{ formData.facebook }}
              </p>
              <p class="mb-1">
                {{ formData.googlePlus }}
              </p>
              <p class="mb-1">
                {{ formData.linkedIn }}
              </p>
            </div>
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

          <VtBtn v-if="iconsSteps.length - 1 === currentStep" color="success" @click="onSubmit">
            submit
          </VtBtn>

          <VtBtn v-else @click="currentStep++">
            Next

            <VtIcon icon="tabler-arrow-right" end class="flip-in-rtl" />
          </VtBtn>
        </div>
      </VtForm>
    </VtCardText>
  </VtCard>
</template>
