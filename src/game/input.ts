import type { Input } from './types'
export const keys = new Set<string>()
export const touch = { dx: 0, dy: 0, fire: false, missile: false, bomb: false }
export const opts = { auto: true }
const has = (...k: string[]) => k.some(x => keys.has(x))
export const readInput = (): Input => ({
  dx: touch.dx || Number(has('ArrowRight', 'KeyD')) - Number(has('ArrowLeft', 'KeyA')),
  dy: touch.dy || Number(has('ArrowDown', 'KeyS')) - Number(has('ArrowUp', 'KeyW')),
  fire: touch.fire || has('KeyZ', 'Space'),
})
export function clearInput() { keys.clear(); Object.assign(touch, { dx: 0, dy: 0, fire: false, missile: false, bomb: false }) }
export const readAir = () => { const i = readInput(); return { ...i, fire: i.fire || opts.auto,
  missile: touch.missile || has('KeyX', 'ShiftLeft', 'ShiftRight'), bomb: touch.bomb || has('KeyB', 'KeyE', 'KeyC') } }
