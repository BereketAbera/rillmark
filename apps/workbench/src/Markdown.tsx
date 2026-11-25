import ReactMarkdown from 'react-markdown'
export function Markdown({ children, openSource }: { children: string; openSource: (id: string) => void }) {
  return <div className="markdown"><ReactMarkdown skipHtml components={{ img: () => null, a: ({ href, children }) => {
    const source = href?.match(/^\/eve\/v1\/workbench\/sources\/([a-f0-9]{24})$/)
    if (source) return <button className="inline-citation" onClick={() => openSource(source[1])}>{children}</button>
    if (href?.startsWith('https://')) return <a href={href} target="_blank" rel="noreferrer noopener">{children}</a>
    return <span>{children}</span>
  } }}>{children}</ReactMarkdown></div>
}
