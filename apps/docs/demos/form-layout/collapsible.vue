<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCol,
  VtDivider,
  VtExpansionPanel,
  VtExpansionPanelText,
  VtExpansionPanelTitle,
  VtExpansionPanels,
  VtForm,
  VtIcon,
  VtLabel,
  VtRadio,
  VtRadioGroup,
  VtRow
} from '@vuetique/ui'
const stateList = [
  'Alabama',
  'Alaska',
  'Arizona',
  'Arkansas',
  'California',
  'Colorado',
  'Connecticut',
  'Delaware',
  'Florida',
  'Georgia',
  'Hawaii'
]

const radios = ref('home')
const deliveryOption = ref('standard')
const paymentMethod = ref('credit-debit-card')
const panel = ref(0)

const paymentMethods = [
  {
    radioValue: 'credit-debit-card',
    radioLabel: 'Credit/Debit/ATM Card',
    icon: 'tabler-credit-card'
  },
  {
    radioValue: 'cash-on-delivery',
    radioLabel: 'Cash On Delivery',
    icon: 'tabler-help'
  }
]
</script>

<template>
  <VtExpansionPanels v-model="panel">
    <!-- SECTION Delivery Address -->
    <VtExpansionPanel>
      <VtExpansionPanelTitle>Delivery Address</VtExpansionPanelTitle>

      <VtExpansionPanelText>
        <VtForm class="pt-4 pb-2" @submit.prevent="() => {}">
          <VtRow>
            <!-- 👉 Full Name -->
            <VtCol cols="12" md="6">
              <AppTextField label="Full Name" placeholder="John Doe" />
            </VtCol>
            <!-- 👉 Phone No -->
            <VtCol cols="12" md="6">
              <AppTextField label="Phone No" type="number" placeholder="+1 123 456 7890" />
            </VtCol>
            <!-- 👉 Address -->
            <VtCol cols="12">
              <AppTextarea
                label="Address"
                placeholder="1234 Main St, New York, NY 10001, USA"
                rows="3"
              />
            </VtCol>
            <!-- 👉 Pincode -->
            <VtCol cols="12" md="6">
              <AppTextField label="Pincode" placeholder="123456" type="number" />
            </VtCol>
            <!-- 👉 Landmark -->
            <VtCol cols="12" md="6">
              <AppTextField label="Landmark" placeholder="Near City Mall" />
            </VtCol>
            <!-- 👉 City -->
            <VtCol cols="12" md="6">
              <AppTextField label="City" placeholder="New York" />
            </VtCol>
            <!-- 👉 State -->
            <VtCol cols="12" md="6">
              <AppSelect :items="stateList" label="State" placeholder="Select State" />
            </VtCol>
            <!-- 👉 Address Type  -->
            <VtCol cols="12">
              <VtLabel class="mb-3"> Address Type </VtLabel>
              <VtRadioGroup v-model="radios" inline>
                <div>
                  <VtRadio label="Home (All day delivery)" value="home" class="me-3" />
                  <VtRadio label="Office (Delivery between 10 AM - 5 PM)" value="office" />
                </div>
              </VtRadioGroup>
            </VtCol>
          </VtRow>
        </VtForm>
      </VtExpansionPanelText>
    </VtExpansionPanel>
    <!-- !SECTION Delivery Address -->

    <!-- SECTION Delivery Options -->
    <VtExpansionPanel>
      <VtExpansionPanelTitle>Delivery Options</VtExpansionPanelTitle>

      <VtExpansionPanelText>
        <!-- 👉 Radio Group -->
        <VtRadioGroup v-model="deliveryOption" class="delivery-options pt-4 pb-2">
          <div
            class="delivery-option d-flex rounded-t"
            :class="deliveryOption === 'standard' ? 'active' : ''"
            @click="deliveryOption = 'standard'"
          >
            <VtRadio value="standard" class="mt-n4" />
            <div class="w-100">
              <div class="d-flex justify-space-between">
                <h6 class="text-base font-weight-medium">Standard 3-5 Days</h6>
                <h6 class="text-base font-weight-medium">Free</h6>
              </div>
              <span class="text-sm">Friday, 15 Nov - Monday, 18 Nov</span>
            </div>
          </div>
          <div
            class="delivery-option d-flex"
            :class="deliveryOption === 'express' ? 'active' : ''"
            @click="deliveryOption = 'express'"
          >
            <VtRadio class="mt-n4" value="express" />
            <div class="w-100">
              <div class="d-flex justify-space-between">
                <h5 class="text-base font-weight-medium">Express</h5>
                <h6 class="text-base font-weight-medium">$5.00</h6>
              </div>
              <span class="text-sm">Friday, 15 Nov - Sunday, 17 Nov</span>
            </div>
          </div>
          <div
            class="delivery-option d-flex rounded-b"
            :class="deliveryOption === 'overnight' ? 'active' : ''"
            @click="deliveryOption = 'overnight'"
          >
            <VtRadio class="mt-n4" value="overnight" />
            <div class="w-100">
              <div class="d-flex justify-space-between">
                <h6 class="text-base font-weight-medium">Overnight</h6>
                <h6 class="text-base font-weight-medium">$10.00</h6>
              </div>
              <span class="text-sm">Friday, 15 Nov - Saturday, 16 Nov</span>
            </div>
          </div>
        </VtRadioGroup>
      </VtExpansionPanelText>
    </VtExpansionPanel>
    <!-- !SECTION Delivery Options -->

    <!-- SECTION Payment Method -->
    <VtExpansionPanel>
      <VtExpansionPanelTitle>Payment Method</VtExpansionPanelTitle>

      <VtExpansionPanelText>
        <VtRow>
          <VtCol md="6" cols="12">
            <VtForm class="pt-4 pb-2">
              <!-- 👉 Payment Method -->
              <div>
                <VtRadioGroup v-model="paymentMethod" inline>
                  <div>
                    <VtRadio
                      v-for="payment in paymentMethods"
                      :key="payment.radioValue"
                      :value="payment.radioValue"
                      class="me-3"
                    >
                      <template #label>
                        <span class="me-1">{{ payment.radioLabel }}</span>
                        <VtIcon size="18" :icon="payment.icon" />
                      </template>
                    </VtRadio>
                  </div>
                </VtRadioGroup>
              </div>

              <VtRow v-if="paymentMethod === 'credit-debit-card'">
                <!-- 👉 Card Number -->
                <VtCol cols="12">
                  <AppTextField
                    label="Card Number"
                    type="number"
                    placeholder="1234 5678 9012 3456"
                  />
                </VtCol>

                <!-- 👉 Name -->
                <VtCol cols="12" md="6">
                  <AppTextField label="Name" placeholder="john doe" />
                </VtCol>

                <!-- 👉 Expire Date -->
                <VtCol cols="6" md="3">
                  <AppTextField label="Expiry Date" placeholder="MM/YY" />
                </VtCol>

                <!-- 👉 CVV Code -->
                <VtCol cols="6" md="3">
                  <AppTextField label="CVV Code" type="number" max="3" placeholder="123" />
                </VtCol>
              </VtRow>

              <VtRow v-else>
                <VtCol>
                  <div class="text-high-emphasis">
                    Cash on Delivery is a type of payment method where the recipient make payment
                    for the order at the time of delivery rather than in advance.
                  </div>
                </VtCol>
              </VtRow>
            </VtForm>
          </VtCol>
        </VtRow>

        <VtDivider class="my-5" />

        <!-- 👉 Place Order -->
        <div class="d-flex gap-4">
          <VtBtn>Place Order</VtBtn>
          <VtBtn color="secondary" variant="tonal"> Cancel </VtBtn>
        </div>
      </VtExpansionPanelText>
    </VtExpansionPanel>
    <!-- !SECTION Payment Method -->
  </VtExpansionPanels>
</template>

<style>
.delivery-options {
  cursor: pointer;

  .vt-radio-group__control {
    inline-size: 100%;
  }
}

.delivery-option {
  padding: 1rem;
  border: 1px solid rgba(var(--vx-border-color), var(--vx-border-opacity));

  &.active {
    border-color: rgb(var(--vx-theme-primary));
  }
}
</style>
