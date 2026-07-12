import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

interface ParticleBackgroundProps {
  color?: string  // CSS color string e.g. 'rgba(99,102,241,0.3)'
}

const PARTICLE_COUNT = 60
const LINE_DIST = 150
const LINE_OPACITY = 0.06

// Transition duration in frames (~60fps)
const TRANSITION_FRAMES = 60

export default function ParticleBackground({ color = 'rgba(99,102,241,0.3)' }: ParticleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const currentColorRef = useRef(color)
  const targetColorRef = useRef(color)
  const transitionRef = useRef(0) // 0 = settled, N = frames remaining

  // Parse rgba string to components
  function parseColor(c: string): [number, number, number, number] {
    const match = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),?\s*([\d.]+)?\)/)
    if (match) return [+match[1], +match[2], +match[3], match[4] ? +match[4] : 1]
    return [99, 102, 241, 0.3]
  }

  function lerpColor(from: [number,number,number,number], to: [number,number,number,number], t: number): string {
    const r = Math.round(from[0] + (to[0] - from[0]) * t)
    const g = Math.round(from[1] + (to[1] - from[1]) * t)
    const b = Math.round(from[2] + (to[2] - from[2]) * t)
    const a = from[3] + (to[3] - from[3]) * t
    return `rgba(${r},${g},${b},${a.toFixed(3)})`
  }

  useEffect(() => {
    targetColorRef.current = color
    if (currentColorRef.current !== color) {
      transitionRef.current = TRANSITION_FRAMES
    }
  }, [color])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    let w = 0; let h = 0
    const particles: Particle[] = []

    function resize() {
      w = window.innerWidth; h = window.innerHeight
      canvas!.width = w; canvas!.height = h
    }

    function init() {
      resize()
      particles.length = 0
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 1.5 + 0.5,
        })
      }
    }

    function draw() {
      if (!ctx || !canvas) return
      ctx.clearRect(0, 0, w, h)

      // Handle color transition
      let particleColor: string
      let lineColorBase: string

      if (transitionRef.current > 0) {
        const from = parseColor(currentColorRef.current)
        const to = parseColor(targetColorRef.current)
        const t = 1 - transitionRef.current / TRANSITION_FRAMES
        const lerped = lerpColor(from, to, t)
        particleColor = lerped
        // Line color: same hue, lower alpha
        const toLower = [...to] as [number,number,number,number]
        toLower[3] = LINE_OPACITY
        const fromLower = [...from] as [number,number,number,number]
        fromLower[3] = LINE_OPACITY
        lineColorBase = lerpColor(fromLower, toLower, t)
        transitionRef.current--
        if (transitionRef.current === 0) {
          currentColorRef.current = targetColorRef.current
        }
      } else {
        particleColor = currentColorRef.current
        const [r, g, b] = parseColor(currentColorRef.current)
        lineColorBase = `rgba(${r},${g},${b},${LINE_OPACITY})`
      }

      // update + draw particles
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x += w
        if (p.x > w) p.x -= w
        if (p.y < 0) p.y += h
        if (p.y > h) p.y -= h

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = particleColor
        ctx.fill()
      }

      // draw lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < LINE_DIST) {
            const alpha = (1 - dist / LINE_DIST) * LINE_OPACITY
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            // Override alpha for line
            const [lr, lg, lb] = parseColor(lineColorBase)
            ctx.strokeStyle = `rgba(${lr},${lg},${lb},${alpha.toFixed(3)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      animId = requestAnimationFrame(draw)
    }

    init()
    draw()
    window.addEventListener('resize', init)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', init)
    }
  }, [])

  return (
    <canvas ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
    />
  )
}
