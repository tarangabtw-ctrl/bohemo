import { initials } from '@/lib/community/format'

interface AvatarProps {
  name: string
  src?: string | null
  size?: number
}

// Provider photos (Google/LinkedIn) or initials on a pill-brown disc.
export function Avatar({ name, src, size = 36 }: AvatarProps) {
  const style = { width: size, height: size }
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" width={size} height={size} style={style} referrerPolicy="no-referrer" className="shrink-0 rounded-full border-hairline border-border-hairline bg-cream-300 object-cover" />
  }
  return (
    <span
      aria-hidden="true"
      style={{ ...style, fontSize: Math.max(11, Math.round(size * 0.38)) }}
      className="inline-grid shrink-0 place-items-center rounded-full bg-fill-tag-brown font-display font-bold text-text-strong"
    >
      {initials(name)}
    </span>
  )
}
