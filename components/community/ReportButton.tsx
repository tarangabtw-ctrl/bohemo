'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Icon } from '../Icon'
import { callApi } from '@/lib/community/client'
import { track } from '@/lib/analytics'

interface ReportButtonProps {
  targetType: 'post' | 'comment' | 'profile'
  targetId: string
  signedIn: boolean
  returnTo: string
}

export function ReportButton({ targetType, targetId, signedIn, returnTo }: ReportButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [reason, setReason] = useState('')

  if (state === 'done') {
    return (
      <span role="status" className="text-[13px] text-text-muted">
        Thanks, we’ll look at it.
      </span>
    )
  }

  async function send() {
    setState('sending')
    const res = await callApi('/api/reports', { target_type: targetType, target_id: targetId, reason })
    if (res.ok) {
      setState('done')
      track('report_submitted', { target_type: targetType })
    } else setState('error')
  }

  return (
    <span className="inline-grid gap-2">
      <button
        type="button"
        onClick={() => (signedIn ? setOpen((o) => !o) : router.push(`/sign-in?next=${encodeURIComponent(returnTo)}`))}
        aria-expanded={open}
        className="inline-flex min-h-[32px] items-center gap-1.5 text-[13px] text-text-muted outline-none hover:text-text-strong focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring"
      >
        <Icon name="flag" size={14} />
        Report
      </button>
      {open && (
        <span className="grid gap-2 rounded-md border-hairline border-border-strong bg-surface-raised p-3">
          <label className="grid gap-1 text-[13px] font-semibold">
            What’s wrong? (optional)
            <input
              value={reason}
              maxLength={500}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-hit-min rounded-md border-thin border-border-strong bg-surface-overlay px-3 text-body font-normal outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring"
            />
          </label>
          <span className="flex gap-2">
            <button type="button" onClick={send} disabled={state === 'sending'} className="min-h-hit-min rounded-pill bg-action-primary-bg px-4 text-sm font-semibold text-action-primary-fg disabled:opacity-60">
              {state === 'sending' ? 'Sending…' : 'Send report'}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="min-h-hit-min rounded-pill px-4 text-sm font-semibold text-text-strong hover:bg-action-ghost-hover">
              Cancel
            </button>
          </span>
          {state === 'error' && <span className="text-[13px] text-negative">That didn’t send. Try again.</span>}
        </span>
      )}
    </span>
  )
}
