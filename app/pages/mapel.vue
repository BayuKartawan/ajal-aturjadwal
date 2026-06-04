<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-text">Mata Pelajaran</h2>
      <div class="flex gap-2">
        <UiTombol varian="secondary" @click="isiDefault" v-if="daftarMapel.length === 0">
          <BookOpen :size="16" />
          <span class="hidden sm:inline">Isi Kurikulum MI</span>
        </UiTombol>
        <UiTombol @click="bukaFormTambah">
          <Plus :size="16" />
          <span class="hidden sm:inline">Tambah</span>
        </UiTombol>
      </div>
    </div>

    <!-- Table -->
    <div class="hidden sm:block overflow-x-auto rounded-lg border border-border bg-card">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-border bg-surface">
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">No</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Kode</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Nama Mapel</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Kelompok</th>
            <th class="px-4 py-2.5 text-right text-xs font-medium text-muted">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="daftarMapel.length === 0">
            <td colspan="5" class="px-4 py-8 text-center text-sm text-muted">Belum ada data mapel</td>
          </tr>
          <tr v-for="(mapel, i) in daftarMapel" :key="mapel.id" class="border-b border-border last:border-0">
            <td class="px-4 py-2.5 text-muted">{{ i + 1 }}</td>
            <td class="px-4 py-2.5">
              <span class="inline-block rounded px-1.5 py-0.5 text-xs font-medium bg-surface">{{ mapel.kode }}</span>
            </td>
            <td class="px-4 py-2.5 font-medium">{{ mapel.nama }}</td>
            <td class="px-4 py-2.5">
              <span class="text-xs rounded-full px-2 py-0.5"
                :class="kelompokClass(mapel.kelompok)"
              >
                {{ mapel.kelompok }}
              </span>
            </td>
            <td class="px-4 py-2.5 text-right">
              <div class="flex items-center justify-end gap-1">
                <button class="p-1.5 text-muted hover:text-primary" @click="bukaFormEdit(mapel)">
                  <Pencil :size="14" />
                </button>
                <button class="p-1.5 text-muted hover:text-danger" @click="konfirmasiHapus(mapel)">
                  <Trash2 :size="14" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Cards Mobile -->
    <div class="sm:hidden space-y-2">
      <div v-if="daftarMapel.length === 0" class="rounded-lg border border-border bg-card p-6 text-center text-sm text-muted">
        Belum ada mapel. Klik "Isi Kurikulum MI" untuk mengisi otomatis.
      </div>
      <div v-for="mapel in daftarMapel" :key="mapel.id" class="rounded-lg border border-border bg-card p-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="inline-block rounded px-1.5 py-0.5 text-xs font-medium bg-surface">{{ mapel.kode }}</span>
            <p class="text-sm font-medium text-text">{{ mapel.nama }}</p>
          </div>
          <span class="text-xs rounded-full px-2 py-0.5" :class="kelompokClass(mapel.kelompok)">
            {{ mapel.kelompok }}
          </span>
        </div>
        <div class="flex items-center gap-2 mt-2 pt-2 border-t border-border">
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-primary" @click="bukaFormEdit(mapel)">
            <Pencil :size="12" /> Edit
          </button>
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-danger" @click="konfirmasiHapus(mapel)">
            <Trash2 :size="12" /> Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Form -->
    <UiModal :tampil="modalTampil" :judul="isEdit ? 'Edit Mapel' : 'Tambah Mapel'" @tutup="modalTampil = false">
      <form @submit.prevent="simpan" class="space-y-3">
        <UiInputField v-model="form.kode" label="Kode" placeholder="MTK, BIN, dll" wajib />
        <UiInputField v-model="form.nama" label="Nama Mapel" placeholder="Matematika" wajib />
        <UiInputField v-model="form.kelompok" label="Kelompok" tipe="select">
          <option value="PAI">PAI</option>
          <option value="Umum">Umum</option>
          <option value="Bahasa">Bahasa</option>
          <option value="Mulok">Mulok</option>
        </UiInputField>
      </form>
      <template #footer>
        <UiTombol varian="secondary" @click="modalTampil = false">Batal</UiTombol>
        <UiTombol :loading="menyimpan" @click="simpan">Simpan</UiTombol>
      </template>
    </UiModal>

    <UiNotifikasi :tampil="notif.tampil" :pesan="notif.pesan" :tipe="notif.tipe" @tutup="notif.tampil = false" />
  </div>
</template>

<script setup lang="ts">
import { Plus, Pencil, Trash2, BookOpen } from '@lucide/vue'
import type { Mapel } from '~/utils/penjadwalan'

