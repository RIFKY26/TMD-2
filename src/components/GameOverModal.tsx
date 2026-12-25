export default function GameOverModal({ s, isBest, restart, menu }: { s: { score: number; kills: number; wave: number; maxCombo: number; shots: number; hits?: number }; isBest: boolean; restart: () => void; menu: () => void }) {
  return <div className="flex w-72 flex-col gap-2 text-center">
    <h2 className="text-3xl text-rose-400">Game over</h2>
    <div className="num text-5xl text-amber-300">{s.score}</div>
    {isBest && <b className="text-amber-300">New Best!</b>}
    <p className="text-sm">Alien {s.kills}, wave {s.wave}, akurasi {s.shots ? Math.min(100, Math.round((s.hits ?? s.kills) / s.shots * 100)) : 0}%, combo maks {s.maxCombo}</p>
    <button className="btn main" onClick={restart}>Main lagi (Enter)</button><button className="btn" onClick={menu}>Menu</button>
  </div>
}
