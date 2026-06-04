import { ref, computed } from 'vue'
import type { Guru, Kelas, Mapel, JTM } from '~/utils/penjadwalan'

export const useStore = () => {
  const config = useRuntimeConfig()
  const isCloud = computed(() => !!config.public.isCloudConfigured)

  // Shared state via Nuxt's useState
  const daftarGuru = useState<Guru[]>('store_guru', () => [])
  const daftarKelas = useState<Kelas[]>('store_kelas', () => [])
  const daftarMapel = useState<Mapel[]>('store_mapel', () => [])
  const daftarJTM = useState<JTM[]>('store_jtm', () => [])

  const loading = useState<boolean>('store_loading', () => false)
  const initialized = useState<boolean>('store_initialized', () => false)

  const loadGuru = async () => {
    loading.value = true
    try {
      if (isCloud.value) {
        const res = await $fetch<{ success: boolean; data: Guru[] }>('/api/guru')
        if (res.success) {
          daftarGuru.value = res.data
          if (import.meta.client) localStorage.setItem('ajal_guru', JSON.stringify(res.data))
        }
      } else {
        if (import.meta.client) {
          daftarGuru.value = JSON.parse(localStorage.getItem('ajal_guru') || '[]')
        }
      }
    } catch (err) {
      console.error('Failed to load guru:', err)
    } finally {
      loading.value = false
    }
  }

  const loadKelas = async () => {
    loading.value = true
    try {
      if (isCloud.value) {
        // Kelas needs Wali Kelas (guru) list as well, so load both
        const [kelasRes, guruRes] = await Promise.all([
          $fetch<{ success: boolean; data: Kelas[] }>('/api/kelas'),
          $fetch<{ success: boolean; data: Guru[] }>('/api/guru')
        ])
        if (kelasRes.success) {
          daftarKelas.value = kelasRes.data
          if (import.meta.client) localStorage.setItem('ajal_kelas', JSON.stringify(kelasRes.data))
        }
        if (guruRes.success) {
          daftarGuru.value = guruRes.data
          if (import.meta.client) localStorage.setItem('ajal_guru', JSON.stringify(guruRes.data))
        }
      } else {
        if (import.meta.client) {
          daftarKelas.value = JSON.parse(localStorage.getItem('ajal_kelas') || '[]')
          daftarGuru.value = JSON.parse(localStorage.getItem('ajal_guru') || '[]')
        }
      }
    } catch (err) {
      console.error('Failed to load kelas:', err)
    } finally {
      loading.value = false
    }
  }

  const loadMapel = async () => {
    loading.value = true
    try {
      if (isCloud.value) {
        const res = await $fetch<{ success: boolean; data: Mapel[] }>('/api/mapel')
        if (res.success) {
          daftarMapel.value = res.data
          if (import.meta.client) localStorage.setItem('ajal_mapel', JSON.stringify(res.data))
        }
      } else {
        if (import.meta.client) {
          daftarMapel.value = JSON.parse(localStorage.getItem('ajal_mapel') || '[]')
        }
      }
    } catch (err) {
      console.error('Failed to load mapel:', err)
    } finally {
      loading.value = false
    }
  }

  const loadAll = async () => {
    loading.value = true
    try {
      if (isCloud.value) {
        // Fetch all sheets from the combined endpoint in a single HTTP request
        const res = await $fetch<{
          success: boolean
          data: {
            guru: Guru[]
            kelas: Kelas[]
            mapel: Mapel[]
            jtm: JTM[]
          }
        }>('/api/all')

        if (res.success && res.data) {
          const { guru, kelas, mapel, jtm } = res.data
          daftarGuru.value = guru
          daftarKelas.value = kelas
          daftarMapel.value = mapel
          daftarJTM.value = jtm

          if (import.meta.client) {
            localStorage.setItem('ajal_guru', JSON.stringify(guru))
            localStorage.setItem('ajal_kelas', JSON.stringify(kelas))
            localStorage.setItem('ajal_mapel', JSON.stringify(mapel))
            localStorage.setItem('ajal_jtm', JSON.stringify(jtm))
          }
        }
      } else {
        // Load from localStorage directly in client
        if (import.meta.client) {
          daftarGuru.value = JSON.parse(localStorage.getItem('ajal_guru') || '[]')
          daftarKelas.value = JSON.parse(localStorage.getItem('ajal_kelas') || '[]')
          daftarMapel.value = JSON.parse(localStorage.getItem('ajal_mapel') || '[]')
          daftarJTM.value = JSON.parse(localStorage.getItem('ajal_jtm') || '[]')
        }
      }
      initialized.value = true
    } catch (err) {
      console.error('Failed to load cloud data, falling back to localStorage:', err)
      if (import.meta.client) {
        daftarGuru.value = JSON.parse(localStorage.getItem('ajal_guru') || '[]')
        daftarKelas.value = JSON.parse(localStorage.getItem('ajal_kelas') || '[]')
        daftarMapel.value = JSON.parse(localStorage.getItem('ajal_mapel') || '[]')
        daftarJTM.value = JSON.parse(localStorage.getItem('ajal_jtm') || '[]')
      }
      initialized.value = true
    } finally {
      loading.value = false
    }
  }

  // Mutate data on Cloud and Local
  const mutate = async (
    type: 'guru' | 'kelas' | 'mapel' | 'jtm',
    action: 'create' | 'update' | 'delete',
    item: any
  ) => {
    loading.value = true
    try {
      const updatedItem = { ...item }

      // Generate UUID on client if creating
      if (action === 'create' && !updatedItem.id) {
        updatedItem.id = crypto.randomUUID()
      }

      if (isCloud.value) {
        // Send request to server proxy
        await $fetch(`/api/${type}`, {
          method: 'POST',
          body: { action, data: updatedItem }
        })
      }

      // Update local state reactive arrays
      let list: any[] = []
      if (type === 'guru') list = daftarGuru.value
      else if (type === 'kelas') list = daftarKelas.value
      else if (type === 'mapel') list = daftarMapel.value
      else if (type === 'jtm') list = daftarJTM.value

      if (action === 'create') {
        list.push(updatedItem)
      } else if (action === 'update') {
        const idx = list.findIndex(x => x.id === updatedItem.id)
        if (idx !== -1) {
          list[idx] = updatedItem
        }
      } else if (action === 'delete') {
        const idx = list.findIndex(x => x.id === updatedItem.id)
        if (idx !== -1) {
          list.splice(idx, 1)
        }
      }

      // Sync to localStorage
      if (import.meta.client) {
        localStorage.setItem(`ajal_${type}`, JSON.stringify(list))
      }

      return updatedItem
    } catch (err) {
      console.error(`Mutation failed for ${type}:`, err)
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    daftarGuru,
    daftarKelas,
    daftarMapel,
    daftarJTM,
    loading,
    isCloud,
    initialized,
    loadGuru,
    loadKelas,
    loadMapel,
    loadAll,
    mutate
  }
}
