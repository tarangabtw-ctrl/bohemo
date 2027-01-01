import Link from 'next/link'
import { buildMetadata } from '@/lib/seo'
import { getCommunities } from '@/lib/community/queries'
import { EmptyState } from '@/components/EmptyState'

export const revalidate = 300

export const metadata = buildMetadata({
  title: 'Communities — Bohemo',
  description: 'Communities for AI builders: India, Southeast Asia, agents, Indic AI, and asking for help.',
  path: '/c',
})

export default async function CommunitiesPage() {
  const communities = await getCommunities()
  return (
    <div className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <h1 className="font-display text-display-m font-extrabold text-text-strong">Communities</h1>
      <p className="mt-1 text-body text-text-muted">Pick the room that fits what you’re working on.</p>
      {communities.length === 0 ? (
        <EmptyState kind="error" title="Communities didn’t load." body="Try again in a minute." actionHref="/c" actionLabel="Try again" />
      ) : (
        <ul className="mt-6 grid gap-3">
          {communities.map((c) => (
            <li key={c.slug}>
              <Link href={`/c/${c.slug}`} className="grid min-h-hit-min gap-1 rounded-lg border-hairline border-border-strong bg-surface-raised p-4 no-underline hover:border-ink-900 md:p-5">
                <span className="font-display text-title-2 font-bold text-text-strong">{c.name}</span>
                <span className="text-[15px] text-text-muted">{c.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
