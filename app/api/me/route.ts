import { getViewer, json } from '@/lib/community/server'

export const dynamic = 'force-dynamic'

// Who's signed in, for the nav. Public fields only.
export async function GET() {
  const viewer = await getViewer()
  if (!viewer) return json({ signedIn: false })
  const p = viewer.profile
  return json({
    signedIn: true,
    profile: p ? { handle: p.handle, display_name: p.display_name, avatar_url: p.avatar_url, verification_status: p.verification_status } : null,
  })
}
