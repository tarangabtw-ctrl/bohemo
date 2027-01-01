import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { json, readJson } from '@/lib/community/server'
import { isAdmin } from '@/lib/community/admin'

const UUID = /^[0-9a-f-]{36}$/i

export async function POST(request: NextRequest) {
  if (!(await isAdmin(request))) return json({ error: 'Password required.' }, 401)
  if (!supabaseAdmin) return json({ error: 'Supabase not configured.' }, 503)
  const raw = await readJson(request)
  const id = raw && typeof raw.id === 'string' && UUID.test(raw.id) ? raw.id : null
  const action = raw?.action
  if (!id || (action !== 'approve' && action !== 'reject')) return json({ error: 'Bad request.' }, 400)
  const update =
    action === 'approve'
      ? { verification_status: 'verified', verified_at: new Date().toISOString() }
      : { verification_status: 'rejected', verified_at: null }
  const { error } = await supabaseAdmin.from('profiles').update(update).eq('id', id)
  if (error) return json({ error: 'Update failed.' }, 500)
  return json({ ok: true })
}
