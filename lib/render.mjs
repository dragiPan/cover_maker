// SVG -> PNG (resvg) sa brend fontovima + merenje teksta (opentype) + merenje sadrzaja po pikselima.
import { Resvg } from '@resvg/resvg-js';
import opentype from 'opentype.js';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { rel, tokens } from './brand.mjs';

const FONT_FILES = [
  rel(tokens.fonts.display.file),
  rel(tokens.fonts.body.files['400']),
  rel(tokens.fonts.body.files['500']),
  rel(tokens.fonts.body.files['700']), // samo chat (WhatsApp bold)
];

export function renderPng(svg, { width } = {}) {
  const r = new Resvg(svg, {
    font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: 'Inter' },
    fitTo: width ? { mode: 'width', value: width } : { mode: 'original' },
    shapeRendering: 2,
    textRendering: 1,
  });
  return r.render();
}

export function save(file, svg, { png = true, width } = {}) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file.replace(/\.png$/, '.svg'), svg);
  if (png) writeFileSync(file.replace(/\.svg$/, '.png'), renderPng(svg, { width }).asPng());
}

/** Granice vidljivog sadrzaja (alpha > 8) u px renderovanog SVG-a. */
export function pixelBBox(svg) {
  const img = renderPng(svg);
  const { width: W, height: H, pixels } = img;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (pixels[(y * W + x) * 4 + 3] > 8) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, img };
}

/** Najveca udaljenost vidljivog piksela od tacke (cx, cy): provera da li je sve u krugu. */
export function maxRadius(img, cx, cy) {
  const { width: W, height: H, pixels } = img;
  let m = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (pixels[(y * W + x) * 4 + 3] > 8) m = Math.max(m, Math.hypot(x + 0.5 - cx, y + 0.5 - cy));
  }
  return m;
}

const fontCache = {};
export function font(kind = 'display', weight = 500) {
  const f = kind === 'display' ? tokens.fonts.display.file : tokens.fonts.body.files[String(weight)];
  if (!fontCache[f]) { const b = readFileSync(rel(f)); fontCache[f] = opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
  return fontCache[f];
}

export function textWidth(str, size, { kind = 'display', weight = 500, letterSpacing = 0 } = {}) {
  // direktno iz cmap/hmtx + kerning parovi (bez GSUB obrade koju opentype.js ne podrzava za Inter)
  const f = font(kind, weight);
  const glyphs = [...str].map((ch) => f.charToGlyph(ch));
  let w = 0;
  glyphs.forEach((g, i) => {
    w += g.advanceWidth ?? 0;
    if (i > 0) { try { w += f.getKerningValue(glyphs[i - 1], g) || 0; } catch { /* bez kerninga */ } }
  });
  return (w / f.unitsPerEm) * size + letterSpacing * size * Math.max(0, glyphs.length - 1);
}

/** Prelama tekst u redove do maxWidth. Rucni prelom: "\n". */
export function wrap(str, size, maxWidth, opts) {
  const lines = [];
  for (const para of String(str).split('\n')) {
    let cur = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const t = cur ? `${cur} ${w}` : w;
      if (cur && textWidth(t, size, opts) > maxWidth) { lines.push(cur); cur = w; } else cur = t;
    }
    lines.push(cur);
  }
  return lines;
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const dataUri = (buf, mime = 'image/png') => `data:${mime};base64,${Buffer.from(buf).toString('base64')}`;
