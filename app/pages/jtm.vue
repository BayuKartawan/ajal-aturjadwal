<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-semibold text-text">Jadwal Tugas Mengajar</h2>
      <UiTombol @click="bukaFormTambah">
        <Plus :size="16" />
        <span class="hidden sm:inline">Tambah JTM</span>
      </UiTombol>
    </div>

    <!-- Info -->
    <div v-if="!daftarGuru.length || !daftarKelas.length || !daftarMapel.length"
      class="rounded-lg border border-accent/30 bg-accent-light p-3 mb-4"
    >
      <p class="text-xs text-amber-700">
        Pastikan data Guru, Kelas, dan Mapel sudah diisi sebelum membuat JTM.
      </p>
    </div>

    <!-- Table Desktop -->
    <div class="hidden sm:block overflow-x-auto rounded-lg border border-border bg-card">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-border bg-surface">
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">No</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Guru</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Mapel</th>
            <th class="px-4 py-2.5 text-left text-xs font-medium text-muted">Kelas</th>
            <th class="px-4 py-2.5 text-center text-xs font-medium text-muted">JP/Minggu</th>
            <th class="px-4 py-2.5 text-right text-xs font-medium text-muted">Aksi</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="daftarJTM.length === 0">
            <td colspan="6" class="px-4 py-8 text-center text-sm text-muted">Belum ada JTM</td>
          </tr>
          <tr v-for="(jtm, i) in daftarJTM" :key="jtm.id" class="border-b border-border last:border-0">
            <td class="px-4 py-2.5 text-muted">{{ i + 1 }}</td>
            <td class="px-4 py-2.5 font-medium">{{ namaGuru(jtm.guru_id) }}</td>
            <td class="px-4 py-2.5">{{ namaMapel(jtm.mapel_id) }}</td>
            <td class="px-4 py-2.5">{{ namaKelas(jtm.kelas_id) }}</td>
            <td class="px-4 py-2.5 text-center">
              <span class="inline-block rounded-full bg-primary-light text-primary px-2 py-0.5 text-xs font-medium">
                {{ jtm.jam_per_minggu }} JP
              </span>
            </td>
            <td class="px-4 py-2.5 text-right">
              <div class="flex items-center justify-end gap-1">
                <button class="p-1.5 text-muted hover:text-primary" @click="bukaFormEdit(jtm)">
                  <Pencil :size="14" />
                </button>
                <button class="p-1.5 text-muted hover:text-danger" @click="konfirmasiHapus(jtm)">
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
      <div v-if="daftarJTM.length === 0" class="rounded-lg border border-border bg-card p-6 text-center text-sm text-muted">
        Belum ada JTM
      </div>
      <div v-for="jtm in daftarJTM" :key="jtm.id" class="rounded-lg border border-border bg-card p-3">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-text">{{ namaGuru(jtm.guru_id) }}</p>
            <p class="text-xs text-muted mt-0.5">{{ namaMapel(jtm.mapel_id) }} · Kelas {{ namaKelas(jtm.kelas_id) }}</p>
          </div>
          <span class="text-xs rounded-full bg-primary-light text-primary px-2 py-0.5 font-medium">
            {{ jtm.jam_per_minggu }} JP
          </span>
        </div>
        <div class="flex items-center gap-2 mt-2 pt-2 border-t border-border">
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-primary" @click="bukaFormEdit(jtm)">
            <Pencil :size="12" /> Edit
          </button>
          <button class="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs text-muted hover:text-danger" @click="konfirmasiHapus(jtm)">
            <Trash2 :size="12" /> Hapus
          </button>
        </div>
      </div>
    </div>

    <!-- Ringkasan -->
    <div v-if="daftarJTM.length > 0" class="mt-4 rounded-lg border border-border bg-card p-3">
      <p class="text-xs text-muted">
        Total: <span class="font-medium text-text">{{ daftarJTM.length }}</span> JTM ·
        <span class="font-medium text-text">{{ totalJP }}</span> JP/minggu
      </p>
    </div>

    <!-- Modal Form -->
    <UiModal :tampil="modalTampil" :judul="isEdit ? 'Edit JTM' : 'Tambah JTM'" @tutup="modalTampil = false">
      <form @submit.prevent="simpan" class="space-y-3">
        <UiInputField v-model="form.guru_id" label="Guru" tipe="select" wajib>
          <option v-for="guru in daftarGuru" :key="guru.id" :value="guru.id">{{ guru.nama }}</option>
        </UiInputField>
        <UiInputField v-model="form.mapel_id" label="Mata Pelajaran" tipe="select" wajib>
          <option v-for="mapel in daftarMapel" :key="mapel.id" :value="mapel.id">{{ mapel.kode }} — {{ mapel.nama }}</option>
        </UiInputField>
        <UiInputField v-model="form.kelas_id" label="Kelas" tipe="select" wajib>
          <option v-for="kelas in daftarKelas" :key="kelas.id" :value="kelas.id">{{ kelas.nama_kelas }}</option>
        </UiInputField>
        <UiInputField v-model="form.jam_per_minggu" label="Jam Pelajaran per Minggu" tipe="number" placeholder="2" wajib />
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
import type { JTM, Guru, Kelas, Mapel } from '~/utils/penjadwalan'

const store = useStore()
const { daftarJTM, daftarGuru, daftarKelas, daftarMapel } = store

const modalTampil = ref(false)
const isEdit = ref(false)
const menyimpan = ref(false)
const notif = reactive({ tampil: false, pesan: '', tipe: 'sukses' as 'sukses' | 'error' })

const formDefault = { id: '', guru_id: '', mapel_id: '', kelas_id: '', jam_per_minggu: 2 }
const form = reactive({ ...formDefault })

const totalJP = computed(() => daftarJTM.value.reduce((sum, j) => sum + Number(j.jam_per_minggu), 0))

onMounted(() => {
  store.loadAll()
})

function namaGuru(id: string) { return daftarGuru.value.find(g => g.id === id)?.nama || '—' }
function namaKelas(id: string) { return daftarKelas.value.find(k => k.id === id)?.nama_kelas || '—' }
function namaMapel(id: string) { return daftarMapel.value.find(m => m.id === id)?.nama || '—' }

function bukaFormTambah() {
  Object.assign(form, formDefault)
  // Set default values if items exist
  if (daftarGuru.value.length > 0) form.guru_id = daftarGuru.value[0].id
  if (daftarMapel.value.length > 0) form.mapel_id = daftarMapel.value[0].id
  if (daftarKelas.value.length > 0) form.kelas_id = daftarKelas.value[0].id
  isEdit.value = false
  modalTampil.value = true
}

function bukaFormEdit(jtm: JTM) {
  Object.assign(form, { ...jtm })
  isEdit.value = true
  modalTampil.value = true
}

async function simpan() {
  if (!form.guru_id || !form.mapel_id || !form.kelas_id) {
    notif.pesan = 'Guru, Mapel, dan Kelas wajib dipilih'
    notif.tipe = 'error'
    notif.tampil = true
    return
  }

  menyimpan.value = true

  const data = { ...form, jam_per_minggu: Number(form.jam_per_minggu) }

  try {
    if (isEdit.value) {
      await store.mutate('jtm', 'update', data)
      notif.pesan = 'JTM berhasil diupdate'
    } else {
      await store.mutate('jtm', 'create', data)
      notif.pesan = 'JTM berhasil ditambahkan'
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

async function konfirmasiHapus(jtm: JTM) {
  if (confirm('Hapus JTM ini?')) {
    try {
      await store.mutate('jtm', 'delete', jtm)
      notif.pesan = 'JTM berhasil dihapus'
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
