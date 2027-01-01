import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { countLastDay, getViewer, json, readJson, sameOrigin } from '@/lib/community/server'
import { validatePost } from '@/lib/community/validate'
import { moderate } from '@/lib/community/moderate'
import { LIMITS } from '@/lib/community/constants'

// New post. Verified members only (plan call D3). Haiku screens it before it shows.
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403)
  const viewer = await getViewer()
  if (!viewer) return json({ error: 'Sign in first.' }, 401)
  if (!viewer.profile) return json({ error: 'Finish your profile first.' }, 403)
  if (viewer.profile.verification_status !== 'verified') return json({ error: 'Posting opens once you’re verified.' }, 403)
  if (!supabaseAdmin) return json({ error: 'That broke. Try again in a minute.' }, 503)

  const raw = await readJson(request)
  if (!raw) return json({ error: 'That didn’t come through. Try again.' }, 400)
  const { data, errors } = validatePost(raw)
  if (Object.keys(errors).length) return json({ errors }, 422)

  const { data: community } = await supabaseAdmin.from('communities').select('slug, name').eq('slug', data.community_slug).maybeSingle()
  if (!community) return json({ errors: { community_slug: 'Pick a community.' } }, 422)

  if ((await countLastDay('posts', viewer.user.id)) >= LIMITS.postsPerDay) {
    return json({ error: `That’s ${LIMITS.postsPerDay} posts today. Come back tomorrow.` }, 429)
  }

  const verdict = await moderate({
    kind: 'post',
    community: community.name,
    text: [data.title, data.body ?? '', data.url ?? ''].filter(Boolean).join('\n\n'),
  })

  const { data: row, error } = await supabaseAdmin
    .from('posts')
    .insert({
      ...data,
      author_id: viewer.user.id,
      status: verdict.verdict === 'allow' ? 'visible' : 'held',
      moderation_reason: verdict.verdict === 'allow' ? null : verdict.reason,
    })
    .select('id, status')
    .single()
  if (error || !row) return json({ error: 'That broke. Our fault, not yours. Try again.' }, 500)
  return json({ ok: true, id: row.id, status: row.status })
}
