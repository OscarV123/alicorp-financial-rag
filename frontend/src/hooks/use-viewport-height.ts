import { useEffect } from 'react'

export function useViewportHeight() {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    const update = () => {
      // Keep the composer above virtual keyboards without constraining pinch zoom.
      document.documentElement.style.setProperty(
        '--app-height',
        viewport.scale === 1 ? `${viewport.height}px` : '100dvh',
      )
    }
    update()
    viewport.addEventListener('resize', update)
    window.addEventListener('resize', update)
    return () => {
      viewport.removeEventListener('resize', update)
      window.removeEventListener('resize', update)
      document.documentElement.style.removeProperty('--app-height')
    }
  }, [])
}
