import 'server-only'
import { NextResponse, type NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { getSessionUser } from '@/lib/supabase/server'
import type { OwnProfile } from './types'

const OWN_COLUMNS =
  'id, handle, display_name, headline, country, city, building, avatar_url, website_url, linkedin_url, x_url, github_url, is_founding, verification_status, verification_link, verified_at, created_at'

export function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

/** Reject cross-site form posts: the Origin header must match this site. */
export function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return true // same-origin fetches from some browsers omit it; cookies are SameSite=Lax anyway
  try {
    return new URL(origin).host === request.nextUrl.host
  } catch {
    return false
  }
}

export async function readJson(request: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const text = await request.text()
    if (text.length > 16_000) return null
    const parsed: unknown = JSON.parse(text)
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

/** Your full profile (private columns too), read with the service role. Null if none yet. */
export async function getOwnProfile(userId: string): Promise<OwnProfile | null> {
  if (!supabaseAdmin) return null
  const { data, error } = await supabaseAdmin.from('profiles').select(OWN_COLUMNS).eq('id', userId).maybeSingle()
  if (error || !data) return null
  return data as OwnProfile
}

/** Current user + profile for the server pages and API routes. */
export async function getViewer(): Promise<{ user: { id: string; email: string | null; meta: Record<string, unknown> }; profile: OwnProfile | null } | null> {
  const user = await getSessionUser()
  if (!user) return null
  return { user, profile: await getOwnProfile(user.id) }
}

export async function sha256(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function clientIp(request: NextRequest): string {
  return (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || request.ip || 'unknown'
}

/** How many rows this user created in `table` over the last 24 hours. */
export async function countLastDay(table: 'posts' | 'comments', authorId: string): Promise<number> {
  if (!supabaseAdmin) return 0
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count } = await supabaseAdmin
    .from(table)
    .select('id', { count: 'exact', head: true })
    .eq('author_id', authorId)
    .gte('created_at', since)
  return count ?? 0
}

/** Which of these posts the viewer has upvoted. */
export async function getVotedIds(userId: string | null, postIds: string[]): Promise<Set<string>> {
  if (!userId || !supabaseAdmin || postIds.length === 0) return new Set()
  const { data } = await supabaseAdmin.from('votes').select('post_id').eq('user_id', userId).in('post_id', postIds)
  return new Set((data ?? []).map((r: { post_id: string }) => r.post_id))
}
