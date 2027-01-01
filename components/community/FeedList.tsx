import Link from 'next/link'
import { PostCard } from './PostCard'
import { EmptyState } from '../EmptyState'
import { LIMITS } from '@/lib/community/constants'
import type { FeedPost } from '@/lib/community/types'
import type { FeedSort } from '@/lib/community/queries'

interface FeedListProps {
  posts: FeedPost[]
  viewerId: string | null
  voted: Set<string>
  basePath: string
  sort: FeedSort
  page: number
  showCommunity?: boolean
  emptyTitle?: string
  emptyBody?: string
  emptyHref?: string
  emptyLabel?: string
}

const TAB = 'inline-flex min-h-hit-min items-center rounded-pill px-4 text-[15px] font-semibold no-underline outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring focus-visible:outline-offset-2'

export function FeedTabs({ basePath, sort }: { basePath: string; sort: FeedSort }) {
  return (
    <nav aria-label="Sort posts" className="flex gap-1">
      {(['hot', 'new'] as const).map((s) => (
        <Link
          key={s}
          href={s === 'hot' ? basePath : `${basePath}?sort=new`}
          aria-current={sort === s ? 'page' : undefined}
          className={`${TAB} ${sort === s ? 'bg-ink-900 text-cream-200' : 'text-ink-700 hover:bg-cream-300'}`}
        >
          {s === 'hot' ? 'Hot' : 'New'}
        </Link>
      ))}
    </nav>
  )
}

export function FeedList({ posts, viewerId, voted, basePath, sort, page, showCommunity = true, emptyTitle, emptyBody, emptyHref, emptyLabel }: FeedListProps) {
  if (posts.length === 0 && page === 0) {
    return <EmptyState title={emptyTitle ?? 'No posts yet.'} body={emptyBody ?? 'Be the first. Share what you’re shipping.'} actionHref={emptyHref ?? '/new'} actionLabel={emptyLabel ?? 'New post'} />
  }
  const q = (p: number) => {
    const params = new URLSearchParams()
    if (sort === 'new') params.set('sort', 'new')
    if (p > 0) params.set('page', String(p))
    const s = params.toString()
    return s ? `${basePath}?${s}` : basePath
  }
  return (
    <div>
      <div className="border-t-hairline border-border-hairline">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} viewerId={viewerId} voted={voted.has(p.id)} showCommunity={showCommunity} />
        ))}
      </div>
      {posts.length === 0 && <p className="py-6 text-text-muted">That’s everything.</p>}
      <div className="flex justify-between gap-3 py-5">
        {page > 0 ? (
          <Link href={q(page - 1)} className={`${TAB} border-thin border-border-strong text-text-strong hover:border-ink-900`}>
            ← Newer
          </Link>
        ) : (
          <span />
        )}
        {posts.length === LIMITS.pageSize && (
          <Link href={q(page + 1)} className={`${TAB} border-thin border-border-strong text-text-strong hover:border-ink-900`}>
            More →
          </Link>
        )}
      </div>
    </div>
  )
}
