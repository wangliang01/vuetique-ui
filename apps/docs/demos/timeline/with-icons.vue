<script setup>
import {
  VtAvatar,
  VtCard,
  VtCardItem,
  VtCardText,
  VtCardTitle,
  VtChip,
  VtIcon,
  VtImg,
  VtList,
  VtListItem,
  VtListItemSubtitle,
  VtListItemTitle,
  VtProgressLinear,
  VtRating,
  VtTimeline,
  VtTimelineItem
} from '@vuetique/ui'

import avatar8 from '@images/avatars/avatar-8.png'
import xls from '@images/icons/file/xls.png'
import pdf from '@images/icons/project-icons/pdf.png'
import aviato from '@images/logos/aviato.png'
import bitbank from '@images/logos/bitbank.png'
import zipcar from '@images/logos/zipcar.png'
import TimelineRectangle1 from '@images/pages/TimelineRectangle1.png'
import TimelineRectangle2 from '@images/pages/TimelineRectangle2.png'
import TimelineRectangle3 from '@images/pages/TimelineRectangle3.png'
import TimelineRectangle4 from '@images/pages/TimelineRectangle4.png'

const albumImages = [TimelineRectangle1, TimelineRectangle2, TimelineRectangle3, TimelineRectangle4]

const earnings = [
  {
    avatar: zipcar,
    title: 'Zipcar',
    subtitle: 'Vuejs, React & HTML',
    amount: '$24,895.65',
    progress: 'primary'
  },
  {
    avatar: bitbank,
    title: 'Bitbank',
    subtitle: 'Sketch, Figma & XD',
    amount: '$8,6500.20',
    progress: 'info'
  },
  {
    avatar: aviato,
    title: 'Aviato',
    subtitle: 'HTML & Anguler',
    amount: '$1,2450.80',
    progress: 'secondary'
  }
]
</script>

