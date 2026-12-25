import type { Air } from './engine'
// Semua koordinat LOKAL pesawat (0,0 = pusat sprite, +Y = ekor, -Y = hidung). Ikut berputar bersama tilt.
type Mode = 'center' | 'wings' | 'none' // center = api oranye di ekor, wings = glow biru di nozzle sayap
export const SHIPS = {
  player_olive: { width: 60, mode: 'center' as Mode, tailOffsetY: 31, noseY: -34, wingX: 14, wingY: 18 },
  // player_blue sudah punya api biru di tengah ekor, jadi api tambahan dimatikan
  player_blue: { width: 70, mode: 'none' as Mode, tailOffsetY: 38, noseY: -40, wingX: 0, wingY: 0 },
}
export const shipKey = (level: number) => level === 3 ? 'player_blue' : 'player_olive'
// Api piksel meruncing: tiap baris 2 px, lebar makin kecil ke belakang
function flame(c: CanvasRenderingContext2D, x: number, y: number, widths: number[], color: string) {
  c.fillStyle = color
  widths.forEach((w, i) => c.fillRect(x - w / 2, y + i * 2, w, 2))
}
export function drawThruster(c: CanvasRenderingContext2D, s: Air) {
  const ship = SHIPS[shipKey(s.level)]
  if (ship.mode === 'none') return
  const flick = Math.floor(s.time * 18) % 3, extra = (s.thrust > 0 ? 2 : s.thrust < 0 ? -2 : 0) + flick
  const taper = (n: number, max: number) => Array.from({ length: n }, (_, i) => Math.max(2, Math.round(max * (1 - i / n) / 2) * 2))
  c.globalAlpha = .9
  if (ship.mode === 'center') {
    flame(c, 0, ship.tailOffsetY, taper(7 + extra, 10), '#f2621f')
    flame(c, 0, ship.tailOffsetY, taper(5 + extra, 6), '#ffb22e')
    flame(c, 0, ship.tailOffsetY, taper(3 + flick, 4), '#fff3a0')
  } else for (const side of [-1, 1]) flame(c, side * ship.wingX, ship.wingY, taper(3 + extra, 6), '#7fe4ff')
  c.globalAlpha = 1
}
