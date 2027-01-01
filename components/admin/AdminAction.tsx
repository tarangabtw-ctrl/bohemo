'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface AdminActionProps {
  endpoint: '/admin/api/verify' | '/admin/api/moderate'
  body: Record<string, string>
  label: string
  variant?: 'primary' | 'secondary'
  confirm?: string
}

export function AdminAction({ endpoint, body, label, variant = 'secondary', confirm }: AdminActionProps) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle')
  async function run() {
    if (confirm && !window.confirm(confirm)) return
    setState('busy')
    try {
      const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin' })
      if (!res.ok) throw new Error(String(res.status))
      setState('idle')
      router.refresh()
    } catch {
      setState('error')
    }
  }
  return (
    <button
      type="button"
      onClick={run}
      disabled={state === 'busy'}
      className={`min-h-hit-min rounded-pill border-thin px-4 text-sm font-semibold outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring disabled:opacity-60 ${
        variant === 'primary' ? 'border-ink-900 bg-ink-900 text-cream-200' : 'border-border-strong bg-surface-raised text-text-strong hover:border-ink-900'
      } ${state === 'error' ? 'border-negative text-negative' : ''}`}
    >
      {state === 'busy' ? '…' : state === 'error' ? `${label}: failed, retry` : label}
    </button>
  )
}
