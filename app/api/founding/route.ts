import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { json, readJson, sameOrigin } from '@/lib/community/server'
import { validateFounding } from '@/lib/community/validate'

// Founding-builder claim. Honeypot field `fax_only` filled → pretend success, store nothing.
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403)
  const raw = await readJson(request)
  if (!raw) return json({ error: 'That didn’t come through. Try again.' }, 400)
  if (typeof raw.fax_only === 'string' && raw.fax_only.trim()) return json({ ok: true, number: null })
  const { data, errors } = validateFounding(raw)
  if (Object.keys(errors).length) return json({ errors }, 422)
  if (!supabaseAdmin) return json({ error: 'That broke. Our fault, not yours. Try again in a minute.' }, 503)

  const { data: existing } = await supabaseAdmin.from('founding_claims').select('id').ilike('email', data.email).maybeSingle()
  if (existing) return json({ ok: true, already: true })

  const { error } = await supabaseAdmin.from('founding_claims').insert(data)
  if (error) {
    if (error.code === '23505') return json({ ok: true, already: true })
    return json({ error: 'That broke. Our fault, not yours. Try again in a minute.' }, 500)
  }
  const { count } = await supabaseAdmin.from('founding_claims').select('id', { count: 'exact', head: true })
  return json({ ok: true, number: count ?? null })
}
