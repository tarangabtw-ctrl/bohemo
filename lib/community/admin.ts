import 'server-only'
import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'

// Admin access: /admin/login checks ADMIN_PASSWORD and sets an HttpOnly cookie holding a
// hash of it. Changing ADMIN_PASSWORD signs everyone out. No password set = admin is off (404).
export const ADMIN_COOKIE = 'bh_admin'

export function adminEnabled(): boolean {
  return !!process.env.ADMIN_PASSWORD
}

export async function adminToken(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD
  if (!password) return null
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`bohemo-admin|${password}`))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

export async function passwordMatches(given: string): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD
  return !!password && safeEqual(given, password)
}

/** For route handlers. */
export async function isAdmin(request: NextRequest): Promise<boolean> {
  const token = await adminToken()
  const given = request.cookies.get(ADMIN_COOKIE)?.value
  return !!token && !!given && safeEqual(given, token)
}

/** For server components. */
export async function isAdminSession(): Promise<boolean> {
  const token = await adminToken()
  const given = cookies().get(ADMIN_COOKIE)?.value
  return !!token && !!given && safeEqual(given, token)
}
