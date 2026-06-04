<template>
  <div>
    <h2 class="text-lg font-semibold text-text mb-4">Dashboard</h2>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div v-for="stat in stats" :key="stat.label" class="rounded-lg border border-border bg-card p-4">
        <div class="flex items-center gap-3">
          <div class="flex h-9 w-9 items-center justify-center rounded-md" :class="stat.bgColor">
            <component :is="stat.icon" :size="18" :class="stat.textColor" :stroke-width="1.8" />
          </div>
          <div>
            <p class="text-xl font-semibold text-text">{{ stat.nilai }}</p>
            <p class="text-xs text-muted">{{ stat.label }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Status Jadwal -->
    <div class="mt-6 rounded-lg border border-border bg-card p-4">
      <h3 class="text-sm font-semibold text-text mb-3">Status Jadwal</h3>

      <div v-if="hasilJadwal" class="space-y-3">
        <div class="flex items-center gap-2">
          <CheckCircle v-if="hasilJadwal.berhasil" :size="16" class="text-primary" />
          <AlertCircle v-else :size="16" class="text-danger" />
          <span class="text-sm" :class="hasilJadwal.berhasil ? 'text-primary' : 'text-danger'">
            {{ hasilJadwal.berhasil ? 'Jadwal berhasil tanpa konflik' : `${hasilJadwal.konflik.length} konflik ditemukan` }}
          </span>
        </div>

        <div class="flex gap-4 text-xs text-muted">
          <span>Slot terisi: {{ hasilJadwal.statistik.totalSlotTerisi }}</span>
          <span>Persentase: {{ hasilJadwal.statistik.persentase }}%</span>
        </div>

        <!-- Progress bar -->
        <div class="h-2 w-full rounded-full bg-surface">
          <div
            class="h-2 rounded-full bg-primary"
            :style="{ width: hasilJadwal.statistik.persentase + '%' }"
          />
        </div>
      </div>

      <div v-else class="text-sm text-muted">
        <p>Belum ada jadwal yang di-generate.</p>
        <NuxtLink to="/jadwal" class="text-primary hover:underline mt-1 inline-block">
          Generate sekarang →
        </NuxtLink>
      </div>
    </div>

    <!-- Quick Links -->
    <div class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <NuxtLink
        v-for="link in quickLinks"
        :key="link.path"
        :to="link.path"
        class="flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/30"
      >
        <component :is="link.icon" :size="20" class="text-primary" :stroke-width="1.8" />
        <div>
          <p class="text-sm font-medium text-text">{{ link.title }}</p>
          <p class="text-xs text-muted">{{ link.desc }}</p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Users, School, BookOpen, ClipboardList,
  CalendarDays, Printer, CheckCircle, AlertCircle
} from '@lucide/vue'

const { hasilJadwal } = useJadwal()

const store = useStore()
const { daftarGuru, daftarKelas, daftarMapel, daftarJTM } = store

onMounted(() => {
  store.loadAll()
})

const stats = computed(() => [
  { label: 'Guru', nilai: daftarGuru.value.length, icon: Users, bgColor: 'bg-primary-light', textColor: 'text-primary' },
  { label: 'Kelas', nilai: daftarKelas.value.length, icon: School, bgColor: 'bg-accent-light', textColor: 'text-amber-600' },
  { label: 'Mapel', nilai: daftarMapel.value.length, icon: BookOpen, bgColor: 'bg-primary-light', textColor: 'text-primary' },
  { label: 'JTM', nilai: daftarJTM.value.length, icon: ClipboardList, bgColor: 'bg-accent-light', textColor: 'text-amber-600' },
])

const quickLinks = [
  { path: '/guru', title: 'Kelola Guru', desc: 'Tambah & edit data guru', icon: Users },
  { path: '/kelas', title: 'Kelola Kelas', desc: 'Atur kelas & wali kelas', icon: School },
  { path: '/jtm', title: 'Atur JTM', desc: 'Assign guru ke mapel & kelas', icon: ClipboardList },
  { path: '/jadwal', title: 'Generate Jadwal', desc: 'Buat jadwal otomatis', icon: CalendarDays },
]
</script>
