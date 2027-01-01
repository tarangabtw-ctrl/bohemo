import type { Metadata } from 'next'
import { FoundingForm } from '@/components/FoundingForm'

// Temporary holding page until the community launch (8 Jan 2027).
// Every other route redirects here via middleware.ts.
export const metadata: Metadata = {
  title: 'Bohemo — the network for AI builders in India and Southeast Asia',
  description: 'A network for AI builders across India and Southeast Asia. Opening 8 January. Claim a founding builder spot.',
}

export default function ComingSoonPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md text-center">
        <p className="text-3xl font-extrabold tracking-tight">Bohemo</p>
        <h1 className="mt-6 text-2xl font-extrabold tracking-tight">The network for AI builders across India and Southeast Asia.</h1>
        <p className="mt-3 text-base opacity-70">
          Show what you’re shipping, ask people who’ve done it, and find who to hire. We open on 8 January. Before then we’re picking 500 founding builders by hand.
        </p>
        <h2 className="mt-8 text-left text-lg font-bold">Claim a founding builder spot</h2>
        <div className="mt-3">
          <FoundingForm />
        </div>
      </div>
    </main>
  )
}
