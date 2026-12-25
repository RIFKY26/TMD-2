import { W, H, SHIP, ALIEN, ROCK, PLAYER_V, ALIEN_V, SHOT_V, ENEMY_V, FIRE_RATE } from './constants'
import type { Input, Power, State, Body } from './types'
import { sfx } from './audio'
const near = (ax: number, ay: number, bx: number, by: number, r: number) => Math.hypot(ax - bx, ay - by) < r
function burst(s: State, x: number, y: number, color: string, n = 14) {
  for (let i = 0; i < n; i++) s.sparks.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, life: 0.6, color })
}
const label = (s: State, x: number, y: number, text: string) => s.sparks.push({ x, y, vx: 0, vy: -40, life: 0.9, color: '#ffc247', text })
const move = (b: Body, dt: number) => { b.x += b.vx * dt; b.y += b.vy * dt }
const blocked = (s: State, x: number, y: number) => s.rocks.some(r => x < r.x + ROCK - 4 && x + SHIP - 8 > r.x && y < r.y + ROCK - 4 && y + SHIP - 8 > r.y)

export function update(s: State, input: Input, dt: number) {
  const arcade = s.mode === 'arcade'
  s.time += dt
  for (const k of ['inv', 'cd', 'comboT', 'banner', 'shake', 'flash', 'rapid', 'spread'] as const) s[k] = Math.max(0, s[k] - dt)
  if (!s.comboT) s.combo = 0
  const nx = Math.min(W - SHIP, Math.max(0, s.x + input.dx * PLAYER_V * dt))
  if (!blocked(s, nx + 4, s.y + 4)) s.x = nx
  const ny = Math.min(H - SHIP, Math.max(0, s.y + input.dy * PLAYER_V * dt))
  if (!blocked(s, s.x + 4, ny + 4)) s.y = ny
  s.tilt += (input.dx * 0.22 - s.tilt) * Math.min(1, dt * 12)
  const cx = s.x + SHIP / 2, cy = s.y + SHIP / 2

  if (input.fire && !s.cd && s.ammo > 0) {
    s.ammo--; s.shots++; s.cd = s.rapid ? 0.09 : 0.22; s.flash = 0.06
    for (const vx of s.spread ? [-90, 0, 90] : [0]) s.bullets.push({ x: cx, y: s.y + SHIP, vx, vy: SHOT_V * (arcade ? 1.4 : 1) })
    sfx('shoot')
  }
  // Wave: 3 + floor(wave/2), maks 6; satu alien per detik; jeda 2 detik
  s.next -= dt
  const max = Math.min(6, 3 + Math.floor(s.wave / 2))
  if (s.wave && s.spawned < max) {
    if (s.next <= 0) { s.aliens.push({ x: Math.random() * (W - ALIEN), y: H, vx: 0, vy: -ALIEN_V * (arcade ? 1 + s.wave * 0.06 : 1), img: Math.floor(Math.random() * 4) }); s.spawned++; s.next = 1 }
  } else if (!s.aliens.length) {
    if (s.wave && s.spawned) { s.spawned = 0; s.wave++; s.next = 2 } else { s.wave ||= 1; s.next = 0 }
    s.banner = 1.8; sfx('wave')
  }
  for (const a of s.aliens) {
    move(a, dt)
    if (Math.random() < FIRE_RATE * dt && a.y < H) s.enemy.push({ x: a.x + ALIEN / 2, y: a.y, vx: 0, vy: -ENEMY_V })
  }
  s.enemy = s.enemy.filter(b => {
    move(b, dt)
    if (near(b.x, b.y, cx, cy, SHIP * 0.36)) {
      if (s.inv) return false
      s.shake = 0.3; burst(s, cx, cy, s.shield ? '#45e0ff' : '#ff6370', 24); sfx('hurt')
      if (s.shield) { s.shield = false; s.inv = 1 } else { s.hp--; s.inv = 1.8; s.combo = 0; if (s.hp <= 0) { s.over = true; sfx('over') } }
      return false
    }
    if (b.y < 0 || s.rocks.some(r => near(b.x, b.y, r.x + 20, r.y + 20, 19 * r.s))) { s.missed++; s.ammo++; burst(s, b.x, b.y, '#8aa0c8', 4); return false }
    return true
  })
  s.bullets = s.bullets.filter(b => {
    move(b, dt)
    const i = s.aliens.findIndex(a => near(b.x, b.y, a.x + 20, a.y + 20, 21))
    if (i < 0) return b.y < H
    const [a] = s.aliens.splice(i, 1)
    s.kills++; s.combo++; s.comboT = 2.5; s.maxCombo = Math.max(s.maxCombo, s.combo)
    const mult = arcade ? Math.min(5, s.combo) : 1
    s.score += 10 * mult; s.shake = 0.12
    burst(s, a.x + 20, a.y + 20, '#ffc247'); label(s, a.x + 20, a.y, mult > 1 ? `+${10 * mult}  x${mult} COMBO!` : '+10'); sfx('boom')
    if (arcade && Math.random() < 0.18) s.drops.push({ x: a.x + 20, y: a.y + 20, vx: 0, vy: -45, kind: (['shield', 'rapid', 'spread'] as Power[])[Math.floor(Math.random() * 3)] })
    return false
  })
  s.drops = s.drops.filter(d => {
    move(d, dt)
    if (!near(d.x, d.y, cx, cy, 34)) return d.y > -20
    if (d.kind === 'shield') s.shield = true; else s[d.kind] = 8
    label(s, d.x, d.y, d.kind.toUpperCase()); sfx('power'); return false
  })
  s.aliens = s.aliens.filter(a => a.y > -50)
  for (const p of s.sparks) { move(p, dt); p.life -= dt }
  s.sparks = s.sparks.filter(p => p.life > 0)
}
