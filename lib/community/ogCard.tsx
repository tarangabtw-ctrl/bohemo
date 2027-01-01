import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { SITE_URL } from '@/lib/site'

// Share cards (1200×630). Images can't use Tailwind classes, so these values are copied
// from tailwind.config.js tokens — keep them in step (same exception as email HTML).
export const OG = {
  page: '#F2EEE5',
  raised: '#FAF7F1',
  ink: '#1F2120',
  muted: '#5E5852',
  hairline: '#D9CFBC',
  tagBrown: '#D9CFBC',
  cream: '#EEEAE0',
} as const

export const OG_SIZE = { width: 1200, height: 630 }

/** The lockup PNG from public/brand (the wordmark is never redrawn). Data URL when the file is bundled, else its public URL. */
export async function lockupDataUrl(): Promise<string> {
  try {
    const buf = await readFile(path.join(process.cwd(), 'public/brand/bohemo-lockup.png'))
    return `data:image/png;base64,${buf.toString('base64')}`
  } catch {
    return `${SITE_URL}/brand/bohemo-lockup.png`
  }
}

/** Lockup PNG aspect ratio (width / height). */
export const LOCKUP_RATIO = 889 / 147

export function Pill({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height: 44,
        padding: '0 20px',
        borderRadius: 9999,
        fontSize: 24,
        fontWeight: 700,
        background: dark ? OG.ink : OG.tagBrown,
        color: dark ? OG.cream : OG.ink,
      }}
    >
      {children}
    </div>
  )
}

export function AvatarCircle({ src, name, size }: { src: string | null; name: string; size: number }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} width={size} height={size} style={{ borderRadius: 9999, objectFit: 'cover' }} alt="" />
  }
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?'
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: 9999, background: OG.tagBrown, color: OG.ink, fontSize: size * 0.38, fontWeight: 700 }}>
      {initials}
    </div>
  )
}
