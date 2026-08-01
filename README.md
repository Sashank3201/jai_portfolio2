# Jai Karthik — Portfolio

Standalone implementation of `Jai Karthik Portfolio.dc.html` from the Claude Design
project `4bf28345-42ab-4d21-811e-93cba090bbf9`.

The source is a `.dc.html` component that runs on the `support.js` runtime (React +
a custom `<x-dc>` template layer). This build is a plain static page — same markup,
same values, no runtime dependency.

## Run

```bash
node serve.mjs
```

Then open http://localhost:3000.

## What changed in the port

| Source construct | Here |
| --- | --- |
| `<x-dc>` / `<helmet>` wrappers | plain `<head>` + `<body>` |
| `style-hover="…"` attributes | real CSS classes with `:hover` (same values) |
| `<sc-if value="{{ showGrid }}">` | rendered inline (prop defaulted to `true`) |
| `ref="{{ … }}"` | `id` attributes |
| `DCLogic` component class | one vanilla IIFE at the end of `index.html` |
| `heroImage` enum prop | baked to its default, `Blueprint sketch` |

Behaviour kept as-is: scroll reveals, scroll progress bar, F1 start-lights intro,
and the reduced-motion branches.

Added for the accessibility floor (not in the source): `lang`, `<title>`, meta
description, `:focus-visible` styles mirroring each hover state, keyboard dismiss
(Enter/Space/Escape) on the intro, and `aria-hidden` on decorative layers.

## Placeholder images

`uploads/*.png` are **generated placeholders**, not the real artwork. The design
API caps file reads at 192 KiB and every source image is larger, so they came back
truncated (12–53% decodable) and were discarded.

They are written at the exact paths and pixel dimensions the layout expects, so
swapping in the real exports is a straight file overwrite — no markup changes:

| File | Dimensions | Used as |
| --- | --- | --- |
| `uploads/pasted-1784785851193-0.png` | 736×1307 | hero blueprint watermark |
| `uploads/pasted-1784802537192-0.png` | 735×736 | portrait (Fig.02) |
| `uploads/car-ferrari-h.png` | 2048×1024 | work card 01 |
| `uploads/car-white-h.png` | 2048×1152 | work card 02 |
| `uploads/car-porsche-h.png` | 2048×1152 | work card 03 |
| `uploads/car-mustang-h.png` | 1308×736 | work card 04 |

Regenerate them with `node tools/make-placeholders.mjs`.
