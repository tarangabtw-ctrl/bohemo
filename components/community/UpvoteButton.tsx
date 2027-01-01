'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Icon } from '../Icon'
import { callApi } from '@/lib/community/client'
import { track } from '@/lib/analytics'

interface UpvoteButtonProps {
  postId: string
  initialCount: number
  initialVoted: boolean
  signedIn: boolean
  isOwn: boolean
  compact?: boolean
}

export function UpvoteButton({ postId, initialCount, initialVoted, signedIn, isOwn, compact }: UpvoteButtonProps) {
  const router = useRouter()
  const [count, setCount] = useState(initialCount)
  const [voted, setVoted] = useState(initialVoted)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)

  async function toggle() {
    if (!signedIn) {
      router.push(`/sign-in?next=${encodeURIComponent(`/p/${postId}`)}`)
      return
    }
    if (isOwn || busy) return
    const next = !voted
    setBusy(true)
    setVoted(next)
    setCount((c) => c + (next ? 1 : -1))
    const res = await callApi<{ upvotes: number; voted: boolean }>('/api/votes', { post_id: postId }, next ? 'POST' : 'DELETE')
    setBusy(false)
    if (!res.ok) {
      setVoted(!next)
      setCount((c) => c + (next ? -1 : 1))
      setNote(res.data.error ?? 'Try again.')
      return
    }
    setNote(null)
    setCount(res.data.upvotes)
    if (next) track('post_upvoted', { id: postId })
  }

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={toggle}
        disabled={isOwn}
        aria-pressed={voted}
        aria-label={isOwn ? `${count} upvotes on your post` : voted ? `Remove upvote (${count})` : `Upvote (${count})`}
        title={isOwn ? 'You can’t upvote your own post' : undefined}
        className={`flex min-h-hit-min ${compact ? 'min-w-hit-min' : 'min-w-[52px]'} flex-col items-center justify-center rounded-md border-thin px-2 py-1 font-mono text-data outline-none transition-colors duration-fast focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring focus-visible:outline-offset-2 disabled:cursor-default ${
          voted ? 'border-ink-900 bg-ink-900 text-cream-200' : 'border-border-strong bg-surface-raised text-text-strong hover:border-ink-900'
        }`}
      >
        <Icon name="chevron-up" size={18} strokeWidth={2.25} />
        <span>{count}</span>
      </button>
      {note && (
        <span role="status" className="mt-1 max-w-[120px] text-center text-[12px] text-negative">
          {note}
        </span>
      )}
    </div>
  )
}
