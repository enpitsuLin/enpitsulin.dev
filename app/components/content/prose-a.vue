<script setup lang="ts">
import type { AnchorHTMLAttributes } from 'vue'

defineOptions({
  inheritAttrs: false,
})

const attrs = useAttrs() as AnchorHTMLAttributes

function isExternalLink(url?: string) {
  return /^https?:\/\//.test(url ?? '')
}
</script>

<template>
  <template v-if="isExternalLink(attrs.href)">
    <span flex="inline items-center">
      <a
        :="attrs"
        target="_blank"
        rel="noopener noreferrer"
        decoration-none
        class="transition-property-[background-size] from-accent to-accent duration-250 hover:bg-[size:100%_2px]"
        bg="gradient-to-r no-repeat [position:left_bottom] [size:0_2px] "
      >
        <slot />
      </a>
      <i class="i-mingcute:arrow-right-up-line translate-y-2px op-70" inline-block />
    </span>
  </template>
  <template v-else>
    <NuxtLink :="attrs">
      <slot />
    </NuxtLink>
  </template>
</template>
