import { Icon } from '../Icon'
import type { VerificationStatus } from '@/lib/community/types'

interface BuilderBadgesProps {
  verification: VerificationStatus
  founding: boolean
  size?: 'sm' | 'md'
}

export function BuilderBadges({ verification, founding, size = 'sm' }: BuilderBadgesProps) {
  const h = size === 'sm' ? 'h-5 text-[11.5px]' : 'h-6 text-xs'
  return (
    <>
      {verification === 'verified' && (
        <span title="Verified builder: we checked a link that shows they build." className={`inline-flex ${h} items-center gap-1 whitespace-nowrap rounded-pill bg-ink-900 pl-1 pr-2 font-semibold text-cream-200`}>
          <Icon name="badge-check" size={size === 'sm' ? 13 : 15} strokeWidth={2} />
          Verified
        </span>
      )}
      {founding && (
        <span title="One of Bohemo’s founding builders." className={`inline-flex ${h} items-center whitespace-nowrap rounded-pill border-hairline border-border-ink px-2 font-semibold text-text-strong`}>
          Founding
        </span>
      )}
    </>
  )
}
