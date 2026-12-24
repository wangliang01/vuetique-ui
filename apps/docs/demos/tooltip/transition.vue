<script setup>
import { VtBtn, VtTooltip } from '@vuetique/ui'
</script>

<template>
  <div class="demo-space-x">
    <!-- Scale transition -->
    <VtBtn>
      scale transition
      <VtTooltip location="top" transition="scale-transition" activator="parent">
        <span>Scale Transition</span>
      </VtTooltip>
    </VtBtn>

    <!-- Scroll x transition -->
    <VtBtn>
      scroll X transition
      <VtTooltip location="top" activator="parent" transition="scroll-x-transition">
        <span>Scroll X Transition</span>
      </VtTooltip>
    </VtBtn>

    <!-- Scroll y transition -->
    <VtBtn>
      scroll y transition
      <VtTooltip location="top" activator="parent" transition="scroll-y-transition">
        <span>Scroll Y Transition</span>
      </VtTooltip>
    </VtBtn>
  </div>
</template>
