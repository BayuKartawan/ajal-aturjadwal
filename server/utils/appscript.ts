/**
 * Helper: Komunikasi dengan Google Apps Script (Tanpa Caching untuk Real-Time Sync)
 */

export async function fetchFromAppScript(sheet: string): Promise<any> {
  const config = useRuntimeConfig()
  const url = config.appScriptUrl

  if (!url) {
    throw createError({
      statusCode: 500,
      message: 'APPSCRIPT_URL belum dikonfigurasi di .env'
    })
  }

  const response: any = await $fetch<any>(`${url}?sheet=${sheet}`, {
    method: 'GET',
    timeout: 30000
  })

  return response
}

export async function mutateAppScript(
  sheet: string,
  action: 'create' | 'update' | 'delete',
  data: any
): Promise<any> {
  const config = useRuntimeConfig()
  const url = config.appScriptUrl

  if (!url) {
    throw createError({
      statusCode: 500,
      message: 'APPSCRIPT_URL belum dikonfigurasi di .env'
    })
  }

  const response: any = await $fetch<any>(url, {
    method: 'POST',
    body: { action, sheet, data },
    timeout: 30000
  })

  return response
}
