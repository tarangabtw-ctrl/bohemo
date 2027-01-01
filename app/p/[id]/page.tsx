import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { getComments, getPost } from '@/lib/community/queries'
import { getViewer, getVotedIds } from '@/lib/community/server'
import { POST_TYPE_LABEL } from '@/lib/community/constants'
import { hostOf, timeAgo } from '@/lib/community/format'
import { Avatar } from '@/components/community/Avatar'
import { BuilderBadges } from '@/components/community/BuilderBadges'
import { UpvoteButton } from '@/components/community/UpvoteButton'
import { PostBody } from '@/components/community/PostBody'
import { ReportButton } from '@/components/community/ReportButton'
import { ShareButtons } from '@/components/community/ShareButtons'
import { CommentSection } from '@/components/community/CommentSection'
import { Icon } from '@/components/Icon'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const post = await getPost(params.id)
  if (!post) return { title: 'Not found — Bohemo', robots: { index: false } }
  const description = (post.body ?? `${POST_TYPE_LABEL[post.type]} by ${post.author_name} in ${post.community_name}`).slice(0, 160)
  const meta = buildMetadata({ title: `${post.title} — Bohemo`, description, path: `/p/${post.id}`, type: 'article', publishedTime: post.created_at })
  // The post's own share card (app/p/[id]/opengraph-image.tsx) replaces the site-wide image.
  return { ...meta, openGraph: { ...meta.openGraph, images: undefined }, twitter: { card: 'summary_large_image', title: post.title, description } }
}

export default async function PostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id)
  if (!post) notFound()
  const [viewer, comments] = await Promise.all([getViewer(), getComments(post.id)])
  const voted = await getVotedIds(viewer?.user.id ?? null, [post.id])
  const profile = viewer?.profile ?? null
  const viewerForComments = profile
    ? { id: profile.id, handle: profile.handle, display_name: profile.display_name, avatar_url: profile.avatar_url, verification_status: profile.verification_status, is_founding: profile.is_founding }
    : null

  return (
    <div className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <Link href={`/c/${post.community_slug}`} className="inline-flex min-h-hit-min items-center gap-1.5 text-sm font-semibold text-text-link no-underline hover:underline">
        <Icon name="arrow-left" size={16} />
        {post.community_name}
      </Link>
      <article className="mt-2 grid gap-4">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="rounded-pill bg-fill-tag px-2.5 py-0.5 font-semibold text-text-strong">{POST_TYPE_LABEL[post.type]}</span>
          <span className="font-mono text-data-sm text-text-muted">{timeAgo(post.created_at)}</span>
        </div>
        <h1 className="text-balance font-display text-display-m font-extrabold text-text-strong">{post.title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/b/${post.author_handle}`} className="inline-flex min-h-hit-min items-center gap-2 font-semibold text-text-strong no-underline hover:underline">
            <Avatar name={post.author_name} src={post.author_avatar} size={32} />
            {post.author_name}
          </Link>
          <BuilderBadges verification={post.author_verification} founding={post.author_is_founding} />
        </div>
        {post.url && (
          <a href={post.url} target="_blank" rel="nofollow ugc noopener noreferrer" className="inline-flex min-h-hit-min items-center gap-2 justify-self-start rounded-pill border-thin border-border-strong bg-surface-raised px-4 text-sm font-semibold text-text-strong no-underline hover:border-ink-900">
            <Icon name="external-link" size={16} />
            {hostOf(post.url)}
          </a>
        )}
        {post.body && <PostBody text={post.body} className="text-body-lg" />}
        <div className="flex flex-wrap items-center gap-4 border-y-hairline border-border-hairline py-3">
          <UpvoteButton postId={post.id} initialCount={post.upvotes} initialVoted={voted.has(post.id)} signedIn={!!viewer} isOwn={viewer?.user.id === post.author_id} compact />
          <ShareButtons url={`${SITE_URL}/p/${post.id}`} text={post.title} target="post" />
          <span className="ml-auto">
            <ReportButton targetType="post" targetId={post.id} signedIn={!!viewer} returnTo={`/p/${post.id}`} />
          </span>
        </div>
      </article>
      <div className="mt-8">
        <CommentSection postId={post.id} initial={comments} viewer={viewerForComments} needsProfile={!!viewer && !profile} />
      </div>
    </div>
  )
}
