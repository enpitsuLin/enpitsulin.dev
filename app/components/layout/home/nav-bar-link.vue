<script setup lang="ts">
import type { RouteMap } from 'vue-router'

const { href, match } = defineProps<{
  href: string
  match: (keyof RouteMap)[]
}>()
const route = useRoute()

const isActive = computed(() => {
  return match.some(match => route.matched.some(route => route.name === match))
})
</script>

<template>
  <NuxtLink
    :data-active="isActive"
    flex="~ items-center justify-center"
    h="full" w="full"
    un-text="data-[active=true]:zinc-200 dark:data-[active=true]:zinc-800 zinc-800 dark:zinc-200 op-70 data-[active=true]:op-100 hover:op-100"
    class="navbar-link relative transition-color "
    cursor-pointer px-3
    :to="href"
  >
    <div
      v-if="isActive"
      bg="zinc-800 dark:zinc-200"
      class="navbar-link-pill absolute inset-0 rounded-full shadow-md"
    />
    <span class="relative">
      <slot />
    </span>
  </NuxtLink>
</template>

<style scoped>
.navbar-link-pill {
  animation: navbar-pill-in 180ms cubic-bezier(0.2, 0, 0, 1);
}

@keyframes navbar-pill-in {
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .navbar-link-pill {
    animation: none;
  }
}
</style>
