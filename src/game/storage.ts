import type { Mode } from './types'
export interface PlayerData { username: string; mode: Mode; skor: number; peluru_meleset: number; sisa_peluru: number; best: number }
interface Save { players: PlayerData[]; name: string; muteMusic: boolean; muteSfx: boolean }
const KEY = 'tmd2'
// Data awal dari game.db
const seed = (): Save => ({ name: '', muteMusic: false, muteSfx: false, players: [
  { username: 'fadil', mode: 'classic', skor: 680, peluru_meleset: 701, sisa_peluru: 450, best: 0 },
  { username: 'Fadil', mode: 'classic', skor: 120, peluru_meleset: 320, sisa_peluru: 296, best: 0 }] })
let cache: Save | undefined
export function settings(): Save {
  if (cache) return cache
  try {
    const d = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    cache = d && Array.isArray(d.players) ? { ...seed(), ...d } : seed()
  } catch { cache = seed() }
  return cache!
}
export function save(patch: Partial<Save>) {
  cache = { ...settings(), ...patch }
  try { localStorage.setItem(KEY, JSON.stringify(cache)) } catch { /* penuh/diblokir: tetap di memori */ }
}
export const find = (name: string, mode: Mode) => settings().players.find(p => p.username === name && p.mode === mode)
export function record(username: string, mode: Mode, score: number, missed: number, ammo: number) {
  const old = find(username, mode)
  const row = { username, mode, skor: (old?.skor ?? 0) + score, peluru_meleset: (old?.peluru_meleset ?? 0) + missed, sisa_peluru: ammo, best: Math.max(old?.best ?? 0, score) }
  save({ players: [...settings().players.filter(p => p !== old), row] })
}
export const reset = () => save({ players: [] })
