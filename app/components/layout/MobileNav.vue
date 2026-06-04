<template>
  <nav class="no-print fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-border bg-card py-1.5 md:hidden">
    <NuxtLink
      v-for="item in menuMobile"
      :key="item.path"
      :to="item.path"
      class="flex flex-col items-center gap-0.5 px-2 py-1 text-muted"
      active-class="!text-primary"
    >
      <component :is="item.icon" :size="20" :stroke-width="1.8" />
      <span class="text-[10px]">{{ item.label }}</span>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  MoreHorizontal
} from '@lucide/vue'

const menuMobile = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/guru', label: 'Guru', icon: Users },
  { path: '/jadwal', label: 'Jadwal', icon: CalendarDays },
  { path: '/jtm', label: 'JTM', icon: ClipboardList },
  { path: '/kelas', label: 'Lainnya', icon: MoreHorizontal },
]
</script>
