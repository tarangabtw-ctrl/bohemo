import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo'
import { getCommunities } from '@/lib/community/queries'
import { getViewer } from '@/lib/community/server'
import { NewPostForm } from '@/components/community/NewPostForm'
import { Button } from '@/components/Button'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...buildMetadata({ title: 'New post — Bohemo', description: 'Share what you’re shipping with AI builders across India and Southeast Asia.', path: '/new' }),
  robots: { index: false, follow: false },
}

export default async function NewPostPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const c = typeof searchParams.c === 'string' ? searchParams.c : undefined
  const viewer = await getViewer()
  if (!viewer) redirect(`/sign-in?next=${encodeURIComponent(c ? `/new?c=${c}` : '/new')}`)
  if (!viewer.profile) redirect(`/welcome?next=${encodeURIComponent('/new')}`)
  const communities = await getCommunities()
  const status = viewer.profile.verification_status

  return (
    <div className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <h1 className="mb-6 font-display text-display-m font-extrabold text-text-strong">New post</h1>
      {status === 'verified' ? (
        <NewPostForm communities={communities} defaultCommunity={communities.some((x) => x.slug === c) ? c : undefined} />
      ) : (
        <div className="grid gap-3 rounded-lg border-hairline border-border-strong bg-surface-raised p-5">
          <h2 className="font-display text-title-2 font-bold">Posting opens once you’re verified.</h2>
          <p className="text-body text-text-muted">
            {status === 'requested'
              ? 'Your link is in the queue. A person checks it, usually within a day. You can comment and upvote meanwhile.'
              : status === 'rejected'
                ? 'Your account can’t post. If you think that’s a mistake, email us.'
                : 'Add one link that shows you build (LinkedIn, GitHub, X, or a live product) and we’ll check it.'}
          </p>
          {status === 'none' && <Button href="/settings/profile">Add a verification link</Button>}
          {status !== 'none' && (
            <Button variant="secondary" href="/feed">
              Back to the feed
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
