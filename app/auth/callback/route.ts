import { NextResponse, type NextRequest } from 'next/server'
import { createSupabaseServer } from '@/lib/supabase/server'

// OAuth return point for Google and LinkedIn. Exchanges the code for a session,
// then sends the visitor on: to /welcome if they have no profile yet, otherwise to `next`.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const nextParam = searchParams.get('next') ?? '/feed'
  // Only same-site relative paths.
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/feed'

  const supabase = createSupabaseServer()
  if (!code || !supabase) return NextResponse.redirect(`${origin}/sign-in?error=1`)

  const { data, error } = await supabase.auth.exchangeCodeForSession(code)
  if (error || !data.user) return NextResponse.redirect(`${origin}/sign-in?error=1`)

  const { data: profile } = await supabase.from('profiles').select('id').eq('id', data.user.id).maybeSingle()
  if (!profile) return NextResponse.redirect(`${origin}/welcome?next=${encodeURIComponent(next)}`)
  return NextResponse.redirect(`${origin}${next}`)
}
