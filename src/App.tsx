import { useCallback, useEffect, useRef, useState } from 'react'
import GameCanvas from './components/GameCanvas'
import TouchControls from './components/TouchControls'
import StartScreen from './components/StartScreen'
import PauseModal from './components/PauseModal'
import GameOverModal from './components/GameOverModal'
import { settings, save, find } from './game/storage'
import { unlock } from './game/audio'
import { keys, clearInput, opts } from './game/input'
import AirHud from './components/AirHud'
import { createAir, saveAir, type Air } from './game/air/engine'
import { music } from './game/audio'

export default function App() {
  const [screen, setScreen] = useState<'menu' | 'playing' | 'paused' | 'gameover'>('menu')
  const [, setFrame] = useState(0)
  const game = useRef<Air | null>(null)
  const best = useRef(0), isBest = useRef(false), saved = useRef(true)
  const pilot = settings().name || 'PILOT'
  const commit = useCallback(() => {
    const s = game.current
    if (!s || saved.current) return
    saved.current = true
    saveAir(pilot, s)
  }, [pilot])
  const start = () => {
    commit(); unlock(); clearInput()
    save({ name: pilot })
    best.current = find(pilot, 'airstrike')?.best ?? 0
    music.fast = false
    game.current = createAir()
    saved.current = false; setScreen('playing')
  }
  const menu = () => { commit(); game.current = null; setScreen('menu') }
  const onTick = useCallback(() => {
    const s = game.current!
    setFrame(f => f + 1)
    if (s.over) { isBest.current = s.score > best.current; commit(); setScreen('gameover') }
  }, [commit])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (screen === 'menu') { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) start() } return }
      if (screen === 'playing' || screen === 'gameover') if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Enter') e.preventDefault()
      if ((e.code === 'KeyP' || e.code === 'Escape') && (screen === 'playing' || screen === 'paused')) { clearInput(); setScreen(screen === 'playing' ? 'paused' : 'playing') }
      else if (screen === 'gameover' && !e.repeat && (e.code === 'Enter' || e.code === 'Space')) start()
      else if (e.code === 'KeyF' && !e.repeat) { opts.auto = !opts.auto; setFrame(f => f + 1) }
      else keys.add(e.code)
    }
    const up = (e: KeyboardEvent) => keys.delete(e.code)
    const hide = () => { clearInput(); setScreen(s => s === 'playing' ? 'paused' : s) }
    const vis = () => { if (document.hidden) hide() }
    addEventListener('keydown', down); addEventListener('keyup', up); addEventListener('blur', hide); addEventListener('pagehide', commit)
    document.addEventListener('visibilitychange', vis)
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', hide); removeEventListener('pagehide', commit); document.removeEventListener('visibilitychange', vis) }
  })
  const mute = (k: 'muteMusic' | 'muteSfx') => { unlock(); save({ [k]: !settings()[k] }); setFrame(f => f + 1) }
  const muted = settings().muteMusic && settings().muteSfx
  const toggleSound = () => { unlock(); save({ muteMusic: !muted, muteSfx: !muted }); setFrame(f => f + 1) }
  const top = Math.max(0, ...settings().players.filter(p => p.mode === 'airstrike').map(p => p.best))
  const s = game.current
  return <main className="flex min-h-dvh flex-col items-center justify-center">
    <div className="relative w-full" style={{ maxWidth: 'min(100vw, calc((100dvh - 60px) * 4 / 3))' }}>
      <GameCanvas game={game} running={screen === 'playing'} onTick={onTick} />
      {s && <AirHud s={s} best={best.current} />}
      {screen !== 'playing' && <div className={`fixed inset-0 z-10 flex items-center justify-center overflow-auto p-3 ${screen === 'menu' ? '' : 'bg-[#060a18d9]'}`}>
        {screen === 'menu' ? <StartScreen best={top} muted={muted} toggleSound={toggleSound} play={start} />
          : screen === 'paused' ? <PauseModal resume={() => setScreen('playing')} restart={start} menu={menu} />
          : <GameOverModal s={s!} isBest={isBest.current} restart={start} menu={menu} />}
      </div>}
    </div>
    {screen !== 'menu' && <div className="relative z-20 flex gap-2 p-2 text-xs">
      <button className="btn" onClick={e => { mute('muteMusic'); e.currentTarget.blur() }}>Musik: {settings().muteMusic ? 'mati' : 'nyala'}</button>
      <button className="btn" onClick={e => { mute('muteSfx'); e.currentTarget.blur() }}>SFX: {settings().muteSfx ? 'mati' : 'nyala'}</button>
      <button className="btn" onClick={e => { opts.auto = !opts.auto; setFrame(f => f + 1); e.currentTarget.blur() }}>Auto-fire: {opts.auto ? 'on' : 'off'}</button>
      {screen === 'playing' && <button className="btn" onClick={() => setScreen('paused')}>Jeda</button>}
    </div>}
    {screen === 'playing' && <TouchControls air />}
  </main>
}
