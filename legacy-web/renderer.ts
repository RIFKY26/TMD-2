import { W, H, SHIP, ALIEN, ROCK } from './constants'
import type { State } from './types'
const load = (n: string) => Object.assign(new Image(), { src: `/sprites/${n}.png` })
const ship = load('pesawatplayer'), rock = load('meteor'), aliens = [2, 3, 4, 5].map(n => load('alien' + n))
const stars = Array.from({ length: 150 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, z: 1 + (i % 3) }))

export function render(c: CanvasRenderingContext2D, s: State | null, t: number) {
  c.fillStyle = '#060a18'; c.fillRect(0, 0, W, H)
  const g = c.createRadialGradient(600, 150, 0, 600, 150, 450)
  g.addColorStop(0, '#2a1d5a66'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(0, 0, W, H)
  c.fillStyle = '#cfe4ff'
  for (const p of stars) { c.globalAlpha = p.z / 4; c.fillRect(p.x, (((p.y - t * p.z * 14) % H) + H) % H, p.z * 0.7, p.z * 0.7) }
  c.globalAlpha = 1
  if (!s) return
  c.save()
  if (s.shake) c.translate((Math.random() - 0.5) * s.shake * 30, (Math.random() - 0.5) * s.shake * 30)
  const sprite = (img: HTMLImageElement, x: number, y: number, size: number, angle = 0) => {
    c.save(); c.translate(x, y); c.rotate(angle); c.drawImage(img, -size / 2, -size / 2, size, size); c.restore()
  }
  const dot = (x: number, y: number, r: number, color: string) => {
    c.shadowColor = color; c.shadowBlur = 14; c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.shadowBlur = 0
  }
  for (const r of s.rocks) sprite(rock, r.x + ROCK / 2, r.y + ROCK / 2, ROCK * r.s * 1.1, r.a + s.time * 0.25)
  for (const a of s.aliens) sprite(aliens[a.img], a.x + ALIEN / 2, a.y + ALIEN / 2, ALIEN * 1.15)
  for (const b of s.bullets) dot(b.x, b.y, 4, '#45e0ff')
  for (const b of s.enemy) dot(b.x, b.y, 4, '#ff6370')
  for (const d of s.drops) { dot(d.x, d.y, 11, '#ffc247'); c.fillStyle = '#060a18'; c.font = '700 13px sans-serif'; c.textAlign = 'center'; c.fillText(d.kind === 'spread' ? 'W' : d.kind[0].toUpperCase(), d.x, d.y + 5) }
  const cx = s.x + SHIP / 2, cy = s.y + SHIP / 2
  if (!s.over && !(s.inv && Math.floor(s.inv * 12) % 2)) {
    dot(cx, s.y + 2, 4 + Math.random() * 3, '#ffc247') // thruster
    sprite(ship, cx, cy, SHIP * 1.15, s.tilt)
    if (s.flash) dot(cx, s.y + SHIP, 9, '#fff')
    if (s.shield) { c.strokeStyle = '#45e0ff'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 36, 0, 7); c.stroke() }
  }
  c.textAlign = 'center'; c.font = "700 16px 'Chakra Petch'"
  for (const p of s.sparks) { c.globalAlpha = Math.min(1, p.life * 2); c.fillStyle = p.color; if (p.text) c.fillText(p.text, p.x, p.y); else c.fillRect(p.x, p.y, 3, 3) }
  if (s.banner) { c.globalAlpha = Math.min(1, s.banner); c.fillStyle = '#e6f0ff'; c.font = "700 44px 'Chakra Petch'"; c.fillText(`WAVE ${s.wave}`, W / 2, 150) }
  c.globalAlpha = 1; c.restore()
}