<template>
  <div class="my-6">
    <div>
      <h5 class="text-h5">Timeline with icons</h5>
    </div>
    <VtTimeline
      align="start"
      line-inset="19"
      truncate-line="start"
      justify="center"
      :density="'default'"
      class="mt-4"
    >
      <!-- SECTION Timeline Item: Document -->
      <VtTimelineItem fill-dot size="small">
        <template #opposite>
          <span class="app-timeline-meta"> 2 month's ago </span>
        </template>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VtAvatar size="32" color="error" variant="tonal">
              <VtIcon icon="tabler-file" size="20" />
            </VtAvatar>
          </div>
        </template>
        <!-- 👉 Header -->
        <VtCard class="mb-10 mt-n4">
          <VtCardItem class="pb-4">
            <VtCardTitle>You've uploaded doc pdf to the Pixinvent project</VtCardTitle>
          </VtCardItem>
          <VtCardText>
            <!-- 👉 Content -->
            <p class="app-timeline-text mb-3">
              he process of recording the key project details and producing the documents that are
              required to implement it successfully. Simply put, it's an umbrella term which
              includes all the documents created over the course of the project.
            </p>
            <div class="d-inline-flex align-items-center timeline-chip">
              <img :src="pdf" height="20" class="me-2" alt="img" />
              <span class="app-timeline-text font-weight-medium"> documentation.pdf </span>
            </div>
          </VtCardText>
        </VtCard>
      </VtTimelineItem>
      <!-- !SECTION -->
      <!-- SECTION Timeline Item: Image Album -->
      <VtTimelineItem fill-dot size="small">
        <template #opposite>
          <span class="app-timeline-meta"> 24 day's ago </span>
        </template>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VtAvatar size="32" color="success" variant="tonal">
              <VtIcon size="20" icon="tabler-photo" />
            </VtAvatar>
          </div>
        </template>
        <VtCard class="mb-10 mt-n4">
          <VtCardItem class="pb-4">
            <VtCardTitle>Heather added 4 images to the Team album</VtCardTitle>
          </VtCardItem>
          <VtCardText>
            <p class="mb-3">
              In the Select Image for Project dialog box, choose one of the following: Under the
              Upload New Image section
            </p>
            <div class="d-flex gap-4 flex-wrap">
              <template v-for="(img, i) in albumImages" :key="i">
                <VtImg :src="img" />
              </template>
            </div>
          </VtCardText>
        </VtCard>
      </VtTimelineItem>
      <!-- !SECTION -->
      <!-- SECTION Timeline Item: Review -->
      <VtTimelineItem fill-dot size="small">
        <template #opposite>
          <span class="app-timeline-meta"> 6 day's ago </span>
        </template>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VtAvatar size="32" color="warning" variant="tonal">
              <VtIcon size="20" icon="tabler-star" />
            </VtAvatar>
          </div>
        </template>
        <VtCard class="mb-10 mt-n4">
          <VtCardItem class="pb-4">
            <VtCardTitle> Loretta write a review on Pixinvent </VtCardTitle>
          </VtCardItem>
          <VtCardText>
            <div>
              <div class="d-flex align-center mb-3">
                <VtAvatar size="38" class="me-4" :image="avatar8" />
                <div>
                  <h6 class="text-h6">Loretta Moore</h6>
                  <div class="text-body-2">CTO of Airbnb</div>
                </div>
              </div>
              <div class="d-flex align-center justify-space-between flex-wrap mb-3">
                <VtRating :model-value="5" color="warning" class="timeline-rating" />
                <VtChip color="success" size="small" label>
                  <template #prepend>
                    <VtAvatar :image="avatar8" size="16" />
                  </template>
                  VERIFIED BUYER
                </VtChip>
              </div>
              <div class="text-body-1">
                I wish I could select more than one main reason for rating this. I love how they
                constantly work on to make the template better. I am so thankful for this. Also, in
                the past, they had responded well to my tickets. Thank you for this great theme, for
                such an amazing support, for the better updates. I wish I could rate this for so
                many times. I highly recommend this template!
              </div>
            </div>
          </VtCardText>
        </VtCard>
      </VtTimelineItem>
      <!-- !SECTION -->
      <!-- SECTION Timeline Item: Earning Report -->
      <VtTimelineItem fill-dot size="small">
        <template #opposite>
          <span class="app-timeline-meta"> 2 day's ago </span>
        </template>
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VtAvatar size="32" color="info" variant="tonal">
              <VtIcon size="20" icon="tabler-chart-pie" />
            </VtAvatar>
          </div>
        </template>
        <VtCard class="mb-10 mt-n4">
          <VtCardItem class="pb-4">
            <VtCardTitle>Julia stiles shared an earnings report</VtCardTitle>
          </VtCardItem>
          <VtCardText>
            <div class="mb-3">
              <div class="d-flex align-center">
                <h4 class="text-h4">$24,895</h4>
                <span class="text-success d-flex">
                  <VtIcon size="24" icon="tabler-caret-up-filled" />
                  <div class="align-self-center text-body-2 font-weight-medium text-success">
                    10%
                  </div>
                </span>
              </div>
              <div class="text-body-2">Compared to $84,325 last year</div>
            </div>
            <VtList class="card-list">
              <VtListItem v-for="earning in earnings" :key="earning.title">
                <template #prepend>
                  <VtAvatar rounded :image="earning.avatar" />
                </template>
                <VtListItemTitle>
                  <div class="text-body-1 font-weight-medium text-high-emphasis">
                    {{ earning.title }}
                  </div>
                </VtListItemTitle>
                <VtListItemSubtitle>
                  <div class="text-body-2">
                    {{ earning.subtitle }}
                  </div>
                </VtListItemSubtitle>
                <template #append>
                  <div>
                    <h6 class="text-h6 mb-2">
                      {{ earning.amount }}
                    </h6>
                    <VtProgressLinear :color="earning.progress" model-value="80" height="4" />
                  </div>
                </template>
              </VtListItem>
            </VtList>
          </VtCardText>
        </VtCard>
      </VtTimelineItem>
      <!-- !SECTION -->
      <!-- SECTION Timeline Item: Progress Report -->
      <VtTimelineItem fill-dot size="small">
        <template #icon>
          <div class="v-timeline-avatar-wrapper rounded-circle">
            <VtAvatar size="32" color="primary" variant="tonal">
              <VtIcon size="18" icon="tabler-folder" />
            </VtAvatar>
          </div>
        </template>
        <template #opposite>
          <span class="app-timeline-meta"> 2 day's ago </span>
        </template>
        <VtCard class="mb-10 mt-n4">
          <VtCardItem class="pb-4">
            <VtCardTitle>josh johnson shared Nuxt js project progress report</VtCardTitle>
          </VtCardItem>
          <VtCardText>
            <p class="mb-3">
              The structure and process are defined in the project organization considering the
              attainment of the corporate objectives and therefore also project objectives. The
              components of the project process are
            </p>
            <div class="d-inline-flex align-items-center timeline-chip mb-3">
              <img :src="xls" height="20" class="me-2" alt="img" />
              <span class="app-timeline-text font-weight-medium"> progress-report.xls </span>
            </div>
            <div class="d-flex gap-2 align-center">
              <div class="flex-grow-1">
                <VtProgressLinear :model-value="34" color="primary" />
              </div>
              <div class="text-body-2 font-weight-medium">34%</div>
            </div>
          </VtCardText>
        </VtCard>
      </VtTimelineItem>
      <!-- !SECTION -->
    </VtTimeline>
  </div>
</template>

<style lang="scss">
.v-timeline-avatar-wrapper {
  background-color: rgb(var(--vx-theme-surface));
}

/* 默认主题原样式（.v-rating__item .v-btn--icon）改写到 VtRating：按钮 28px、星标 28px */
.timeline-rating {
  --vt-rating-item-size: 28px;

  .vt-icon {
    font-size: 28px !important;
    inline-size: 28px !important;
    block-size: 28px !important;
  }
}
</style>
