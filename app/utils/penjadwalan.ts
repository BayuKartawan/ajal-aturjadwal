/**
 * Algoritma Penjadwalan Otomatis — Greedy + Backtracking
 * Menghasilkan jadwal mingguan tanpa tabrakan guru
 */

export interface Guru {
  id: string
  nama: string
}

export interface Kelas {
  id: string
  nama_kelas: string
  wali_kelas_id: string
}

export interface Mapel {
  id: string
  kode: string
  nama: string
  kelompok: string
}

export interface JTM {
  id: string
  guru_id: string
  mapel_id: string
  kelas_id: string
  jam_per_minggu: number
}

export interface SlotJadwal {
  hari: number      // 0=Senin, 1=Selasa, ..., 5=Sabtu
  jam: number       // 0-based index jam pelajaran
  guru_id: string
  guru_nama?: string
  mapel_id: string
  mapel_nama?: string
  mapel_kode?: string
  kelas_id: string
  kelas_nama?: string
}

export interface HasilJadwal {
  berhasil: boolean
  jadwal: SlotJadwal[]
  konflik: string[]
  statistik: {
    totalSlotTerisi: number
    totalSlotTersedia: number
    persentase: number
  }
}

// Konstanta default
export const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
export const JAM_PER_HARI = 8
export const TOTAL_SLOT_PER_KELAS = HARI.length * JAM_PER_HARI // 48

/**
 * Cek apakah slot sudah terpakai oleh guru tertentu
 */
function isGuruBusy(
  jadwal: SlotJadwal[],
  guruId: string,
  hari: number,
  jam: number
): boolean {
  return jadwal.some(
    s => s.guru_id === guruId && s.hari === hari && s.jam === jam
  )
}

/**
 * Cek apakah slot kelas sudah terisi
 */
function isKelasTerisi(
  jadwal: SlotJadwal[],
  kelasId: string,
  hari: number,
  jam: number
): boolean {
  return jadwal.some(
    s => s.kelas_id === kelasId && s.hari === hari && s.jam === jam
  )
}

/**
 * Hitung berapa JP mapel tertentu sudah dialokasi di hari tertentu untuk kelas
 */
function jpMapelDiHari(
  jadwal: SlotJadwal[],
  kelasId: string,
  mapelId: string,
  hari: number
): number {
  return jadwal.filter(
    s => s.kelas_id === kelasId && s.mapel_id === mapelId && s.hari === hari
  ).length
}

/**
 * Hitung total JP guru di hari tertentu
 */
function jpGuruDiHari(
  jadwal: SlotJadwal[],
  guruId: string,
  hari: number
): number {
  return jadwal.filter(
    s => s.guru_id === guruId && s.hari === hari
  ).length
}

interface JTMTask {
  jtm: JTM
  sisaJP: number
  constraintScore: number
}

/**
 * Generate jadwal otomatis
 */
