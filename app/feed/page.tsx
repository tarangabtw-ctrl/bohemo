import { buildMetadata } from '@/lib/seo'
import { getCommunities, getFeed } from '@/lib/community/queries'
import { getViewer, getVotedIds } from '@/lib/community/server'
import { parseFeedParams } from '@/lib/community/page'
import { FeedList, FeedTabs } from '@/components/community/FeedList'
import { CommunityRail } from '@/components/community/CommunityRail'
import { Button } from '@/components/Button'

export const dynamic = 'force-dynamic'

export const metadata = buildMetadata({
  title: 'Feed — Bohemo',
  description: 'What AI builders across India and Southeast Asia are shipping, asking and hiring for.',
  path: '/feed',
})

export default async function FeedPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const { sort, page } = parseFeedParams(searchParams)
  const [viewer, posts, communities] = await Promise.all([getViewer(), getFeed({ sort, page }), getCommunities()])
  const voted = await getVotedIds(viewer?.user.id ?? null, posts.map((p) => p.id))

  return (
    <div className="mx-auto grid max-w-container gap-8 px-4 py-6 md:grid-cols-[minmax(0,1fr)_280px] md:px-6 md:py-10">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-display-m font-extrabold text-text-strong">The feed</h1>
            <p className="mt-1 text-body text-text-muted">What builders across India and Southeast Asia are shipping.</p>
          </div>
          <Button href="/new" icon="plus">
            New post
          </Button>
        </div>
        <div className="mb-3">
          <FeedTabs basePath="/feed" sort={sort} />
        </div>
        <FeedList posts={posts} viewerId={viewer?.user.id ?? null} voted={voted} basePath="/feed" sort={sort} page={page} />
      </div>
      <aside className="hidden md:block">
        <CommunityRail communities={communities} />
      </aside>
    </div>
  )
}
