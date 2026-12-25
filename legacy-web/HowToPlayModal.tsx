export default function HowToPlayModal({ close }: { close: () => void }) {
  return <div className="flex max-w-md flex-col gap-2 text-sm">
    <h2 className="text-2xl">Cara bermain</h2>
    <p>Gerak: panah atau WASD. Tembak: Z atau Spasi. Jeda: P atau Esc.</p>
    <p>AirStrike: auto-fire (F), rudal X / Shift / klik kanan, EMP B / E / C. Item: P senjata, M rudal, B bomb, S shield, + repair, R overdrive, L laser, ★ medali.</p>
    <p>Peluru alien yang meleset atau mengenai meteor menambah 1 pelurumu. Pemain baru di Classic mulai tanpa peluru, jadi menghindarlah dulu.</p>
    <p>Classic: sekali kena langsung kalah, sisa peluru terbawa. Arcade+: 3 nyawa, combo, serta power-up S (shield), R (rapid), W (spread).</p>
    <button className="btn main" onClick={close}>Tutup</button>
  </div>
}
