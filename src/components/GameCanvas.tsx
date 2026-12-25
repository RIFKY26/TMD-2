import { useEffect, useRef } from 'react'
import { W, H } from '../game/constants'
import { readAir, touch } from '../game/input'
import { createAir, updateAir, type Air } from '../game/air/engine'
import { renderAir } from '../game/air/render'
export default function GameCanvas({ game, running, onTick }: { game: { current: Air | null }; running: boolean; onTick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let id = 0, last = performance.now()
    const idle = createAir(); idle.over = true // latar menu: hanya medan bergulir
    const loop = (now: number) => {
      const c = ref.current!, dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now
      const w = Math.round(c.clientWidth * devicePixelRatio)
      if (c.width !== w) { c.width = w; c.height = Math.round(w * H / W) }
      const ctx = c.getContext('2d')!, s = game.current
      ctx.setTransform(c.width / W, 0, 0, c.height / H, 0, 0)
      if (!s) idle.time += dt * .5
      if (running && s && !s.over) { updateAir(s, readAir(), dt); onTick() }
      renderAir(ctx, s ?? idle)
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [game, running, onTick])
  return <canvas ref={ref} onContextMenu={e => e.preventDefault()}
    onPointerDown={e => { if (e.pointerType === 'mouse') { e.currentTarget.setPointerCapture(e.pointerId); if (e.button === 2) touch.missile = true; else touch.fire = true } }}
    onPointerUp={() => { touch.fire = touch.missile = false }} className="block w-full aspect-[4/3]" />
}
