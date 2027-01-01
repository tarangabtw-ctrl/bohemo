import 'server-only'
import type { NextRequest } from 'next/server'

/** Second check of the admin password inside admin routes (the middleware checks first). */
export function isAdmin(request: NextRequest): boolean {
  const password = process.env.ADMIN_PASSWORD
  if (!password) return false
  const header = request.headers.get('authorization') ?? ''
  if (!header.startsWith('Basic ')) return false
  try {
    const decoded = atob(header.slice(6))
    const given = decoded.slice(decoded.indexOf(':') + 1)
    if (given.length !== password.length) return false
    let diff = 0
    for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ password.charCodeAt(i)
    return diff === 0
  } catch {
    return false
  }
}
