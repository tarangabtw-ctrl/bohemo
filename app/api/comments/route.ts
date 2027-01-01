import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { countLastDay, getViewer, json, readJson, sameOrigin } from '@/lib/community/server'
import { validateComment } from '@/lib/community/validate'
import { moderate } from '@/lib/community/moderate'
import { LIMITS } from '@/lib/community/constants'

const UUID = /^[0-9a-f-]{36}$/i

// New comment. Any signed-in member with a profile (not suspended). One level deep.
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403)
  const viewer = await getViewer()
  if (!viewer) return json({ error: 'Sign in first.' }, 401)
  if (!viewer.profile) return json({ error: 'Finish your profile first.' }, 403)
  if (viewer.profile.verification_status === 'rejected') return json({ error: 'Your account can’t comment.' }, 403)
  if (!supabaseAdmin) return json({ error: 'That broke. Try again in a minute.' }, 503)

  const raw = await readJson(request)
  if (!raw) return json({ error: 'That didn’t come through. Try again.' }, 400)
  const postId = typeof raw.post_id === 'string' && UUID.test(raw.post_id) ? raw.post_id : null
  if (!postId) return json({ error: 'That post doesn’t exist.' }, 404)
  const { body, error: bodyError } = validateComment(raw)
  if (bodyError) return json({ errors: { body: bodyError } }, 422)

  const { data: post } = await supabaseAdmin.from('posts').select('id, status').eq('id', postId).maybeSingle()
  if (!post || post.status !== 'visible') return json({ error: 'That post doesn’t exist.' }, 404)

  // One level deep: a reply to a reply attaches to the top comment.
  let parentId: string | null = null
  if (typeof raw.parent_id === 'string' && UUID.test(raw.parent_id)) {
    const { data: parent } = await supabaseAdmin.from('comments').select('id, parent_id, post_id').eq('id', raw.parent_id).maybeSingle()
    if (parent && parent.post_id === postId) parentId = parent.parent_id ?? parent.id
  }

  if ((await countLastDay('comments', viewer.user.id)) >= LIMITS.commentsPerDay) {
    return json({ error: `That’s ${LIMITS.commentsPerDay} comments today. Come back tomorrow.` }, 429)
  }

  const verdict = await moderate({ kind: 'comment', text: body })
  const { data: row, error } = await supabaseAdmin
    .from('comments')
    .insert({
      post_id: postId,
      parent_id: parentId,
      author_id: viewer.user.id,
      body,
      status: verdict.verdict === 'allow' ? 'visible' : 'held',
      moderation_reason: verdict.verdict === 'allow' ? null : verdict.reason,
    })
    .select('id, status, parent_id, created_at')
    .single()
  if (error || !row) return json({ error: 'That broke. Our fault, not yours. Try again.' }, 500)
  return json({ ok: true, comment: row })
}
