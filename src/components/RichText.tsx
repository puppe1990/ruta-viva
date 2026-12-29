import { Fragment } from 'react'

function renderInline(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[#0F172A]">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={key} className="italic text-[#0F4C81]">
          {part.slice(1, -1)}
        </em>
      )
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <span
          key={key}
          className="font-mono text-[0.9em] text-[#0F4C81] bg-[#EFF6FF] px-1.5 py-0.5 rounded"
        >
          {part.slice(1, -1)}
        </span>
      )
    }
    return <Fragment key={key}>{part}</Fragment>
  })
}

export function RichText({ text }: { text: string }) {
  const lines = text.split('\n')
  const blocks: Array<{ type: 'p' | 'ul'; items: string[] }> = []

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) continue

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const content = line.slice(2).trim()
      const last = blocks[blocks.length - 1]
      if (last && last.type === 'ul') {
        last.items.push(content)
      } else {
        blocks.push({ type: 'ul', items: [content] })
      }
    } else {
      const cleanHeading = line.replace(/^#{1,3}\s+/, '')
      blocks.push({ type: 'p', items: [cleanHeading] })
    }
  }

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-[#334155]">
      {blocks.map((block, bIdx) => {
        if (block.type === 'ul') {
          return (
            <ul key={`b-${bIdx}`} className="list-disc pl-5 space-y-1.5">
              {block.items.map((item, iIdx) => (
                <li key={`li-${bIdx}-${iIdx}`}>{renderInline(item, `${bIdx}-${iIdx}`)}</li>
              ))}
            </ul>
          )
        }
        return <p key={`b-${bIdx}`}>{renderInline(block.items[0], `${bIdx}-p`)}</p>
      })}
    </div>
  )
}
