import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { getViewer } from '@/lib/community/server'
import { ProfileForm } from '@/components/community/ProfileForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...buildMetadata({ title: 'Welcome — Bohemo', description: 'Set up your builder profile.', path: '/welcome' }),
  robots: { index: false, follow: false },
}

function safeNext(v: unknown): string {
  return typeof v === 'string' && v.startsWith('/') && !v.startsWith('//') ? v : '/feed'
}

export default async function WelcomePage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const next = safeNext(searchParams.next)
  const viewer = await getViewer()
  if (!viewer) redirect(`/sign-in?next=${encodeURIComponent('/welcome')}`)
  if (viewer.profile) redirect(next)
  const meta = viewer.user.meta
  const name = typeof meta.full_name === 'string' ? meta.full_name : typeof meta.name === 'string' ? meta.name : ''

  return (
    <div className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <h1 className="font-display text-display-m font-extrabold text-text-strong">Set up your builder profile</h1>
      <p className="mb-6 mt-2 text-body text-text-muted">Two minutes. This is how other builders find you.</p>
      <ProfileForm mode="welcome" initial={{ display_name: name.slice(0, 60) }} next={next} siteUrl={SITE_URL} />
    </div>
  )
}
