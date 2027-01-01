import 'server-only'

// Haiku screens every post and comment before it shows (plan call D8).
// allow → visible. hold → waits in /admin/community. Any failure → hold. Never publish unchecked.

export interface ModerationResult {
  verdict: 'allow' | 'hold'
  reason: string
}

const MODEL = 'claude-haiku-5-5'
const TIMEOUT_MS = 5000

const SYSTEM = `You screen posts and comments for Bohemo, a community of AI builders in India and Southeast Asia.
Reply with JSON only: {"verdict":"allow"|"hold","reason":"<one short line>"}.
Hold: spam or link farming; scams (crypto pumps, "DM me to earn", fake jobs, advance-fee offers); harassment, hate or threats; sexual content; other people's personal data (phone numbers, home addresses, ID numbers); content that is clearly off-topic promotion unrelated to building products.
Allow: normal discussion, questions, feedback, honest self-promotion of something the author built or is hiring for, links to their own products, criticism that isn't abusive, any language.
When unsure, hold.`

function parse(text: string): ModerationResult | null {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) return null
  try {
    const obj: unknown = JSON.parse(match[0])
    if (!obj || typeof obj !== 'object') return null
    const { verdict, reason } = obj as { verdict?: unknown; reason?: unknown }
    if (verdict !== 'allow' && verdict !== 'hold') return null
    return { verdict, reason: typeof reason === 'string' ? reason.slice(0, 200) : '' }
  } catch {
    return null
  }
}

async function callOnce(content: string, signal: AbortSignal): Promise<ModerationResult | null> {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return null
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 100,
      system: SYSTEM,
      messages: [{ role: 'user', content }],
    }),
  })
  if (!res.ok) return null
  const data = (await res.json()) as { content?: { type: string; text?: string }[] }
  const text = (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('')
  return parse(text)
}

export async function moderate(input: { kind: 'post' | 'comment'; community?: string; text: string }): Promise<ModerationResult> {
  if (!process.env.ANTHROPIC_API_KEY) return { verdict: 'hold', reason: 'moderation unavailable' }
  const content = `Type: ${input.kind}${input.community ? `\nCommunity: ${input.community}` : ''}\n---\n${input.text.slice(0, 6000)}`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const result = await callOnce(content, controller.signal)
      if (result) return result
    }
    return { verdict: 'hold', reason: 'moderation unavailable' }
  } catch {
    return { verdict: 'hold', reason: 'moderation unavailable' }
  } finally {
    clearTimeout(timer)
  }
}

export const __test = { parse }
