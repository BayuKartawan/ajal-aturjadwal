<template>
  <aside
    class="no-print fixed left-0 top-0 z-30 h-full w-56 border-r border-border bg-card pt-14 transition-transform duration-200 max-md:-translate-x-full"
    :class="{ 'max-md:translate-x-0': buka }"
  >
    <!-- Logo -->
    <div class="flex items-center gap-2 px-4 py-4 border-b border-border">
      <div class="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-white text-sm font-semibold">
        A
      </div>
      <span class="text-base font-semibold text-primary">Ajal</span>
    </div>

    <!-- Menu -->
    <nav class="flex flex-col gap-0.5 p-2 mt-1">
      <NuxtLink
        v-for="item in menu"
        :key="item.path"
        :to="item.path"
        class="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-primary-light hover:text-primary"
        active-class="!bg-primary-light !text-primary font-medium"
        @click="$emit('tutup')"
      >
        <component :is="item.icon" :size="18" :stroke-width="1.8" />
        <span>{{ item.label }}</span>
      </NuxtLink>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import {
  LayoutDashboard,
  Users,
  School,
  BookOpen,
  ClipboardList,
  CalendarDays,
  Printer
} from '@lucide/vue'

defineProps<{ buka: boolean }>()
defineEmits(['tutup'])

const menu = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/guru', label: 'Guru', icon: Users },
  { path: '/kelas', label: 'Kelas', icon: School },
  { path: '/mapel', label: 'Mata Pelajaran', icon: BookOpen },
  { path: '/jtm', label: 'JTM', icon: ClipboardList },
  { path: '/jadwal', label: 'Jadwal', icon: CalendarDays },
  { path: '/cetak', label: 'Cetak', icon: Printer },
]
</script>
