'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { TextField, SelectField } from '../forms/Fields'
import { Button } from '../Button'
import { ShareButtons } from './ShareButtons'
import { callApi, formValues } from '@/lib/community/client'
import { COUNTRIES } from '@/lib/community/constants'
import { checkHandle } from '@/lib/community/validate'
import { track } from '@/lib/analytics'
import type { OwnProfile } from '@/lib/community/types'

interface ProfileFormProps {
  mode: 'welcome' | 'settings'
  initial: Partial<OwnProfile> & { display_name?: string }
  next: string
  siteUrl: string
}

const COUNTRY_OPTIONS = [{ options: COUNTRIES.map((c) => ({ value: c, label: c })) }]

export function ProfileForm({ mode, initial, next, siteUrl }: ProfileFormProps) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [handleNote, setHandleNote] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  async function checkAvailability(value: string) {
    const h = checkHandle(value)
    if (h.error) {
      setHandleNote(h.error)
      return
    }
    if (h.value === initial.handle) {
      setHandleNote(null)
      return
    }
    const res = await callApi<{ available: boolean; error?: string }>(`/api/profile/handle?h=${encodeURIComponent(h.value)}`, undefined, 'GET')
    setHandleNote(res.ok ? (res.data.available ? `@${h.value} is free.` : 'That handle is taken.') : null)
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!formRef.current) return
    setBusy(true)
    setFormError(null)
    const res = await callApi<{ handle: string; created: boolean }>('/api/profile', formValues(formRef.current))
    setBusy(false)
    if (!res.ok) {
      setErrors(res.data.errors ?? {})
      setFormError(res.data.errors ? 'Check the fields marked in red.' : res.data.error ?? 'That didn’t save. Try again.')
      const first = res.data.errors ? Object.keys(res.data.errors)[0] : null
      if (first) formRef.current.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus()
      return
    }
    setErrors({})
    if (res.data.created) track('profile_created', { verification_requested: !!formValues(formRef.current).verification_link })
    if (mode === 'welcome') {
      setDone(res.data.handle)
      router.refresh()
    } else {
      router.push(`/b/${res.data.handle}`)
      router.refresh()
    }
  }

  if (done) {
    return (
      <div className="grid gap-5">
        <h2 className="font-display text-title-1 font-bold text-text-strong">You’re in.</h2>
        <p className="text-body text-text-muted">Share your profile so people know where to find you. Then see what others are shipping.</p>
        <ShareButtons url={`${siteUrl}/b/${done}`} text="I’m a builder on Bohemo, the network for AI builders across India and Southeast Asia." target="profile" />
        <div className="flex flex-wrap gap-2">
          <Button href={next}>Go to the feed</Button>
          <Button variant="secondary" href={`/b/${done}`}>
            See your profile
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-5">
      <fieldset className="grid gap-4">
        <legend className="mb-2 font-display text-title-3 font-bold">About you</legend>
        <div className="grid gap-1.5">
          <TextField name="handle" label="Handle" hint="bohemoai.com/b/yourhandle · 3–20 letters, numbers or _" defaultValue={initial.handle ?? ''} error={errors.handle} required maxLength={20} autoComplete="username" />
          <button type="button" onClick={() => checkAvailability((formRef.current?.elements.namedItem('handle') as HTMLInputElement | null)?.value ?? '')} className="justify-self-start text-[13px] font-semibold text-text-link hover:underline">
            Check it’s free
          </button>
          {handleNote && <small role="status" className="text-[13px] text-text-muted">{handleNote}</small>}
        </div>
        <TextField name="display_name" label="Name" defaultValue={initial.display_name ?? ''} error={errors.display_name} required maxLength={60} autoComplete="name" />
        <TextField name="headline" label="Headline" hint="e.g. Founder, Vaani · voice agents for Indian SMBs" defaultValue={initial.headline ?? ''} error={errors.headline} maxLength={120} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField name="country" label="Country" placeholder="Pick one" groups={COUNTRY_OPTIONS} defaultValue={initial.country ?? ''} error={errors.country} required />
          <TextField name="city" label="City" defaultValue={initial.city ?? ''} error={errors.city} maxLength={60} autoComplete="address-level2" />
        </div>
        <TextField name="building" label="What are you building?" hint="One or two lines." multiline defaultValue={initial.building ?? ''} error={errors.building} maxLength={280} />
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-2 font-display text-title-3 font-bold">Links (all optional)</legend>
        <TextField name="website_url" label="Website or product" type="url" defaultValue={initial.website_url ?? ''} error={errors.website_url} placeholder="yourproduct.com" />
        <TextField name="linkedin_url" label="LinkedIn" type="url" defaultValue={initial.linkedin_url ?? ''} error={errors.linkedin_url} placeholder="linkedin.com/in/you" />
        <TextField name="x_url" label="X" type="url" defaultValue={initial.x_url ?? ''} error={errors.x_url} placeholder="x.com/you" />
        <TextField name="github_url" label="GitHub" type="url" defaultValue={initial.github_url ?? ''} error={errors.github_url} placeholder="github.com/you" />
      </fieldset>

      <fieldset className="grid gap-3 rounded-lg border-hairline border-border-strong bg-surface-raised p-4 md:p-5">
        <legend className="px-1 font-display text-title-3 font-bold">Get verified</legend>
        <p className="text-[15px] text-text-muted">
          Verified builders can post. Paste one link that shows you build: your LinkedIn, GitHub, X, or a live product. A person checks it, usually within a day. Anyone signed in can comment and upvote while you wait.
        </p>
        {initial.verification_status === 'verified' && <p className="text-[15px] font-semibold text-positive">You’re verified.</p>}
        {initial.verification_status === 'requested' && <p className="text-[15px] font-semibold">Waiting for a check.</p>}
        <TextField name="verification_link" label="Verification link" type="url" defaultValue={initial.verification_link ?? ''} error={errors.verification_link} placeholder="github.com/you" />
      </fieldset>

      {formError && (
        <p role="alert" className="text-[14px] font-medium text-negative">
          {formError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? 'Saving…' : mode === 'welcome' ? 'Create my profile' : 'Save changes'}
      </Button>
      <p className="text-[13px] text-text-muted">
        Your profile is public. By joining you agree to the <a href="/guidelines" className="text-text-link">community guidelines</a>, <a href="/terms" className="text-text-link">terms</a> and <a href="/privacy" className="text-text-link">privacy policy</a>.
      </p>
    </form>
  )
}
