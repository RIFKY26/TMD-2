export const TITLE = 'SKYBREAKER'
export default function StartScreen({ best, muted, toggleSound, play }: { best: number; muted: boolean; toggleSound: () => void; play: () => void }) {
  return <div className="flex flex-col items-center gap-6 px-2 text-center">
    <button className="btn fixed right-3 top-3 text-xs" onClick={e => { toggleSound(); e.currentTarget.blur() }}>Suara: {muted ? 'mati' : 'nyala'}</button>
    <h1 className="title text-3xl sm:text-6xl">{TITLE}</h1>
    <button className="btn main pixel px-12 py-4 text-2xl sm:text-3xl" onClick={play}>PLAY</button>
    <p className="rounded bg-[#060a18cc] px-3 py-1 text-xs sm:text-sm">WASD / Panah: Gerak · Spasi: Tembak · X: Rudal · B: EMP · P: Jeda</p>
    {best > 0 && <p className="num text-amber-300 [text-shadow:2px_2px_0_#000]">BEST {best}</p>}
  </div>
}
