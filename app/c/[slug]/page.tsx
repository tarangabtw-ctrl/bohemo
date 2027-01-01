import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo'
import { getCommunities, getCommunity, getFeed } from '@/lib/community/queries'
import { getViewer, getVotedIds } from '@/lib/community/server'
import { parseFeedParams } from '@/lib/community/page'
import { FeedList, FeedTabs } from '@/components/community/FeedList'
import { CommunityRail } from '@/components/community/CommunityRail'
import { Button } from '@/components/Button'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const c = await getCommunity(params.slug)
  if (!c) return { title: 'Not found — Bohemo', robots: { index: false } }
  return buildMetadata({ title: `${c.name} — Bohemo`, description: c.description, path: `/c/${c.slug}` })
}

export default async function CommunityPage({ params, searchParams }: { params: { slug: string }; searchParams: Record<string, string | string[] | undefined> }) {
  const community = await getCommunity(params.slug)
  if (!community) notFound()
  const { sort, page } = parseFeedParams(searchParams)
  const [viewer, posts, communities] = await Promise.all([getViewer(), getFeed({ sort, page, community: community.slug }), getCommunities()])
  const voted = await getVotedIds(viewer?.user.id ?? null, posts.map((p) => p.id))
  const base = `/c/${community.slug}`

  return (
    <div className="mx-auto grid max-w-container gap-8 px-4 py-6 md:grid-cols-[minmax(0,1fr)_280px] md:px-6 md:py-10">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-label font-medium uppercase text-text-muted">Community</p>
            <h1 className="font-display text-display-m font-extrabold text-text-strong">{community.name}</h1>
            <p className="mt-1 text-body text-text-muted">{community.description}</p>
          </div>
          <Button href={`/new?c=${community.slug}`} icon="plus">
            Post here
          </Button>
        </div>
        <div className="mb-3">
          <FeedTabs basePath={base} sort={sort} />
        </div>
        <FeedList
          posts={posts}
          viewerId={viewer?.user.id ?? null}
          voted={voted}
          basePath={base}
          sort={sort}
          page={page}
          showCommunity={false}
          emptyTitle={`No posts in ${community.name} yet.`}
          emptyBody="Be the first."
          emptyHref={`/new?c=${community.slug}`}
          emptyLabel={`Post in ${community.name}`}
        />
      </div>
      <aside className="hidden md:block">
        <CommunityRail communities={communities} current={community.slug} />
      </aside>
    </div>
  )
}
