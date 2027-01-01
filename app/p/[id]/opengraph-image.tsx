import { ImageResponse } from 'next/og'
import { getPost } from '@/lib/community/queries'
import { POST_TYPE_LABEL } from '@/lib/community/constants'
import { AvatarCircle, OG, OG_SIZE, Pill, lockupDataUrl, LOCKUP_RATIO } from '@/lib/community/ogCard'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'A post on Bohemo'

export default async function Image({ params }: { params: { id: string } }) {
  const [post, logo] = await Promise.all([getPost(params.id), lockupDataUrl()])
  const title = post ? (post.title.length > 110 ? `${post.title.slice(0, 107)}…` : post.title) : 'A post on Bohemo'
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: OG.page, padding: 64, color: OG.ink }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          {post && <Pill dark>{POST_TYPE_LABEL[post.type]}</Pill>}
          {post && <Pill>{post.community_name}</Pill>}
        </div>
        <div style={{ display: 'flex', fontSize: 64, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', maxWidth: 1072 }}>{title}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {post ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <AvatarCircle src={post.author_avatar} name={post.author_name} size={72} />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 30, fontWeight: 700 }}>{post.author_name.slice(0, 40)}</div>
                <div style={{ fontSize: 24, color: OG.muted }}>
                  {post.upvotes} upvotes · {post.comment_count} comments
                </div>
              </div>
            </div>
          ) : (
            <div />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={Math.round(56 * LOCKUP_RATIO)} height={56} alt="" />
        </div>
      </div>
    ),
    { ...size },
  )
}
