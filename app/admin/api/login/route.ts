import { NextResponse, type NextRequest } from 'next/server'
import { ADMIN_COOKIE, adminEnabled, adminToken, passwordMatches } from '@/lib/community/admin'

// POST from the /admin/login form. Sets the admin cookie for 7 days.
export async function POST(request: NextRequest) {
  if (!adminEnabled()) return new NextResponse('Not found', { status: 404 })
  const origin = request.nextUrl.origin
  const form = await request.formData().catch(() => null)
  const given = form?.get('password')
  if (typeof given !== 'string' || !(await passwordMatches(given))) {
    return NextResponse.redirect(`${origin}/admin/login?error=1`, { status: 303 })
  }
  const res = NextResponse.redirect(`${origin}/admin/community`, { status: 303 })
  res.cookies.set(ADMIN_COOKIE, (await adminToken()) ?? '', {
    httpOnly: true,
    secure: origin.startsWith('https://'),
    sameSite: 'strict',
    path: '/admin',
    maxAge: 60 * 60 * 24 * 7,
  })
  return res
}
