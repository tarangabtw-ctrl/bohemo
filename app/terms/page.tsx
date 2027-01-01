import { buildMetadata } from '@/lib/seo'
import { CONTACT_EMAIL, GRIEVANCE_OFFICER, LEGAL_UPDATED } from '@/lib/site'
import { LegalPage } from '@/components/legal/LegalPage'

export const metadata = buildMetadata({ title: 'Terms — Bohemo', description: 'The terms for using Bohemo.', path: '/terms' })

export default function TermsPage() {
  return (
    <LegalPage title="Terms" updated={LEGAL_UPDATED}>
      <p>These terms cover your use of bohemoai.com (“Bohemo”, “we”). By using the site or creating an account you agree to them.</p>
      <h2>Your account</h2>
      <ul>
        <li>You must be 18 or older.</li>
        <li>You sign in with Google or LinkedIn. Keep that account secure; you’re responsible for what’s posted from your Bohemo account.</li>
        <li>One person, one account. Don’t pretend to be someone else.</li>
      </ul>
      <h2>What you post</h2>
      <ul>
        <li>You own what you post. You give us a worldwide, non-exclusive, free licence to host, show, share and promote it on Bohemo and on Bohemo’s own social accounts, for as long as it’s on the site.</li>
        <li>Your profile, posts and comments are public.</li>
        <li>Only post things you have the right to post, and follow the <a href="/guidelines">community guidelines</a>.</li>
        <li>You can ask us to delete your posts or your whole account by emailing <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</li>
      </ul>
      <h2>What we can do</h2>
      <ul>
        <li>Review, hold or remove content, and suspend or close accounts that break these terms or the guidelines.</li>
        <li>Change or stop features. We’ll try to give notice for anything that affects your data.</li>
        <li>Update these terms. The date at the top shows the latest version.</li>
      </ul>
      <h2>No guarantees</h2>
      <p>
        Bohemo is provided as it is. We don’t guarantee it will always be available or error-free. Posts are members’ own views; we don’t check every claim in them. Tool listings and news summaries are our best effort, not advice. To the extent the law allows, we aren’t liable for indirect losses from using the site.
      </p>
      <h2>Grievances</h2>
      <p>
        Under India’s Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021, our grievance officer is {GRIEVANCE_OFFICER}, reachable at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. We acknowledge complaints within 24 hours and aim to resolve them within 15 days.
      </p>
      <h2>Law</h2>
      <p>These terms are governed by the laws of India.</p>
    </LegalPage>
  )
}
