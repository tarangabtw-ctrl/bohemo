import { buildMetadata } from '@/lib/seo'
import { CONTACT_EMAIL, GRIEVANCE_OFFICER, LEGAL_UPDATED } from '@/lib/site'

export const metadata = buildMetadata({
  title: 'Community guidelines — Bohemo',
  description: 'What’s welcome on Bohemo, what gets removed, how verification works and how to report.',
  path: '/guidelines',
})

export default function GuidelinesPage() {
  return (
    <article className="mx-auto max-w-container-read px-4 py-6 md:py-10">
      <h1 className="font-display text-display-m font-extrabold text-text-strong">Community guidelines</h1>
      <p className="mt-2 font-mono text-data-sm text-text-muted">Last updated: {LEGAL_UPDATED}</p>
      <div className="mt-6 grid gap-4 text-body text-text-body [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-title-2 [&_h2]:font-bold [&_h2]:text-text-strong [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5 [&_a]:text-text-link [&_a]:underline">
        <p>Bohemo is for people building with AI in India and Southeast Asia. Keep it useful for them.</p>
        <h2>Welcome</h2>
        <ul>
          <li>Showing what you built or launched, with honest details. Self-promotion is fine when it’s your own work.</li>
          <li>Questions, feedback requests, and answers from experience.</li>
          <li>Real roles you’re hiring for, with the company named.</li>
          <li>Disagreement and criticism of ideas and products, said plainly.</li>
          <li>Any language. Many of us think in more than one.</li>
        </ul>
        <h2>Removed</h2>
        <ul>
          <li>Spam, link farming, and posts that only exist to drive traffic.</li>
          <li>Scams: crypto pumps, “DM me to earn”, fake jobs, anything asking for money up front.</li>
          <li>Harassment, hate, threats, or attacks on someone for who they are.</li>
          <li>Sexual content.</li>
          <li>Other people’s personal data: phone numbers, addresses, ID numbers.</li>
          <li>Anything illegal in India.</li>
        </ul>
        <p>Break these and we remove the post. Do it again, or do something serious once, and we suspend the account.</p>
        <h2>Verification</h2>
        <p>
          Anyone can sign in, comment and upvote. To post, you need to be verified: add one link that shows you build (LinkedIn, GitHub, X, or a live product) and a person checks it. The badge means we looked. It doesn’t mean we vouch for your product.
        </p>
        <h2>How moderation works</h2>
        <p>
          An AI model reads every post and comment before it appears. If it isn’t sure, the post waits for a person to review it. Three reports from different members also put a post on hold until we look. We aim to act on reports within 72 hours.
        </p>
        <h2>Report something</h2>
        <p>
          Use the Report link on any post, comment or profile. For anything urgent, or to contest a removal, email our grievance officer ({GRIEVANCE_OFFICER}) at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <p>You must be 18 or older to join.</p>
      </div>
    </article>
  )
}
