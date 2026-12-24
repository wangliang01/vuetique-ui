<script setup>
import {
  VtAvatar,
  VtCard,
  VtCardItem,
  VtCardText,
  VtCardTitle,
  VtCol,
  VtIcon,
  VtRow
} from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
import avatar4 from '@images/avatars/avatar-4.png'
import avatar8 from '@images/avatars/avatar-8.png'

const solidCardData = [
  {
    cardBg: '#16B1FF',
    title: 'Twitter Card',
    icon: 'tabler-brand-twitter',
    text: '"Turns out semicolon-less style is easier and safer in TS because most gotcha edge cases are type invalid as well."',
    avatarImg: avatar4,
    avatarName: 'Mary Vaughn',
    likes: '1.2k',
    share: '80'
  },
  {
    cardBg: '#3B5998',
    title: 'Facebook Card',
    icon: 'tabler-brand-facebook',
    text: "You've read about the importance of being courageous, rebellious and imaginative. These are all vital ingredients in an.",
    avatarImg: avatar1,
    avatarName: 'Eugene Clarke',
    likes: '3.2k',
    share: '49'
  },
  {
    cardBg: '#007BB6',
    title: 'LinkedIn Card',
    icon: 'tabler-brand-linkedin',
    text: 'With the Internet spreading like wildfire and reaching every part of our daily life, more and more traffic is directed.',
    avatarImg: avatar8,
    avatarName: 'Anne Burke1',
    likes: '1.2k',
    share: '80'
  }
]
</script>

<template>
  <VtRow>
    <VtCol v-for="data in solidCardData" :key="data.icon" cols="12" md="6" lg="4">
      <VtCard :color="data.cardBg">
        <VtCardItem>
          <template #prepend>
            <VtIcon size="1.9rem" color="white" :icon="data.icon" />
          </template>
          <VtCardTitle class="text-white">
            {{ data.title }}
          </VtCardTitle>
        </VtCardItem>

        <VtCardText>
          <p class="clamp-text text-white mb-0">
            {{ data.text }}
          </p>
        </VtCardText>

        <VtCardText class="d-flex justify-space-between align-center flex-wrap">
          <div class="text-no-wrap">
            <VtAvatar size="34" :image="data.avatarImg" />
            <span class="text-white ms-2">{{ data.avatarName }}</span>
          </div>

          <div class="d-flex align-center">
            <IconBtn icon="tabler-heart" color="white" class="me-1" />
            <span class="text-subtitle-2 text-white me-4">{{ data.likes }}</span>

            <IconBtn icon="tabler-share" color="white" class="me-1" />
            <span class="text-subtitle-2 text-white mt-1">{{ data.share }}</span>
          </div>
        </VtCardText>
      </VtCard>
    </VtCol>
  </VtRow>
</template>
