import Link from 'next/link'
import type { Community } from '@/lib/community/types'

export function CommunityRail({ communities, current }: { communities: Community[]; current?: string }) {
  if (communities.length === 0) return null
  return (
    <nav aria-label="Communities" className="grid gap-1">
      <h2 className="mb-1 font-mono text-label font-medium uppercase text-text-muted">Communities</h2>
      {communities.map((c) => (
        <Link
          key={c.slug}
          href={`/c/${c.slug}`}
          aria-current={current === c.slug ? 'page' : undefined}
          className={`grid min-h-hit-min content-center rounded-md px-3 py-2 no-underline outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring ${
            current === c.slug ? 'bg-ink-900 text-cream-200' : 'text-text-strong hover:bg-cream-300'
          }`}
        >
          <span className="text-[15px] font-semibold">{c.name}</span>
          <span className={`text-[13px] ${current === c.slug ? 'text-cream-200' : 'text-text-muted'}`}>{c.description}</span>
        </Link>
      ))}
    </nav>
  )
}
