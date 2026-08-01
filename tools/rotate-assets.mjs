// One-off: rotates the portrait source photos 90° into the landscape "-h" PNGs
// the layout expects. Node has no JPEG decoder, so the actual decode/rotate/
// encode happens in the browser's canvas; this just serves the sources and
// receives the finished PNGs.
//
//   node tools/rotate-assets.mjs        # then open http://localhost:3999/ and call run()
//
// Delete this file once uploads/ holds the real artwork.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS = path.resolve(HERE, '..', 'uploads');
const SRCDIR = 'C:/Users/sasha/Downloads';
const PORT = 3999;

// source file -> [output name, target width, target height, rotation]
// -90 (counter-clockwise): the cars sit nose-right in the portrait sources, so
// +90 lands them upside down.
//
// JPEG, not PNG: these are photographs. Lossless PNG at 2048px ran 1.1-4.7MB
// each (~10MB total). Half the dimensions at q0.85 is visually identical in a
// ~355px card and roughly 20x smaller.
const QUALITY = 0.85;
const JOBS = [
  ['download.png',                          'car-ferrari-h.jpg', 1600,  800, -90],
  ['46dc7336014934ca5f8e70327bbcbcec.jpg',  'car-porsche-h.jpg', 1600,  900, -90],
  ['568903fc967538bf0f763ded4c19807d.jpg',  'car-white-h.jpg',   1600,  900, -90],
  ['f6b224cbc654afb14d3e46ee8232aa8e.jpg',  'car-mustang-h.jpg', 1308,  736, -90],
];

const page = `<!doctype html><meta charset=utf-8><title>rotate</title>
<body style="font:13px monospace;background:#111;color:#ddd;padding:16px">
<pre id=log>ready</pre>
<script>
const JOBS = ${JSON.stringify(JOBS)};
const QUALITY = ${QUALITY};
const log = (m) => { document.getElementById('log').textContent += '\\n' + m; };
window.run = async function () {
  const results = [];
  for (const job of JOBS) {
    const src = job[0], out = job[1], tw = job[2], th = job[3], deg = job[4];
    const img = new Image();
    img.src = '/src/' + encodeURIComponent(src);
    try { await img.decode(); } catch (e) { results.push(out + ' DECODE-FAIL'); continue; }

    const c = document.createElement('canvas');
    c.width = tw; c.height = th;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';

    // dimensions after rotation
    const rw = (deg % 180) ? img.naturalHeight : img.naturalWidth;
    const rh = (deg % 180) ? img.naturalWidth  : img.naturalHeight;
    // cover-fit the rotated image into the target box
    const s = Math.max(tw / rw, th / rh);
    const dw = rw * s, dh = rh * s;

    ctx.translate(tw / 2, th / 2);
    ctx.rotate(deg * Math.PI / 180);
    // in the rotated frame the image is drawn in its own orientation, centred
    if (deg % 180) ctx.drawImage(img, -dh / 2, -dw / 2, dh, dw);
    else           ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);

    const type = out.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const blob = await new Promise(r => c.toBlob(r, type, QUALITY));
    const res = await fetch('/save?name=' + encodeURIComponent(out), { method: 'POST', body: blob });
    const n = await res.text();
    results.push(out + '  ' + tw + 'x' + th + '  ' + n + ' bytes  <- ' + src);
    log(results[results.length - 1]);
  }
  return results.join('\\n');
};
</script></body>`;

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://localhost:' + PORT);

  if (req.method === 'POST' && u.pathname === '/save') {
    const name = path.basename(u.searchParams.get('name') || '');
    if (!/\.(png|jpg)$/.test(name)) { res.writeHead(400); return res.end('bad name'); }
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const buf = Buffer.concat(chunks);
      fs.writeFileSync(path.join(UPLOADS, name), buf);
      console.log('wrote ' + name + ' (' + buf.length + ' bytes)');
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(String(buf.length));
    });
    return;
  }

  if (u.pathname.startsWith('/src/')) {
    const f = path.join(SRCDIR, path.basename(decodeURIComponent(u.pathname.slice(5))));
    return fs.readFile(f, (e, d) => {
      if (e) { res.writeHead(404); return res.end('nf'); }
      res.writeHead(200, { 'Content-Type': f.endsWith('.png') ? 'image/png' : 'image/jpeg' });
      res.end(d);
    });
  }

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(page);
}).listen(PORT, () => console.log('rotate helper on http://localhost:' + PORT));
