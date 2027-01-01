'use client'

import { useState } from 'react'
import { Icon } from '../Icon'
import { track } from '@/lib/analytics'

interface ShareButtonsProps {
  /** Absolute URL of the page being shared. */
  url: string
  text: string
  target: 'profile' | 'post'
}

function withRef(url: string, ref: string) {
  const u = new URL(url)
  u.searchParams.set('ref', ref)
  return u.toString()
}

const BTN =
  'inline-flex min-h-hit-min items-center gap-2 rounded-pill border-thin border-border-strong bg-surface-raised px-4 text-sm font-semibold text-text-strong no-underline outline-none hover:border-ink-900 focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring focus-visible:outline-offset-2'

export function ShareButtons({ url, text, target }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false)
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(withRef(url, 'share-li'))}`
  const x = `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(withRef(url, 'share-x'))}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(withRef(url, 'share-link'))
      setCopied(true)
      track('share_clicked', { target, channel: 'copy' })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a href={li} target="_blank" rel="noopener noreferrer" className={BTN} onClick={() => track('share_clicked', { target, channel: 'linkedin' })}>
        <Icon name="share-2" size={16} />
        Share on LinkedIn
      </a>
      <a href={x} target="_blank" rel="noopener noreferrer" className={BTN} onClick={() => track('share_clicked', { target, channel: 'x' })}>
        <Icon name="share-2" size={16} />
        Share on X
      </a>
      <button type="button" onClick={copy} className={BTN}>
        <Icon name={copied ? 'check' : 'link'} size={16} />
        {copied ? 'Copied' : 'Copy link'}
      </button>
    </div>
  )
}
