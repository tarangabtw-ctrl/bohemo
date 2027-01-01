import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { json, readJson } from '@/lib/community/server'
import { isAdmin } from '@/lib/community/admin'

const UUID = /^[0-9a-f-]{36}$/i

// approve / remove a post or comment, dismiss its reports, or suspend a member.
export async function POST(request: NextRequest) {
  if (!(await isAdmin(request))) return json({ error: 'Password required.' }, 401)
  if (!supabaseAdmin) return json({ error: 'Supabase not configured.' }, 503)
  const raw = await readJson(request)
  if (!raw) return json({ error: 'Bad request.' }, 400)
  const action = raw.action
  const type = raw.target_type
  const id = typeof raw.target_id === 'string' && UUID.test(raw.target_id) ? raw.target_id : null
  if (!id) return json({ error: 'Bad request.' }, 400)
  const now = new Date().toISOString()

  if (action === 'suspend') {
    const a = await supabaseAdmin.from('profiles').update({ verification_status: 'rejected', verified_at: null }).eq('id', id)
    const b = await supabaseAdmin.from('posts').update({ status: 'removed', moderation_reason: 'member suspended' }).eq('author_id', id)
    const c = await supabaseAdmin.from('comments').update({ status: 'removed', moderation_reason: 'member suspended' }).eq('author_id', id)
    if (a.error || b.error || c.error) return json({ error: 'Update failed.' }, 500)
    return json({ ok: true })
  }

  if (type !== 'post' && type !== 'comment' && type !== 'profile') return json({ error: 'Bad request.' }, 400)

  if (action === 'dismiss') {
    const { error } = await supabaseAdmin
      .from('reports')
      .update({ resolved_at: now, resolution: 'dismissed' })
      .eq('target_type', type)
      .eq('target_id', id)
      .is('resolved_at', null)
    return error ? json({ error: 'Update failed.' }, 500) : json({ ok: true })
  }

  if (type === 'profile') return json({ error: 'Use suspend for members.' }, 400)
  const table = type === 'post' ? 'posts' : 'comments'
  if (action === 'approve') {
    const { error } = await supabaseAdmin.from(table).update({ status: 'visible', moderation_reason: null }).eq('id', id)
    if (error) return json({ error: 'Update failed.' }, 500)
    await supabaseAdmin.from('reports').update({ resolved_at: now, resolution: 'dismissed' }).eq('target_type', type).eq('target_id', id).is('resolved_at', null)
    return json({ ok: true })
  }
  if (action === 'remove') {
    const { error } = await supabaseAdmin.from(table).update({ status: 'removed' }).eq('id', id)
    if (error) return json({ error: 'Update failed.' }, 500)
    await supabaseAdmin.from('reports').update({ resolved_at: now, resolution: 'removed' }).eq('target_type', type).eq('target_id', id).is('resolved_at', null)
    return json({ ok: true })
  }
  return json({ error: 'Bad request.' }, 400)
}
