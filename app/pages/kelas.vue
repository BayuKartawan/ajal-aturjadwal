<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-text">Data Kelas</h2>
      <UiTombol @click="bukaFormTambah">
        <Plus :size="16" />
        <span class="hidden sm:inline">Tambah Kelas</span>
      </UiTombol>
    </div>

    <!-- Table Desktop -->
    <div class="hidden sm:block overflow-x-auto rounded-lg border border-border bg-card">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-border bg-surface">
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">No</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Nama Kelas</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Wali Kelas</th>
            <th class="px-4 py-2.5 text-right text-xs font-medium text-muted">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="daftarKelas.length === 0">
            <td colspan="4" class="px-4 py-8 text-center text-sm text-muted">Belum ada data kelas</td>
          </tr>
          <tr v-for="(kelas, i) in daftarKelas" :key="kelas.id" class="border-b border-border last:border-0">
            <td class="px-4 py-2.5 text-muted">{{ i + 1 }}</td>
            <td class="px-4 py-2.5 font-medium">{{ kelas.nama_kelas }}</td>
            <td class="px-4 py-2.5">{{ namaGuru(kelas.wali_kelas_id) }}</td>
            <td class="px-4 py-2.5 text-right">
              <div class="flex items-center justify-end gap-1">
                <button class="p-1.5 text-muted hover:text-primary" @click="bukaFormEdit(kelas)">
                  <Pencil :size="14" />
                </button>
                <button class="p-1.5 text-muted hover:text-danger" @click="konfirmasiHapus(kelas)">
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
      <div v-if="daftarKelas.length === 0" class="rounded-lg border border-border bg-card p-6 text-center text-sm text-muted">
        Belum ada data kelas
      </div>
      <div v-for="kelas in daftarKelas" :key="kelas.id" class="rounded-lg border border-border bg-card p-3">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-text">Kelas {{ kelas.nama_kelas }}</p>
            <p class="text-xs text-muted mt-0.5">Wali: {{ namaGuru(kelas.wali_kelas_id) }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 mt-2 pt-2 border-t border-border">
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-primary" @click="bukaFormEdit(kelas)">
            <Pencil :size="12" /> Edit
          </button>
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-danger" @click="konfirmasiHapus(kelas)">
            <Trash2 :size="12" /> Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Form -->
    <UiModal :tampil="modalTampil" :judul="isEdit ? 'Edit Kelas' : 'Tambah Kelas'" @tutup="modalTampil = false">
      <form @submit.prevent="simpan" class="space-y-3">
        <UiInputField v-model="form.nama_kelas" label="Nama Kelas" placeholder="Contoh: I, II, III-A" wajib />
        <UiInputField v-model="form.wali_kelas_id" label="Wali Kelas" tipe="select">
          <option v-for="guru in daftarGuru" :key="guru.id" :value="guru.id">{{ guru.nama }}</option>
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
import { Plus, Pencil, Trash2 } from '@lucide/vue'
import type { Kelas, Guru } from '~/utils/penjadwalan'

const store = useStore()
const { daftarKelas, daftarGuru } = store

const modalTampil = ref(false)
const isEdit = ref(false)
const menyimpan = ref(false)
const notif = reactive({ tampil: false, pesan: '', tipe: 'sukses' as 'sukses' | 'error' })

const formDefault = { id: '', nama_kelas: '', wali_kelas_id: '' }
const form = reactive({ ...formDefault })

onMounted(() => {
  store.loadKelas()
})

function namaGuru(id: string) {
  const guru = daftarGuru.value.find(g => g.id === id)
  return guru ? guru.nama : '—'
}

function bukaFormTambah() {
  Object.assign(form, formDefault)
  // Set default wali kelas if any guru exists
  if (daftarGuru.value.length > 0) {
    form.wali_kelas_id = daftarGuru.value[0].id
  }
  isEdit.value = false
  modalTampil.value = true
}

function bukaFormEdit(kelas: Kelas) {
  Object.assign(form, kelas)
  isEdit.value = true
  modalTampil.value = true
}

async function simpan() {
  if (!form.nama_kelas.trim()) {
    notif.pesan = 'Nama kelas wajib diisi'
    notif.tipe = 'error'
    notif.tampil = true
    return
  }

  menyimpan.value = true
  try {
    if (isEdit.value) {
      await store.mutate('kelas', 'update', { ...form })
      notif.pesan = 'Data kelas berhasil diupdate'
    } else {
      await store.mutate('kelas', 'create', { ...form })
      notif.pesan = 'Kelas berhasil ditambahkan'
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

async function konfirmasiHapus(kelas: Kelas) {
  if (confirm(`Hapus kelas "${kelas.nama_kelas}"?`)) {
    try {
      await store.mutate('kelas', 'delete', kelas)
      notif.pesan = 'Kelas berhasil dihapus'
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
