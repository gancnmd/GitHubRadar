import { useState, useCallback, useEffect } from 'react'

export type ThemeMode = 'dark' | 'light' | 'custom'
export type BrandColor = 'indigo' | 'emerald' | 'rose' | 'amber' | 'cyan'

export interface ThemeState {
  mode: ThemeMode
  brand: BrandColor
}

const BRAND_COLORS: Record<BrandColor, { 400: string; 500: string; 600: string }> = {
  indigo:  { '400': '#818cf8', '500': '#6366f1', '600': '#4f46e5' },
  emerald: { '400': '#34d399', '500': '#10b981', '600': '#059669' },
  rose:    { '400': '#fb7185', '500': '#f43f5e', '600': '#e11d48' },
  amber:   { '400': '#fbbf24', '500': '#f59e0b', '600': '#d97706' },
  cyan:    { '400': '#22d3ee', '500': '#06b6d4', '600': '#0891b2' },
}

const STORAGE_KEY = 'opencompass_theme'

function loadTheme(): ThemeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        (parsed.mode === 'dark' || parsed.mode === 'light' || parsed.mode === 'custom') &&
        BRAND_COLORS[parsed.brand as BrandColor]
      ) {
        return parsed as ThemeState
      }
    }
  } catch { /* ignore */ }
  return { mode: 'dark', brand: 'indigo' }
}

function applyTheme(state: ThemeState) {
  const root = document.documentElement
  const brand = BRAND_COLORS[state.brand]

  // Brand colors (both raw and scoped)
  root.style.setProperty('--color-brand-400', brand['400'])
  root.style.setProperty('--color-brand-500', brand['500'])
  root.style.setProperty('--color-brand-600', brand['600'])
  root.style.setProperty('--color-brand-400-raw', brand['400'])
  root.style.setProperty('--color-brand-500-raw', brand['500'])
  root.style.setProperty('--color-brand-600-raw', brand['600'])

  if (state.mode === 'light') {
    const bg = {
      deep: '#fafafa', base: '#ffffff', elevated: '#f5f5f5', card: '#ffffff', hover: '#f0f0f0',
    }
    const border = {
      subtle: 'rgba(0,0,0,0.04)', card: 'rgba(0,0,0,0.06)', hover: 'rgba(0,0,0,0.10)',
      active: `rgba(${hexToRgb(brand['500'])}, 0.35)`,
    }
    const text = { primary: '#1a1a2e', secondary: '#6b7280', tertiary: '#9ca3af', disabled: '#d1d5db' }
    const accent = { amber: '#d97706', rose: '#e11d48', cyan: '#0891b2', emerald: '#059669', violet: '#7c3aed' }

    setAll(root, bg, border, text, accent)
    document.body.style.background = '#fafafa'
    document.body.style.color = '#1a1a2e'
  } else {
    const bg = {
      deep: '#06060c', base: '#0a0d1a', elevated: '#111522', card: '#14182a', hover: '#1b1f38',
    }
    const border = {
      subtle: 'rgba(255,255,255,0.03)', card: 'rgba(255,255,255,0.05)', hover: 'rgba(255,255,255,0.10)',
      active: `rgba(${hexToRgb(brand['500'])}, 0.35)`,
    }
    const text = { primary: '#f1f1f7', secondary: '#9ca3b0', tertiary: '#5c5c78', disabled: '#3a3a50' }
    const accent = { amber: '#f59e0b', rose: '#f43f5e', cyan: '#22d3ee', emerald: '#34d399', violet: '#a78bfa' }

    setAll(root, bg, border, text, accent)
    document.body.style.background = '#06060c'
    document.body.style.color = '#f1f1f7'
  }

  // Update theme-color meta
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', brand['500'])
}

function setAll(
  root: HTMLElement,
  bg: Record<string, string>,
  border: Record<string, string>,
  text: Record<string, string>,
  accent: Record<string, string>,
) {
  // Background colors
  root.style.setProperty('--color-bg-deep', bg.deep)
  root.style.setProperty('--color-bg-base', bg.base)
  root.style.setProperty('--color-bg-elevated', bg.elevated)
  root.style.setProperty('--color-bg-card', bg.card)
  root.style.setProperty('--color-bg-hover', bg.hover)
  root.style.setProperty('--color-bg-deep-raw', bg.deep)
  root.style.setProperty('--color-bg-base-raw', bg.base)
  root.style.setProperty('--color-bg-elevated-raw', bg.elevated)
  root.style.setProperty('--color-bg-card-raw', bg.card)
  root.style.setProperty('--color-bg-hover-raw', bg.hover)

  // Border colors
  root.style.setProperty('--color-border-subtle', border.subtle)
  root.style.setProperty('--color-border-card', border.card)
  root.style.setProperty('--color-border-hover', border.hover)
  root.style.setProperty('--color-border-active', border.active)
  root.style.setProperty('--color-border-subtle-raw', border.subtle)
  root.style.setProperty('--color-border-card-raw', border.card)
  root.style.setProperty('--color-border-hover-raw', border.hover)
  root.style.setProperty('--color-border-active-raw', border.active)

  // Text colors
  root.style.setProperty('--color-text-primary', text.primary)
  root.style.setProperty('--color-text-secondary', text.secondary)
  root.style.setProperty('--color-text-tertiary', text.tertiary)
  root.style.setProperty('--color-text-disabled', text.disabled)
  root.style.setProperty('--color-text-primary-raw', text.primary)
  root.style.setProperty('--color-text-secondary-raw', text.secondary)
  root.style.setProperty('--color-text-tertiary-raw', text.tertiary)
  root.style.setProperty('--color-text-disabled-raw', text.disabled)

  // Accent colors
  root.style.setProperty('--color-accent-amber', accent.amber)
  root.style.setProperty('--color-accent-rose', accent.rose)
  root.style.setProperty('--color-accent-cyan', accent.cyan)
  root.style.setProperty('--color-accent-emerald', accent.emerald)
  root.style.setProperty('--color-accent-violet', accent.violet)
  root.style.setProperty('--color-accent-amber-raw', accent.amber)
  root.style.setProperty('--color-accent-rose-raw', accent.rose)
  root.style.setProperty('--color-accent-cyan-raw', accent.cyan)
  root.style.setProperty('--color-accent-emerald-raw', accent.emerald)
  root.style.setProperty('--color-accent-violet-raw', accent.violet)
}

function hexToRgb(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r},${g},${b}`
}

export function useTheme() {
  const [state, setState] = useState<ThemeState>(loadTheme)

  useEffect(() => {
    applyTheme(state)
  }, [state])

  const setMode = useCallback((mode: ThemeMode) => {
    setState(prev => {
      const next = { ...prev, mode }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const setBrand = useCallback((brand: BrandColor) => {
    setState(prev => {
      const next = { ...prev, brand }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  return { ...state, setMode, setBrand, brandColors: BRAND_COLORS }
}
