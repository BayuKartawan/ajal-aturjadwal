<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" :for="id" class="text-xs font-medium text-muted">
      {{ label }} <span v-if="wajib" class="text-danger">*</span>
    </label>

    <select
      v-if="tipe === 'select'"
      :id="id"
      :value="modelValue"
      class="h-9 rounded-md border border-border bg-card px-3 text-sm text-text outline-none focus:border-primary"
      @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option value="" disabled>{{ placeholder || 'Pilih...' }}</option>
      <slot />
    </select>

    <textarea
      v-else-if="tipe === 'textarea'"
      :id="id"
      :value="modelValue"
      :placeholder="placeholder"
      :rows="rows || 3"
      class="rounded-md border border-border bg-card px-3 py-2 text-sm text-text outline-none focus:border-primary resize-none"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />

    <input
      v-else
      :id="id"
      :type="tipe || 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      class="h-9 rounded-md border border-border bg-card px-3 text-sm text-text outline-none focus:border-primary"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />

    <p v-if="error" class="text-xs text-danger">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  id?: string
  label?: string
  modelValue?: string | number
  tipe?: 'text' | 'number' | 'email' | 'password' | 'select' | 'textarea'
  placeholder?: string
  wajib?: boolean
  error?: string
  rows?: number
}>()

defineEmits(['update:modelValue'])
</script>
