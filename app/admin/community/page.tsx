import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { AdminAction } from '@/components/admin/AdminAction'
import { timeAgo } from '@/lib/community/format'

export const dynamic = 'force-dynamic'

interface HeldPost {
  id: string
  title: string
  body: string | null
  url: string | null
  moderation_reason: string | null
  created_at: string
  author: { handle: string; display_name: string } | null
}
interface HeldComment {
  id: string
  post_id: string
  body: string
  moderation_reason: string | null
  created_at: string
  author: { handle: string; display_name: string } | null
}
interface OpenReport {
  target_type: 'post' | 'comment' | 'profile'
  target_id: string
  reason: string | null
  created_at: string
}

function one<T>(v: T | T[] | null): T | null {
  return Array.isArray(v) ? v[0] ?? null : v
}

const CARD = 'grid gap-2 rounded-lg border-hairline border-border-strong bg-surface-raised p-4'

export default async function AdminCommunityPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  if (!supabaseAdmin) return <p>Supabase isn’t configured.</p>
  const handle = typeof searchParams.handle === 'string' ? searchParams.handle.toLowerCase().replace(/^@/, '') : ''

  const [posts, comments, reports, member] = await Promise.all([
    supabaseAdmin.from('posts').select('id, title, body, url, moderation_reason, created_at, author:profiles(handle, display_name)').eq('status', 'held').order('created_at').limit(100),
    supabaseAdmin.from('comments').select('id, post_id, body, moderation_reason, created_at, author:profiles(handle, display_name)').eq('status', 'held').order('created_at').limit(100),
    supabaseAdmin.from('reports').select('target_type, target_id, reason, created_at').is('resolved_at', null).order('created_at').limit(300),
    handle ? supabaseAdmin.from('profiles').select('id, handle, display_name, verification_status').eq('handle', handle).maybeSingle() : Promise.resolve({ data: null }),
  ])

  const heldPosts = ((posts.data ?? []) as unknown as (HeldPost & { author: HeldPost['author'] | HeldPost['author'][] })[]).map((p) => ({ ...p, author: one(p.author) }))
  const heldComments = ((comments.data ?? []) as unknown as (HeldComment & { author: HeldComment['author'] | HeldComment['author'][] })[]).map((c) => ({ ...c, author: one(c.author) }))
  const grouped = new Map<string, { type: OpenReport['target_type']; id: string; count: number; reasons: string[] }>()
  for (const r of (reports.data ?? []) as OpenReport[]) {
    const key = `${r.target_type}:${r.target_id}`
    const g = grouped.get(key) ?? { type: r.target_type, id: r.target_id, count: 0, reasons: [] }
    g.count++
    if (r.reason) g.reasons.push(r.reason)
    grouped.set(key, g)
  }
  const reportGroups = Array.from(grouped.values()).sort((a, b) => b.count - a.count)
  const found = member.data as { id: string; handle: string; display_name: string; verification_status: string } | null

  return (
    <div className="grid gap-10">
      <section className="grid gap-3">
        <h1 className="font-display text-title-1 font-bold">Held posts ({heldPosts.length})</h1>
        {heldPosts.length === 0 && <p className="text-text-muted">Nothing waiting.</p>}
        {heldPosts.map((p) => (
          <div key={p.id} className={CARD}>
            <p className="text-[13px] text-text-muted">
              {p.author ? `@${p.author.handle}` : 'unknown'} · {timeAgo(p.created_at)} · reason: {p.moderation_reason ?? '—'}
            </p>
            <p className="font-bold">{p.title}</p>
            {p.body && <p className="whitespace-pre-line text-[15px]">{p.body.slice(0, 1500)}</p>}
            {p.url && <p className="break-all font-mono text-data-sm">{p.url}</p>}
            <div className="flex flex-wrap gap-2">
              <AdminAction endpoint="/admin/api/moderate" body={{ action: 'approve', target_type: 'post', target_id: p.id }} label="Approve" variant="primary" />
              <AdminAction endpoint="/admin/api/moderate" body={{ action: 'remove', target_type: 'post', target_id: p.id }} label="Remove" />
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-title-1 font-bold">Held comments ({heldComments.length})</h2>
        {heldComments.length === 0 && <p className="text-text-muted">Nothing waiting.</p>}
        {heldComments.map((c) => (
          <div key={c.id} className={CARD}>
            <p className="text-[13px] text-text-muted">
              {c.author ? `@${c.author.handle}` : 'unknown'} · {timeAgo(c.created_at)} · reason: {c.moderation_reason ?? '—'} ·{' '}
              <Link href={`/p/${c.post_id}`} className="text-text-link">
                post
              </Link>
            </p>
            <p className="whitespace-pre-line text-[15px]">{c.body.slice(0, 1500)}</p>
            <div className="flex flex-wrap gap-2">
              <AdminAction endpoint="/admin/api/moderate" body={{ action: 'approve', target_type: 'comment', target_id: c.id }} label="Approve" variant="primary" />
              <AdminAction endpoint="/admin/api/moderate" body={{ action: 'remove', target_type: 'comment', target_id: c.id }} label="Remove" />
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-title-1 font-bold">Open reports ({reportGroups.length})</h2>
        {reportGroups.length === 0 && <p className="text-text-muted">No open reports.</p>}
        {reportGroups.map((g) => (
          <div key={`${g.type}:${g.id}`} className={CARD}>
            <p className="text-[14px]">
              <span className="font-semibold">{g.type}</span> · {g.count} {g.count === 1 ? 'report' : 'reports'} ·{' '}
              {g.type === 'post' ? (
                <Link href={`/p/${g.id}`} className="text-text-link">
                  open post
                </Link>
              ) : (
                <span className="font-mono text-data-sm">{g.id}</span>
              )}
            </p>
            {g.reasons.length > 0 && (
              <ul className="list-disc pl-5 text-[14px] text-text-muted">
                {g.reasons.slice(0, 5).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              <AdminAction endpoint="/admin/api/moderate" body={{ action: 'dismiss', target_type: g.type, target_id: g.id }} label="Dismiss" />
              {g.type !== 'profile' ? (
                <AdminAction endpoint="/admin/api/moderate" body={{ action: 'remove', target_type: g.type, target_id: g.id }} label="Remove it" variant="primary" />
              ) : (
                <AdminAction endpoint="/admin/api/moderate" body={{ action: 'suspend', target_type: 'profile', target_id: g.id }} label="Suspend member" variant="primary" confirm="Suspend this member and hide all their posts and comments?" />
              )}
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-title-1 font-bold">Find a member</h2>
        <form className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="handle">
            Handle
          </label>
          <input id="handle" name="handle" defaultValue={handle} placeholder="handle" className="min-h-hit-min rounded-md border-thin border-border-strong bg-surface-overlay px-3" />
          <button type="submit" className="min-h-hit-min rounded-pill bg-ink-900 px-4 text-sm font-semibold text-cream-200">
            Find
          </button>
        </form>
        {handle && !found && <p className="text-text-muted">No member with that handle.</p>}
        {found && (
          <div className={CARD}>
            <p>
              <Link href={`/b/${found.handle}`} className="font-semibold text-text-link">
                {found.display_name} (@{found.handle})
              </Link>{' '}
              · {found.verification_status}
            </p>
            <div>
              <AdminAction endpoint="/admin/api/moderate" body={{ action: 'suspend', target_type: 'profile', target_id: found.id }} label="Suspend member" variant="primary" confirm="Suspend this member and hide all their posts and comments?" />
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
