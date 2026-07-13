import { useState, useEffect, useCallback, useRef } from 'react'

export type SubscribeCategory = 'today' | 'blackHorse' | 'thisWeek' | 'thisMonth' | 'all'

export interface SubscribeState {
  enabled: boolean
  categories: SubscribeCategory[]
}

const STORAGE_KEY = 'opencompass_subscribe'

function loadSubscribe(): SubscribeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (typeof parsed.enabled === 'boolean' && Array.isArray(parsed.categories)) {
        return parsed
      }
    }
  } catch { /* ignore */ }
  return { enabled: false, categories: ['today', 'blackHorse'] }
}

export function useNotification() {
  const [state, setState] = useState<SubscribeState>(loadSubscribe)
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const scheduleRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    setPermission(Notification.permission)
  }, [])

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!('Notification' in window)) return false
    if (Notification.permission === 'granted') {
      setPermission('granted')
      return true
    }
    const result = await Notification.requestPermission()
    setPermission(result)
    return result === 'granted'
  }, [])

  const save = useCallback((next: SubscribeState) => {
    setState(next)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }, [])

  const toggleEnabled = useCallback(async () => {
    if (!state.enabled) {
      const granted = await requestPermission()
      if (!granted) return
    }
    save({ ...state, enabled: !state.enabled })
  }, [state, save, requestPermission])

  const toggleCategory = useCallback((cat: SubscribeCategory) => {
    const cats = state.categories.includes(cat)
      ? state.categories.filter(c => c !== cat)
      : [...state.categories, cat]
    save({ ...state, categories: cats })
  }, [state, save])

  // Schedule daily check for 6pm notification
  useEffect(() => {
    if (!state.enabled || Notification.permission !== 'granted') {
      if (scheduleRef.current) {
        clearInterval(scheduleRef.current)
        scheduleRef.current = null
      }
      return
    }

    const checkAndNotify = () => {
      const now = new Date()
      // Target: 18:00 today
      const target = new Date(now)
      target.setHours(18, 0, 0, 0)

      // If we missed today's 6pm, check if within 30 minutes buffer
      const diffMs = now.getTime() - target.getTime()
      if (diffMs >= 0 && diffMs < 30 * 60 * 1000) {
        // We're within 30 min of 6pm — fire notification
        sendDailyNotification(stateRef.current)
      }
    }

    checkAndNotify()
    // Check every 5 minutes
    scheduleRef.current = setInterval(checkAndNotify, 5 * 60 * 1000)

    return () => {
      if (scheduleRef.current) clearInterval(scheduleRef.current)
    }
  }, [state.enabled])

  return {
    ...state,
    permission,
    requestPermission,
    toggleEnabled,
    toggleCategory,
  }
}

function sendDailyNotification(state: SubscribeState) {
  const todayStr = new Date().toISOString().split('T')[0]
  const lastSentKey = `opencompass_notify_${todayStr}`
  if (localStorage.getItem(lastSentKey)) return

  // Use a small delay to avoid racing with page init
  setTimeout(() => {
    const catLabels: Record<SubscribeCategory, string> = {
      today: '今日最热',
      blackHorse: '黑马',
      thisWeek: '本周飙升',
      thisMonth: '月度黑马',
      all: '全部',
    }
    const cats = state.categories.length > 0
      ? state.categories.map(c => catLabels[c]).join('、')
      : '精选'

    new Notification('开源指南针 · 每日速递', {
      body: `下午好！来看看${cats}项目的今日 Top 3 热点吧 👀`,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="%236366f1"/><circle cx="16" cy="10" r="3" fill="white" opacity="0.8"/><rect x="14" y="13" width="4" height="10" rx="2" fill="white" opacity="0.9"/></svg>',
      tag: 'githubradar-daily',
      requireInteraction: false,
    })

    localStorage.setItem(lastSentKey, '1')
  }, 3000)
}
