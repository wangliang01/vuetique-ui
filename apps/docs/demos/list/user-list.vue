<script setup>
import {
  VtAvatar,
  VtBadge,
  VtBtn,
  VtDivider,
  VtList,
  VtListItem,
  VtListItemSubtitle,
  VtListItemTitle
} from '@vuetique/ui'
import avatar1 from '@images/avatars/avatar-1.png'
import avatar2 from '@images/avatars/avatar-2.png'
import avatar3 from '@images/avatars/avatar-3.png'
import avatar4 from '@images/avatars/avatar-4.png'

const users = [
  {
    avatar: avatar1,
    name: 'Caroline Black',
    status: 'Online',
    lastVisited: '13 minutes ago'
  },
  {
    avatar: avatar2,
    name: 'Alfred Copeland',
    status: 'Away',
    lastVisited: '11 minutes ago'
  },
  {
    avatar: avatar3,
    name: 'Celia Schneider',
    status: 'Offline',
    lastVisited: '9 minutes ago'
  },
  {
    avatar: avatar4,
    name: 'Max Rogan',
    status: 'In Meeting',
    lastVisited: '28 minutes ago'
  }
]

const resolveStatusColor = {
  Online: 'success',
  Away: 'warning',
  Offline: 'secondary',
  'In Meeting': 'error'
}
</script>

<template>
  <VtList lines="two" class="border">
    <template v-for="(user, index) of users" :key="user.name">
      <VtListItem>
        <template #prepend>
          <VtAvatar :image="user.avatar" />
        </template>
        <VtListItemTitle>
          {{ user.name }}
        </VtListItemTitle>
        <VtListItemSubtitle class="mt-1">
          <VtBadge
            dot
            location="start center"
            :offset-x="2"
            :color="resolveStatusColor[user.status]"
            class="me-3"
          >
            <span class="ms-4">{{ user.status }}</span>
          </VtBadge>

          <span class="text-xs text-disabled">{{ user.lastVisited }}</span>
        </VtListItemSubtitle>

        <template #append>
          <VtBtn size="small"> Add </VtBtn>
        </template>
      </VtListItem>
      <VtDivider v-if="index !== users.length - 1" />
    </template>
  </VtList>
</template>
