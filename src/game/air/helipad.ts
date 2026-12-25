// Posisi dalam koordinat tile latar 800x1200. Kosongkan jika memakai latar sendiri yang sudah punya helipad.
export const HELIPADS = [{ x: 630, y: 450 }, { x: 630, y: 1050 }]
const N = 30, PX = 4
let pad: HTMLCanvasElement | undefined
function build() {
  const el = document.createElement('canvas'); el.width = el.height = N
  const g = el.getContext('2d')!
  const dot = (color: string, x: number, y: number, w = 1, h = 1) => { g.fillStyle = color; g.fillRect(x, y, w, h) }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - 14.5, dy = y - 14.5, oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) / 1.4)
    if (oct > 15) continue
    const noise = (x * 37 + y * 57 + x * y * 11) % 17, r = Math.hypot(dx, dy)
    let color = noise === 0 ? '#3b3f43' : noise === 5 ? '#565b60' : '#484d52'
    if (oct > 14) color = '#9a9a8c'
    if (r > 10.5 && r < 11.8) color = '#c9a43c'
    if (r > 8 && r < 9 && Math.floor((Math.atan2(dy, dx) + Math.PI) * 4) % 2 === 0) color = '#cfccb8'
    dot(color, x, y)
  }
  dot('#e4e0c8', 10, 9, 3, 12); dot('#e4e0c8', 17, 9, 3, 12); dot('#e4e0c8', 13, 14, 4, 2) // huruf H
  for (const [x, y] of [[7, 2], [22, 2], [7, 27], [22, 27]]) dot('#d9b45a', x, y)
  dot('#33363a', 5, 21, 3); dot('#33363a', 7, 22, 2); dot('#33363a', 22, 7, 1, 3) // goresan
  return el
}
export function drawHelipad(c: CanvasRenderingContext2D, x: number, y: number) {
  pad ??= build()
  const size = N * PX, left = Math.round(x - size / 2), top = Math.round(y - size / 2)
  c.imageSmoothingEnabled = false
  c.fillStyle = '#0004'; c.fillRect(left + 10, top + size - 24, size - 4, 30)
  c.drawImage(pad, left, top, size, size)
}
