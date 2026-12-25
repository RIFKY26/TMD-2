import type { State } from '../game/types'
export default function HudOverlay({ s, best }: { s: State; best: number }) {
  return <div className="num pointer-events-none absolute inset-x-0 top-0 flex flex-wrap gap-x-3 bg-[#060a18aa] px-3 py-1 text-xs sm:text-base">
    <b className="text-amber-300">Skor {s.score}</b><span>Best {Math.max(best, s.score)}</span><span>Wave {s.wave}</span>
    <span className="text-rose-400">{'♥'.repeat(Math.max(0, s.hp))}</span>
    <span className="text-cyan-300">Peluru {s.ammo}</span><span>Meleset {s.missed}</span>
    {s.combo > 1 && <span className="text-amber-300">Combo x{s.combo}</span>}
    {s.shield && <span>Shield</span>}{s.rapid > 0 && <span>Rapid {Math.ceil(s.rapid)}s</span>}{s.spread > 0 && <span>Spread {Math.ceil(s.spread)}s</span>}
  </div>
}