const store = useStore()
const { daftarMapel } = store

const modalTampil = ref(false)
const isEdit = ref(false)
const menyimpan = ref(false)
const notif = reactive({ tampil: false, pesan: '', tipe: 'sukses' as 'sukses' | 'error' })

const formDefault = { id: '', kode: '', nama: '', kelompok: 'Umum' }
const form = reactive({ ...formDefault })

onMounted(() => {
  store.loadMapel()
})

function kelompokClass(kelompok: string) {
  switch (kelompok) {
    case 'PAI': return 'bg-primary-light text-primary'
    case 'Bahasa': return 'bg-blue-50 text-blue-700'
    case 'Mulok': return 'bg-accent-light text-amber-700'
    default: return 'bg-surface text-muted'
  }
}

// Isi otomatis kurikulum MI (KMA 450/2024)
async function isiDefault() {
  const kurikulum: Omit<Mapel, 'id'>[] = [
    { kode: 'QRH', nama: "Al-Qur'an Hadis", kelompok: 'PAI' },
    { kode: 'AKD', nama: 'Akidah Akhlak', kelompok: 'PAI' },
    { kode: 'FIQ', nama: 'Fikih', kelompok: 'PAI' },
    { kode: 'SKI', nama: 'Sejarah Kebudayaan Islam', kelompok: 'PAI' },
    { kode: 'BAR', nama: 'Bahasa Arab', kelompok: 'Bahasa' },
    { kode: 'BIN', nama: 'Bahasa Indonesia', kelompok: 'Bahasa' },
    { kode: 'BIG', nama: 'Bahasa Inggris', kelompok: 'Bahasa' },
    { kode: 'MTK', nama: 'Matematika', kelompok: 'Umum' },
    { kode: 'IPA', nama: 'IPAS', kelompok: 'Umum' },
    { kode: 'PKN', nama: 'Pendidikan Pancasila', kelompok: 'Umum' },
    { kode: 'PJK', nama: 'PJOK', kelompok: 'Umum' },
    { kode: 'SBD', nama: 'Seni Budaya', kelompok: 'Umum' },
    { kode: 'MLK', nama: 'Muatan Lokal', kelompok: 'Mulok' },
  ]

  menyimpan.value = true
  try {
    for (const m of kurikulum) {
      await store.mutate('mapel', 'create', m)
    }
    notif.pesan = 'Kurikulum MI (KMA 450/2024) berhasil diisi'
    notif.tipe = 'sukses'
    notif.tampil = true
  } catch (err: any) {
    notif.pesan = 'Gagal mengisi kurikulum: ' + (err.message || err)
    notif.tipe = 'error'
    notif.tampil = true
  } finally {
    menyimpan.value = false
    setTimeout(() => { notif.tampil = false }, 3000)
  }
}

function bukaFormTambah() {
  Object.assign(form, formDefault)
  isEdit.value = false
  modalTampil.value = true
}

function bukaFormEdit(mapel: Mapel) {
  Object.assign(form, mapel)
  isEdit.value = true
  modalTampil.value = true
}

async function simpan() {
  if (!form.kode.trim() || !form.nama.trim()) {
    notif.pesan = 'Kode dan nama mapel wajib diisi'
    notif.tipe = 'error'
    notif.tampil = true
    return
  }

  menyimpan.value = true
  try {
    if (isEdit.value) {
      await store.mutate('mapel', 'update', { ...form })
      notif.pesan = 'Mapel berhasil diupdate'
    } else {
      await store.mutate('mapel', 'create', { ...form })
      notif.pesan = 'Mapel berhasil ditambahkan'
    }

    notif.tipe = 'sukses'
    notif.tampil = true
    modalTampil.value = false
  } catch (err: any) {
    notif.pesan = 'Gagal menyimpan data: ' + (err.message || err)
    notif.tipe = 'error'
    notif.tampil = true
  } finally {
    menyimpan.value = false
    setTimeout(() => { notif.tampil = false }, 3000)
  }
}

async function konfirmasiHapus(mapel: Mapel) {
  if (confirm(`Hapus mapel "${mapel.nama}"?`)) {
    try {
      await store.mutate('mapel', 'delete', mapel)
      notif.pesan = 'Mapel berhasil dihapus'
      notif.tipe = 'sukses'
      notif.tampil = true
    } catch (err: any) {
      notif.pesan = 'Gagal menghapus data: ' + (err.message || err)
      notif.tipe = 'error'
      notif.tampil = true
    } finally {
      setTimeout(() => { notif.tampil = false }, 3000)
    }
  }
}
</script>
