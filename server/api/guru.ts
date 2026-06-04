/**
 * API: /api/guru
 * GET  → Daftar guru (cached via routeRules SWR 300s)
 * POST → Create/Update/Delete guru
 */
export default defineEventHandler(async (event) => {
  const method = getMethod(event)

  if (method === 'GET') {
    try {
      const data = await fetchFromAppScript('guru')
      return data
    } catch (err: any) {
      throw createError({ statusCode: 500, message: err.message })
    }
  }

  if (method === 'POST') {
    try {
      const body = await readBody(event)
      const { action, data } = body
      const result = await mutateAppScript('guru', action, data)
      return result
    } catch (err: any) {
      throw createError({ statusCode: 500, message: err.message })
    }
  }

  throw createError({ statusCode: 405, message: 'Method not allowed' })
})
