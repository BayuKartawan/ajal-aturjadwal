<template>
  <div class="min-h-screen bg-surface">
    <LayoutAppHeader :judul="judulHalaman" @toggle-sidebar="sidebarBuka = !sidebarBuka" />
    <LayoutAppSidebar :buka="sidebarBuka" @tutup="sidebarBuka = false" />

    <!-- Overlay mobile -->
    <div
      v-if="sidebarBuka"
      class="fixed inset-0 z-20 bg-black/20 md:hidden"
      @click="sidebarBuka = false"
    />

    <!-- Main content -->
    <main class="pt-14 pb-16 md:pb-4 md:pl-56">
      <div class="mx-auto max-w-5xl p-4">
        <NuxtPage />
      </div>
    </main>

    <LayoutMobileNav />
  </div>
</template>

<script setup lang="ts">
const sidebarBuka = ref(false)
const route = useRoute()

const judulMap: Record<string, string> = {
  '/': 'Dashboard',
  '/guru': 'Data Guru',
  '/kelas': 'Data Kelas',
  '/mapel': 'Mata Pelajaran',
  '/jtm': 'Jadwal Tugas Mengajar',
  '/jadwal': 'Generate Jadwal',
  '/cetak': 'Cetak Jadwal',
}

const judulHalaman = computed(() => judulMap[route.path] || 'Ajal')

// Tutup sidebar saat pindah halaman di mobile
watch(() => route.path, () => {
  sidebarBuka.value = false
})

useHead({
  title: 'Ajal — Atur Jadwal MI',
  meta: [
    { name: 'description', content: 'Aplikasi penjadwalan otomatis Madrasah Ibtidaiyah' }
  ]
})
</script>
