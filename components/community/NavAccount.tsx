'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Avatar } from './Avatar'

interface Me {
  signedIn: boolean
  profile: { handle: string; display_name: string; avatar_url: string | null; verification_status: string } | null
}

const ITEM =
  'flex min-h-hit-min w-full items-center rounded-md px-3 text-left text-[15px] font-medium text-text-strong no-underline hover:bg-cream-300 outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring'

/** "Sign in" for visitors; an avatar menu for members. */
export function NavAccount({ linkClass }: { linkClass: string }) {
  const pathname = usePathname()
  const [me, setMe] = useState<Me | null>(null)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let alive = true
    fetch('/api/me', { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((d: Me) => alive && setMe(d))
      .catch(() => alive && setMe({ signedIn: false, profile: null }))
    return () => {
      alive = false
    }
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!me || !me.signedIn) {
    return (
      <Link href="/sign-in" className={linkClass}>
        Sign in
      </Link>
    )
  }
  if (!me.profile) {
    return (
      <Link href="/welcome" className={linkClass}>
        Finish profile
      </Link>
    )
  }
  const p = me.profile
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account: ${p.display_name}`}
        onClick={() => setOpen((o) => !o)}
        className="grid min-h-hit-min min-w-hit-min place-items-center rounded-pill outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring focus-visible:outline-offset-2"
      >
        <Avatar name={p.display_name} src={p.avatar_url} size={34} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-40 mt-2 grid w-56 gap-1 rounded-md border-hairline border-border-strong bg-surface-overlay p-2 shadow-overlay">
          <p className="truncate px-3 py-1 text-[13px] text-text-muted">@{p.handle}</p>
          <Link role="menuitem" href={`/b/${p.handle}`} className={ITEM} onClick={() => setOpen(false)}>
            Your profile
          </Link>
          <Link role="menuitem" href="/new" className={ITEM} onClick={() => setOpen(false)}>
            New post
          </Link>
          <Link role="menuitem" href="/settings/profile" className={ITEM} onClick={() => setOpen(false)}>
            Settings
          </Link>
          <form action="/auth/sign-out" method="post">
            <button role="menuitem" type="submit" className={ITEM}>
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
