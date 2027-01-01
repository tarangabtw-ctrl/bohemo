// Founding-builder claim rules, shared by the form and /api/founding.
export const COUNTRIES = [
  'India', 'Indonesia', 'Vietnam', 'Philippines', 'Thailand', 'Malaysia', 'Singapore',
  'Bangladesh', 'Sri Lanka', 'Pakistan', 'Nepal', 'Other',
] as const

export type FieldErrors = Record<string, string>

const clean = (v: unknown): string => (typeof v === 'string' ? v.trim() : '')

/** Adds https:// to a bare link and rejects anything that isn't a plain https URL. */
export function normaliseLink(v: unknown): { value: string | null; error?: string } {
  const s = clean(v)
  if (!s) return { value: null }
  const withScheme = /^https?:\/\//i.test(s) ? s.replace(/^http:\/\//i, 'https://') : `https://${s}`
  try {
    const u = new URL(withScheme)
    if (u.protocol !== 'https:' || u.username || u.password || !u.hostname.includes('.')) throw new Error('bad')
    if (withScheme.length > 500) return { value: null, error: 'That link is too long.' }
    return { value: u.toString() }
  } catch {
    return { value: null, error: 'That doesn’t look like a link. Try something like example.com.' }
  }
}

export interface FoundingInput {
  name: string
  email: string
  country: string
  building: string
  link: string | null
  source: string | null
}

export function validateFounding(raw: Record<string, unknown>): { data: FoundingInput; errors: FieldErrors } {
  const errors: FieldErrors = {}
  const name = clean(raw.name)
  if (!name) errors.name = 'Add your name.'
  else if (name.length > 80) errors.name = 'Keep it under 80 characters.'
  const email = clean(raw.email).toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) errors.email = 'Check the email address.'
  const country = clean(raw.country)
  if (!(COUNTRIES as readonly string[]).includes(country)) errors.country = 'Pick a country.'
  const building = clean(raw.building)
  if (!building) errors.building = 'Tell us what you’re building, in a line.'
  else if (building.length > 280) errors.building = 'Keep it under 280 characters.'
  const link = normaliseLink(raw.link)
  if (link.error) errors.link = link.error
  const sourceRaw = clean(raw.source).toLowerCase()
  const source = /^[a-z0-9-]{1,40}$/.test(sourceRaw) ? sourceRaw : null
  return { data: { name, email, country, building, link: link.value, source }, errors }
}
