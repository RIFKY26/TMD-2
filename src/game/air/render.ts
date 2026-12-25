import { W, H } from '../constants'
import { muzzle, bossKey, BOSS_W, BEAM_W, BEAM_FIRE, type Air } from './engine'
import { drawThruster, SHIPS, shipKey } from './thruster'
import { drawHelipad, HELIPADS } from './helipad'
const load = (n: string) => Object.assign(new Image(), { src: `/sprites/${n}.png` })
const art = Object.fromEntries(['player_olive', 'player_blue', 'alien_scout', 'alien_interceptor', 'alien_heavy_mech', 'alien_bio_heavy', 'alien_bomber', 'alien_ring', 'turret_1', 'tank_1', 'boss_mech', 'boss_alien', 'meteor_1', 'meteor_2', 'debris_1', 'pickup_shield', 'pickup_missile', 'pickup_bomb', 'pickup_repair', 'bg_terrain_outpost'].map(n => [n, load(n)]))
const cache = new Map<string, HTMLCanvasElement>()
function silhouette(img: HTMLImageElement, color: string) {
  const key = img.src + color
  let c = cache.get(key)
  if (!c && img.naturalWidth) {
    c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
    const g = c.getContext('2d')!; g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height)
    cache.set(key, c)
  }
  return c
}
const themes = [['#3d4a2f', '#55603f', '#2b2f33', '#8c8f7a'], ['#a06a35', '#b98248', '#4a3b2e', '#d9b77c'], ['#121829', '#1d2740', '#0a0d17', '#ff5a2a']]
export function renderAir(c: CanvasRenderingContext2D, s: Air) {
  const [ground, plate, road, accent] = themes[s.wave > 10 ? 2 : s.wave > 5 ? 1 : 0]
  const box = (col: string, x: number, y: number, w: number, h: number) => { c.fillStyle = col; c.fillRect(x, y, w, h) }
  const disc = (col: string, x: number, y: number, r: number) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill() }
  const line = (col: string, w: number, x: number, y: number, x2: number, y2: number) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke() }
  c.save()
  c.imageSmoothingEnabled = false
  if (s.shake) c.translate((Math.random() - .5) * s.shake * 30, (Math.random() - .5) * s.shake * 30)
  box(ground, -20, -20, W + 40, H + 40)
  const scroll = s.time * 60, first = Math.floor(scroll / 200)
  const bg = art.bg_terrain_outpost
  if (bg.naturalWidth) {
    const h = Math.round(W * bg.height / bg.width)
    for (let y = Math.floor(scroll % h) - h; y < H; y += h) {
      c.drawImage(bg, 0, y, W, h + 1)
      for (const p of HELIPADS) drawHelipad(c, p.x, y + p.y)
    }
    if (s.wave > 5) { c.globalCompositeOperation = 'multiply'; box(s.wave > 10 ? '#4a5590' : '#ffbd7a', -20, -20, W + 40, H + 40); c.globalCompositeOperation = 'source-over' }
  } else for (let n = first - 1; n < first + 5; n++) {
    const y = H - (n * 200 - scroll), h = Math.abs(Math.sin(n * 91.7) * 1000) % 1
    for (let i = 0; i < 6; i++) box(plate, (i * 167 + h * 300) % W, y + (i * 71) % 190, 40 + h * 50, 24)
    box(road, 330, y, 140, 201); box(accent, 397, y + 20, 6, 70); box(accent, 397, y + 130, 6, 40)
    if (h > .5) box(road, 0, y + 90, 330, 34); else box(road, 470, y + 40, 330, 34)
    const L = 60 + h * 120, R = 540 + h * 100
    box('#0006', L + 10, y + 10, 120, 70); box(road, L, y, 120, 70); for (let i = 0; i < 5; i++) box(plate, L + 8 + i * 23, y + 4, 12, 62) // hanggar
    drawHelipad(c, R, y + 130)
    for (const o of [0, 45]) { disc('#0005', R + 106 + o, y + 46, 20); disc('#8b9298', R + 100 + o, y + 40, 20); disc('#bcc3c9', R + 95 + o, y + 35, 6) } // tangki
    disc(road, 300, y + 170, 18); line('#dde', 4, 300, y + 170, 300 + Math.cos(s.time * 2 + n) * 26, y + 170 + Math.sin(s.time * 2 + n) * 26) // radar
    for (let i = 0; i < 9; i++) box('#999a', 318, y + i * 22, 3, 12) // pagar
    for (let i = 0; i < 4; i++) disc(ground === themes[0][0] ? '#263d20' : '#0004', 40 + i * 22 + h * 40, y + 160 + (i % 2) * 14, 13)
    if (s.wave > 10) box('#ff5a2acc', 500, y, 6, 200)
    if (Math.sin(s.time * 5 + n) > 0) disc('#ff4040', 476, y + 100, 4)
  }
  for (const k of s.craters) { disc('#0009', k.x, k.y, 22); disc('#0006', k.x, k.y, 32) }
  const paint = (src: HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, angle: number) => {
    const h = w * src.height / src.width
    c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(angle); c.drawImage(src, Math.round(-w / 2), Math.round(-h / 2), Math.round(w), Math.round(h)); c.restore()
  }
  const flyer = (name: string, x: number, y: number, w: number, angle = 0, white = false, shadow = true) => {
    const img = art[name]
    if (!img.naturalWidth) return disc(white ? '#fff' : name.startsWith('player') ? '#45e0ff' : '#c4527a', x, y, w * .35)
    if (shadow) { c.globalAlpha = .35; paint(silhouette(img, '#000')!, x + 14, y + 18, w * .85, angle); c.globalAlpha = 1 }
    paint(white ? silhouette(img, '#fff')! : img, x, y, w, angle)
  }
  for (const f of s.foes) {
    const white = f.hit > 0
    if (f.k === 4) flyer(f.v ? 'turret_1' : 'tank_1', f.x, f.y, 54, Math.atan2(s.y - f.y, s.x - f.x) - Math.PI / 2, white, false)
    else if (f.k === 6) flyer(['meteor_1', 'meteor_2', 'debris_1'][f.v], f.x, f.y, f.r * 2.3, f.t * .6, white)
    else if (f.k === 5) flyer(bossKey(s.wave), f.x, f.y, BOSS_W, 0, white)
    else flyer([['alien_scout', 'alien_scout'], ['alien_interceptor', 'alien_interceptor'], ['alien_heavy_mech', 'alien_bio_heavy'], ['alien_ring', 'alien_bomber']][f.k][f.v % 2], f.x, f.y, [46, 56, 76, 80][f.k], 0, white)
    if (f.cd < .25 && f.k >= 2 && f.k !== 6) disc('#ffb020aa', f.x, f.y + f.r * .7, 14)
    if (f.k > 1 && f.k < 5 && f.hp < f.max) { box('#000a', f.x - 22, f.y - f.r - 9, 44, 5); box('#6f6', f.x - 22, f.y - f.r - 9, 44 * f.hp / f.max, 5) }
  }
  for (const b of s.mine) {
    if (b.homing) { line('#ff8a20', 6, b.x, b.y, b.x - b.vx * .045, b.y - b.vy * .045); disc('#fff', b.x, b.y, 4) }
    else line(s.level === 3 ? '#ffc21a' : '#45e0ff', 5, b.x, b.y, b.x - b.vx * .022, b.y - b.vy * .022)
  }
  if (s.laser && s.firing) { box('#45e0ff66', s.x - 9, 0, 18, s.y - 24); box('#fff', s.x - 3, 0, 6, s.y - 24) }
  if (!s.over && !(s.inv && Math.floor(s.inv * 12) % 2)) {
    const key = shipKey(s.level), ship = SHIPS[key], img = art[key]
    const shade = silhouette(img, '#000') // bayangan digambar dulu supaya tidak menutupi api
    if (shade) { c.globalAlpha = .35; paint(shade, s.x + 14, s.y + 18, ship.width * .85, s.tilt); c.globalAlpha = 1 }
    c.save(); c.translate(Math.round(s.x), Math.round(s.y)); c.rotate(s.tilt)
    drawThruster(c, s) // di bawah bodi
    flyer(key, 0, 0, ship.width, 0, false, false)
    if (s.cd > .1) disc('#fff', 0, ship.noseY, 7)
    c.restore()
    if (s.shield) { disc('#45a0ff44', s.x, s.y, 40); c.strokeStyle = '#8fd0ff'; c.lineWidth = s.shield * 1.5; c.stroke() }
  }
  for (const b of s.enemy) { disc('#ff5a1a66', b.x, b.y, 9); disc('#ff9a2a', b.x, b.y, 6); disc('#fff', b.x, b.y, 3) }
  const boss = s.foes.find(f => f.k === 5)
  if (boss && s.beam.t > 0) {
    const p = muzzle(s.wave, boss), blink = Math.floor(s.time * 14) % 2
    if (s.beam.t > BEAM_FIRE) { // telegraph: garis bidik + orb mengisi
      box(blink ? '#ff4060' : '#ff406055', p.x - 1, p.y, 2, H - p.y)
      disc('#ff406088', p.x, p.y, 6 + (2.2 - s.beam.t) * 10); disc('#fff', p.x, p.y, 4)
    } else {
      box('#ff406088', p.x - BEAM_W / 2, p.y, BEAM_W, H - p.y); box('#fff', p.x - 8, p.y, 16, H - p.y)
      disc('#ff406099', p.x, p.y, 28 + blink * 4); disc('#ffd0d8', p.x, p.y, 17); disc('#fff', p.x, p.y, 10)
    }
  }
  c.textAlign = 'center'; c.font = '700 14px sans-serif'
  for (const it of s.items) { const pic = art['pickup_' + it.kind]
    if (pic?.naturalWidth) { flyer('pickup_' + it.kind, it.x, it.y, 34, 0, false, false); continue }
    disc('#000a', it.x, it.y, 15); disc('#ffc247', it.x, it.y, 12); c.fillStyle = '#000'; c.fillText({ weapon: 'P', missile: 'M', bomb: 'B', shield: 'S', repair: '+', rapid: 'R', laser: 'L', medal: '★' }[it.kind], it.x, it.y + 5) }
  for (const p of s.fx) { c.globalAlpha = Math.min(1, p.life * 2); if (p.text) { c.fillStyle = p.color; c.fillText(p.text, p.x, p.y) } else disc(p.color, p.x, p.y, p.r * (1.2 - p.life)); }
  c.globalAlpha = .12
  for (let i = 0; i < 5; i++) { const y = (s.time * 130 + i * 190) % (H + 200) - 100, x = (i * 283) % W; for (let j = 0; j < 4; j++) disc('#fff', x + j * 30, y + (j % 2) * 14, 36) }
  c.globalAlpha = 1
  if (s.wave2) { c.strokeStyle = `rgba(120,220,255,${s.wave2})`; c.lineWidth = 14; c.beginPath(); c.arc(s.x, s.y, (1 - s.wave2) * 900, 0, 7); c.stroke() }
  if (s.flash) box(`rgba(255,255,255,${s.flash * 2})`, -20, -20, W + 40, H + 40)
  if (s.bannerT) { c.fillStyle = s.boss ? '#ff4d5e' : '#fff'; c.font = "700 34px 'Chakra Petch'"; c.fillText(s.banner, W / 2, H * .4) }
  c.restore()
}
