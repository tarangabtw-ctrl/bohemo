// Shared rules for community forms. The browser uses them for instant feedback;
// the API routes run the same checks and the database enforces them again.
import { COUNTRIES, POST_TYPES, RESERVED_HANDLES } from './constants'
import type { PostType } from './types'

export type FieldErrors = Record<string, string>

const clean = (v: unknown): string => (typeof v === 'string' ? v.replace(/\s+$/g, '').replace(/^\s+/g, '') : '')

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

export function checkHandle(v: unknown): { value: string; error?: string } {
  const s = clean(v).toLowerCase().replace(/^@/, '')
  if (!s) return { value: s, error: 'Pick a handle.' }
  if (!/^[a-z0-9_]{3,20}$/.test(s)) return { value: s, error: '3–20 characters: letters, numbers and _ only.' }
  if (RESERVED_HANDLES.has(s)) return { value: s, error: 'That handle is taken.' }
  return { value: s }
}

export interface ProfileInput {
  handle: string
  display_name: string
  headline: string | null
  country: string
  city: string | null
  building: string | null
  website_url: string | null
  linkedin_url: string | null
  x_url: string | null
  github_url: string | null
  verification_link: string | null
}

export function validateProfile(raw: Record<string, unknown>): { data: ProfileInput; errors: FieldErrors } {
  const errors: FieldErrors = {}
  const handle = checkHandle(raw.handle)
  if (handle.error) errors.handle = handle.error
  const display_name = clean(raw.display_name)
  if (!display_name) errors.display_name = 'Add your name.'
  else if (display_name.length > 60) errors.display_name = 'Keep it under 60 characters.'
  const headline = clean(raw.headline) || null
  if (headline && headline.length > 120) errors.headline = 'Keep it under 120 characters.'
  const country = clean(raw.country)
  if (!(COUNTRIES as readonly string[]).includes(country)) errors.country = 'Pick a country.'
  const city = clean(raw.city) || null
  if (city && city.length > 60) errors.city = 'Keep it under 60 characters.'
  const building = clean(raw.building) || null
  if (building && building.length > 280) errors.building = 'Keep it under 280 characters.'
  const links: Record<string, string | null> = {}
  for (const key of ['website_url', 'linkedin_url', 'x_url', 'github_url', 'verification_link']) {
    const r = normaliseLink(raw[key])
    if (r.error) errors[key] = r.error
    links[key] = r.value
  }
  return {
    data: {
      handle: handle.value,
      display_name,
      headline,
      country,
      city,
      building,
      website_url: links.website_url,
      linkedin_url: links.linkedin_url,
      x_url: links.x_url,
      github_url: links.github_url,
      verification_link: links.verification_link,
    },
    errors,
  }
}

export interface PostInput {
  type: PostType
  community_slug: string
  title: string
  body: string | null
  url: string | null
}

export function validatePost(raw: Record<string, unknown>): { data: PostInput; errors: FieldErrors } {
  const errors: FieldErrors = {}
  const type = clean(raw.type) as PostType
  if (!POST_TYPES.some((t) => t.id === type)) errors.type = 'Pick a post type.'
  const community_slug = clean(raw.community_slug)
  if (!/^[a-z0-9-]{1,40}$/.test(community_slug)) errors.community_slug = 'Pick a community.'
  const title = clean(raw.title)
  if (title.length < 3) errors.title = 'Give it a title (at least 3 characters).'
  else if (title.length > 140) errors.title = 'Keep the title under 140 characters.'
  const body = clean(raw.body) || null
  if (body && body.length > 5000) errors.body = 'Keep it under 5,000 characters.'
  const link = normaliseLink(raw.url)
  if (link.error) errors.url = link.error
  return { data: { type, community_slug, title, body, url: link.value }, errors }
}

export function validateComment(raw: Record<string, unknown>): { body: string; error?: string } {
  const body = clean(raw.body)
  if (!body) return { body, error: 'Write something first.' }
  if (body.length > 2000) return { body, error: 'Keep it under 2,000 characters.' }
  return { body }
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
