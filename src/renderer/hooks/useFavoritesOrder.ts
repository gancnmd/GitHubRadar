import { useState, useCallback, useEffect } from 'react'

const ORDER_KEY = 'githubradar_favorites_order'

function loadOrder(): string[] {
  try {
    const raw = localStorage.getItem(ORDER_KEY)
    if (!raw) return []
    return JSON.parse(raw) as string[]
  } catch { return [] }
}

function saveOrder(order: string[]): void {
  try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)) }
  catch { /* ignore */ }
}

export function useFavoritesOrder(favoriteIds: string[]) {
  const [order, setOrder] = useState<string[]>(() => {
    const stored = loadOrder()
    // 补齐新增的收藏，移除已删除的
    const valid = stored.filter(id => favoriteIds.includes(id))
    const newIds = favoriteIds.filter(id => !valid.includes(id))
    const merged = [...valid, ...newIds]
    // 只在有新变化时保存
    if (merged.length !== stored.length || newIds.length > 0) {
      saveOrder(merged)
    }
    return merged
  })

  // 同步外部的 favorites 变化
  useEffect(() => {
    setOrder(prev => {
      const valid = prev.filter(id => favoriteIds.includes(id))
      const newIds = favoriteIds.filter(id => !valid.includes(id))
      return [...valid, ...newIds]
    })
  }, [favoriteIds])

  const moveItem = useCallback((fromIndex: number, toIndex: number) => {
    setOrder(prev => {
      const next = [...prev]
      const [moved] = next.splice(fromIndex, 1)
      next.splice(toIndex, 0, moved)
      saveOrder(next)
      return next
    })
  }, [])

  return { order, moveItem }
}
