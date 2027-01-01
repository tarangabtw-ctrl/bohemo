'use client'

import { useEffect, useState } from 'react'
import { useSavedStories, useSavedTools } from '@/lib/savedAndCompare'
import { getSupabaseBrowser } from '@/lib/supabase/browser'
import { Button } from '../Button'
import { Icon } from '../Icon'

type Provider = 'google' | 'linkedin_oidc'

/** Sign in or sign up with Google or LinkedIn. No passwords, no email links (plan call D1). */
export function SignInView() {
  const [fromSaves, setFromSaves] = useState(false)
  const [next, setNext] = useState('/feed')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<Provider | null>(null)
  const { saved: tools } = useSavedTools()
  const { saved: stories } = useSavedStories()
  const saves = tools.length + stories.length

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setFromSaves(params.get('from') === 'saves')
    const n = params.get('next')
    if (n && n.startsWith('/') && !n.startsWith('//')) setNext(n)
    if (params.get('error')) setError('That sign-in didn’t finish. Try again.')
  }, [])

  async function signIn(provider: Provider) {
    const supabase = getSupabaseBrowser()
    if (!supabase) {
      setError('Sign-in isn’t set up on this copy of the site.')
      return
    }
    setBusy(provider)
    setError(null)
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    })
    if (err) {
      setBusy(null)
      setError('That sign-in didn’t start. Try again.')
    }
  }

  return (
    <div className="grid justify-items-center px-4 pb-10 pt-6 md:pb-20 md:pt-[72px]">
      <section
        aria-labelledby="signin-title"
        className="grid w-full max-w-[480px] gap-4 rounded-lg border-hairline border-ink-900 bg-surface-raised px-5 pb-6 pt-7 md:px-10 md:pb-8 md:pt-10"
      >
        {fromSaves && saves > 0 && (
          <p className="flex items-center gap-2 justify-self-start rounded-pill bg-cream-300 px-3 py-1.5 text-sm font-semibold">
            <Icon name="bookmark" size={16} />
            Sign in to keep your {saves} {saves === 1 ? 'save' : 'saves'}.
          </p>
        )}
        <h1 id="signin-title" className="text-balance font-display text-display-m font-extrabold text-text-strong">
          Join the builders
        </h1>
        <p className="text-pretty text-[16.5px] leading-normal text-ink-700">
          One tap with Google or LinkedIn. New here? The same button creates your account. No passwords.
        </p>
        <div className="mt-1 grid gap-3">
          <Button size="lg" block disabled={busy !== null} onClick={() => signIn('google')}>
            {busy === 'google' ? 'Opening Google…' : 'Continue with Google'}
          </Button>
          <Button variant="secondary" size="lg" block disabled={busy !== null} onClick={() => signIn('linkedin_oidc')}>
            {busy === 'linkedin_oidc' ? 'Opening LinkedIn…' : 'Continue with LinkedIn'}
          </Button>
        </div>
        {error && (
          <p role="alert" className="flex items-center gap-1.5 text-[14px] font-medium text-negative">
            <Icon name="circle-alert" size={16} />
            {error}
          </p>
        )}
        <p className="text-[13px] leading-snug text-text-muted">
          We get your name, email and photo from the provider, nothing else. See the <a href="/privacy" className="text-text-link">privacy policy</a>.
        </p>
      </section>
    </div>
  )
}
