import Link from 'next/link'
import { Avatar } from './Avatar'
import { BuilderBadges } from './BuilderBadges'
import { UpvoteButton } from './UpvoteButton'
import { Icon } from '../Icon'
import { POST_TYPE_LABEL } from '@/lib/community/constants'
import { hostOf, timeAgo } from '@/lib/community/format'
import type { FeedPost } from '@/lib/community/types'

interface PostCardProps {
  post: FeedPost
  viewerId: string | null
  voted: boolean
  showCommunity?: boolean
}

export function PostCard({ post, viewerId, voted, showCommunity = true }: PostCardProps) {
  return (
    <article className="flex gap-3 border-b-hairline border-border-hairline py-4 md:gap-4">
      <UpvoteButton postId={post.id} initialCount={post.upvotes} initialVoted={voted} signedIn={!!viewerId} isOwn={viewerId === post.author_id} />
      <div className="grid min-w-0 flex-1 gap-1.5">
        <div className="flex flex-wrap items-center gap-2 text-[13px]">
          <span className="rounded-pill bg-fill-tag px-2.5 py-0.5 font-semibold text-text-strong">{POST_TYPE_LABEL[post.type]}</span>
          {showCommunity && (
            <Link href={`/c/${post.community_slug}`} className="font-semibold text-text-link no-underline hover:underline">
              {post.community_name}
            </Link>
          )}
          <span className="font-mono text-data-sm text-text-muted">{timeAgo(post.created_at)}</span>
        </div>
        <h3 className="text-title-3 font-bold text-text-strong">
          <Link href={`/p/${post.id}`} className="text-text-strong no-underline hover:underline">
            {post.title}
          </Link>
        </h3>
        {post.url && (
          <a href={post.url} target="_blank" rel="nofollow ugc noopener noreferrer" className="inline-flex items-center gap-1 justify-self-start text-[13.5px] text-text-link no-underline hover:underline">
            <Icon name="external-link" size={14} />
            {hostOf(post.url)}
          </a>
        )}
        <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-text-muted">
          <Link href={`/b/${post.author_handle}`} className="inline-flex min-h-[32px] items-center gap-2 font-semibold text-text-strong no-underline hover:underline">
            <Avatar name={post.author_name} src={post.author_avatar} size={24} />
            {post.author_name}
          </Link>
          <BuilderBadges verification={post.author_verification} founding={post.author_is_founding} />
          <Link href={`/p/${post.id}#comments`} className="ml-auto inline-flex min-h-[32px] items-center gap-1.5 text-text-muted no-underline hover:text-text-strong">
            <Icon name="message-circle" size={16} />
            <span className="font-mono text-data-sm">{post.comment_count}</span>
            <span className="sr-only">comments</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
