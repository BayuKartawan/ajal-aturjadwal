/**
 * API: /api/all
 * GET  → Ambil semua data master sekaligus (cached via Nitro Storage)
 */
export default defineEventHandler(async (event) => {
  const method = getMethod(event)

  if (method === 'GET') {
    try {
      const data = await fetchFromAppScript('all')
      return data
    } catch (err: any) {
      throw createError({ statusCode: 500, message: err.message })
    }
  }

  throw createError({ statusCode: 405, message: 'Method not allowed' })
})
