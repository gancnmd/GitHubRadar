import { useRef, useState, useCallback, type ReactNode, type CSSProperties } from 'react'

interface TiltCardProps {
  children: ReactNode
  className?: string
  tiltMax?: number
  glare?: boolean
  onClick?: () => void
  href?: string
}

export default function TiltCard({ children, className = '', tiltMax = 8, glare = true, onClick, href }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<CSSProperties>({})
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 })

  const handleMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    const tiltX = (y - 0.5) * tiltMax
    const tiltY = (x - 0.5) * -tiltMax

    setStyle({
      transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: 'transform 0.1s ease-out',
    })
    setMousePos({ x, y })
  }, [tiltMax])

  const handleLeave = useCallback(() => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
      transition: 'transform 0.5s ease-out',
    })
    setMousePos({ x: 0.5, y: 0.5 })
  }, [])

  const content = (
    <div
      ref={ref}
      className={`preserve-3d ${glare ? 'card-shine' : ''} ${className}`}
      style={{
        ...style,
        '--mouse-x': `${mousePos.x * 100}%`,
        '--mouse-y': `${mousePos.y * 100}%`,
      } as CSSProperties}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
    >
      {children}
    </div>
  )

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block no-underline">
        {content}
      </a>
    )
  }

  return content
}