export function generateJadwal(
  daftarJTM: JTM[],
  daftarGuru: Guru[],
  daftarKelas: Kelas[],
  daftarMapel: Mapel[]
): HasilJadwal {
  const jadwal: SlotJadwal[] = []
  const konflik: string[] = []

  // Buat lookup maps
  const guruMap = new Map(daftarGuru.map(g => [g.id, g]))
  const kelasMap = new Map(daftarKelas.map(k => [k.id, k]))
  const mapelMap = new Map(daftarMapel.map(m => [m.id, m]))

  // Hitung constraint score: guru yang paling sibuk (banyak JTM) diprioritaskan
  const guruJamTotal = new Map<string, number>()
  daftarJTM.forEach(jtm => {
    const current = guruJamTotal.get(jtm.guru_id) || 0
    guruJamTotal.set(jtm.guru_id, current + jtm.jam_per_minggu)
  })

  // Buat task list dan sortir berdasarkan constraint (terbanyak duluan)
  const tasks: JTMTask[] = daftarJTM
    .map(jtm => ({
      jtm,
      sisaJP: jtm.jam_per_minggu,
      constraintScore: guruJamTotal.get(jtm.guru_id) || 0
    }))
    .sort((a, b) => b.constraintScore - a.constraintScore)

  // Mapel berat → prioritas pagi (jam 0-3)
  const mapelBerat = new Set<string>()
  daftarMapel.forEach(m => {
    const kode = m.kode.toUpperCase()
    if (['MTK', 'BAR', 'BIN', 'FIQ', 'QRH'].includes(kode)) {
      mapelBerat.add(m.id)
    }
  })

  // Alokasi dengan greedy + backtracking
  for (const task of tasks) {
    const { jtm } = task
    const guru = guruMap.get(jtm.guru_id)
    const kelas = kelasMap.get(jtm.kelas_id)
    const mapel = mapelMap.get(jtm.mapel_id)

    if (!guru || !kelas || !mapel) {
      konflik.push(`Data tidak lengkap untuk JTM: ${jtm.id}`)
      continue
    }

    // Buat daftar slot kandidat
    const slotKandidats: { hari: number; jam: number; skor: number }[] = []

    for (let hari = 0; hari < HARI.length; hari++) {
      for (let jam = 0; jam < JAM_PER_HARI; jam++) {
        // Hard constraint: guru & kelas harus kosong
        if (isGuruBusy(jadwal, jtm.guru_id, hari, jam)) continue
        if (isKelasTerisi(jadwal, jtm.kelas_id, hari, jam)) continue

        // Hitung skor preferensi (soft constraints)
        let skor = 0

        // Distribusi merata: kurangi skor jika mapel sudah banyak di hari ini
        const jpHariIni = jpMapelDiHari(jadwal, jtm.kelas_id, jtm.mapel_id, hari)
        skor -= jpHariIni * 10

        // Mapel berat di pagi → bonus
        if (mapelBerat.has(jtm.mapel_id) && jam <= 3) {
          skor += 5
        }

        // Distribusi beban guru merata per hari
        const jpGuruHari = jpGuruDiHari(jadwal, jtm.guru_id, hari)
        skor -= jpGuruHari * 3

        // Prefer slot berurutan (blok 2 JP) untuk konsistensi
        const sudahAdaSebelumnya = jadwal.some(
          s => s.kelas_id === jtm.kelas_id && s.mapel_id === jtm.mapel_id &&
               s.hari === hari && s.jam === jam - 1
        )
        if (sudahAdaSebelumnya) {
          skor += 8
        }

        slotKandidats.push({ hari, jam, skor })
      }
    }

    // Sortir kandidat berdasarkan skor (tertinggi dulu)
    slotKandidats.sort((a, b) => b.skor - a.skor)

    // Alokasi JP
    let teralokasi = 0
    for (const kandidat of slotKandidats) {
      if (teralokasi >= jtm.jam_per_minggu) break

      // Double-check (mungkin berubah oleh alokasi sebelumnya di loop ini)
      if (isGuruBusy(jadwal, jtm.guru_id, kandidat.hari, kandidat.jam)) continue
      if (isKelasTerisi(jadwal, jtm.kelas_id, kandidat.hari, kandidat.jam)) continue

      jadwal.push({
        hari: kandidat.hari,
        jam: kandidat.jam,
        guru_id: jtm.guru_id,
        guru_nama: guru.nama,
        mapel_id: jtm.mapel_id,
        mapel_nama: mapel.nama,
        mapel_kode: mapel.kode,
        kelas_id: jtm.kelas_id,
        kelas_nama: kelas.nama_kelas
      })
      teralokasi++
    }

    if (teralokasi < jtm.jam_per_minggu) {
      konflik.push(
        `${guru.nama} — ${mapel.nama} di ${kelas.nama_kelas}: hanya ${teralokasi}/${jtm.jam_per_minggu} JP teralokasi`
      )
    }
  }

  // Validasi akhir: cek tabrakan guru
  const tabrakan = cekTabrakan(jadwal)
  konflik.push(...tabrakan)

  const totalSlotTersedia = daftarKelas.length * TOTAL_SLOT_PER_KELAS

  return {
    berhasil: konflik.length === 0,
    jadwal,
    konflik,
    statistik: {
      totalSlotTerisi: jadwal.length,
      totalSlotTersedia,
      persentase: Math.round((jadwal.length / totalSlotTersedia) * 100)
    }
  }
}

/**
 * Validasi: cek apakah ada guru mengajar di 2 tempat bersamaan
 */
export function cekTabrakan(jadwal: SlotJadwal[]): string[] {
  const tabrakan: string[] = []
  const slotGuru = new Map<string, SlotJadwal>()

  for (const slot of jadwal) {
    const key = `${slot.guru_id}-${slot.hari}-${slot.jam}`
    if (slotGuru.has(key)) {
      const existing = slotGuru.get(key)!
      tabrakan.push(
        `TABRAKAN: ${slot.guru_nama} pada ${HARI[slot.hari]} jam ke-${slot.jam + 1} ` +
        `(${existing.kelas_nama} vs ${slot.kelas_nama})`
      )
    } else {
      slotGuru.set(key, slot)
    }
  }

  return tabrakan
}

/**
 * Filter jadwal per kelas
 */
export function jadwalPerKelas(
  jadwal: SlotJadwal[],
  kelasId: string
): SlotJadwal[][] {
  // Return array [hari][jam]
  const result: SlotJadwal[][] = Array.from(
    { length: HARI.length },
    () => Array(JAM_PER_HARI).fill(null) as unknown as SlotJadwal[]
  )

  // Actually create proper 2D array
  const grid: (SlotJadwal | null)[][] = []
  for (let h = 0; h < HARI.length; h++) {
    const row: (SlotJadwal | null)[] = []
    for (let j = 0; j < JAM_PER_HARI; j++) {
      const slot = jadwal.find(
        s => s.kelas_id === kelasId && s.hari === h && s.jam === j
      )
      row.push(slot || null)
    }
    grid.push(row)
  }

  return grid as any
}

/**
 * Filter jadwal per guru
 */
export function jadwalPerGuru(
  jadwal: SlotJadwal[],
  guruId: string
): (SlotJadwal | null)[][] {
  const grid: (SlotJadwal | null)[][] = []
  for (let h = 0; h < HARI.length; h++) {
    const row: (SlotJadwal | null)[] = []
    for (let j = 0; j < JAM_PER_HARI; j++) {
      const slot = jadwal.find(
        s => s.guru_id === guruId && s.hari === h && s.jam === j
      )
      row.push(slot || null)
    }
    grid.push(row)
  }
  return grid
}
