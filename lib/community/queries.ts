// Community reads. Public content goes through the public client (RLS: visible posts and
// comments only, public profile columns only). Empty arrays/null on any failure, never a crash.
import { supabase } from '@/lib/supabase'
import { LIMITS } from './constants'
import type { Community, CommentWithAuthor, FeedPost, Profile } from './types'

const PROFILE_COLUMNS =
  'id, handle, display_name, headline, country, city, building, avatar_url, website_url, linkedin_url, x_url, github_url, is_founding, verification_status, verified_at, created_at'

export async function getCommunities(): Promise<Community[]> {
  if (!supabase) return []
  try {
    const { data, error } = await supabase.from('communities').select('*').order('sort_order')
    return error || !data ? [] : (data as Community[])
  } catch {
    return []
  }
}

export async function getCommunity(slug: string): Promise<Community | null> {
  if (!supabase || !/^[a-z0-9-]{1,40}$/.test(slug)) return null
  try {
    const { data, error } = await supabase.from('communities').select('*').eq('slug', slug).maybeSingle()
    return error || !data ? null : (data as Community)
  } catch {
    return null
  }
}

export type FeedSort = 'hot' | 'new'

export async function getFeed(opts: { sort?: FeedSort; community?: string; authorId?: string; page?: number; limit?: number } = {}): Promise<FeedPost[]> {
  if (!supabase) return []
  const limit = opts.limit ?? LIMITS.pageSize
  const page = Math.max(0, opts.page ?? 0)
  try {
    let q = supabase.from('feed_posts').select('*')
    if (opts.community) q = q.eq('community_slug', opts.community)
    if (opts.authorId) q = q.eq('author_id', opts.authorId)
    q = opts.sort === 'new' ? q.order('created_at', { ascending: false }) : q.order('hot_rank', { ascending: false })
    const { data, error } = await q.range(page * limit, page * limit + limit - 1)
    return error || !data ? [] : (data as FeedPost[])
  } catch {
    return []
  }
}

export async function getPost(id: string): Promise<FeedPost | null> {
  if (!supabase || !/^[0-9a-f-]{36}$/i.test(id)) return null
  try {
    const { data, error } = await supabase.from('feed_posts').select('*').eq('id', id).maybeSingle()
    return error || !data ? null : (data as FeedPost)
  } catch {
    return null
  }
}

export async function getComments(postId: string): Promise<CommentWithAuthor[]> {
  if (!supabase) return []
  try {
    const { data, error } = await supabase
      .from('comments')
      .select('id, post_id, author_id, parent_id, body, created_at, author:profiles(handle, display_name, avatar_url, verification_status, is_founding)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
      .limit(500)
    if (error || !data) return []
    return (data as unknown as (Omit<CommentWithAuthor, 'author'> & { author: CommentWithAuthor['author'] | CommentWithAuthor['author'][] })[]).map((c) => ({
      ...c,
      author: Array.isArray(c.author) ? c.author[0] ?? null : c.author,
    }))
  } catch {
    return []
  }
}

export async function getProfileByHandle(handle: string): Promise<Profile | null> {
  if (!supabase || !/^[a-z0-9_]{3,20}$/.test(handle)) return null
  try {
    const { data, error } = await supabase.from('profiles').select(PROFILE_COLUMNS).eq('handle', handle).maybeSingle()
    return error || !data ? null : (data as Profile)
  } catch {
    return null
  }
}

/** Latest verified founding builders, for the Home strip. */
export async function getFeaturedBuilders(limit = 8): Promise<Profile[]> {
  if (!supabase) return []
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('verification_status', 'verified')
      .eq('is_founding', true)
      .order('verified_at', { ascending: false })
      .limit(limit)
    return error || !data ? [] : (data as Profile[])
  } catch {
    return []
  }
}

export async function getSitemapCommunity(): Promise<{ posts: { id: string; created_at: string }[]; profiles: { handle: string; created_at: string }[] }> {
  if (!supabase) return { posts: [], profiles: [] }
  try {
    const [p, pr] = await Promise.all([
      supabase.from('feed_posts').select('id, created_at').order('created_at', { ascending: false }).limit(1000),
      supabase.from('profiles').select('handle, created_at').eq('verification_status', 'verified').limit(1000),
    ])
    return { posts: (p.data as { id: string; created_at: string }[]) ?? [], profiles: (pr.data as { handle: string; created_at: string }[]) ?? [] }
  } catch {
    return { posts: [], profiles: [] }
  }
}
