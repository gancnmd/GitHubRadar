import { useState, useEffect, useCallback, useRef } from 'react'

const POLL_INTERVAL = 30 * 60 * 1000 // 30 minutes
const TIMESTAMP_KEY = 'githubradar_last_refresh'

export function useAutoRefresh(onRefresh: () => Promise<void>) {
  const [lastRefresh, setLastRefresh] = useState<number | null>(() => {
    try {
      const stored = localStorage.getItem(TIMESTAMP_KEY)
      return stored ? parseInt(stored, 10) : null
    } catch { return null }
  })
  const [autoPoll, setAutoPoll] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const refresh = useCallback(async () => {
    if (refreshing) return
    setRefreshing(true)
    try {
      await onRefresh()
      const now = Date.now()
      setLastRefresh(now)
      localStorage.setItem(TIMESTAMP_KEY, String(now))
    } finally {
      setRefreshing(false)
    }
  }, [onRefresh, refreshing])

  useEffect(() => {
    if (!autoPoll) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    intervalRef.current = setInterval(refresh, POLL_INTERVAL)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [autoPoll, refresh])

  const toggleAutoPoll = useCallback(() => setAutoPoll(v => !v), [])

  const formatTimestamp = useCallback((ts: number): string => {
    const diff = Math.floor((Date.now() - ts) / 60000)
    if (diff < 1) return '刚刚更新'
    if (diff < 60) return `${diff} 分钟前`
    const hrs = Math.floor(diff / 60)
    return `${hrs} 小时前`
  }, [])

  return { lastRefresh, refreshing, autoPoll, refresh, toggleAutoPoll, formatTimestamp }
}
