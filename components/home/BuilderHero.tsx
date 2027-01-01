import Link from 'next/link'
import { Button } from '../Button'
import { Avatar } from '../community/Avatar'
import { BuilderBadges } from '../community/BuilderBadges'
import type { Community, Profile } from '@/lib/community/types'

interface BuilderHeroProps {
  signedIn: boolean
  hasProfile: boolean
  builders: Profile[]
  communities: Community[]
}

export function BuilderHero({ signedIn, hasProfile, builders, communities }: BuilderHeroProps) {
  return (
    <section className="py-8 md:py-14">
      <div className="mx-auto grid max-w-container gap-8 px-4 md:px-6">
        <div className="grid max-w-[820px] gap-4">
          <p className="font-mono text-label font-medium uppercase tracking-label text-text-muted">India · Southeast Asia</p>
          <h1 className="text-balance font-display text-display-l font-extrabold text-text-strong">The network for AI builders across India and Southeast Asia.</h1>
          <p className="max-w-[620px] text-pretty text-body-lg text-ink-700">
            Built for us, not translated for us. Show what you’re shipping, ask people who’ve done it, find who to hire, and see what’s being built next door.
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {!signedIn ? (
              <Button href="/sign-in" size="lg">
                Join the builders
              </Button>
            ) : !hasProfile ? (
              <Button href="/welcome" size="lg">
                Finish your profile
              </Button>
            ) : (
              <Button href="/new" size="lg" icon="plus">
                New post
              </Button>
            )}
            <Button href="/feed" variant="secondary" size="lg">
              See the feed
            </Button>
          </div>
        </div>

        {communities.length > 0 && (
          <nav aria-label="Communities" className="flex flex-wrap gap-2">
            {communities.map((c) => (
              <Link key={c.slug} href={`/c/${c.slug}`} className="inline-flex min-h-hit-min items-center rounded-pill border-thin border-border-strong bg-surface-raised px-4 text-sm font-semibold text-text-strong no-underline hover:border-ink-900">
                {c.name}
              </Link>
            ))}
          </nav>
        )}

        {builders.length > 0 && (
          <div className="grid gap-3">
            <h2 className="font-mono text-label font-medium uppercase tracking-label text-text-muted">Founding builders</h2>
            <ul className="-mr-4 flex gap-3 overflow-x-auto pb-1 pr-4 md:-mr-6 md:pr-6" style={{ scrollbarWidth: 'none' }}>
              {builders.map((b) => (
                <li key={b.id} className="w-[240px] shrink-0">
                  <Link href={`/b/${b.handle}`} className="grid h-full gap-2 rounded-lg border-hairline border-border-strong bg-surface-raised p-4 no-underline hover:border-ink-900">
                    <span className="flex items-center gap-3">
                      <Avatar name={b.display_name} src={b.avatar_url} size={40} />
                      <span className="grid min-w-0">
                        <span className="truncate font-semibold text-text-strong">{b.display_name}</span>
                        <span className="truncate text-[13px] text-text-muted">{[b.city, b.country].filter(Boolean).join(', ')}</span>
                      </span>
                    </span>
                    {b.building && <span className="line-clamp-2 text-[14px] text-ink-700">{b.building}</span>}
                    <span className="flex flex-wrap gap-1.5">
                      <BuilderBadges verification={b.verification_status} founding={b.is_founding} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
