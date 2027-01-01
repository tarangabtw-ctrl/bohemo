export type PostType = 'shipped' | 'ask' | 'hiring' | 'discussion'
export type ContentStatus = 'pending' | 'visible' | 'held' | 'removed'
export type VerificationStatus = 'none' | 'requested' | 'verified' | 'rejected'

export interface Community {
  slug: string
  name: string
  description: string
  sort_order: number
}

/** The public columns of a profile. */
export interface Profile {
  id: string
  handle: string
  display_name: string
  headline: string | null
  country: string
  city: string | null
  building: string | null
  avatar_url: string | null
  website_url: string | null
  linkedin_url: string | null
  x_url: string | null
  github_url: string | null
  is_founding: boolean
  verification_status: VerificationStatus
  verified_at: string | null
  created_at: string
}

/** Your own profile, including the private columns. Server only. */
export interface OwnProfile extends Profile {
  verification_link: string | null
}

/** One row of the public.feed_posts view. */
export interface FeedPost {
  id: string
  author_id: string
  community_slug: string
  type: PostType
  title: string
  body: string | null
  url: string | null
  upvotes: number
  comment_count: number
  created_at: string
  author_handle: string
  author_name: string
  author_avatar: string | null
  author_verification: VerificationStatus
  author_is_founding: boolean
  community_name: string
  hot_rank: number
}

export interface CommentWithAuthor {
  id: string
  post_id: string
  author_id: string
  parent_id: string | null
  body: string
  created_at: string
  author: Pick<Profile, 'handle' | 'display_name' | 'avatar_url' | 'verification_status' | 'is_founding'> | null
}
