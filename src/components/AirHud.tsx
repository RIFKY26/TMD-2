import { BOSSES, type Air } from '../game/air/engine'
const panel = 'absolute rounded bg-[#060a18b0] border border-cyan-300/30 px-2 py-1'
export default function AirHud({ s, best }: { s: Air; best: number }) {
  const boss = s.foes.find(f => f.k === 5)
  return <div className="num pointer-events-none absolute inset-0 text-[10px] leading-tight sm:text-sm">
    <div className={`${panel} left-1 top-1`}>
      <div className="flex gap-0.5">{[0, 1, 2, 3, 4].map(i => <i key={i} className={`h-2 w-3 sm:w-5 ${i >= s.hp ? 'bg-white/15' : s.hp > 3 ? 'bg-green-400' : s.hp > 1 ? 'bg-yellow-400' : 'bg-red-500'}`} />)}</div>
      <div className="text-cyan-300">{'▲'.repeat(Math.max(0, s.lives))} {s.shield > 0 && `Shield ${s.shield}`}</div>
    </div>
    <div className={`${panel} right-1 top-1 text-right`}>
      <b className="text-amber-300 sm:text-xl">{s.score}</b><div>Best {Math.max(best, s.score)} · Wave {s.wave}</div>
      {s.combo > 1 && <div className="text-amber-300">Combo x{Math.min(10, s.combo)}</div>}
    </div>
    {boss && <div className="absolute left-1/2 top-1 w-2/5 -translate-x-1/2 text-center"><b>{BOSSES[(s.wave / 5 - 1) % 3]}</b><div className="h-2 bg-black/60"><div className="h-full bg-rose-500" style={{ width: `${boss.hp / boss.max * 100}%` }} /></div></div>}
    <div className={`${panel} bottom-1 left-1`}>Plasma Lv {s.level}<br />Rudal {s.missiles} [X]</div>
    <div className={`${panel} bottom-1 right-1 text-right`}>EMP {s.bombs} [B]
      {(['rapid', 'laser'] as const).map(k => s[k] > 0 && <div key={k}>{k === 'rapid' ? 'Overdrive' : 'Laser'} {Math.ceil(s[k])}s<progress className="block h-1 w-16" max={k === 'rapid' ? 8 : 7} value={s[k]} /></div>)}
    </div>
  </div>
}
