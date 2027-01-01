import { Fragment } from 'react'

const URL_RE = /(https?:\/\/[^\s<>"')]+[^\s<>"').,;:!?])/g

// User text as plain text: line breaks kept, links auto-linked, never HTML.
export function PostBody({ text, className = '' }: { text: string; className?: string }) {
  const paragraphs = text.split(/\n{2,}/)
  return (
    <div className={`grid gap-3 break-words text-body text-text-body ${className}`}>
      {paragraphs.map((para, i) => (
        <p key={i} className="whitespace-pre-line">
          {para.split(URL_RE).map((part, j) =>
            j % 2 === 1 ? (
              <a key={j} href={part} target="_blank" rel="nofollow ugc noopener noreferrer" className="text-text-link underline hover:text-text-link-hover">
                {part}
              </a>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </p>
      ))}
    </div>
  )
}
