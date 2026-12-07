// Draws the app icons into public/ (CLAUDE.md §7): icon.svg and the PNGs of 192, 512 and
// 180 (apple-touch-icon). The PNGs are drawn here, with Node's zlib and no dependency,
// from the same line as the SVG. Run it with `npm run icons` after changing the line.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')

/** Design grid, as in the SVG's viewBox. */
const GRID = 512
const GROUND = [0x0c, 0x0c, 0x0f]
const ACCENT = [0xff, 0x5b, 0x2e]
/**
 * A line that goes down and then up (§7): the cut, then the slower bulk. It stays inside
 * the circle of radius 0.4 × 512 that a maskable icon keeps (D-44).
 */
const LINE = [
  [128, 176],
  [224, 320],
  [384, 224],
]
const STROKE = 48

const hex = (rgb) =>
  `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`

function svg() {
  const points = LINE.map(([x, y]) => `${x},${y}`).join(' ')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRID} ${GRID}">
  <rect width="${GRID}" height="${GRID}" fill="${hex(GROUND)}"/>
  <polyline points="${points}" fill="none" stroke="${hex(ACCENT)}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`
}

/** Distance from a point to a segment: under half the stroke is ink, with round ends. */
function distance(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax
  const dy = by - ay
  const t = Math.max(
    0,
    Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)),
  )
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

function onLine(x, y) {
  for (let i = 1; i < LINE.length; i++) {
    if (distance(x, y, LINE[i - 1], LINE[i]) <= STROKE / 2) return true
  }
  return false
}

/** RGB rows of the icon at `size`, each pixel averaged over 4 × 4 samples. */
function pixels(size) {
  const SAMPLES = 4
  const scale = GRID / size
  const rows = Buffer.alloc(size * (1 + size * 3))
  for (let y = 0; y < size; y++) {
    const row = y * (1 + size * 3)
    rows[row] = 0 // filter: none
    for (let x = 0; x < size; x++) {
      let ink = 0
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const gx = (x + (sx + 0.5) / SAMPLES) * scale
          const gy = (y + (sy + 0.5) / SAMPLES) * scale
          if (onLine(gx, gy)) ink++
        }
      }
      const cover = ink / (SAMPLES * SAMPLES)
      for (let c = 0; c < 3; c++) {
        rows[row + 1 + x * 3 + c] = Math.round(
          GROUND[c] * (1 - cover) + ACCENT[c] * cover,
        )
      }
    }
  }
  return rows
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(bytes) {
  let c = 0xffffffff
  for (const byte of bytes) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

/** An 8-bit RGB PNG. */
function png(size) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // bit depth
  header[9] = 2 // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels(size), { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

mkdirSync(PUBLIC, { recursive: true })
writeFileSync(join(PUBLIC, 'icon.svg'), svg())
for (const [name, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  writeFileSync(join(PUBLIC, name), png(size))
}
console.log('icons written to public/')
