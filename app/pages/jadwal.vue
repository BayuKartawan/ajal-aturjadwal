<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-text">Generate Jadwal</h2>
      <UiTombol @click="jalankanGenerate" :loading="sedangGenerate">
        <Zap :size="16" />
        Generate
      </UiTombol>
    </div>

    <!-- Prerequisites check -->
    <div v-if="!siap" class="rounded-lg border border-accent/30 bg-accent-light p-4 mb-4">
      <p class="text-sm font-medium text-amber-700 mb-2">Data belum lengkap:</p>
      <ul class="text-xs text-amber-700 space-y-1">
        <li v-if="!daftarGuru.length">• Belum ada data Guru</li>
        <li v-if="!daftarKelas.length">• Belum ada data Kelas</li>
        <li v-if="!daftarMapel.length">• Belum ada data Mapel</li>
        <li v-if="!daftarJTM.length">• Belum ada data JTM</li>
      </ul>
    </div>

    <!-- Hasil Generate -->
    <div v-if="hasilJadwal" class="space-y-4">
      <!-- Status -->
      <div class="rounded-lg border p-3" :class="hasilJadwal.berhasil ? 'border-primary/30 bg-primary-light' : 'border-danger/30 bg-danger-light'">
        <div class="flex items-center gap-2">
          <CheckCircle v-if="hasilJadwal.berhasil" :size="18" class="text-primary" />
          <AlertTriangle v-else :size="18" class="text-danger" />
          <span class="text-sm font-medium" :class="hasilJadwal.berhasil ? 'text-primary' : 'text-danger'">
            {{ hasilJadwal.berhasil ? 'Jadwal berhasil di-generate tanpa konflik!' : `${hasilJadwal.konflik.length} masalah ditemukan` }}
          </span>
        </div>
        <!-- Konflik list -->
        <ul v-if="hasilJadwal.konflik.length" class="mt-2 space-y-1">
          <li v-for="(k, i) in hasilJadwal.konflik" :key="i" class="text-xs text-danger">{{ k }}</li>
        </ul>
      </div>

      <!-- Statistik -->
      <div class="flex gap-3 text-xs text-muted">
        <span>Slot terisi: {{ hasilJadwal.statistik.totalSlotTerisi }}/{{ hasilJadwal.statistik.totalSlotTersedia }}</span>
        <span>Terisi: {{ hasilJadwal.statistik.persentase }}%</span>
      </div>

      <!-- View Toggle -->
      <div class="flex gap-2 border-b border-border">
        <button
          class="px-3 py-2 text-sm border-b-2 transition-colors"
          :class="viewMode === 'kelas' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted'"
          @click="viewMode = 'kelas'"
        >
          Per Kelas
        </button>
        <button
          class="px-3 py-2 text-sm border-b-2 transition-colors"
          :class="viewMode === 'guru' ? 'border-primary text-primary font-medium' : 'border-transparent text-muted'"
          @click="viewMode = 'guru'"
        >
          Per Guru
        </button>
      </div>

      <!-- Filter -->
      <div class="flex gap-2 items-center">
        <UiInputField
          v-if="viewMode === 'kelas'"
          v-model="filterKelas"
          tipe="select"
          placeholder="Pilih kelas"
        >
          <option v-for="kelas in daftarKelas" :key="kelas.id" :value="kelas.id">
            Kelas {{ kelas.nama_kelas }}
          </option>
        </UiInputField>

        <UiInputField
          v-if="viewMode === 'guru'"
          v-model="filterGuru"
          tipe="select"
          placeholder="Pilih guru"
        >
          <option v-for="guru in daftarGuru" :key="guru.id" :value="guru.id">
            {{ guru.nama }}
          </option>
        </UiInputField>
      </div>

      <!-- Tabel Jadwal -->
      <div v-if="gridJadwal" class="overflow-x-auto rounded-lg border border-border bg-card">
        <table class="w-full text-xs">
          <thead>
            <tr class="border-b border-border bg-surface">
              <th class="px-2 py-2 text-left font-medium text-muted w-12">Jam</th>
              <th v-for="(hari, h) in HARI" :key="h" class="px-2 py-2 text-center font-medium text-muted min-w-[100px]">
                {{ hari }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="jam in JAM_PER_HARI" :key="jam" class="border-b border-border last:border-0">
              <td class="px-2 py-2 text-center text-muted font-medium">{{ jam }}</td>
              <td v-for="(hari, h) in HARI" :key="h" class="px-1.5 py-1.5 text-center">
                <div v-if="getSlot(h, jam - 1)" class="rounded px-1.5 py-1 bg-primary-light">
                  <p class="font-medium text-primary text-[11px]">{{ getSlot(h, jam - 1)?.mapel_kode }}</p>
                  <p class="text-muted text-[10px] truncate">
                    {{ viewMode === 'kelas' ? getSlot(h, jam - 1)?.guru_nama : getSlot(h, jam - 1)?.kelas_nama }}
                  </p>
                </div>
                <span v-else class="text-muted">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Actions -->
      <div class="flex gap-2">
        <NuxtLink to="/cetak">
          <UiTombol varian="secondary">
            <Printer :size="16" />
            Cetak Jadwal
          </UiTombol>
        </NuxtLink>
        <UiTombol varian="secondary" @click="exportXlsx">
          <FileSpreadsheet :size="16" />
          Export XLSX
        </UiTombol>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Zap, CheckCircle, AlertTriangle, Printer, FileSpreadsheet } from '@lucide/vue'
