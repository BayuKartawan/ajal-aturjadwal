<template>
  <div>
    <!-- Controls (hidden on print) -->
    <div class="no-print mb-4 space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-semibold text-text">Cetak Jadwal</h2>
        <div class="flex gap-2">
          <UiTombol varian="secondary" @click="exportXlsx">
            <FileSpreadsheet :size="16" />
            XLSX
          </UiTombol>
          <UiTombol @click="cetakHalaman">
            <Printer :size="16" />
            Cetak
          </UiTombol>
        </div>
      </div>

      <!-- Settings -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-lg border border-border bg-card p-3">
        <UiInputField v-model="namaMadrasah" label="Nama Madrasah" placeholder="MI ..." />
        <UiInputField v-model="tahunAjaran" label="Tahun Ajaran" placeholder="2025/2026" />
        <UiInputField v-model="kepalaMadrasah" label="Kepala Madrasah" placeholder="Nama Kepsek" />
      </div>

      <div v-if="!hasilJadwal" class="rounded-lg border border-accent/30 bg-accent-light p-4 text-sm text-amber-700">
        Belum ada jadwal. Silakan <NuxtLink to="/jadwal" class="underline font-medium">generate jadwal</NuxtLink> terlebih dahulu.
      </div>
    </div>

    <!-- Print Content -->
    <div v-if="hasilJadwal" ref="printArea">
      <div v-for="(kelas, ki) in daftarKelas" :key="kelas.id" :class="{ 'print-page-break': ki > 0 }">
        <!-- Header Cetak -->
        <div class="print-only text-center mb-4">
          <h2 class="text-base font-semibold">{{ namaMadrasah || 'Madrasah Ibtidaiyah' }}</h2>
          <p class="text-xs text-muted">Tahun Ajaran {{ tahunAjaran || '____/____' }}</p>
        </div>

        <div class="mb-4">
          <h3 class="text-sm font-semibold text-text mb-1">
            Jadwal Pelajaran — Kelas {{ kelas.nama_kelas }}
          </h3>
          <p class="text-xs text-muted">Wali Kelas: {{ namaWali(kelas.wali_kelas_id) }}</p>
        </div>

        <!-- Tabel Jadwal -->
        <div class="overflow-x-auto rounded-lg border border-border bg-card mb-6">
          <table class="w-full text-xs">
            <thead>
              <tr class="border-b border-border bg-surface">
                <th class="px-2 py-2 text-center font-medium text-muted w-10">Jam</th>
                <th class="px-2 py-2 text-center font-medium text-muted w-16">Waktu</th>
                <th v-for="(hari, h) in HARI" :key="h" class="px-2 py-2 text-center font-medium text-muted">
                  {{ hari }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="jam in JAM_PER_HARI" :key="jam" class="border-b border-border last:border-0">
                <td class="px-2 py-1.5 text-center text-muted font-medium">{{ jam }}</td>
                <td class="px-2 py-1.5 text-center text-muted text-[10px]">{{ waktuJP(jam) }}</td>
                <td v-for="(hari, h) in HARI" :key="h" class="px-1 py-1.5 text-center">
                  <template v-if="getSlotKelas(kelas.id, h, jam - 1)">
                    <p class="font-medium text-text text-[11px]">{{ getSlotKelas(kelas.id, h, jam - 1)?.mapel_kode }}</p>
                    <p class="text-muted text-[10px]">{{ getSlotKelas(kelas.id, h, jam - 1)?.guru_nama }}</p>
                  </template>
                  <span v-else class="text-muted">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Footer TTD (print only) -->
        <div class="print-only flex justify-between mt-8 text-xs">
          <div class="text-center">
            <p>Mengetahui,</p>
            <p>Kepala Madrasah</p>
            <div class="h-16"></div>
            <p class="font-medium border-b border-black pb-1">{{ kepalaMadrasah || '____________________' }}</p>
          </div>
          <div class="text-center">
            <p>&nbsp;</p>
            <p>Wali Kelas {{ kelas.nama_kelas }}</p>
            <div class="h-16"></div>
            <p class="font-medium border-b border-black pb-1">{{ namaWali(kelas.wali_kelas_id) || '____________________' }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Printer, FileSpreadsheet } from '@lucide/vue'
import type { Guru, Kelas, SlotJadwal } from '~/utils/penjadwalan'
import { HARI, JAM_PER_HARI } from '~/utils/penjadwalan'

const { hasilJadwal, getJadwalKelas } = useJadwal()

const store = useStore()
const { daftarKelas, daftarGuru } = store

const namaMadrasah = ref('MI')
const tahunAjaran = ref('2025/2026')
const kepalaMadrasah = ref('')

onMounted(() => {
  store.loadAll()
})

function namaWali(id: string) {
  return daftarGuru.value.find(g => g.id === id)?.nama || '—'
}

function getSlotKelas(kelasId: string, hari: number, jam: number): SlotJadwal | null {
  const grid = getJadwalKelas(kelasId)
  if (!grid) return null
  return grid[hari]?.[jam] || null
}

// Waktu JP (asumsi mulai 07:00, 1 JP = 35 menit, istirahat setelah JP 3 dan JP 6)
function waktuJP(jp: number): string {
  const mulai = 7 * 60 // 07:00
  let offset = (jp - 1) * 35
  if (jp > 3) offset += 15 // istirahat 1
  if (jp > 6) offset += 15 // istirahat 2

  const jamMulai = Math.floor((mulai + offset) / 60)
  const menitMulai = (mulai + offset) % 60
  const jamSelesai = Math.floor((mulai + offset + 35) / 60)
  const menitSelesai = (mulai + offset + 35) % 60

  return `${String(jamMulai).padStart(2, '0')}:${String(menitMulai).padStart(2, '0')}-${String(jamSelesai).padStart(2, '0')}:${String(menitSelesai).padStart(2, '0')}`
}

function cetakHalaman() {
  window.print()
}

async function exportXlsx() {
  if (!hasilJadwal.value) return

  const { utils, writeFile } = await import('xlsx')
  const wb = utils.book_new()

  for (const kelas of daftarKelas.value) {
    const grid = getJadwalKelas(kelas.id)
    if (!grid) continue

    const header = ['Jam', 'Waktu', ...HARI]
    const rows = [header]

    for (let jam = 0; jam < JAM_PER_HARI; jam++) {
      const row: string[] = [`${jam + 1}`, waktuJP(jam + 1)]
      for (let hari = 0; hari < HARI.length; hari++) {
        const slot = grid[hari]?.[jam]
        row.push(slot ? `${slot.mapel_kode}\n${slot.guru_nama}` : '')
      }
      rows.push(row)
    }

    const ws = utils.aoa_to_sheet(rows)
    ws['!cols'] = [{ wch: 5 }, { wch: 12 }, ...HARI.map(() => ({ wch: 20 }))]

    utils.book_append_sheet(wb, ws, `Kelas ${kelas.nama_kelas}`)
  }

  writeFile(wb, 'Jadwal_MI.xlsx')
}
</script>
