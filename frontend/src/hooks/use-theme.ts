import { useEffect, useState } from 'react'

export type Appearance = 'light' | 'dark' | 'system'
function readPreference(): Appearance {
  try {
    const value = localStorage.getItem('alicorp-appearance') || localStorage.getItem('theme')
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system'
  }
}

export function useTheme() {
  const [appearance, setAppearance] = useState<Appearance>(readPreference)
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = appearance === 'dark' || (appearance === 'system' && media.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', dark ? '#11141e' : '#f4f5fa')
    }
    apply()
    try {
      localStorage.setItem('alicorp-appearance', appearance)
    } catch {
      /* Appearance still works without storage. */
    }
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [appearance])
  return { appearance, setAppearance }
}
