// Imports the real design exports into uploads/, replacing the placeholders.
//
//   node tools/import-assets.mjs                  # looks in C:\Users\sasha\Downloads
//   node tools/import-assets.mjs "D:\some\folder" # or wherever you saved them
//
// Verifies each file is a complete PNG and matches the dimensions the layout
// expects, so a wrong or half-downloaded file is caught here rather than showing
// up as a broken box on the page.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS = path.resolve(HERE, '..', 'public', 'uploads');
const SRC = process.argv[2] || 'C:/Users/sasha/Downloads';

// name -> [width, height] as used by index.html.
// The car slots are .jpg (photographs, produced by tools/rotate-assets.mjs);
// the two design-sourced images stay .png.
const EXPECTED = {
  'car-ferrari-h.jpg': [1600, 800],
  'car-white-h.jpg': [1600, 900],
  'car-porsche-h.jpg': [1600, 900],
  'car-mustang-h.jpg': [1308, 736],
  'pasted-1784785851193-0.png': [736, 1307],
  'pasted-1784802537192-0.png': [735, 736],
};

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function inspect(buf) {
  if (buf.length > 24 && buf.subarray(0, 8).equals(PNG_SIG)) {
    if (!buf.subarray(buf.length - 8).toString('latin1').includes('IEND')) {
      return { ok: false, why: 'truncated PNG (no IEND chunk)' };
    }
    return { ok: true, w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    if (buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) {
      return { ok: false, why: 'truncated JPEG (no EOI marker)' };
    }
    let p = 2;
    while (p < buf.length - 9) {
      if (buf[p] !== 0xff) { p++; continue; }
      const m = buf[p + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        return { ok: true, w: buf.readUInt16BE(p + 7), h: buf.readUInt16BE(p + 5) };
      }
      p += 2 + buf.readUInt16BE(p + 2);
    }
    return { ok: false, why: 'JPEG with no SOF marker' };
  }
  return { ok: false, why: 'not a PNG or JPEG' };
}

// Zips from Claude Design keep their folder structure (uploads/foo.png), so
// search the whole tree rather than just the top level. First match wins.
const PROJECT = path.resolve(HERE, '..');

function findAll(dir, depth = 0) {
  const hits = new Map();
  if (depth > 6) return hits;
  // The project sits inside Downloads, so an unguarded walk finds our own
  // placeholders and "imports" them onto themselves. Never descend into it.
  if (path.resolve(dir) === PROJECT) return hits;
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return hits; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      for (const [k, v] of findAll(full, depth + 1)) if (!hits.has(k)) hits.set(k, v);
    } else if (EXPECTED[e.name] && !hits.has(e.name)) {
      hits.set(e.name, full);
    }
  }
  return hits;
}

let imported = 0, skipped = 0, failed = 0;
console.log(`source:  ${SRC}\ntarget:  ${UPLOADS}\n`);

const found = findAll(SRC);

for (const [name, [w, h]] of Object.entries(EXPECTED)) {
  const src = found.get(name);
  if (!src) {
    console.log(`SKIP   ${name}  — not found under source folder`);
    skipped++;
    continue;
  }
  const buf = fs.readFileSync(src);
  const info = inspect(buf);
  if (!info.ok) {
    console.log(`FAIL   ${name}  — ${info.why}`);
    failed++;
    continue;
  }
  const dimOk = info.w === w && info.h === h;
  fs.writeFileSync(path.join(UPLOADS, name), buf);
  imported++;
  console.log(
    `OK     ${name}  ${info.w}x${info.h}  ${buf.length}B` +
    (dimOk ? '' : `  ⚠ expected ${w}x${h} — layout may crop differently`)
  );
}

console.log(`\nimported ${imported}, skipped ${skipped}, failed ${failed}`);
if (skipped || failed) {
  console.log('Placeholders remain in place for anything not imported.');
}
