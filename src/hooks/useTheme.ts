import { useCallback, useEffect, useState } from 'react'

export type ThemeMode = 'light' | 'dark'
export type WidthMode = 'comfortable' | 'full'

const THEME_KEY = 'fast-network-theme'
const WIDTH_KEY = 'fast-network-width'

function readTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_KEY)
    if (raw === 'light' || raw === 'dark') return raw
  } catch {
    /* 忽略 */
  }
  // 首次访问：跟随系统偏好
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

function readWidth(): WidthMode {
  try {
    const raw = localStorage.getItem(WIDTH_KEY)
    if (raw === 'comfortable' || raw === 'full') return raw
  } catch {
    /* 忽略 */
  }
  // 默认宽屏最大化，充分利用屏幕
  return 'full'
}

function applyTheme(theme: ThemeMode) {
  const root = document.documentElement
  root.setAttribute('data-theme', theme)
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1220' : '#3b82f6')
}

function applyWidth(width: WidthMode) {
  document.documentElement.setAttribute('data-width', width)
}

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => readTheme())
  const [width, setWidth] = useState<WidthMode>(() => readWidth())

  useEffect(() => {
    applyTheme(theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* 忽略 */
    }
  }, [theme])

  useEffect(() => {
    applyWidth(width)
    try {
      localStorage.setItem(WIDTH_KEY, width)
    } catch {
      /* 忽略 */
    }
  }, [width])

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const toggleWidth = useCallback(() => {
    setWidth(prev => (prev === 'full' ? 'comfortable' : 'full'))
  }, [])

  return { theme, width, toggleTheme, toggleWidth }
}
