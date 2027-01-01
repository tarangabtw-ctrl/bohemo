'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Avatar } from './Avatar'
import { BuilderBadges } from './BuilderBadges'
import { PostBody } from './PostBody'
import { ReportButton } from './ReportButton'
import { callApi } from '@/lib/community/client'
import { timeAgo } from '@/lib/community/format'
import { track } from '@/lib/analytics'
import type { CommentWithAuthor, Profile } from '@/lib/community/types'

interface Viewer {
  id: string
  handle: string
  display_name: string
  avatar_url: string | null
  verification_status: Profile['verification_status']
  is_founding: boolean
}

interface CommentSectionProps {
  postId: string
  initial: CommentWithAuthor[]
  viewer: Viewer | null
  /** Signed in but hasn't finished onboarding. */
  needsProfile: boolean
}

function CommentForm({ postId, parentId, viewer, onPosted, onCancel }: { postId: string; parentId: string | null; viewer: Viewer; onPosted: (c: CommentWithAuthor, held: boolean) => void; onCancel?: () => void }) {
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim()) {
      setError('Write something first.')
      return
    }
    setBusy(true)
    const res = await callApi<{ comment: { id: string; status: string; parent_id: string | null; created_at: string } }>('/api/comments', { post_id: postId, parent_id: parentId, body })
    setBusy(false)
    if (!res.ok) {
      setError(res.data.errors?.body ?? res.data.error ?? 'That didn’t post. Try again.')
      return
    }
    const c = res.data.comment
    onPosted(
      {
        id: c.id,
        post_id: postId,
        author_id: viewer.id,
        parent_id: c.parent_id,
        body: body.trim(),
        created_at: c.created_at,
        author: { handle: viewer.handle, display_name: viewer.display_name, avatar_url: viewer.avatar_url, verification_status: viewer.verification_status, is_founding: viewer.is_founding },
      },
      c.status !== 'visible',
    )
    track('comment_created', { post_id: postId, reply: !!parentId })
    setBody('')
    setError(null)
  }

  return (
    <form onSubmit={submit} className="grid gap-2">
      <label className="sr-only" htmlFor={`c-${parentId ?? 'root'}`}>
        {parentId ? 'Your reply' : 'Your comment'}
      </label>
      <textarea
        id={`c-${parentId ?? 'root'}`}
        value={body}
        maxLength={2000}
        onChange={(e) => {
          setBody(e.target.value)
          setError(null)
        }}
        placeholder={parentId ? 'Reply…' : 'Add a comment…'}
        className="min-h-24 w-full resize-y rounded-md border-thin border-border-strong bg-surface-overlay px-4 py-3 text-body outline-none focus-visible:border-ink-900 focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring focus-visible:outline-offset-2"
      />
      {error && <p className="text-[13px] font-medium text-negative">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="min-h-hit-min rounded-pill bg-action-primary-bg px-5 text-sm font-semibold text-action-primary-fg hover:bg-action-primary-bg-hover disabled:opacity-60">
          {busy ? 'Posting…' : parentId ? 'Reply' : 'Comment'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="min-h-hit-min rounded-pill px-4 text-sm font-semibold hover:bg-action-ghost-hover">
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function CommentItem({ c, pending, children }: { c: CommentWithAuthor; pending: boolean; children?: React.ReactNode }) {
  const name = c.author?.display_name ?? 'Former member'
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-2 text-[13.5px]">
        {c.author ? (
          <Link href={`/b/${c.author.handle}`} className="inline-flex min-h-[32px] items-center gap-2 font-semibold text-text-strong no-underline hover:underline">
            <Avatar name={name} src={c.author.avatar_url} size={24} />
            {name}
          </Link>
        ) : (
          <span className="font-semibold">{name}</span>
        )}
        {c.author && <BuilderBadges verification={c.author.verification_status} founding={c.author.is_founding} />}
        <span className="font-mono text-data-sm text-text-muted">{timeAgo(c.created_at)}</span>
        {pending && <span className="rounded-pill bg-warning-soft px-2 py-0.5 text-[12px] font-semibold text-warning">Pending review</span>}
      </div>
      <PostBody text={c.body} className="text-[15px]" />
      {children}
    </div>
  )
}

export function CommentSection({ postId, initial, viewer, needsProfile }: CommentSectionProps) {
  const [comments, setComments] = useState(initial)
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set())
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const top = comments.filter((c) => !c.parent_id)
  const replies = (id: string) => comments.filter((c) => c.parent_id === id)

  function added(c: CommentWithAuthor, held: boolean) {
    setComments((list) => [...list, c])
    if (held) setPendingIds((s) => new Set(s).add(c.id))
    setReplyTo(null)
  }

  return (
    <section id="comments" aria-labelledby="comments-title" className="grid gap-5">
      <h2 id="comments-title" className="text-title-2 font-bold text-text-strong">
        Comments <span className="font-mono text-data text-text-muted">{comments.length}</span>
      </h2>

      {viewer ? (
        viewer.verification_status === 'rejected' ? null : <CommentForm postId={postId} parentId={null} viewer={viewer} onPosted={added} />
      ) : (
        <p className="rounded-md border-hairline border-border-hairline bg-surface-raised p-4 text-[15px]">
          {needsProfile ? (
            <Link href={`/welcome?next=/p/${postId}`} className="font-semibold text-text-link">
              Finish your profile
            </Link>
          ) : (
            <Link href={`/sign-in?next=/p/${postId}`} className="font-semibold text-text-link">
              Sign in
            </Link>
          )}{' '}
          to join the conversation.
        </p>
      )}

      {top.length === 0 ? (
        <p className="text-[15px] text-text-muted">No comments yet. Start it off.</p>
      ) : (
        <ol className="grid gap-6">
          {top.map((c) => (
            <li key={c.id}>
              <CommentItem c={c} pending={pendingIds.has(c.id)}>
                <div className="flex flex-wrap items-center gap-4">
                  {viewer && viewer.verification_status !== 'rejected' && (
                    <button type="button" onClick={() => setReplyTo(replyTo === c.id ? null : c.id)} className="min-h-[32px] text-[13px] font-semibold text-text-link hover:underline">
                      Reply
                    </button>
                  )}
                  <ReportButton targetType="comment" targetId={c.id} signedIn={!!viewer} returnTo={`/p/${postId}`} />
                </div>
                {replyTo === c.id && viewer && <CommentForm postId={postId} parentId={c.id} viewer={viewer} onPosted={added} onCancel={() => setReplyTo(null)} />}
                {replies(c.id).length > 0 && (
                  <ol className="mt-2 grid gap-5 border-l-thin border-border-hairline pl-4">
                    {replies(c.id).map((r) => (
                      <li key={r.id}>
                        <CommentItem c={r} pending={pendingIds.has(r.id)}>
                          <ReportButton targetType="comment" targetId={r.id} signedIn={!!viewer} returnTo={`/p/${postId}`} />
                        </CommentItem>
                      </li>
                    ))}
                  </ol>
                )}
              </CommentItem>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
