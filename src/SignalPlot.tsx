import { useEffect, useRef } from 'react'
import type { Scenario } from './simulation'

// A projected wire mesh gives each response mode a distinct, deterministic profile.
export function SignalPlot({ scenario }: { scenario: Scenario }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const surface = canvas.current
    if (!surface) return
    const draw = () => {
      const box = surface.getBoundingClientRect()
      const resolution = Math.min(window.devicePixelRatio || 1, 2)
      surface.width = Math.round(box.width * resolution)
      surface.height = Math.round(box.height * resolution)
      const ctx = surface.getContext('2d')
      if (!ctx || !surface.width || !surface.height) return
      ctx.scale(surface.width / 420, surface.height / 140)
      const position = (x: number, y: number) => {
        const spread = scenario === 'slow' ? 0.83 : 1.38
        const bend = scenario === 'reject' ? 0.23 : 0
        const ridge = Math.cos(2.1 * y + x * 2.3) * 0.25 + y * 0.43
        const h = Math.exp(-Math.pow((x - ridge) * spread * 2.05, 2)) * (0.8 + 0.18 * Math.cos(2.8 * y)) +
          0.14 * Math.exp(-Math.pow((x + y + 1) * 2.7, 2))
        return [210 + x * 99 + y * 40, 107 + y * 24 - x * 2 - h * 76 + (x > 0 ? bend * 50 : 0)]
      }
      for (let j = 0; j <= 39; j++) {
        const y = -1 + j / 39 * 2
        ctx.beginPath()
        for (let i = 0; i <= 110; i++) {
          const [u,v] = position(-1.68 + i / 110 * 3.36, y)
          if (i === 0) ctx.moveTo(u,v)
          else ctx.lineTo(u,v)
        }
        ctx.strokeStyle = 'rgba(243,139,91,' + (0.25 + j / 39 * 0.52) + ')'
        ctx.lineWidth = 0.8
        ctx.stroke()
      }
      for (let i = 0; i <= 66; i++) {
        const x = -1.68 + i / 66 * 3.36
        ctx.beginPath()
        for (let j = 0; j <= 48; j++) {
          const [u,v] = position(x, -1 + j / 48 * 2)
          if (j === 0) ctx.moveTo(u,v)
          else ctx.lineTo(u,v)
        }
        ctx.lineWidth = 0.58
        ctx.strokeStyle = 'rgba(253,154,97,0.42)'
        ctx.stroke()
      }
    }
    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(surface)
    return () => observer.disconnect()
  }, [scenario])
  return <canvas className="signal" ref={canvas} aria-hidden="true" />
}
