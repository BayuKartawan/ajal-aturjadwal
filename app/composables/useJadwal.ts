/**
 * Composable: useJadwal
 * Manajemen state jadwal & generate jadwal otomatis
 */
import {
  generateJadwal,
  jadwalPerKelas,
  jadwalPerGuru,
  type SlotJadwal,
  type HasilJadwal,
  type Guru,
  type Kelas,
  type Mapel,
  type JTM,
  HARI,
  JAM_PER_HARI
} from '~/utils/penjadwalan'

// Global state
const hasilJadwal = ref<HasilJadwal | null>(null)
const sedangGenerate = ref(false)

export const useJadwal = () => {

  const generate = (
    daftarJTM: JTM[],
    daftarGuru: Guru[],
    daftarKelas: Kelas[],
    daftarMapel: Mapel[]
  ) => {
    sedangGenerate.value = true

    try {
      const hasil = generateJadwal(daftarJTM, daftarGuru, daftarKelas, daftarMapel)
      hasilJadwal.value = hasil
      return hasil
    } finally {
      sedangGenerate.value = false
    }
  }

  const getJadwalKelas = (kelasId: string) => {
    if (!hasilJadwal.value) return null
    return jadwalPerKelas(hasilJadwal.value.jadwal, kelasId)
  }

  const getJadwalGuru = (guruId: string) => {
    if (!hasilJadwal.value) return null
    return jadwalPerGuru(hasilJadwal.value.jadwal, guruId)
  }

  const resetJadwal = () => {
    hasilJadwal.value = null
  }

  return {
    hasilJadwal: readonly(hasilJadwal),
    sedangGenerate: readonly(sedangGenerate),
    generate,
    getJadwalKelas,
    getJadwalGuru,
    resetJadwal,
    HARI,
    JAM_PER_HARI
  }
}
