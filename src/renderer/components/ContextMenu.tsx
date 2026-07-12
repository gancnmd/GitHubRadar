import { useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ContextMenuItem {
  label: string
  icon: string
  onClick: () => void
  danger?: boolean
}

interface Props {
  x: number
  y: number
  items: ContextMenuItem[]
  onClose: () => void
}

export default function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (ref.current && !ref.current.contains(e.target as Node)) {
      onClose()
    }
  }, [onClose])

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('contextmenu', onClose)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('contextmenu', onClose)
    }
  }, [handleClickOutside, onClose])

  // Adjust position to keep within viewport
  const adjustedX = Math.min(x, window.innerWidth - 200)
  const adjustedY = Math.min(y, window.innerHeight - items.length * 36 - 16)

  return (
    <AnimatePresence>
      <motion.div
        ref={ref}
        className="fixed z-[70] py-2 w-48 rounded-xl
          bg-[#0d0f1e]/98 border border-white/[0.06] shadow-2xl
          backdrop-blur-xl"
        style={{ left: adjustedX, top: adjustedY }}
        initial={{ opacity: 0, scale: 0.96, y: -4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -4 }}
        transition={{ duration: 0.15 }}
      >
        {items.map((item, i) => (
          <button
            key={i}
            onClick={() => { item.onClick(); onClose() }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-all duration-150
              ${item.danger
                ? 'text-rose-400 hover:bg-rose-500/8'
                : 'text-text-secondary hover:bg-white/[0.04] hover:text-text-primary'
              }`}
          >
            <span className="text-sm">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </motion.div>
    </AnimatePresence>
  )
}
