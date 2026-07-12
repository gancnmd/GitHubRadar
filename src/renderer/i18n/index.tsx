import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import zh from './zh.json'
import en from './en.json'

export type Lang = 'zh' | 'en'

interface I18nContextValue {
  lang: Lang
  t: (key: string, vars?: Record<string, string | number>) => string
  setLang: (lang: Lang) => void
}

const translations: Record<Lang, Record<string, unknown>> = { zh, en }

const I18nContext = createContext<I18nContextValue | null>(null)

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`))
}

function getNestedValue(obj: Record<string, unknown>, path: string): string {
  const keys = path.split('.')
  let current: unknown = obj
  for (const k of keys) {
    if (current == null || typeof current !== 'object') return path
    current = (current as Record<string, unknown>)[k]
  }
  return typeof current === 'string' ? current : path
}

const STORAGE_KEY = 'opencompass_lang'

function getInitialLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'en' || stored === 'zh') return stored
  } catch {}
  // 浏览器语言检测
  const navLang = navigator.language.toLowerCase()
  if (navLang.startsWith('zh')) return 'zh'
  return 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getInitialLang)

  const t = useCallback((key: string, vars?: Record<string, string | number>): string => {
    // 检查是否有多语言键，部分组件可能直接传中文
    const raw = getNestedValue(translations[lang] as Record<string, unknown>, key)
    if (raw === key) {
      // 回退到中文
      const fallback = getNestedValue(translations['zh'] as Record<string, unknown>, key)
      return interpolate(fallback === key ? key : fallback, vars)
    }
    return interpolate(raw, vars)
  }, [lang])

  const setLang = useCallback((newLang: Lang) => {
    setLangState(newLang)
    try { localStorage.setItem(STORAGE_KEY, newLang) } catch {}
  }, [])

  return (
    <I18nContext.Provider value={{ lang, t, setLang }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useTranslation() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useTranslation must be used within I18nProvider')
  return ctx
}
