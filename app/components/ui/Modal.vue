<template>
  <Teleport to="body">
    <div
      v-if="tampil"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      @click.self="$emit('tutup')"
    >
      <!-- Overlay -->
      <div class="absolute inset-0 bg-black/30" />

      <!-- Modal content -->
      <div class="relative w-full bg-card rounded-lg border border-border overflow-hidden" :class="ukuranClass">
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 class="text-sm font-semibold text-text">{{ judul }}</h3>
          <button
            class="flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-surface"
            @click="$emit('tutup')"
          >
            <X :size="16" />
          </button>
        </div>

        <!-- Body -->
        <div class="p-4 max-h-[70vh] overflow-y-auto">
          <slot />
        </div>

        <!-- Footer -->
        <div v-if="$slots.footer" class="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { X } from '@lucide/vue'

const props = defineProps<{
  tampil: boolean
  judul: string
  ukuran?: 'sm' | 'md' | 'lg'
}>()

defineEmits(['tutup'])

const ukuranClass = computed(() => {
  switch (props.ukuran) {
    case 'sm': return 'max-w-sm'
    case 'lg': return 'max-w-2xl'
    default: return 'max-w-md'
  }
})
</script>
