<template>
  <header class="no-print fixed top-0 left-0 right-0 z-40 flex h-14 items-center justify-between border-b border-border bg-card px-4">
    <!-- Left: hamburger + title -->
    <div class="flex items-center gap-3">
      <button
        class="flex h-8 w-8 items-center justify-center rounded-md text-muted hover:bg-primary-light hover:text-primary md:hidden"
        @click="$emit('toggle-sidebar')"
        aria-label="Toggle menu"
      >
        <Menu :size="20" :stroke-width="1.8" />
      </button>
      <h1 class="text-base font-semibold text-text md:hidden">Ajal</h1>
    </div>

    <!-- Right: page title (desktop) -->
    <div class="hidden md:block md:ml-60">
      <h1 class="text-base font-medium text-text">{{ judul }}</h1>
    </div>

    <div class="flex items-center gap-2">
      <span class="text-xs text-muted hidden sm:inline">Madrasah Ibtida'iyah</span>
    </div>
  </header>
</template>

<script setup lang="ts">
import { Menu } from '@lucide/vue'

defineProps<{ judul: string }>()
defineEmits(['toggle-sidebar'])
</script>
