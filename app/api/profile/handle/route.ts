import type { NextRequest } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { getSessionUser } from '@/lib/supabase/server'
import { json } from '@/lib/community/server'
import { checkHandle } from '@/lib/community/validate'

// Is this handle free? Signed-in users only (stops handle scraping).
export async function GET(request: NextRequest) {
  const user = await getSessionUser()
  if (!user) return json({ error: 'Sign in first.' }, 401)
  const { value, error } = checkHandle(request.nextUrl.searchParams.get('h'))
  if (error) return json({ available: false, error })
  if (!supabaseAdmin) return json({ available: true })
  const { data } = await supabaseAdmin.from('profiles').select('id').eq('handle', value).maybeSingle()
  return json({ available: !data || data.id === user.id })
}
