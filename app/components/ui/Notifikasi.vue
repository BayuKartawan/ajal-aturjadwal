<template>
  <div
    v-if="tampil"
    class="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-md border px-4 py-3 text-sm"
    :class="notifClass"
  >
    <component :is="notifIcon" :size="16" />
    <span>{{ pesan }}</span>
    <button class="ml-2 opacity-60 hover:opacity-100" @click="$emit('tutup')">
      <X :size="14" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { CheckCircle, AlertCircle, Info, X } from '@lucide/vue'

const props = defineProps<{
  tampil: boolean
  pesan: string
  tipe?: 'sukses' | 'error' | 'info'
}>()

defineEmits(['tutup'])

const notifClass = computed(() => {
  switch (props.tipe) {
    case 'error': return 'bg-danger-light border-danger/20 text-danger'
    case 'info': return 'bg-accent-light border-accent/20 text-amber-700'
    default: return 'bg-primary-light border-primary/20 text-primary'
  }
})

const notifIcon = computed(() => {
  switch (props.tipe) {
    case 'error': return AlertCircle
    case 'info': return Info
    default: return CheckCircle
  }
})
</script>
