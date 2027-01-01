import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/**
 * Supabase client for server components and route handlers, signed in as the
 * current visitor (cookie session). Uses the public key, so RLS applies.
 * Null when Supabase isn't configured.
 */
export function createSupabaseServer() {
  if (!url || !anonKey) return null
  const cookieStore = cookies()
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Called from a server component: cookies are read-only there. The middleware refreshes the session.
        }
      },
    },
  })
}

/** The signed-in user's id and email, or null. Verified with Supabase Auth, not just read from the cookie. */
export async function getSessionUser(): Promise<{ id: string; email: string | null; meta: Record<string, unknown> } | null> {
  const supabase = createSupabaseServer()
  if (!supabase) return null
  try {
    const { data, error } = await supabase.auth.getUser()
    if (error || !data.user) return null
    return { id: data.user.id, email: data.user.email ?? null, meta: (data.user.user_metadata ?? {}) as Record<string, unknown> }
  } catch {
    return null
  }
}
