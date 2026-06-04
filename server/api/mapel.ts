/**
 * API: /api/mapel
 */
export default defineEventHandler(async (event) => {
  const method = getMethod(event)

  if (method === 'GET') {
    try {
      return await fetchFromAppScript('mapel')
    } catch (err: any) {
      throw createError({ statusCode: 500, message: err.message })
    }
  }

  if (method === 'POST') {
    try {
      const body = await readBody(event)
      const { action, data } = body
      return await mutateAppScript('mapel', action, data)
    } catch (err: any) {
      throw createError({ statusCode: 500, message: err.message })
    }
  }

  throw createError({ statusCode: 405, message: 'Method not allowed' })
})
