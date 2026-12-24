<script setup>
import {
  VtAvatar,
  VtCard,
  VtCardText,
  VtIcon,
  VtImg,
  VtTimeline,
  VtTimelineItem,
  VtTooltip
} from '@vuetique/ui'

import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import pdf from '@images/icons/project-icons/pdf.png'
</script>

<template>
  <VtCard title="Outlined Timeline">
    <VtCardText>
      <VtTimeline
        side="end"
        align="start"
        line-inset="8"
        truncate-line="start"
        density="compact"
        class="v-timeline--variant-outlined"
      >
        <!-- SECTION Timeline Item: Flight -->
        <VtTimelineItem dot-color="rgb(var(--vx-theme-surface))" size="x-small">
          <template #icon>
            <VtIcon icon="tabler-circle" color="primary" size="16" />
          </template>
          <!-- 👉 Header -->
          <div class="d-flex justify-space-between align-center gap-2 flex-wrap mb-2">
            <span class="app-timeline-title"> 12 Invoices have been paid </span>
            <span class="app-timeline-meta">12 min ago</span>
          </div>

          <!-- 👉 Content -->
          <div class="app-timeline-text mt-1">Invoices have been paid to the company</div>

          <div class="d-inline-flex align-center timeline-chip mt-2">
            <img :src="pdf" height="20" class="me-2" alt="img" />
            <span class="app-timeline-text font-weight-medium"> invoice.pdf </span>
          </div>
        </VtTimelineItem>
        <!-- !SECTION -->

        <!-- SECTION Timeline Item: Interview Schedule -->
        <VtTimelineItem size="x-small" dot-color="rgb(var(--vx-theme-surface))">
          <template #icon>
            <VtIcon icon="tabler-circle" color="success" size="16" />
          </template>
          <!-- 👉 Header -->
          <div class="d-flex justify-space-between align-center flex-wrap mb-2">
            <div class="app-timeline-title">Client Meeting</div>
            <span class="app-timeline-meta">45 min ago</span>
          </div>

          <div class="app-timeline-text mt-1">Project meeting with john @10:15am</div>

          <!-- 👉 Person -->
          <div class="d-flex justify-space-between align-center flex-wrap">
            <!-- 👉 Avatar & Personal Info -->
            <div class="d-flex align-center mt-2">
              <VtAvatar size="32" class="me-2" :image="avatar1" />
              <div class="d-flex flex-column">
                <p class="text-sm font-weight-medium text-medium-emphasis mb-0">
                  Lester McCarthy (Client)
                </p>
                <span class="text-sm">CEO of Pixinvent</span>
              </div>
            </div>
          </div>
        </VtTimelineItem>
        <!-- !SECTION -->

        <!-- SECTION Design Review -->
        <VtTimelineItem size="x-small" dot-color="rgb(var(--vx-theme-surface))">
          <template #icon>
            <VtIcon icon="tabler-circle" color="info" size="16" />
          </template>
          <!-- 👉 Header -->
          <div class="d-flex justify-space-between align-center flex-wrap mb-2">
            <span class="app-timeline-title"> Create a new project for client </span>
            <span class="app-timeline-meta">2 Day Ago</span>
          </div>

          <!-- 👉 Content -->
          <p class="app-timeline-text mt-1 mb-2">6 team members in a project</p>

          <div class="v-avatar-group demo-avatar-group">
            <VtAvatar :size="40">
              <VtImg :src="avatar1" />
              <VtTooltip activator="parent" location="top"> John Doe </VtTooltip>
            </VtAvatar>

            <VtAvatar :size="40">
              <VtImg :src="avatar2" />
              <VtTooltip activator="parent" location="top"> Jennie Obrien </VtTooltip>
            </VtAvatar>

            <VtAvatar :size="40">
              <VtImg :src="avatar3" />
              <VtTooltip activator="parent" location="top"> Peter Harper </VtTooltip>
            </VtAvatar>

            <VtAvatar :size="40" :color="isDark ? '#373b50' : '#eeedf0'"> +3 </VtAvatar>
          </div>
        </VtTimelineItem>
        <!-- !SECTION -->
      </VtTimeline>
    </VtCardText>
  </VtCard>
</template>
