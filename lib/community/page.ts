import type { FeedSort } from './queries'

export function parseFeedParams(sp: Record<string, string | string[] | undefined>): { sort: FeedSort; page: number } {
  const sort = sp.sort === 'new' ? 'new' : 'hot'
  const raw = typeof sp.page === 'string' ? parseInt(sp.page, 10) : 0
  const page = Number.isFinite(raw) && raw > 0 && raw < 500 ? raw : 0
  return { sort, page }
}
