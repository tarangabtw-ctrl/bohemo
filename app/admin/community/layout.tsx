import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { adminEnabled, isAdminSession } from '@/lib/community/admin'

export const metadata: Metadata = { title: 'Admin — Bohemo', robots: { index: false, follow: false } }

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!adminEnabled()) notFound()
  if (!(await isAdminSession())) redirect('/admin/login')
  return (
    <div className="mx-auto max-w-container px-4 py-6 md:px-6 md:py-10">
      <nav aria-label="Admin" className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin/community" className="inline-flex min-h-hit-min items-center rounded-pill border-thin border-border-strong px-4 text-sm font-semibold no-underline hover:border-ink-900">
          Moderation
        </Link>
        <Link href="/admin/community/verify" className="inline-flex min-h-hit-min items-center rounded-pill border-thin border-border-strong px-4 text-sm font-semibold no-underline hover:border-ink-900">
          Verification &amp; founding
        </Link>
      </nav>
      {children}
    </div>
  )
}
