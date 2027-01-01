'use client'

export interface ApiResult<T> {
  ok: boolean
  status: number
  data: T & { error?: string; errors?: Record<string, string> }
}

/** JSON fetch to our own API routes. Never throws. */
export async function callApi<T = Record<string, unknown>>(url: string, body?: unknown, method = 'POST'): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: 'same-origin',
    })
    const data = (await res.json().catch(() => ({}))) as ApiResult<T>['data']
    return { ok: res.ok, status: res.status, data }
  } catch {
    return { ok: false, status: 0, data: { error: 'No connection. Check it and try again.' } as ApiResult<T>['data'] }
  }
}

export function formValues(form: HTMLFormElement): Record<string, string> {
  const out: Record<string, string> = {}
  new FormData(form).forEach((v, k) => {
    if (typeof v === 'string') out[k] = v
  })
  return out
}
