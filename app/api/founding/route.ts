import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { validateFounding } from '@/lib/founding'

// Founding-builder claim from the coming-soon page. Writes with the service role key
// (SUPABASE_SERVICE_ROLE_KEY, server-only, never logged); founding_claims has no public access.
// Honeypot field `fax_only` filled → pretend success, store nothing.
function admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null
}

const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  if (origin && new URL(origin).host !== request.nextUrl.host) return reply({ error: 'Bad origin.' }, 403)
  let raw: Record<string, unknown>
  try {
    const text = await request.text()
    if (text.length > 8000) return reply({ error: 'Too long.' }, 400)
    raw = JSON.parse(text)
  } catch {
    return reply({ error: 'That didn’t come through. Try again.' }, 400)
  }
  if (typeof raw.fax_only === 'string' && raw.fax_only.trim()) return reply({ ok: true, number: null })
  const { data, errors } = validateFounding(raw)
  if (Object.keys(errors).length) return reply({ errors }, 422)
  const db = admin()
  if (!db) return reply({ error: 'That broke. Our fault, not yours. Try again in a minute.' }, 503)

  const { data: existing } = await db.from('founding_claims').select('id').ilike('email', data.email).maybeSingle()
  if (existing) return reply({ ok: true, already: true })
  const { error } = await db.from('founding_claims').insert(data)
  if (error) {
    if (error.code === '23505') return reply({ ok: true, already: true })
    return reply({ error: 'That broke. Our fault, not yours. Try again in a minute.' }, 500)
  }
  const { count } = await db.from('founding_claims').select('id', { count: 'exact', head: true })
  return reply({ ok: true, number: count ?? null })
}
