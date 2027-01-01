'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { TextField, SelectField } from '../forms/Fields'
import { Button } from '../Button'
import { callApi, formValues } from '@/lib/community/client'
import { POST_TYPES } from '@/lib/community/constants'
import { track } from '@/lib/analytics'
import type { Community } from '@/lib/community/types'

export function NewPostForm({ communities, defaultCommunity }: { communities: Community[]; defaultCommunity?: string }) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [type, setType] = useState<string>('shipped')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [held, setHeld] = useState<string | null>(null)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!formRef.current) return
    setBusy(true)
    setFormError(null)
    const values: Record<string, string> = { ...formValues(formRef.current), type }
    const res = await callApi<{ id: string; status: string }>('/api/posts', values)
    setBusy(false)
    if (!res.ok) {
      setErrors(res.data.errors ?? {})
      setFormError(res.data.errors ? 'Check the fields marked in red.' : res.data.error ?? 'That didn’t post. Try again.')
      return
    }
    track('post_created', { type, community: values.community_slug })
    if (res.data.status === 'visible') {
      router.push(`/p/${res.data.id}`)
      router.refresh()
    } else setHeld(res.data.id)
  }

  if (held) {
    return (
      <div role="status" className="grid gap-3 rounded-lg border-hairline border-border-strong bg-surface-raised p-5">
        <h2 className="font-display text-title-2 font-bold">Posted. It’s waiting for a quick review.</h2>
        <p className="text-body text-text-muted">Our filter wasn’t sure about it, so a person will look before it shows. You don’t need to post it again.</p>
        <Button variant="secondary" href="/feed">
          Back to the feed
        </Button>
      </div>
    )
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-5">
      <div role="radiogroup" aria-label="Post type" className="grid gap-2">
        <span className="text-sm font-semibold">Type</span>
        <div className="flex flex-wrap gap-2">
          {POST_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={type === t.id}
              onClick={() => setType(t.id)}
              title={t.hint}
              className={`min-h-hit-min rounded-pill border-thin px-4 text-sm font-semibold outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring focus-visible:outline-offset-2 ${
                type === t.id ? 'border-ink-900 bg-ink-900 text-cream-200' : 'border-border-strong bg-surface-raised text-text-strong hover:border-ink-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <small className="text-[13px] text-text-muted">{POST_TYPES.find((t) => t.id === type)?.hint}</small>
        {errors.type && <small className="text-[13px] text-negative">{errors.type}</small>}
      </div>
      <SelectField
        name="community_slug"
        label="Community"
        placeholder="Pick one"
        groups={[{ options: communities.map((c) => ({ value: c.slug, label: c.name })) }]}
        defaultValue={defaultCommunity ?? ''}
        error={errors.community_slug}
        required
      />
      <TextField name="title" label="Title" maxLength={140} error={errors.title} required />
      <TextField name="body" label="Details" hint="Plain text. Links become clickable." multiline maxLength={5000} error={errors.body} />
      <TextField name="url" label="Link (optional)" type="url" placeholder="yourproduct.com" error={errors.url} />
      {formError && (
        <p role="alert" className="text-[14px] font-medium text-negative">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? 'Posting…' : 'Post'}
      </Button>
      <p className="text-[13px] text-text-muted">
        Keep it to the <a href="/guidelines" className="text-text-link">guidelines</a>. Up to 5 posts a day.
      </p>
    </form>
  )
}
