export type Mode = 'classic' | 'arcade' | 'airstrike'
export type Power = 'shield' | 'rapid' | 'spread'
export interface Body { x: number; y: number; vx: number; vy: number }
export interface Alien extends Body { img: number }
export interface Spark extends Body { life: number; color: string; text?: string }
export interface State {
  mode: Exclude<Mode, 'airstrike'>; time: number; x: number; y: number; tilt: number; hp: number; inv: number; cd: number
  ammo: number; score: number; missed: number; kills: number; shots: number; combo: number; maxCombo: number; comboT: number
  wave: number; spawned: number; next: number; banner: number; shake: number; flash: number; over: boolean
  shield: boolean; rapid: number; spread: number
  aliens: Alien[]; bullets: Body[]; enemy: Body[]; rocks: { x: number; y: number; a: number; s: number }[]
  drops: (Body & { kind: Power })[]; sparks: Spark[]
}
export interface Input { dx: number; dy: number; fire: boolean }
