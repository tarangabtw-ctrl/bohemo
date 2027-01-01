import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Admin — Bohemo', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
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
