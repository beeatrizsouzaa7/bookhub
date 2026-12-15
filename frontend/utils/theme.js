import { useEffect, useState, useCallback } from 'react'

const THEME_KEY = 'hub_theme'

export function applyTheme(nextTheme) {
  if (typeof document === 'undefined') return
  const resolved = nextTheme === 'dark' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', resolved)
  try {
    localStorage.setItem(THEME_KEY, resolved)
  } catch (_) {}
  window.dispatchEvent(new CustomEvent('hub-theme-change', { detail: resolved }))
}

export function useThemeMode() {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    let initial = 'light'
    try {
      const saved = localStorage.getItem(THEME_KEY)
      if (saved === 'dark' || saved === 'light') initial = saved
    } catch (_) {}
    setTheme(initial)
    document.documentElement.setAttribute('data-theme', initial)

    const onChange = (e) => {
      if (e?.detail === 'dark' || e?.detail === 'light') {
        setTheme(e.detail)
      }
    }
    window.addEventListener('hub-theme-change', onChange)
    return () => window.removeEventListener('hub-theme-change', onChange)
  }, [])

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    applyTheme(next)
  }, [theme])

  return { theme, toggleTheme }
}

