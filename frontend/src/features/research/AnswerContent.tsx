import { useMemo, type MouseEvent } from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import { buildPdfUrl } from '../../lib/api'
import { friendlyName } from '../../lib/catalog'
import type { PdfSelection } from '../../lib/types'
import './answer.css'

export function AnswerContent({
  answer,
  onPdf,
}: {
  answer: string
  onPdf: (selection: PdfSelection) => void
}) {
  const html = useMemo(() => {
    const withCitations = answer.replace(
      /([\w-]+),\s*Pág\.\s*(\d+)/g,
      (_match, docId: string, page: string) =>
        `<a href="${buildPdfUrl(docId, Number(page))}" data-doc-id="${docId}" data-page="${page}" class="citation-link">${friendlyName(docId)}, Pág. ${page}</a>`,
    )
    const safe = DOMPurify.sanitize(marked.parse(withCitations, { breaks: true, async: false }), {
      ALLOWED_TAGS: [
        'p',
        'br',
        'strong',
        'em',
        'ul',
        'ol',
        'li',
        'a',
        'code',
        'pre',
        'blockquote',
        'h1',
        'h2',
        'h3',
        'h4',
        'table',
        'thead',
        'tbody',
        'tr',
        'th',
        'td',
        'hr',
        'del',
      ],
      ALLOWED_ATTR: ['href', 'class', 'data-doc-id', 'data-page'],
    })
    const container = document.createElement('div')
    container.innerHTML = safe
    container.querySelectorAll('a').forEach((link) => {
      // Only support web links; never execute URLs originating in model output.
      const url = link.getAttribute('href') || ''
      if (!/^https?:\/\//i.test(url)) link.removeAttribute('href')
      link.setAttribute('target', '_blank')
      link.setAttribute('rel', 'noopener noreferrer')
    })
    return container.innerHTML
  }, [answer])

  function handleClick(event: MouseEvent<HTMLDivElement>) {
    const link =
      event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>('a[data-doc-id]')
        : null
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onPdf({ docId: link.dataset.docId!, page: Number(link.dataset.page) || 1 })
  }
  return (
    <div
      className="answer-content"
      onClick={handleClick}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
