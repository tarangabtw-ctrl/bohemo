import { ImageResponse } from 'next/og'
import { getProfileByHandle } from '@/lib/community/queries'
import { AvatarCircle, OG, OG_SIZE, Pill, lockupDataUrl, LOCKUP_RATIO } from '@/lib/community/ogCard'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Builder profile on Bohemo'

export default async function Image({ params }: { params: { handle: string } }) {
  const [p, logo] = await Promise.all([getProfileByHandle(params.handle), lockupDataUrl()])
  const name = p?.display_name ?? 'A builder on Bohemo'
  const place = p ? [p.city, p.country].filter(Boolean).join(', ') : ''
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: OG.page, padding: 64, color: OG.ink }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <AvatarCircle src={p?.avatar_url ?? null} name={name} size={180} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 820 }}>
            <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.05, letterSpacing: '-0.03em' }}>{name.slice(0, 40)}</div>
            {p?.headline && <div style={{ fontSize: 32, color: OG.muted, lineHeight: 1.25 }}>{p.headline.slice(0, 90)}</div>}
          </div>
        </div>
        {p?.building && (
          <div style={{ display: 'flex', fontSize: 34, lineHeight: 1.3, maxWidth: 1060 }}>
            <span style={{ fontWeight: 700, marginRight: 12 }}>Building:</span>
            <span>{p.building.length > 120 ? `${p.building.slice(0, 117)}…` : p.building}</span>
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {p?.verification_status === 'verified' && <Pill dark>Verified builder</Pill>}
            {p?.is_founding && <Pill>Founding builder</Pill>}
            {place && <div style={{ fontSize: 26, color: OG.muted }}>{place}</div>}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={Math.round(56 * LOCKUP_RATIO)} height={56} alt="" />
        </div>
      </div>
    ),
    { ...size },
  )
}