import type { Guru, Kelas, Mapel, JTM, SlotJadwal } from '~/utils/penjadwalan'
import { HARI, JAM_PER_HARI } from '~/utils/penjadwalan'

const { hasilJadwal, sedangGenerate, generate, getJadwalKelas, getJadwalGuru } = useJadwal()

const store = useStore()
const { daftarGuru, daftarKelas, daftarMapel, daftarJTM } = store

const viewMode = ref<'kelas' | 'guru'>('kelas')
const filterKelas = ref('')
const filterGuru = ref('')

const siap = computed(() =>
  daftarGuru.value.length > 0 &&
  daftarKelas.value.length > 0 &&
  daftarMapel.value.length > 0 &&
  daftarJTM.value.length > 0
)

onMounted(async () => {
  await store.loadAll()
  // Auto-select first item
  if (daftarKelas.value.length) filterKelas.value = daftarKelas.value[0].id
  if (daftarGuru.value.length) filterGuru.value = daftarGuru.value[0].id
})

const gridJadwal = computed(() => {
  if (!hasilJadwal.value) return null
  if (viewMode.value === 'kelas' && filterKelas.value) {
    return getJadwalKelas(filterKelas.value)
  }
  if (viewMode.value === 'guru' && filterGuru.value) {
    return getJadwalGuru(filterGuru.value)
  }
  return null
})

function getSlot(hari: number, jam: number): SlotJadwal | null {
  if (!gridJadwal.value) return null
  return gridJadwal.value[hari]?.[jam] || null
}

function jalankanGenerate() {
  if (!siap.value) return
  generate(daftarJTM.value, daftarGuru.value, daftarKelas.value, daftarMapel.value)
}

async function exportXlsx() {
  if (!hasilJadwal.value) return

  const { utils, writeFile } = await import('xlsx')

  // Buat workbook dengan sheet per kelas
  const wb = utils.book_new()

  for (const kelas of daftarKelas.value) {
    const grid = getJadwalKelas(kelas.id)
    if (!grid) continue

    // Header row
    const header = ['Jam', ...HARI]
    const rows = [header]

    for (let jam = 0; jam < JAM_PER_HARI; jam++) {
      const row = [`Jam ${jam + 1}`]
      for (let hari = 0; hari < HARI.length; hari++) {
        const slot = grid[hari]?.[jam]
        if (slot) {
          row.push(`${slot.mapel_kode} - ${slot.guru_nama}`)
        } else {
          row.push('')
        }
      }
      rows.push(row)
    }

    const ws = utils.aoa_to_sheet(rows)

    // Set column widths
    ws['!cols'] = [
      { wch: 8 },
      ...HARI.map(() => ({ wch: 22 }))
    ]

    utils.book_append_sheet(wb, ws, `Kelas ${kelas.nama_kelas}`)
  }

  writeFile(wb, 'Jadwal_MI.xlsx')
}
</script>
