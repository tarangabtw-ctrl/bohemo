import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { getViewer } from '@/lib/community/server'
import { ProfileForm } from '@/components/community/ProfileForm'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  ...buildMetadata({ title: 'Edit profile — Bohemo', description: 'Edit your builder profile.', path: '/settings/profile' }),
  robots: { index: false, follow: false },
}

export default async function SettingsProfilePage() {
  const viewer = await getViewer()
  if (!viewer) redirect(`/sign-in?next=${encodeURIComponent('/settings/profile')}`)
  if (!viewer.profile) redirect('/welcome')
  return (
    <div className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <h1 className="mb-6 font-display text-display-m font-extrabold text-text-strong">Edit profile</h1>
      <ProfileForm mode="settings" initial={viewer.profile} next="/feed" siteUrl={SITE_URL} />
      <p className="mt-8 text-[14px] text-text-muted">
        Want your account and data deleted? Email us from the address you signed in with (see the <a href="/privacy" className="text-text-link">privacy policy</a>).
      </p>
    </div>
  )
}
