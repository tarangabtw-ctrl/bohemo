import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { getViewer, json, readJson, sameOrigin } from '@/lib/community/server'

const UUID = /^[0-9a-f-]{36}$/i

async function handle(request: NextRequest, on: boolean) {
  if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403)
  const viewer = await getViewer()
  if (!viewer) return json({ error: 'Sign in first.' }, 401)
  if (!viewer.profile) return json({ error: 'Finish your profile first.' }, 403)
  if (!supabaseAdmin) return json({ error: 'That broke. Try again in a minute.' }, 503)
  const raw = await readJson(request)
  const postId = raw && typeof raw.post_id === 'string' && UUID.test(raw.post_id) ? raw.post_id : null
  if (!postId) return json({ error: 'That post doesn’t exist.' }, 404)

  const { data: post } = await supabaseAdmin.from('posts').select('id, author_id, status').eq('id', postId).maybeSingle()
  if (!post || post.status !== 'visible') return json({ error: 'That post doesn’t exist.' }, 404)
  if (post.author_id === viewer.user.id) return json({ error: 'You can’t upvote your own post.' }, 403)

  const { error } = on
    ? await supabaseAdmin.from('votes').upsert({ post_id: postId, user_id: viewer.user.id }, { onConflict: 'post_id,user_id', ignoreDuplicates: true })
    : await supabaseAdmin.from('votes').delete().eq('post_id', postId).eq('user_id', viewer.user.id)
  if (error) return json({ error: 'That broke. Try again.' }, 500)
  const { data: fresh } = await supabaseAdmin.from('posts').select('upvotes').eq('id', postId).single()
  return json({ ok: true, upvotes: fresh?.upvotes ?? 0, voted: on })
}

export async function POST(request: NextRequest) {
  return handle(request, true)
}
export async function DELETE(request: NextRequest) {
  return handle(request, false)
}
