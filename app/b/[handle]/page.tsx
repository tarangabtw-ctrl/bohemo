import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { buildMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { getFeed, getProfileByHandle } from '@/lib/community/queries'
import { getViewer, getVotedIds } from '@/lib/community/server'
import { hostOf } from '@/lib/community/format'
import { Avatar } from '@/components/community/Avatar'
import { BuilderBadges } from '@/components/community/BuilderBadges'
import { ShareButtons } from '@/components/community/ShareButtons'
import { ReportButton } from '@/components/community/ReportButton'
import { PostCard } from '@/components/community/PostCard'
import { Button } from '@/components/Button'
import { Icon } from '@/components/Icon'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { handle: string } }): Promise<Metadata> {
  const p = await getProfileByHandle(params.handle)
  if (!p) return { title: 'Not found — Bohemo', robots: { index: false } }
  const description = [p.headline, p.building ? `Building: ${p.building}` : null, p.country].filter(Boolean).join(' · ').slice(0, 160)
  const meta = buildMetadata({ title: `${p.display_name} (@${p.handle}) — Bohemo`, description, path: `/b/${p.handle}` })
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: undefined },
    twitter: { card: 'summary_large_image', title: `${p.display_name} on Bohemo`, description },
    robots: p.verification_status === 'verified' ? undefined : { index: false, follow: true },
  }
}

export default async function ProfilePage({ params }: { params: { handle: string } }) {
  const profile = await getProfileByHandle(params.handle)
  if (!profile || profile.verification_status === 'rejected') notFound()
  const [viewer, posts] = await Promise.all([getViewer(), getFeed({ sort: 'new', authorId: profile.id, limit: 30 })])
  const voted = await getVotedIds(viewer?.user.id ?? null, posts.map((p) => p.id))
  const isOwn = viewer?.user.id === profile.id
  const links = [
    { href: profile.website_url, label: profile.website_url ? hostOf(profile.website_url) : '' },
    { href: profile.linkedin_url, label: 'LinkedIn' },
    { href: profile.x_url, label: 'X' },
    { href: profile.github_url, label: 'GitHub' },
  ].filter((l): l is { href: string; label: string } => !!l.href)

  return (
    <div className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <section className="grid gap-4 rounded-lg border-hairline border-border-strong bg-surface-raised p-5 md:p-7">
        <div className="flex items-start gap-4">
          <Avatar name={profile.display_name} src={profile.avatar_url} size={72} />
          <div className="grid min-w-0 gap-1.5">
            <h1 className="font-display text-title-1 font-extrabold text-text-strong">{profile.display_name}</h1>
            <p className="font-mono text-data text-text-muted">@{profile.handle}</p>
            <div className="flex flex-wrap gap-1.5">
              <BuilderBadges verification={profile.verification_status} founding={profile.is_founding} size="md" />
            </div>
          </div>
        </div>
        {profile.headline && <p className="text-body-lg font-medium text-text-strong">{profile.headline}</p>}
        {profile.building && (
          <p className="text-body text-text-body">
            <span className="font-semibold">Building: </span>
            {profile.building}
          </p>
        )}
        <p className="inline-flex items-center gap-1.5 text-[15px] text-text-muted">
          <Icon name="map-pin" size={16} />
          {[profile.city, profile.country].filter(Boolean).join(', ')}
        </p>
        {links.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} target="_blank" rel="nofollow ugc noopener noreferrer" className="inline-flex min-h-hit-min items-center gap-1.5 rounded-pill border-thin border-border-strong px-4 text-sm font-semibold text-text-strong no-underline hover:border-ink-900">
                  <Icon name="external-link" size={14} />
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="grid gap-3 border-t-hairline border-border-hairline pt-4">
          <ShareButtons
            url={`${SITE_URL}/b/${profile.handle}`}
            text={isOwn ? 'I’m a builder on Bohemo, the network for AI builders across India and Southeast Asia.' : `${profile.display_name} on Bohemo`}
            target="profile"
          />
          <div className="flex flex-wrap items-center gap-3">
            {isOwn && (
              <Button variant="secondary" href="/settings/profile" icon="pencil">
                Edit profile
              </Button>
            )}
            {!isOwn && <ReportButton targetType="profile" targetId={profile.id} signedIn={!!viewer} returnTo={`/b/${profile.handle}`} />}
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="posts-title">
        <h2 id="posts-title" className="mb-2 text-title-2 font-bold text-text-strong">
          Posts
        </h2>
        {posts.length === 0 ? (
          <p className="text-text-muted">{isOwn ? 'You haven’t posted yet.' : 'No posts yet.'}</p>
        ) : (
          <div className="border-t-hairline border-border-hairline">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} viewerId={viewer?.user.id ?? null} voted={voted.has(p.id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
