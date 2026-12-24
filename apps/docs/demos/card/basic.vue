<script setup>
import { ref } from 'vue'
import {
  VtAvatar,
  VtBtn,
  VtCard,
  VtCardActions,
  VtCardItem,
  VtCardSubtitle,
  VtCardText,
  VtCardTitle,
  VtCol,
  VtDivider,
  VtExpandTransition,
  VtIcon,
  VtImg,
  VtRating,
  VtRow,
  VtSpacer
} from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'
import eCommerce2 from '@images/eCommerce/2.png'
import pages1 from '@images/pages/1.png'
import pages2 from '@images/pages/2.png'
import pages3 from '@images/pages/3.png'
import pages5 from '@images/pages/5.jpg'
import pages6 from '@images/pages/6.jpg'

const avatars = [avatar1, avatar2, avatar3, avatar4]

const isCardDetailsVisible = ref(false)
</script>

<template>
  <VtRow>
    <!-- 👉 Influencing The Influencer -->
    <VtCol cols="12" sm="6" md="4">
      <VtCard>
        <VtImg :src="pages1" cover />

        <VtCardItem>
          <VtCardTitle>Influencing The Influencer</VtCardTitle>
        </VtCardItem>

        <VtCardText>
          Cancun is back, better than ever! Over a hundred Mexico resorts have reopened and the
          state tourism minister predicts Cancun will draw as many visitors in 2006 as it did two
          years ago.
        </VtCardText>
      </VtCard>
    </VtCol>

    <!-- 👉 Robert Meyer -->
    <VtCol cols="12" sm="6" md="4">
      <VtCard>
        <VtImg :src="pages2" />

        <VtCardText class="position-relative">
          <!-- User Avatar -->
          <VtAvatar size="75" class="avatar-center" :image="avatar1" />

          <!-- Title, Subtitle & Action Button -->
          <div class="d-flex justify-space-between flex-wrap pt-8">
            <div class="me-2 mb-2">
              <VtCardTitle class="pa-0"> Robert Meyer </VtCardTitle>
              <VtCardSubtitle class="text-caption pa-0"> London, UK </VtCardSubtitle>
            </div>
            <VtBtn>send request</VtBtn>
          </div>

          <!--  Mutual Friends -->
          <div class="d-flex justify-space-between align-center mt-8">
            <span class="font-weight-medium">18 mutual friends</span>

            <div class="v-avatar-group">
              <VtAvatar v-for="avatar in avatars" :key="avatar" :image="avatar" size="38" />
            </div>
          </div>
        </VtCardText>
      </VtCard>
    </VtCol>

    <!-- 👉 Popular Uses Of The Internet -->
    <VtCol cols="12" md="4" sm="6">
      <VtCard>
        <VtImg :src="pages3" />

        <VtCardItem>
          <VtCardTitle>Popular Uses Of The Internet</VtCardTitle>
        </VtCardItem>

        <VtCardText>
          Although cards can support multiple actions, UI controls, and an overflow menu.
        </VtCardText>

        <VtCardActions>
          <VtBtn @click="isCardDetailsVisible = !isCardDetailsVisible"> Details </VtBtn>

          <VtSpacer />

          <VtBtn icon size="small" @click="isCardDetailsVisible = !isCardDetailsVisible">
            <VtIcon :icon="isCardDetailsVisible ? 'tabler-chevron-up' : 'tabler-chevron-down'" />
          </VtBtn>
        </VtCardActions>

        <VtExpandTransition>
          <div v-show="isCardDetailsVisible">
            <VtDivider />
            <VtCardText>
              I'm a thing. But, like most politicians, he promised more than he could deliver. You
              won't have time for sleeping, soldier, not with all the bed making you'll be doing.
              Then we'll go with that data file! Hey, you add a one and two zeros to that or we
              walk! You're going to do his laundry? I've got to find a way to escape.
            </VtCardText>
          </div>
        </VtExpandTransition>
      </VtCard>
    </VtCol>

    <!-- 👉 Apple iPhone 11 Pro -->
    <VtCol sm="6" cols="12">
      <VtCard>
        <div class="d-flex justify-space-between flex-wrap flex-md-nowrap flex-column flex-md-row">
          <div class="ma-auto pa-5">
            <VtImg width="137" height="176" :src="eCommerce2" />
          </div>

          <VtDivider vertical />

          <div>
            <VtCardItem>
              <VtCardTitle>Apple iPhone 11 Pro</VtCardTitle>
            </VtCardItem>

            <VtCardText>
              Apple iPhone 11 Pro smartphone. Announced Sep 2019. Features 5.8″ display Apple A13
              Bionic
            </VtCardText>

            <VtCardText class="text-subtitle-1">
              <span>Price :</span> <span class="font-weight-medium">$899</span>
            </VtCardText>

            <VtCardActions class="justify-space-between">
              <VtBtn>
                <VtIcon icon="tabler-shopping-cart-plus" />
                <span class="ms-2">Add to cart</span>
              </VtBtn>

              <IconBtn color="secondary" icon="tabler-share" />
            </VtCardActions>
          </div>
        </div>
      </VtCard>
    </VtCol>

    <!-- 👉 Stump town Roasters. -->
    <VtCol sm="6" cols="12">
      <VtCard>
        <div class="d-flex flex-column-reverse flex-md-row">
          <div>
            <VtCardItem>
              <VtCardTitle>Stumptown Roasters</VtCardTitle>
            </VtCardItem>

            <VtCardText class="d-flex align-center flex-wrap text-body-1">
              <VtRating :model-value="5" readonly color="warning" class="me-3" density="compact" />
              <span>5 Star | 98 reviews</span>
            </VtCardText>

            <VtCardText>
              Before there was a United States of America, there were coffee houses, because how are
              you supposed to build.
            </VtCardText>

            <VtCardActions>
              <VtBtn>Location</VtBtn>
              <VtBtn>Reviews</VtBtn>
            </VtCardActions>
          </div>

          <div class="ma-auto pa-5">
            <VtImg :width="176" :src="pages5" class="rounded" />
          </div>
        </div>
      </VtCard>
    </VtCol>

    <!-- 👉 Apple Watch card -->
    <VtCol lg="4" sm="6" cols="12">
      <VtCard>
        <VtImg :src="pages6" />

        <VtCardItem>
          <VtCardTitle>Apple Watch</VtCardTitle>
        </VtCardItem>

        <VtCardText>
          <p class="font-weight-medium text-base">$249.40</p>

          <p class="mb-0">
            3.1GHz 6-core 10th-generation Intel Core i5 processor, Turbo Boost up to 4.5GHz
          </p>
        </VtCardText>

        <VtBtn block class="rounded-t-0"> Add to cart </VtBtn>
      </VtCard>
    </VtCol>

    <!-- 👉 Lifetime Membership -->
    <VtCol md="6" lg="8" cols="12">
      <VtCard>
        <VtRow no-gutters>
          <VtCol cols="12" sm="8" md="12" lg="7" order="2" order-lg="1">
            <VtCardItem>
              <VtCardTitle>Lifetime Membership</VtCardTitle>
            </VtCardItem>

            <VtCardText>
              Here, I focus on a range of items and features that we use in life without giving them
              a second thought such as Coca Cola, body muscles and holding ones own breath. Though,
              most of these notes are not fundamentally necessary, they are such that you can use
              them for a good laugh, at a drinks party or for picking up women or men.
            </VtCardText>

            <VtCardText>
              <VtDivider />
            </VtCardText>

            <VtCardText class="d-flex justify-center">
              <div class="me-auto pe-4">
                <p class="d-flex align-center mb-6">
                  <VtIcon color="primary" icon="tabler-lock-open" size="22" />
                  <span class="ms-3">Full Access</span>
                </p>

                <p class="d-flex align-center mb-0">
                  <VtIcon color="primary" icon="tabler-user" size="22" />
                  <span class="ms-3">15 Members</span>
                </p>
              </div>

              <VtDivider vertical inset />

              <div class="ms-auto ps-4">
                <p class="d-flex align-center mb-6">
                  <VtIcon color="primary" icon="tabler-star" size="22" />
                  <span class="ms-3">Access all Features</span>
                </p>

                <p class="d-flex align-center mb-0">
                  <VtIcon color="primary" icon="tabler-trending-up" size="22" />
                  <span class="ms-3">Lifetime Free Update</span>
                </p>
              </div>
            </VtCardText>
          </VtCol>

          <VtCol
            cols="12"
            sm="4"
            md="12"
            lg="5"
            order="1"
            order-lg="2"
            class="member-pricing-bg text-center"
          >
            <div
              class="membership-pricing d-flex flex-column align-center py-14 h-100 justify-center"
            >
              <p class="mb-5">
                <sub class="text-h5">$</sub>
                <sup class="text-h2 font-weight-medium">899</sup>
                <sub class="text-h5">USD</sub>
              </p>

              <p class="text-sm">
                5 Tips For Offshore <br />
                Software Development
              </p>

              <VtBtn class="mt-8"> Contact Now </VtBtn>
            </div>
          </VtCol>
        </VtRow>
      </VtCard>
    </VtCol>

    <!-- 👉 Influencing The Influencer -->
    <VtCol cols="12" lg="4" md="6">
      <VtCard title="Influencing The Influencer">
        <VtCardText>
          Computers have become ubiquitous in almost every facet of our lives. At work, desk jockeys
          spend hours in front of their desktops, while delivery people scan bar codes with
          handhelds and workers in the field stay in touch.
        </VtCardText>

        <VtCardText>
          If you're in the market for new desktops, notebooks, or PDAs, there are a myriad of
          choices.
        </VtCardText>

        <VtCardActions>
          <VtBtn>Read More</VtBtn>
        </VtCardActions>
      </VtCard>
    </VtCol>

    <!-- 👉 The Best Answers -->
    <VtCol cols="12" lg="4" md="6">
      <VtCard title="The Best Answers">
        <VtCardText class="d-flex align-center flex-wrap">
          <VtRating :model-value="5" readonly density="compact" class="me-3" />
          <span class="text-subtitle-2">5 Star | 98 reviews</span>
        </VtCardText>

        <VtCardText>
          If you are looking for a new way to promote your business that won't cost you more money,
          maybe printing is one of the options you won't resist.
        </VtCardText>

        <VtCardText>
          become fast, easy and simple. If you want your promotional material to be an eye-catching
        </VtCardText>

        <VtCardActions>
          <VtBtn>Location</VtBtn>
          <VtBtn>Reviews</VtBtn>
        </VtCardActions>
      </VtCard>
    </VtCol>

    <!-- 👉 Support -->
    <VtCol cols="12" md="6" lg="4">
      <VtCard class="text-center">
        <VtCardText class="d-flex flex-column justify-center align-center">
          <VtAvatar color="primary" variant="tonal" size="50" class="mb-4">
            <VtIcon size="2rem" icon="tabler-help" />
          </VtAvatar>

          <h6 class="text-h6">Support</h6>
        </VtCardText>

        <VtCardText>
          <p>
            According to us blisters are a very common thing and we come across them very often in
            our daily lives. It is a very common occurrence like cold or fever depending upon your
            lifestyle.
          </p>
        </VtCardText>

        <VtCardText class="justify-center">
          <VtBtn variant="elevated"> Contact Now </VtBtn>
        </VtCardText>
      </VtCard>
    </VtCol>
  </VtRow>
</template>

<style lang="scss" scoped>
.avatar-center {
  position: absolute;
  border: 3px solid var(--vt-color-surface);
  inset-block-start: -2rem;
  inset-inline-start: 1rem;
}

// membership pricing
.member-pricing-bg {
  position: relative;
  background-color: color-mix(in srgb, var(--vt-color-on-surface) 6%, transparent);
}

.membership-pricing {
  sup {
    inset-block-start: 9px;
  }
}

.vt-btn {
  transform: none;
}

.v-avatar-group :deep(.vt-avatar) {
  border: 2px solid var(--vt-color-surface);
}
</style>
