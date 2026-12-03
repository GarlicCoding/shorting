// Draws the app icon (white heart with a play triangle on a pink→orange gradient)
// and writes PNGs with Node's built-in zlib — no image libraries needed.
// Run: node scripts/make-icons.mjs
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const c = Buffer.alloc(4)
  c.writeUInt32BE(crc(td))
  return Buffer.concat([len, td, c])
}

function png(size, { maskable }) {
  const SS = 4 // supersampling for smooth edges
  const raw = Buffer.alloc(size * (size * 4 + 1))
  const a = [0xff, 0x5a, 0x7a]
  const b = [0xff, 0x9a, 0x5b]
  const radius = maskable ? 0 : 0.22 // rounded square unless maskable (OS applies its own mask)
  const scale = maskable ? 0.62 : 0.78 // keep the heart inside the maskable safe zone
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      let bg = 0
      let fg = 0
      let tri = 0
      for (let sy = 0; sy < SS; sy++)
        for (let sx = 0; sx < SS; sx++) {
          const u = (x + (sx + 0.5) / SS) / size
          const v = (y + (sy + 0.5) / SS) / size
          // rounded square
          const dx = Math.max(Math.abs(u - 0.5) - (0.5 - radius), 0)
          const dy = Math.max(Math.abs(v - 0.5) - (0.5 - radius), 0)
          if (radius === 0 || dx * dx + dy * dy <= radius * radius) bg++
          // heart: (x²+y²−1)³ − x²y³ ≤ 0, centered and scaled
          const hx = ((u - 0.5) / scale) * 2.6
          const hy = (-(v - 0.53) / scale) * 2.6
          const q = hx * hx + hy * hy - 1
          if (q * q * q - hx * hx * hy * hy * hy <= 0) {
            fg++
            // play triangle cut-out in the heart's middle
            const px = (u - 0.5) / scale
            const py = (v - 0.49) / scale
            if (px > -0.09 && Math.abs(py) < (0.13 - (px + 0.09) * 0.72) && px < 0.14) tri++
          }
        }
      const n = SS * SS
      const t = (x + y) / (2 * size)
      const col = a.map((c, i) => Math.round(c + (b[i] - c) * t))
      const heart = (fg - tri) / n
      const o = y * (size * 4 + 1) + 1 + x * 4
      for (let i = 0; i < 3; i++) raw[o + i] = Math.round(col[i] * (1 - heart) + 255 * heart)
      raw[o + 3] = Math.round((bg / n) * 255)
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
}

const out = new URL('../public/icons/', import.meta.url)
for (const [name, size, maskable] of [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, true],
]) {
  writeFileSync(new URL(name, out), png(size, { maskable }))
  console.log('wrote', name)
}
