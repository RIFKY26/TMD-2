import type { PointerEvent } from 'react'
import { touch } from '../game/input'
export default function TouchControls({ air }: { air: boolean }) {
  const hold = (k: 'missile' | 'bomb', label: string) => <button className="btn size-16 !rounded-full" onPointerDown={() => { touch[k] = true }} onPointerUp={() => { touch[k] = false }} onPointerCancel={() => { touch[k] = false }} onPointerLeave={() => { touch[k] = false }}>{label}</button>
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const r = e.currentTarget.getBoundingClientRect()
    const f = (v: number) => Math.max(-1, Math.min(1, v * 2.5))
    touch.dx = f((e.clientX - r.left) / r.width - 0.5); touch.dy = f((e.clientY - r.top) / r.height - 0.5)
  }
  const stop = () => { touch.dx = touch.dy = 0 }
  return <div className="hidden w-full touch-none select-none justify-between p-4 pointer-coarse:flex max-sm:flex">
    <div className="btn grid size-32 place-items-center !rounded-full" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); drag(e) }} onPointerMove={drag} onPointerUp={stop} onPointerCancel={stop}>Geser</div>
    {air && <div className="flex flex-col gap-2">{hold('missile', 'Rudal')}{hold('bomb', 'Bomb')}</div>}
    <button className="btn size-24 self-center !rounded-full" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); touch.fire = true }} onPointerUp={() => { touch.fire = false }} onPointerCancel={() => { touch.fire = false }}>Tembak</button>
  </div>
}
