<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    :class="varianClass"
  >
    <Loader2 v-if="loading" :size="16" class="animate-spin" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { Loader2 } from '@lucide/vue'

const props = defineProps<{
  varian?: 'primary' | 'secondary' | 'danger' | 'ghost'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}>()

const varianClass = computed(() => {
  switch (props.varian) {
    case 'danger':
      return 'bg-danger text-white hover:bg-danger/90'
    case 'secondary':
      return 'border border-border bg-card text-text hover:bg-surface'
    case 'ghost':
      return 'text-muted hover:bg-surface hover:text-text'
    default:
      return 'bg-primary text-white hover:bg-primary-dark'
  }
})
</script>
