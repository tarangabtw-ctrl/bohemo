import type { PostType } from './types'

export const COUNTRIES = [
  'India',
  'Indonesia',
  'Vietnam',
  'Philippines',
  'Thailand',
  'Malaysia',
  'Singapore',
  'Bangladesh',
  'Sri Lanka',
  'Pakistan',
  'Nepal',
  'Other',
] as const

export const POST_TYPES: { id: PostType; label: string; hint: string }[] = [
  { id: 'shipped', label: 'Shipped', hint: 'Something you built or launched' },
  { id: 'ask', label: 'Ask', hint: 'A question for other builders' },
  { id: 'hiring', label: 'Hiring', hint: 'A role you need to fill' },
  { id: 'discussion', label: 'Discussion', hint: 'Start a conversation' },
]

export const POST_TYPE_LABEL: Record<PostType, string> = {
  shipped: 'Shipped',
  ask: 'Ask',
  hiring: 'Hiring',
  discussion: 'Discussion',
}

export const LIMITS = {
  postsPerDay: 5,
  commentsPerDay: 50,
  accountsPerIpPerDay: 3,
  reportsToHold: 3,
  pageSize: 20,
} as const

export const RESERVED_HANDLES = new Set([
  'admin', 'api', 'auth', 'b', 'p', 'c', 'new', 'feed', 'settings', 'sign-in', 'welcome', 'tools', 'news',
  'about', 'pricing', 'guidelines', 'bohemo', 'support', 'help',
])
