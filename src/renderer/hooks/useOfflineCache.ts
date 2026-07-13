import { useState, useEffect, useCallback } from 'react'
import type { TrendingData } from '../types'

const CACHE_KEY = 'trending-cache'
const CACHE_TIME_KEY = 'trending-cache-time'

export function useOfflineCache() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)
  const [cacheAge, setCacheAge] = useState<number | null>(null)

  useEffect(() => {
    const goOffline = () => setIsOffline(true)
    const goOnline = () => setIsOffline(false)
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  useEffect(() => {
    const stored = localStorage.getItem(CACHE_TIME_KEY)
    if (stored) {
      const ts = parseInt(stored, 10)
      setCacheAge(Math.floor((Date.now() - ts) / 60000))
    }
  }, [isOffline])

  const saveToCache = useCallback((data: TrendingData) => {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data))
      localStorage.setItem(CACHE_TIME_KEY, String(Date.now()))
      setCacheAge(0)
    } catch { /* quota exceeded, ignore */ }
  }, [])

  const loadFromCache = useCallback((): TrendingData | null => {
    try {
      const raw = localStorage.getItem(CACHE_KEY)
      if (!raw) return null
      return JSON.parse(raw) as TrendingData
    } catch { return null }
  }, [])

  const formatCacheAge = useCallback((minutes: number): string => {
    if (minutes < 1) return '不到 1 分钟前'
    if (minutes < 60) return `${minutes} 分钟前`
    const hrs = Math.floor(minutes / 60)
    if (hrs < 24) return `${hrs} 小时前`
    const days = Math.floor(hrs / 24)
    return `${days} 天前`
  }, [])

  return { isOffline, cacheAge, saveToCache, loadFromCache, formatCacheAge }
}
