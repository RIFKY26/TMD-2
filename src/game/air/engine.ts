import { W, H } from '../constants'
import { sfx, music } from '../audio'
import { record } from '../storage'
export interface P { x: number; y: number; vx: number; vy: number }
export interface Foe extends P { k: number; v: number; m: number; hp: number; max: number; r: number; t: number; cd: number; hit: number; dead?: boolean }
export type Item = 'weapon' | 'missile' | 'bomb' | 'shield' | 'repair' | 'rapid' | 'laser' | 'medal'
export const BOSSES = ['IRON OVERLORD', 'NEBULA DREADNOUGHT', 'VOID MONARCH']
// Titik moncong relatif terhadap PUSAT sprite: x = rasio lebar, y = rasio tinggi (positif = kanan/bawah)
export const BOSS_W = 220
export const BOSS_ART = {
  boss_mech: { aspect: 385 / 516, muzzleOffset: { x: 0, y: 0.12 } },
  boss_alien: { aspect: 409 / 536, muzzleOffset: { x: 0, y: 0.22 } },
}
export const BEAM_W = 48, BEAM_FIRE = 1.2
export const bossKey = (wave: number) => Math.floor(wave / 5) % 2 ? 'boss_mech' : 'boss_alien'
export function muzzle(wave: number, f: { x: number; y: number }) {
  const a = BOSS_ART[bossKey(wave)]
  return { x: Math.round(f.x + a.muzzleOffset.x * BOSS_W), y: Math.round(f.y + a.muzzleOffset.y * BOSS_W * a.aspect) }
}
export function createAir() {
  return { mode: 'airstrike' as const, time: 0, x: W / 2, y: H - 80, tilt: 0, thrust: 0, hp: 5, lives: 3, shield: 0, inv: 2, cd: 0, mcd: 0, level: 1, rapid: 0, laser: 0, firing: false,
    missiles: 6, bombs: 1, score: 0, combo: 0, comboT: 0, maxCombo: 0, kills: 0, shots: 0, hits: 0, wave: 0, queue: 0, spawnT: 1, boss: false,
    banner: '', bannerT: 0, shake: 0, flash: 0, wave2: 0, slow: 0, over: false, beam: { t: 0 },
    foes: [] as Foe[], mine: [] as (P & { homing: boolean; life: number })[], enemy: [] as P[], items: [] as (P & { kind: Item })[],
    fx: [] as (P & { life: number; r: number; color: string; text?: string })[], craters: [] as { x: number; y: number }[] }
}
export type Air = ReturnType<typeof createAir>
export interface AirInput { dx: number; dy: number; fire: boolean; missile: boolean; bomb: boolean }
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y)
function boom(s: Air, x: number, y: number, size: number) {
  for (const [color, r, sp] of [['#fff', 1, 0], ['#ffe27a', .7, 30], ['#ff7a1a', .5, 90], ['#777c', .5, 45]] as const)
    for (let i = 0; i < (sp ? 7 : 1); i++) s.fx.push({ x, y, vx: rnd(-sp, sp), vy: rnd(-sp, sp), life: rnd(.25, .7), r: size * r, color })
}
const text = (s: Air, x: number, y: number, t: string) => s.fx.push({ x, y, vx: 0, vy: -40, life: 1, r: 0, color: '#ffc247', text: t })
const drop = (s: Air, x: number, y: number, kind: Item) => s.items.push({ x, y, vx: 0, vy: 70, kind })
function foe(s: Air, k: number, x: number, y: number) {
  const hp = [1, 3, 9, 14, 6, 220 + s.wave * 30, 3][k], r = [20, 24, 34, 36, 24, 80, rnd(14, 30)][k]
  s.foes.push({ m: 0, k, v: Math.floor(rnd(0, k === 6 ? 3 : 2)), x, y, vx: k === 6 ? rnd(-50, 50) : 0, vy: [110, 190, 45, 35, 60, 60, rnd(70, 130)][k], hp, max: hp, r, t: rnd(0, 6), cd: rnd(1, 2), hit: 0 })
}
function shoot(s: Air, f: { x: number; y: number }, angle: number, speed: number) {
  s.enemy.push({ x: f.x, y: f.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed })
}
function damage(s: Air, f: Foe, n: number) {
  if (f.dead) return
  f.hp -= n; f.hit = .08
  if (f.hp > 0) return sfx('hit')
  f.dead = true; s.kills++; s.combo++; s.comboT = 3; s.maxCombo = Math.max(s.maxCombo, s.combo)
  const pts = [100, 200, 500, 700, 300, 5000, 50][f.k] * (f.k === 5 ? 1 : Math.min(10, s.combo))
  s.score += pts; boom(s, f.x, f.y, f.r); sfx(f.r > 30 ? 'big' : 'boom'); s.shake = Math.max(s.shake, f.r / 250)
  text(s, f.x, f.y, f.k === 5 ? `BOSS BONUS +${pts}` : `+${pts}`)
  if (f.k === 4) s.craters.push({ x: f.x, y: f.y })
  if (f.k === 5) {
    for (let i = 0; i < 8; i++) boom(s, f.x + rnd(-80, 80), f.y + rnd(-50, 50), rnd(25, 60))
    s.slow = .5; s.shake = .7; s.boss = false; s.enemy = []; s.beam.t = 0; s.hp = Math.min(5, s.hp + 1); music.fast = false
    for (const [i, k] of (['weapon', 'bomb', 'missile', 'laser'] as Item[]).entries()) drop(s, f.x - 60 + i * 40, f.y, k)
  } else if (Math.random() < [.08, .15, .6, .8, .7, 0, .1][f.k])
    drop(s, f.x, f.y, (['weapon', 'missile', 'missile', 'bomb', 'shield', 'repair', 'rapid', 'laser', 'medal', 'medal'] as Item[])[Math.floor(rnd(0, 10))])
}
function hurt(s: Air) {
  if (s.inv > 0 || s.over) return
  s.shake = .35; s.combo = 0; sfx('hurt')
  if (s.shield) { s.shield--; s.inv = .8; return }
  s.hp--; s.inv = 1.4; s.level = Math.max(1, s.level - 1)
  if (s.hp > 0) return
  boom(s, s.x, s.y, 40)
  if (--s.lives > 0) { s.hp = 5; s.inv = 3; s.enemy = [] } else { s.over = true; sfx('over') }
}
function bossAI(s: Air, f: Foe, dt: number, aim: number) {
  const m = { x: f.x, y: f.y + 65 }
  const phase = f.hp > f.max * .66 ? 1 : f.hp > f.max * .33 ? 2 : 3
  if (f.y < 110) { f.y += f.vy * dt; return }
  f.m += dt * (s.beam.t > 0 ? .1 : 1) // hampir diam saat laser
  f.x = W / 2 + Math.sin(f.m * .7) * 260
  const before = f.cd; f.cd -= dt
  if (before > .25 && f.cd <= .25) sfx('warn') // telegraph (kedip digambar renderer)
  if (f.cd > 0) return
  const alt = Math.floor(f.t) % 2
  if (phase === 1) {
    if (alt) for (let i = -2; i <= 2; i++) shoot(s, m, Math.PI / 2 + i * .25, 200)
    else for (const o of [-45, 45]) shoot(s, { x: f.x + o, y: m.y }, aim, 260)
    f.cd = 1.1
  } else if (phase === 2) {
    for (let i = 0; i < 10; i++) shoot(s, m, f.t + i * Math.PI / 5, 150)
    for (const o of [-60, 60]) shoot(s, { x: f.x + o, y: m.y }, aim, 290)
    if (s.foes.length < 3) { foe(s, 0, f.x - 90, f.y); foe(s, 0, f.x + 90, f.y) }
    f.cd = 1.3
  } else {
    if (s.beam.t <= -2) s.beam.t = 2.2
    for (let i = 0; i < 9; i++) if (i !== Math.floor(rnd(0, 9))) shoot(s, m, .35 + i * .3, 170)
    f.cd = 1.5
  }
}
export function updateAir(s: Air, i: AirInput, real: number) {
  const dt = s.slow > 0 ? real * .35 : real
  s.slow -= real; s.time += dt
  for (const k of ['inv', 'cd', 'mcd', 'comboT', 'bannerT', 'shake', 'flash', 'rapid', 'laser', 'wave2'] as const) s[k] = Math.max(0, s[k] - dt)
  if (!s.comboT) s.combo = 0
  const len = Math.hypot(i.dx, i.dy) > 1 ? Math.SQRT1_2 : 1
  s.x = Math.min(W - 24, Math.max(24, s.x + i.dx * len * 340 * dt)); s.y = Math.min(H - 30, Math.max(40, s.y + i.dy * len * 340 * dt))
  s.tilt += (i.dx * .22 - s.tilt) * Math.min(1, dt * 10)

  s.firing = i.fire
  s.thrust = -i.dy
  if (i.fire && !s.cd) {
    const angles = [[0, 0], [-.18, 0, .18], [-.3, -.1, .1, .3]][s.level - 1]
    angles.forEach((a, n) => s.mine.push({ x: s.x + Math.sin(s.tilt) * 34 + (s.level === 1 ? (n ? 9 : -9) : 0), y: s.y - 34, vx: Math.sin(a) * 620, vy: -Math.cos(a) * 620, homing: false, life: 2 }))
    s.shots += angles.length; s.cd = s.rapid ? .07 : .15; sfx('shoot')
  }
  if (i.missile && s.missiles > 0 && !s.mcd) {
    s.missiles--; s.mcd = .35; sfx('missile')
    for (const vx of [-120, 120]) s.mine.push({ x: s.x, y: s.y, vx, vy: -150, homing: true, life: 3 })
  }
  if (i.bomb && s.bombs > 0 && !s.wave2) {
    s.bombs--; s.wave2 = 1; s.flash = .25; s.shake = .4; s.enemy = []; s.beam.t = 0; sfx('emp')
    for (const f of [...s.foes]) damage(s, f, 25)
  }
  // wave
  s.spawnT -= dt
  if (!s.queue && !s.foes.length && !s.boss) {
    s.wave++; const boss = s.wave % 5 === 0
    s.boss = boss; s.queue = boss ? 0 : Math.min(26, 5 + s.wave * 2); s.spawnT = boss ? 3 : 1.5
    s.banner = boss ? 'WARNING: BOSS APPROACHING' : `WAVE ${s.wave}`; s.bannerT = boss ? 3 : 1.8
    music.fast = boss; sfx(boss ? 'siren' : 'wave')
  }
  if (s.boss && s.spawnT <= 0 && !s.foes.some(f => f.k === 5)) { foe(s, 5, W / 2, -90); s.spawnT = 9e9 }
  if (s.queue && s.spawnT <= 0) {
    const k = Math.floor(rnd(0, Math.min(4, s.wave + 1))), x = rnd(100, W - 100)
    if (k === 0) for (const o of [-1, 0, 1]) foe(s, 0, x + o * 45, -30 - Math.abs(o) * 30)
    else foe(s, k, x, -40)
    if (Math.random() < .3) foe(s, 4, rnd(60, W - 60), -30)
    if (Math.random() < .2) foe(s, 6, rnd(40, W - 40), -40)
    s.queue--; s.spawnT = Math.max(.7, 2 - s.wave * .08)
  }
  for (const f of s.foes) {
    f.t += dt; f.hit -= dt
    const aim = Math.atan2(s.y - f.y, s.x - f.x)
    if (f.k === 5) { bossAI(s, f, dt, aim); continue }
    if (f.k === 0) f.vx = Math.sin(f.t * 3) * 130
    if (f.k === 1 && f.y > 200) { f.vx += (f.x < W / 2 ? -260 : 260) * dt; f.vy -= 140 * dt }
    if (f.k === 2 && f.y > 130) f.vy = 8
    f.x += f.vx * dt; f.y += f.vy * dt
    const before = f.cd; f.cd -= dt
    if (f.k === 6 || f.y < 0 || f.y > H * .75) continue
    if (f.k >= 2 && f.k <= 3 && before > .25 && f.cd <= .25) sfx('warn')
    if (f.cd > 0) continue
    const m = f.k === 4 ? { x: f.x + Math.cos(aim) * f.r, y: f.y + Math.sin(aim) * f.r } : { x: f.x, y: f.y + f.r * .9 }
    const sp = 170 + Math.min(100, s.wave * 6)
    if (f.k === 0) { shoot(s, m, aim, sp); f.cd = rnd(2, 3.5) }
    if (f.k === 1) { for (const a of [-.3, 0, .3]) shoot(s, m, Math.PI / 2 + a, sp); f.cd = 1.6 }
    if (f.k === 2) { for (const a of [-.45, 0, .45]) { shoot(s, m, aim + a, sp); shoot(s, m, aim + a, sp * .8) } f.cd = 2.2 }
    if (f.k === 3) { for (let n = 0; n < 8; n++) shoot(s, f, n * Math.PI / 4 + f.t, 140); f.cd = 2.5 }
    if (f.k === 4) { shoot(s, m, aim, sp * 1.3); f.cd = 2.4 }
  }
  for (const b of s.mine) {
    b.life -= dt
    if (b.homing) {
      const t = s.foes.filter(f => f.y > 0).sort((a, c) => dist(a, b) - dist(c, b))[0]
      if (t) { const d = dist(t, b) || 1; b.vx += (t.x - b.x) / d * 1600 * dt; b.vy += (t.y - b.y) / d * 1600 * dt; const v = Math.hypot(b.vx, b.vy); if (v > 480) { b.vx *= 480 / v; b.vy *= 480 / v } }
      s.fx.push({ x: b.x, y: b.y, vx: 0, vy: 30, life: .3, r: 5, color: '#ddd8' })
    }
    b.x += b.vx * dt; b.y += b.vy * dt
    const f = s.foes.find(f => !f.dead && f.y > 0 && dist(f, b) < f.r)
    if (f) { b.life = 0; if (!b.homing) s.hits++; else boom(s, b.x, b.y, 16); damage(s, f, b.homing ? 5 : 1) }
  }
  if (s.laser && i.fire) for (const f of s.foes) if (f.y > 0 && f.y < s.y && Math.abs(f.x - s.x) < f.r + 6) damage(s, f, 25 * dt)
  for (const f of s.foes) if (f.k !== 4 && dist(f, s) < f.r + 10) { hurt(s); if (f.k !== 5) damage(s, f, 6) }
  for (const b of s.enemy) { b.x += b.vx * dt; b.y += b.vy * dt; if (dist(b, s) < 13) { b.y = 9e9; hurt(s) } }
  s.beam.t -= dt
  const boss = s.foes.find(f => f.k === 5 && !f.dead)
  if (boss && s.beam.t > 0 && s.beam.t <= BEAM_FIRE) {
    const p = muzzle(s.wave, boss)
    if (Math.abs(s.x - p.x) < BEAM_W / 2 && s.y >= p.y) hurt(s)
  }
  for (const it of s.items) {
    it.y += it.vy * dt
    if (dist(it, s) > 36) continue
    const k = it.kind; it.y = 9e9; sfx('power')
    if (k === 'weapon') s.level = Math.min(3, s.level + 1)
    if (k === 'missile') s.missiles += 4
    if (k === 'bomb') s.bombs = Math.min(3, s.bombs + 1)
    if (k === 'shield') s.shield = 2
    if (k === 'repair') s.hp = Math.min(5, s.hp + 2)
    if (k === 'rapid') s.rapid = 8
    if (k === 'laser') s.laser = 7
    if (k === 'medal') { s.score += 500; s.combo++; s.comboT = 3 }
    text(s, s.x, s.y - 30, k === 'missile' ? 'MISSILE +4' : k === 'medal' ? '+500' : k.toUpperCase() + '!')
  }
  for (const p of s.fx) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt }
  for (const c of s.craters) c.y += 60 * dt
  s.fx = s.fx.filter(p => p.life > 0); s.craters = s.craters.filter(c => c.y < H + 40)
  s.mine = s.mine.filter(b => b.life > 0 && b.y > -30)
  s.enemy = s.enemy.filter(b => b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20)
  s.items = s.items.filter(p => p.y < H + 20)
  s.foes = s.foes.filter(f => !f.dead && f.y < H + 60 && f.y > -120 && f.x > -80 && f.x < W + 80)
}
export const saveAir = (name: string, s: Air) => record(name, s.mode, s.score, 0, s.missiles)
