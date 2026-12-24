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
const isCurrentStepValid = ref(true)
const refAccountForm = ref()
const refPersonalForm = ref()
const refSocialLinkForm = ref()
const refAddressForm = ref()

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

const addressForm = ref({
  address: '',
  landmark: '',
  city: '',
  pincode: ''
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

const validateAddressForm = () => {
  refAddressForm.value?.validate().then((valid) => {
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
      currentStep.value++
      isCurrentStepValid.value = true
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
        :items="iconsSteps"
        :is-active-step-valid="isCurrentStepValid"
        align="center"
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
                  placeholder="············"
                  label="Password"
                  :rules="[requiredValidator, passwordValidator]"
                  :type="isPasswordVisible ? 'text' : 'password'"
                  :append-inner-icon="isPasswordVisible ? 'tabler-eye-off' : 'tabler-eye'"
                  @click:append-inner="isPasswordVisible = !isPasswordVisible"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="accountForm.cPassword"
                  placeholder="············"
                  label="Confirm Password"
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
          <VtForm ref="refAddressForm" @submit.prevent="validateAddressForm">
            <VtRow>
              <VtCol cols="12">
                <h6 class="text-h6 font-weight-medium">Address</h6>
                <p class="mb-0">Enter Your Address.</p>
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="addressForm.address"
                  :rules="[requiredValidator]"
                  placeholder="98 Borough bridge Road, Birmingham"
                  label="Address"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="addressForm.landmark"
                  :rules="[requiredValidator]"
                  placeholder="Borough bridge"
                  label="Landmark"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="addressForm.pincode"
                  :rules="[requiredValidator]"
                  placeholder="658921"
                  label="Pincode"
                  type="number"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="addressForm.city"
                  :rules="[requiredValidator]"
                  placeholder="New York"
                  label="City"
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
                  placeholder="https://linkedin.com/abc"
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
          <div class="text-base">
            <h6 class="text-base font-weight-medium mb-2">Account</h6>

            <p class="mb-1">
              {{ accountForm.username }}
            </p>
            <p class="mb-1">
              {{ accountForm.email }}
            </p>

            <VtDivider class="my-4" />

            <h6 class="text-base font-weight-medium mb-2">Personal Info</h6>

            <p class="mb-1">
              {{ personalForm.firstName }}
            </p>
            <p class="mb-1">
              {{ personalForm.lastName }}
            </p>
            <p class="mb-1">
              {{ personalForm.country }}
            </p>
            <p class="mb-1">
              {{ personalForm.language }}
            </p>

            <VtDivider class="my-4" />

            <h6 class="text-base font-weight-medium mb-2">Address</h6>

            <p class="mb-1">
              {{ addressForm.address }}
            </p>
            <p class="mb-1">
              {{ addressForm.landmark }}
            </p>
            <p class="mb-1">
              {{ addressForm.pincode }}
            </p>
            <p class="mb-1">
              {{ addressForm.city }}
            </p>

            <VtDivider class="my-4" />

            <h6 class="text-base font-weight-medium mb-2">Social Links</h6>

            <p class="mb-1">
              {{ socialForm.twitter }}
            </p>
            <p class="mb-1">
              {{ socialForm.facebook }}
            </p>
            <p class="mb-1">
              {{ socialForm.googlePlus }}
            </p>
            <p class="mb-1">
              {{ socialForm.linkedIn }}
            </p>
          </div>
          <VtCol cols="12">
            <div class="d-flex flex-wrap gap-4 justify-space-between mt-8">
              <VtBtn
                color="secondary"
                variant="tonal"
                :disabled="currentStep === 0"
                @click="currentStep--"
              >
                <VtIcon icon="tabler-arrow-left" start class="flip-in-rtl" />
                Previous
              </VtBtn>

              <VtBtn color="success" @click="console.log('Form Submitted')"> submit </VtBtn>
            </div>
          </VtCol>
        </VtWindowItem>
      </VtWindow>
    </VtCardText>
  </VtCard>
</template>
