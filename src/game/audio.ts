import { settings } from './storage'
let ac: AudioContext | undefined, timer = 0, step = 0
function tone(f: number, end: number, dur: number, type: OscillatorType, vol: number) {
  if (!ac) return
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(end, t + dur)
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur)
}
export const music = { fast: false }
const bank: Record<'shoot'|'boom'|'hurt'|'power'|'wave'|'over'|'missile'|'hit'|'big'|'siren'|'emp'|'warn', Parameters<typeof tone>> = { shoot: [880, 220, 0.09, 'square', 0.04], boom: [180, 30, 0.3, 'sawtooth', 0.1], hurt: [300, 50, 0.4, 'sawtooth', 0.15],
  power: [440, 1320, 0.3, 'triangle', 0.12], wave: [330, 660, 0.4, 'triangle', 0.1], over: [220, 40, 1.2, 'square', 0.1],
  missile: [200, 900, 0.35, 'sawtooth', 0.07], hit: [1800, 900, 0.04, 'square', 0.03], big: [120, 20, 0.8, 'sawtooth', 0.18],
  siren: [500, 1000, 1.5, 'sawtooth', 0.1], emp: [1500, 30, 1, 'sine', 0.3], warn: [1200, 1200, 0.1, 'square', 0.04] }
export function sfx(name: keyof typeof bank) { if (!settings().muteSfx) tone(...bank[name]) }
export function unlock() {
  ac ??= new AudioContext(); void ac.resume()
  if (timer) return
  const beat = () => {
    timer = window.setTimeout(beat, music.fast ? 120 : 170)
    if (settings().muteMusic || document.hidden) return
    const f = [110, 110, 220, 110, 131, 110, 196, 165, 87, 87, 175, 87, 98, 98, 196, 147][step % 16]
    tone(f, f, 0.14, 'sawtooth', 0.025)
    if (step++ % 4 === 0) tone(140, 40, 0.12, 'sine', 0.12)
  }
  beat()
}
