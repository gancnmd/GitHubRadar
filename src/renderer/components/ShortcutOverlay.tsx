import { useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'

interface Props {
  open: boolean
  onClose: () => void
}

const SHORTCUTS = [
  { key: 'R', desc: '刷新数据' },
  { key: '1-5', desc: '切换排序方式' },
  { key: '/', desc: '聚焦搜索框' },
  { key: 'Esc', desc: '关闭详情 / 关闭蒙层' },
  { key: 'B', desc: '收藏 / 取消收藏' },
  { key: '?', desc: '快捷键帮助' },
  { key: 'G', desc: '全局搜索切换' },
]

export default function ShortcutOverlay({ open, onClose }: Props) {
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
  }, [onClose])

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, handleKeyDown])

  if (!open) return null

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />

      {/* Content */}
      <motion.div
        className="relative w-full max-w-md mx-4 p-6 rounded-2xl
          bg-[#0d0f1e]/95 border border-white/[0.06] shadow-2xl
          backdrop-blur-xl"
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-display font-bold text-text-primary">快捷键</h3>
          <button onClick={onClose}
            className="w-7 h-7 rounded-lg border border-white/[0.06] flex items-center justify-center
              hover:border-white/[0.15] transition-all duration-300">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-text-secondary">
              <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div className="space-y-0.5">
          {SHORTCUTS.map(s => (
            <div key={s.key} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/[0.02] transition-colors">
              <span className="text-xs text-text-secondary">{s.desc}</span>
              <kbd className="text-[11px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 min-w-[28px] text-center">
                {s.key}
              </kbd>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}
