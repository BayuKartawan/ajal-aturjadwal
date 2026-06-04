/**
 * Composable: useApi
 * Wrapper untuk fetch API dengan browser cache control
 */

export const useApi = <T>(endpoint: string, options: any = {}) => {
  const config = useRuntimeConfig()

  return useFetch<T>(endpoint, {
    ...options,
    key: options.key || endpoint,
    getCachedData(key: string, nuxtApp: any) {
      // Browser-side caching menggunakan nuxtApp.payload/static
      const cachedData = nuxtApp.payload.data[key] || nuxtApp.static.data[key]
      if (!cachedData) return undefined

      // TTL 60 detik untuk browser cache
      const expiresAt = new Date(cachedData._fetchedAt)
      expiresAt.setTime(expiresAt.getTime() + 60 * 1000)

      if (expiresAt.getTime() < Date.now()) {
        return undefined // Cache expired
      }

      return cachedData
    },
    transform(data: any) {
      return {
        ...data,
        _fetchedAt: new Date().toISOString()
      }
    }
  })
}

/**
 * Fetch data master dengan cache
 */
export const useDataGuru = () => useApi<{ success: boolean; data: any[] }>('/api/guru')
export const useDataKelas = () => useApi<{ success: boolean; data: any[] }>('/api/kelas')
export const useDataMapel = () => useApi<{ success: boolean; data: any[] }>('/api/mapel')
export const useDataJTM = () => useApi<{ success: boolean; data: any[] }>('/api/jtm')

/**
 * Mutasi data (create/update/delete) — tanpa cache
 */
export const useMutasi = () => {
  const loading = ref(false)
  const error = ref<string | null>(null)

  const mutasi = async (
    endpoint: string,
    action: 'create' | 'update' | 'delete',
    sheet: string,
    data: any
  ) => {
    loading.value = true
    error.value = null

    try {
      const result = await $fetch(endpoint, {
        method: 'POST',
        body: { action, sheet, data }
      })
      return result
    } catch (err: any) {
      error.value = err.message || 'Terjadi kesalahan'
      throw err
    } finally {
      loading.value = false
    }
  }

  return { mutasi, loading, error }
}
