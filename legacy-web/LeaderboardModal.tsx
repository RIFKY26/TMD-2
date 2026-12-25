import { useState } from 'react'
import { settings, reset } from '../game/storage'
export default function LeaderboardModal({ me, close }: { me: string; close: () => void }) {
  const [ask, setAsk] = useState(false)
  const rows = [...settings().players].sort((a, b) => a.mode.localeCompare(b.mode) || b.skor - a.skor)
  return <div className="flex max-h-full w-full max-w-xl flex-col gap-2 text-center">
    <h2 className="text-2xl">Leaderboard</h2>
    <div className="min-h-0 overflow-auto"><table className="num w-full text-xs sm:text-sm">
      <thead><tr>{['#', 'Nama', 'Mode', 'Total skor', 'Terbaik', 'Meleset', 'Sisa'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((p, i) => <tr key={p.username + p.mode} className={p.username === me ? 'text-amber-300' : ''}>
        {[i + 1, p.username, { airstrike: 'AirStrike', classic: 'Classic', arcade: 'Arcade+' }[p.mode], p.skor, p.best || '-', p.peluru_meleset, p.sisa_peluru].map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
    </table>{!rows.length && <p>Belum ada skor. Mainkan satu ronde.</p>}</div>
    <p className="text-xs opacity-70">Data tersimpan di browser ini (localStorage).</p>
    <div className="flex justify-center gap-2"><button className="btn" onClick={() => { if (ask) reset(); setAsk(!ask) }}>{ask ? 'Ya, hapus semua' : 'Reset data'}</button><button className="btn main" onClick={close}>Tutup</button></div>
  </div>
}
