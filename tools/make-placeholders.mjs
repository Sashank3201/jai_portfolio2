// Generates local placeholder PNGs at the exact paths + dimensions the design
// expects. Drop the real exports over these files to swap them in — no markup
// changes needed. Re-run with: node tools/make-placeholders.mjs
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

const CRC = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return (buf) => {
    let c = -1;
    for (let i = 0; i < buf.length; i++) c = t[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ -1) >>> 0;
  };
})();

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(CRC(body));
  return Buffer.concat([len, body, crc]);
}

// paint(x, y) -> [r, g, b, a]
function png(w, h, paint) {
  const stride = w * 4 + 1;
  const raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    raw[y * stride] = 0; // filter: none
    for (let x = 0; x < w; x++) {
      const [r, g, b, a] = paint(x, y);
      const i = y * stride + 1 + x * 4;
      raw[i] = r; raw[i + 1] = g; raw[i + 2] = b; raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 6;   // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

// Blueprint-style placeholder: grid, border, diagonal cross.
//
// `groundAlpha` matters. The hero watermark is composited with
// mix-blend-mode:multiply over the cream page, where the real asset is line art
// on a transparent ground — so it only tints. A solid-filled placeholder there
// multiplies into an opaque slab. Keep that one's ground transparent so it
// ghosts the way the real image will.
function blueprint(bg, line, edge, groundAlpha = 255) {
  const [br, bgc, bb] = hex(bg);
  const [lr, lg, lb] = hex(line);
  const [er, eg, eb] = hex(edge);
  const ink = Math.min(255, Math.round(groundAlpha === 0 ? 150 : 255));
  return (w, h) => (x, y) => {
    const m = 2;
    if (x < m || y < m || x >= w - m || y >= h - m) return [er, eg, eb, ink];
    // diagonal cross, thickness scales with size
    const t = Math.max(1.5, Math.min(w, h) * 0.004);
    const d1 = Math.abs(y - (h / w) * x);
    const d2 = Math.abs(y - (h - (h / w) * x));
    if (d1 * (w / Math.hypot(w, h)) < t || d2 * (w / Math.hypot(w, h)) < t) {
      return [er, eg, eb, groundAlpha === 0 ? 110 : 190];
    }
    // grid
    const step = Math.max(24, Math.round(Math.min(w, h) / 16));
    if (x % step === 0 || y % step === 0) return [lr, lg, lb, ink];
    return [br, bgc, bb, groundAlpha];
  };
}

const paper = blueprint('#e9e3d4', '#d8d1bd', '#17181d');
// hero watermark: line art on a transparent ground
const navy = blueprint('#12306a', '#4a6fb5', '#2b4d8f', 0);

const specs = [
  // work cards — 16/9 crop
  ['car-ferrari-h.png', 2048, 1024, paper],
  ['car-white-h.png', 2048, 1152, paper],
  ['car-porsche-h.png', 2048, 1152, paper],
  ['car-mustang-h.png', 1308, 736, paper],
  // hero watermark (rotated -90deg behind the headline)
  ['pasted-1784785851193-0.png', 736, 1307, navy],
  // portrait, shown in a 3/4 frame
  ['pasted-1784802537192-0.png', 735, 736, paper],
];

fs.mkdirSync(OUT, { recursive: true });
for (const [name, w, h, style] of specs) {
  const file = path.join(OUT, name);
  fs.writeFileSync(file, png(w, h, style(w, h)));
  console.log(`${name}  ${w}x${h}  ${fs.statSync(file).size}B`);
}
