import { useLayoutEffect, useRef, useState, type UIEvent } from 'react'
import type { ResearchQuery } from '../lib/types'

const motion = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth')

export function useConversationScroll(queries: ResearchQuery[]) {
  const viewport = useRef<HTMLDivElement>(null)
  const follow = useRef(true)
  const [showJump, setShowJump] = useState(false)

  useLayoutEffect(() => {
    if (!follow.current || !queries.length) return
    const frame = requestAnimationFrame(() => {
      const container = viewport.current
      const latest = document.getElementById(`research-${queries[queries.length - 1].id}`)
      if (!container || !latest) return
      // Anchor the latest question, so a complete, long answer starts in view.
      const top =
        latest.getBoundingClientRect().top -
        container.getBoundingClientRect().top +
        container.scrollTop -
        24
      container.scrollTo({ top: Math.max(0, top), behavior: motion() })
    })
    return () => cancelAnimationFrame(frame)
  }, [queries])

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const element = event.currentTarget
    const nearBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 80
    follow.current = nearBottom
    setShowJump(!nearBottom)
  }

  const jumpToEnd = () => {
    follow.current = true
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight, behavior: motion() })
  }

  return {
    viewport,
    onScroll,
    showJump,
    jumpToEnd,
    prepareSubmission: () => {
      follow.current = true
    },
  }
}
