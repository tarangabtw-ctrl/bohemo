import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { AdminAction } from '@/components/admin/AdminAction'
import { timeAgo } from '@/lib/community/format'

export const dynamic = 'force-dynamic'

const CARD = 'grid gap-2 rounded-lg border-hairline border-border-strong bg-surface-raised p-4'

interface Req {
  id: string
  handle: string
  display_name: string
  headline: string | null
  country: string
  verification_link: string | null
  is_founding: boolean
  created_at: string
}
interface Claim {
  id: string
  name: string
  email: string
  country: string
  building: string
  link: string | null
  source: string | null
  created_at: string
}

export default async function VerifyPage() {
  if (!supabaseAdmin) return <p>Supabase isn’t configured.</p>
  const [reqs, claims, counts] = await Promise.all([
    supabaseAdmin.from('profiles').select('id, handle, display_name, headline, country, verification_link, is_founding, created_at').eq('verification_status', 'requested').order('is_founding', { ascending: false }).order('created_at').limit(200),
    supabaseAdmin.from('founding_claims').select('id, name, email, country, building, link, source, created_at').is('claimed_user_id', null).order('created_at').limit(500),
    supabaseAdmin.from('founding_claims').select('id', { count: 'exact', head: true }),
  ])
  const requests = (reqs.data ?? []) as Req[]
  const pending = (claims.data ?? []) as Claim[]

  return (
    <div className="grid gap-10">
      <section className="grid gap-3">
        <h1 className="font-display text-title-1 font-bold">Verification requests ({requests.length})</h1>
        {requests.length === 0 && <p className="text-text-muted">Nobody waiting.</p>}
        {requests.map((r) => (
          <div key={r.id} className={CARD}>
            <p>
              <Link href={`/b/${r.handle}`} className="font-semibold text-text-link">
                {r.display_name} (@{r.handle})
              </Link>{' '}
              {r.is_founding && <span className="rounded-pill border-hairline border-border-ink px-2 text-[12px] font-semibold">Founding</span>}
            </p>
            <p className="text-[14px] text-text-muted">
              {r.headline ?? '—'} · {r.country} · joined {timeAgo(r.created_at)}
            </p>
            {r.verification_link && (
              <a href={r.verification_link} target="_blank" rel="noopener noreferrer nofollow" className="break-all font-mono text-data-sm text-text-link">
                {r.verification_link}
              </a>
            )}
            <div className="flex flex-wrap gap-2">
              <AdminAction endpoint="/admin/api/verify" body={{ id: r.id, action: 'approve' }} label="Verify" variant="primary" />
              <AdminAction endpoint="/admin/api/verify" body={{ id: r.id, action: 'reject' }} label="Reject" confirm="Reject this member? They won’t be able to post or comment." />
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-3">
        <h2 className="font-display text-title-1 font-bold">
          Founding claims not signed up yet ({pending.length} of {counts.count ?? 0})
        </h2>
        <p className="text-[14px] text-text-muted">Nudge these people with the invite link. They get the founding badge automatically when they sign in with the same email.</p>
        {pending.length === 0 && <p className="text-text-muted">Everyone who claimed a spot has signed up.</p>}
        {pending.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b-hairline border-border-strong">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Country</th>
                  <th className="py-2 pr-3">Building</th>
                  <th className="py-2 pr-3">Source</th>
                  <th className="py-2">When</th>
                </tr>
              </thead>
              <tbody>
                {pending.map((c) => (
                  <tr key={c.id} className="border-b-hairline border-border-hairline align-top">
                    <td className="py-2 pr-3 font-semibold">{c.link ? <a href={c.link} target="_blank" rel="noopener noreferrer nofollow" className="text-text-link">{c.name}</a> : c.name}</td>
                    <td className="py-2 pr-3 font-mono text-data-sm">{c.email}</td>
                    <td className="py-2 pr-3">{c.country}</td>
                    <td className="py-2 pr-3">{c.building}</td>
                    <td className="py-2 pr-3 font-mono text-data-sm">{c.source ?? '—'}</td>
                    <td className="py-2 font-mono text-data-sm">{timeAgo(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
