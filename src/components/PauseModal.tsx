export default function PauseModal(p: { resume: () => void; restart: () => void; menu: () => void }) {
  return <div className="flex w-56 flex-col gap-2 text-center"><h2 className="text-3xl">Jeda</h2>
    <button className="btn main" onClick={p.resume}>Lanjut</button><button className="btn" onClick={p.restart}>Ulangi</button><button className="btn" onClick={p.menu}>Kembali ke menu</button></div>
}
