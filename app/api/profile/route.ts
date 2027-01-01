import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { clientIp, getViewer, json, readJson, sameOrigin, sha256 } from '@/lib/community/server'
import { validateProfile } from '@/lib/community/validate'
import { LIMITS } from '@/lib/community/constants'

function providerAvatar(meta: Record<string, unknown>): string | null {
  const v = meta.avatar_url ?? meta.picture
  return typeof v === 'string' && v.startsWith('https://') && v.length <= 1000 ? v : null
}

// Create or update your own profile.
export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403)
  const viewer = await getViewer()
  if (!viewer) return json({ error: 'Sign in first.' }, 401)
  if (!supabaseAdmin) return json({ error: 'That broke. Try again in a minute.' }, 503)
  const raw = await readJson(request)
  if (!raw) return json({ error: 'That didn’t come through. Try again.' }, 400)

  const { data, errors } = validateProfile(raw)
  if (Object.keys(errors).length) return json({ errors }, 422)

  // Handle must be free (or already yours).
  const { data: taken } = await supabaseAdmin.from('profiles').select('id').eq('handle', data.handle).maybeSingle()
  if (taken && taken.id !== viewer.user.id) return json({ errors: { handle: 'That handle is taken.' } }, 422)

  const existing = viewer.profile
  const now = new Date().toISOString()

  // Verification: a new or changed link puts you in the queue. Verified or rejected members keep their status
  // unless they change the link.
  let verification_status = existing?.verification_status ?? 'none'
  if (data.verification_link && data.verification_link !== existing?.verification_link && verification_status !== 'rejected') {
    verification_status = verification_status === 'verified' ? 'verified' : 'requested'
  }
  if (!data.verification_link && verification_status === 'requested') verification_status = 'none'

  if (!existing) {
    const ipHash = await sha256(`${clientIp(request)}|bohemo`)
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count } = await supabaseAdmin
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('signup_ip_hash', ipHash)
      .gte('created_at', since)
    if ((count ?? 0) >= LIMITS.accountsPerIpPerDay) {
      return json({ error: 'Too many new accounts from this network today. Try again tomorrow.' }, 429)
    }

    let is_founding = false
    if (viewer.user.email) {
      const { data: claim } = await supabaseAdmin
        .from('founding_claims')
        .select('id')
        .ilike('email', viewer.user.email)
        .maybeSingle()
      if (claim) {
        is_founding = true
        await supabaseAdmin.from('founding_claims').update({ claimed_user_id: viewer.user.id }).eq('id', claim.id)
      }
    }

    const { error } = await supabaseAdmin.from('profiles').insert({
      id: viewer.user.id,
      ...data,
      avatar_url: providerAvatar(viewer.user.meta),
      verification_status,
      is_founding,
      signup_ip_hash: ipHash,
    })
    if (error) {
      if (error.code === '23505') return json({ errors: { handle: 'That handle is taken.' } }, 422)
      return json({ error: 'That broke. Our fault, not yours. Try again.' }, 500)
    }
    return json({ ok: true, handle: data.handle, created: true })
  }

  const { error } = await supabaseAdmin
    .from('profiles')
    .update({ ...data, verification_status, updated_at: now })
    .eq('id', viewer.user.id)
  if (error) {
    if (error.code === '23505') return json({ errors: { handle: 'That handle is taken.' } }, 422)
    return json({ error: 'That broke. Our fault, not yours. Try again.' }, 500)
  }
  return json({ ok: true, handle: data.handle, created: false })
}
