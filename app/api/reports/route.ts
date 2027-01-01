import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { getViewer, json, readJson, sameOrigin } from '@/lib/community/server'
import { LIMITS } from '@/lib/community/constants'

const UUID = /^[0-9a-f-]{36}$/i
const TYPES = ['post', 'comment', 'profile'] as const
type Target = (typeof TYPES)[number]

// Report a post, comment or profile. 3+ open reports from different people hold a post or comment.
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403)
  const viewer = await getViewer()
  if (!viewer) return json({ error: 'Sign in first.' }, 401)
  if (!viewer.profile) return json({ error: 'Finish your profile first.' }, 403)
  if (!supabaseAdmin) return json({ error: 'That broke. Try again in a minute.' }, 503)
  const raw = await readJson(request)
  if (!raw) return json({ error: 'That didn’t come through.' }, 400)
  const type = TYPES.includes(raw.target_type as Target) ? (raw.target_type as Target) : null
  const targetId = typeof raw.target_id === 'string' && UUID.test(raw.target_id) ? raw.target_id : null
  if (!type || !targetId) return json({ error: 'Nothing to report.' }, 400)
  const reason = typeof raw.reason === 'string' ? raw.reason.trim().slice(0, 500) || null : null

  const { error } = await supabaseAdmin
    .from('reports')
    .upsert({ reporter_id: viewer.user.id, target_type: type, target_id: targetId, reason }, { onConflict: 'reporter_id,target_type,target_id', ignoreDuplicates: true })
  if (error) return json({ error: 'That broke. Try again.' }, 500)

  if (type !== 'profile') {
    const { count } = await supabaseAdmin
      .from('reports')
      .select('id', { count: 'exact', head: true })
      .eq('target_type', type)
      .eq('target_id', targetId)
      .is('resolved_at', null)
    if ((count ?? 0) >= LIMITS.reportsToHold) {
      await supabaseAdmin
        .from(type === 'post' ? 'posts' : 'comments')
        .update({ status: 'held', moderation_reason: `${count} reports` })
        .eq('id', targetId)
        .eq('status', 'visible')
    }
  }
  return json({ ok: true })
}
