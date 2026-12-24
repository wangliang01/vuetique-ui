<script setup>
import { ref } from 'vue'
import {
  VtBtn,
  VtCard,
  VtCardText,
  VtCardTitle,
  VtCheckbox,
  VtCol,
  VtDivider,
  VtForm,
  VtList,
  VtListItem,
  VtRadio,
  VtRadioGroup,
  VtRow,
  VtSpacer
} from '@vuetique/ui'
const radioContent = [
  {
    title: 'Standard',
    desc: 'Delivery in 3-5 days.',
    value: 'standard',
    icon: {
      icon: 'tabler-briefcase-2',
      size: '32'
    }
  },
  {
    title: 'Express',
    desc: 'Delivery within 2 days.',
    value: 'express',
    icon: {
      icon: 'tabler-rocket',
      size: '32'
    }
  },
  {
    title: 'Overnight',
    desc: 'Delivery within a days.',
    value: 'overnight',
    icon: {
      icon: 'tabler-crown',
      size: '32'
    }
  }
]

const promoCodeList = [
  {
    code: 'TAKEITALL',
    desc: 'Apply this code to get 15% discount on orders above 20$.'
  },
  {
    code: 'FESTIVE10',
    desc: 'Apply this code to get 10% discount on all orders.'
  },
  {
    code: 'MYSTERYDEAL',
    desc: 'Apply this code to get discount between 10% - 50%.'
  }
]

const formData = ref({
  fullName: '',
  email: '',
  contactNumber: null,
  altContactNumber: null,
  address: '',
  pincode: null,
  Landmark: '',
  city: '',
  state: null,
  defaultAddress: false,
  addressType: 'home',
  deliveryType: 'overnight',
  promoCode: '',
  paymentMethod: 'card',
  cardNumber: null,
  cardName: '',
  cardExDate: '',
  cardCvv: ''
})
</script>

<template>
  <VtCard class="overflow-visible">
    <div class="w-100 sticky-header overflow-hidden rounded-t">
      <div class="d-flex align-center gap-4 flex-wrap bg-custom-background pa-6">
        <VtCardTitle>Sticky Action Bar</VtCardTitle>
        <VtSpacer />
        <div>
          <VtBtn variant="tonal" class="me-4"> Back </VtBtn>
          <VtBtn>Place Order</VtBtn>
        </div>
      </div>
    </div>

    <VtCardText>
      <VtRow>
        <VtCol md="8" cols="12" class="mx-auto">
          <VtForm>
            <h5 class="text-h5 mb-6">1. Delivery Address</h5>
            <VtRow>
              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.fullName"
                  label="Full Name"
                  placeholder="John Doe"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.email"
                  label="Email"
                  placeholder="john.doe"
                  suffix="@example.com"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.contactNumber"
                  label="Contact Number"
                  placeholder="658 123 4567"
                  type="number"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.altContactNumber"
                  label="Alternate Number"
                  placeholder="658 123 4567"
                  type="number"
                />
              </VtCol>

              <VtCol cols="12">
                <AppTextarea
                  v-model="formData.address"
                  label="Address"
                  placeholder="1456, Mall Road"
                  rows="2"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.pincode"
                  label="Pincode"
                  placeholder="658468"
                  type="number"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField
                  v-model="formData.Landmark"
                  label="Landmark"
                  placeholder="Nr. Wall Street"
                />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField v-model="formData.city" label="City" placeholder="Jackson" />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppSelect
                  v-model="formData.state"
                  label="State"
                  placeholder="Select State"
                  :items="[
                    'Alabama',
                    'Alaska',
                    'Arizona',
                    'Arkansas',
                    'California',
                    'Colorado',
                    'Connecticut',
                    'Delaware',
                    'Florida'
                  ]"
                />
              </VtCol>

              <VtCol cols="12">
                <VtCheckbox
                  v-model="formData.defaultAddress"
                  label="Use this as default delivery address"
                />
              </VtCol>

              <VtCol cols="12">
                <p class="text-high-emphasis text-base mb-1">Address Type</p>
                <VtRadioGroup v-model="formData.addressType" inline>
                  <VtRadio label="Home (All day delivery)" value="home" class="me-3" />
                  <VtRadio label="Office (Delivery between 10 AM - 5 PM)" value="work" />
                </VtRadioGroup>
              </VtCol>
            </VtRow>

            <VtDivider class="my-6" />

            <h5 class="text-h5 mb-6">2. Delivery Type</h5>

            <CustomRadiosWithIcon
              v-model:selected-radio="formData.deliveryType"
              :radio-content="radioContent"
              :grid-column="{ sm: '4', cols: '12' }"
            />

            <VtDivider class="my-6" />

            <h5 class="text-h5 my-6">3. Apply Promo code</h5>

            <div class="d-flex align-center gap-4">
              <AppTextField v-model="formData.promoCode" placeholder="TAKEITALL" />
              <VtBtn>Apply</VtBtn>
            </div>

            <div class="d-flex align-center gap-2 my-4">
              <VtDivider style="border-style: dashed" />
              <span>OR</span>
              <VtDivider style="border-style: dashed" />
            </div>

            <VtList class="border rounded py-0" lines="two">
              <VtListItem
                v-for="(item, index) in promoCodeList"
                :key="item.code"
                :title="item.code"
                :subtitle="item.desc"
                :class="index !== 0 ? 'border-t' : ''"
              >
                <template #append>
                  <VtBtn variant="tonal" class="ms-4"> Apply </VtBtn>
                </template>
              </VtListItem>
            </VtList>

            <VtDivider class="my-6" />

            <h5 class="text-h5 mb-6">4. Payment Method</h5>

            <VtRadioGroup v-model="formData.paymentMethod" inline class="mb-4">
              <VtRadio value="card" label="Credit/Debit/ATM Card" class="me-3" />
              <VtRadio value="cash-on-delivery" label="Cash On Delivery" />
            </VtRadioGroup>

            <VtRow v-show="formData.paymentMethod === 'card'">
              <VtCol cols="12">
                <AppTextField label="Card Number" placeholder="1356 3215 6548 7898" />
              </VtCol>

              <VtCol cols="12" md="6">
                <AppTextField label="Name" placeholder="John Doe" />
              </VtCol>

              <VtCol cols="6" md="3">
                <AppTextField label="Exp. Date" placeholder="MM/YY" />
              </VtCol>
              <VtCol cols="6" md="3">
                <AppTextField label="CVV Code" placeholder="654" />
              </VtCol>
            </VtRow>

            <div v-show="formData.paymentMethod === 'cash-on-delivery'">
              <p>
                Cash on delivery is a mode of payment where you make the payment after the
                goods/services are received.
              </p>
              <p>
                You can pay cash or make the payment via debit/credit card directly to the delivery
                person.
              </p>
            </div>
          </VtForm>
        </VtCol>
      </VtRow>
    </VtCardText>
  </VtCard>
</template>

<style scoped>
.sticky-header {
  position: sticky;
  z-index: 9;
  transition: all 0.3s ease-in-out;
}

.layout-nav-type-vertical {
  &.layout-navbar-sticky {
    .sticky-header {
      inset-block: 4.3rem 0;
    }
  }

  &.layout-navbar-static {
    .sticky-header {
      inset-block: 0;
    }
  }
}

.layout-nav-type-horizontal {
  &.layout-navbar-static {
    .sticky-header {
      inset-block: 0;
    }
  }

  &.layout-navbar-sticky {
    .sticky-header {
      inset-block: 6.75rem 0;
    }
  }
}
</style>
