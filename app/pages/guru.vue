<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-text">Data Guru</h2>
      <UiTombol @click="bukaFormTambah">
        <Plus :size="16" />
        <span class="hidden sm:inline">Tambah Guru</span>
      </UiTombol>
    </div>

    <!-- Table Desktop -->
    <div class="hidden sm:block overflow-x-auto rounded-lg border border-border bg-card">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-border bg-surface">
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">No</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Nama</th>
            <th class="px-4 py-2.5 text-right text-xs font-medium text-muted">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="daftarGuru.length === 0">
            <td colspan="3" class="px-4 py-8 text-center text-sm text-muted">Belum ada data guru</td>
          </tr>
          <tr v-for="(guru, i) in daftarGuru" :key="guru.id" class="border-b border-border last:border-0">
            <td class="px-4 py-2.5 text-muted">{{ i + 1 }}</td>
            <td class="px-4 py-2.5 font-medium">{{ guru.nama }}</td>
            <td class="px-4 py-2.5 text-right">
              <div class="flex items-center justify-end gap-1">
                <button class="p-1.5 text-muted hover:text-primary" @click="bukaFormEdit(guru)">
                  <Pencil :size="14" />
                </button>
                <button class="p-1.5 text-muted hover:text-danger" @click="konfirmasiHapus(guru)">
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
      <div v-if="daftarGuru.length === 0" class="rounded-lg border border-border bg-card p-6 text-center text-sm text-muted">
        Belum ada data guru
      </div>
      <div v-for="guru in daftarGuru" :key="guru.id" class="rounded-lg border border-border bg-card p-3">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-text">{{ guru.nama }}</p>
          </div>
        </div>
        <div class="flex items-center gap-2 mt-2 pt-2 border-t border-border">
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-primary" @click="bukaFormEdit(guru)">
            <Pencil :size="12" /> Edit
          </button>
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-danger" @click="konfirmasiHapus(guru)">
            <Trash2 :size="12" /> Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Form -->
    <UiModal :tampil="modalTampil" :judul="isEdit ? 'Edit Guru' : 'Tambah Guru'" @tutup="modalTampil = false">
      <form @submit.prevent="simpan" class="space-y-3">
        <UiInputField v-model="form.nama" label="Nama Lengkap" placeholder="Nama guru" wajib />
      </form>
      <template #footer>
        <UiTombol varian="secondary" @click="modalTampil = false">Batal</UiTombol>
        <UiTombol :loading="menyimpan" @click="simpan">Simpan</UiTombol>
      </template>
    </UiModal>

    <!-- Notifikasi -->
    <UiNotifikasi :tampil="notif.tampil" :pesan="notif.pesan" :tipe="notif.tipe" @tutup="notif.tampil = false" />
  </div>
</template>

<script setup lang="ts">
import { Plus, Pencil, Trash2 } from '@lucide/vue'
import type { Guru } from '~/utils/penjadwalan'

const store = useStore()
const { daftarGuru } = store

const modalTampil = ref(false)
const isEdit = ref(false)
const menyimpan = ref(false)
const notif = reactive({ tampil: false, pesan: '', tipe: 'sukses' as 'sukses' | 'error' })

const formDefault = { id: '', nama: '' }
const form = reactive({ ...formDefault })

onMounted(() => {
  store.loadGuru()
})

function bukaFormTambah() {
  Object.assign(form, formDefault)
  isEdit.value = false
  modalTampil.value = true
}

function bukaFormEdit(guru: Guru) {
  Object.assign(form, guru)
  isEdit.value = true
  modalTampil.value = true
}

async function simpan() {
  if (!form.nama.trim()) {
    notif.pesan = 'Nama guru wajib diisi'
    notif.tipe = 'error'
    notif.tampil = true
    return
  }

  menyimpan.value = true
  try {
    if (isEdit.value) {
      await store.mutate('guru', 'update', { ...form })
      notif.pesan = 'Data guru berhasil diupdate'
    } else {
      await store.mutate('guru', 'create', { ...form })
      notif.pesan = 'Guru berhasil ditambahkan'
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

async function konfirmasiHapus(guru: Guru) {
  if (confirm(`Hapus guru "${guru.nama}"?`)) {
    try {
      await store.mutate('guru', 'delete', guru)
      notif.pesan = 'Guru berhasil dihapus'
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
