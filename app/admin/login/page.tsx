import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { adminEnabled } from '@/lib/community/admin'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Admin sign-in — Bohemo', robots: { index: false, follow: false } }

export default function AdminLogin({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  if (!adminEnabled()) notFound()
  return (
    <div className="mx-auto grid max-w-[420px] gap-4 px-4 py-12">
      <h1 className="font-display text-title-1 font-bold">Admin</h1>
      <form action="/admin/api/login" method="post" className="grid gap-3">
        <label className="grid gap-1.5 text-sm font-semibold">
          Password
          <input name="password" type="password" autoComplete="current-password" required className="min-h-hit-min rounded-md border-thin border-border-strong bg-surface-overlay px-4 text-body font-normal outline-none focus-visible:outline focus-visible:outline-thick focus-visible:outline-focus-ring" />
        </label>
        {searchParams.error && <p className="text-[14px] font-medium text-negative">Wrong password.</p>}
        <button type="submit" className="min-h-hit-min rounded-pill bg-action-primary-bg px-5 font-semibold text-action-primary-fg">
          Sign in
        </button>
      </form>
    </div>
  )
}
