import { buildMetadata } from '@/lib/seo'
import { CONTACT_EMAIL, LEGAL_UPDATED } from '@/lib/site'
import { LegalPage } from '@/components/legal/LegalPage'

export const metadata = buildMetadata({ title: 'Privacy — Bohemo', description: 'What Bohemo collects, why, where it’s stored, and how to get it deleted.', path: '/privacy' })

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated={LEGAL_UPDATED}>
      <p>Short version: we collect what we need to run a community, we don’t sell it, and you can ask us to delete it.</p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Sign-in:</strong> your name, email and profile photo from Google or LinkedIn. Nothing else from those accounts.</li>
        <li><strong>Your profile:</strong> the handle, headline, location, “what you’re building” and links you add. This is public.</li>
        <li><strong>Your posts, comments, upvotes and reports.</strong> Posts and comments are public; upvotes and reports aren’t shown with your name.</li>
        <li><strong>Verification link</strong> you submit. Only we see it.</li>
        <li><strong>A one-way hash of your IP address</strong> when you create an account, only to limit fake sign-ups.</li>
        <li><strong>Forms and newsletter:</strong> the details you type into our forms, and your email if you subscribe to The Signal.</li>
        <li><strong>Usage analytics:</strong> pages visited and buttons clicked, through PostHog.</li>
      </ul>
      <h2>Who processes it</h2>
      <ul>
        <li>Supabase (database and sign-in), in Mumbai, India.</li>
        <li>Vercel (hosting).</li>
        <li>Anthropic: the text of each post and comment is sent to an AI model to screen for spam and abuse before it shows. It isn’t used to train their models under their commercial terms.</li>
        <li>Kit (newsletter emails) and PostHog (analytics).</li>
      </ul>
      <h2>Why</h2>
      <p>To run your account and the community, keep it free of spam and abuse, send the newsletter you asked for, and understand which parts of the site are useful. We don’t sell your data or share it for advertising.</p>
      <h2>How long</h2>
      <p>As long as your account exists. When you delete it, we remove your profile, posts and comments within 30 days, except where the law requires us to keep records.</p>
      <h2>Your rights</h2>
      <p>
        Under India’s Digital Personal Data Protection Act, 2023, you can ask to see, correct or delete your data, or withdraw consent. Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> from the address you signed in with.
      </p>
    </LegalPage>
  )
}
