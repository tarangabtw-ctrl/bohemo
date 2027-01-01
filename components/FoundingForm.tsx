'use client'

import { useEffect, useState } from 'react'
import { COUNTRIES } from '@/lib/founding'

declare const window: Window & { posthog?: { capture: (event: string, props?: object) => void } }

type Result = { ok?: boolean; already?: boolean; number?: number | null; error?: string; errors?: Record<string, string> }

const FIELD = 'w-full rounded-xl border border-black/20 bg-white px-4 text-base outline-none focus:border-black h-12'

export function FoundingForm() {
  const [source, setSource] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    setSource(new URLSearchParams(window.location.search).get('ref'))
  }, [])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const values: Record<string, string> = {}
    new FormData(e.currentTarget).forEach((v, k) => {
      if (typeof v === 'string') values[k] = v
    })
    setBusy(true)
    try {
      const res = await fetch('/api/founding', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...values, source }) })
      const data: Result = await res.json().catch(() => ({}))
      if (res.ok) {
        setResult(data)
        window.posthog?.capture('founding_claim_submitted', { source })
      } else {
        setErrors(data.errors ?? {})
        setResult(data.errors ? null : { error: data.error ?? 'That didn’t send. Try again.' })
      }
    } catch {
      setResult({ error: 'No connection. Try again.' })
    }
    setBusy(false)
  }

  if (result?.ok) {
    return (
      <div role="status" className="rounded-2xl border border-black/15 bg-white p-5 text-left">
        <p className="text-lg font-bold">{result.already ? 'You’re already in.' : result.number ? `You’re founding builder #${result.number}.` : 'You’re in.'}</p>
        <p className="mt-1 opacity-70">We open on 8 January. Sign in with the same email and your founding badge is waiting.</p>
      </div>
    )
  }

  const err = (k: string) => errors[k] && <small className="text-sm text-red-800">{errors[k]}</small>

  return (
    <form onSubmit={submit} noValidate className="grid gap-3 text-left">
      <label className="grid gap-1 text-sm font-semibold">
        Name
        <input name="name" autoComplete="name" maxLength={80} className={FIELD} aria-invalid={!!errors.name} />
        {err('name')}
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Email
        <input name="email" type="email" inputMode="email" autoComplete="email" maxLength={254} className={FIELD} aria-invalid={!!errors.email} />
        {err('email')}
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        Country
        <select name="country" defaultValue="" className={FIELD} aria-invalid={!!errors.country}>
          <option value="" disabled>
            Pick one
          </option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {err('country')}
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        What are you building?
        <input name="building" maxLength={280} placeholder="One line" className={FIELD} aria-invalid={!!errors.building} />
        {err('building')}
      </label>
      <label className="grid gap-1 text-sm font-semibold">
        One link (optional)
        <input name="link" type="url" inputMode="url" placeholder="yourproduct.com" className={FIELD} aria-invalid={!!errors.link} />
        {err('link')}
      </label>
      <input name="fax_only" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={busy} className="mt-1 h-12 rounded-full bg-black px-6 font-semibold text-white disabled:opacity-60">
        {busy ? 'Sending…' : 'Claim my spot'}
      </button>
      {result?.error && <p className="text-sm text-red-800">{result.error}</p>}
      <p className="text-xs opacity-60">We’ll only email you about Bohemo’s launch.</p>
    </form>
  )
}
