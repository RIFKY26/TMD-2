import { W, H, SHIP, ROCK } from './constants'
import type { Mode, State } from './types'
export function createState(mode: Exclude<Mode, 'airstrike'>, ammo: number): State {
  const rocks: State['rocks'] = []
  const n = 5 + Math.floor(Math.random() * 5)
  while (rocks.length < n) {
    const x = Math.random() * (W - 50), y = Math.random() * (H - 50)
    if (Math.hypot(x + 20 - W / 2, y + 20 - H / 2) < ROCK * 2.5) continue // jangan menjepit pemain
    rocks.push({ x, y, a: Math.random() * 6, s: 0.85 + Math.random() * 0.3 })
  }
  return { mode, ammo: mode === 'classic' ? ammo : 30, time: 0, x: W / 2 - SHIP / 2, y: H / 2 - SHIP / 2, tilt: 0,
    hp: mode === 'classic' ? 1 : 3, inv: 0, cd: 0, score: 0, missed: 0, kills: 0, shots: 0, combo: 0, maxCombo: 0, comboT: 0,
    wave: 0, spawned: 0, next: 0.5, banner: 0, shake: 0, flash: 0, over: false, shield: false, rapid: 0, spread: 0,
    aliens: [], bullets: [], enemy: [], rocks, drops: [], sparks: [] }
}
