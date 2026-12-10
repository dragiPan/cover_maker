// Instagram story (1080x1920): snimci ekrana slozeni jedan ispod drugog u kartici (npr. feedback klijenta iz upitnika).
// Sigurna zona: gore i dole po 250 px pokriva Instagram (profil, polje za odgovor); sadrzaj ide izmedju.
// Svi snimci se crtaju u ISTOJ razmeri, da tekst bude iste velicine (snimci su iz iste forme).
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { color, rel } from '../brand.mjs';
import { dataUri, renderPng } from '../render.mjs';
import { theme, headerItems, stack, crownPattern, cornerMark, imgSize } from './social.mjs';

const W = 1080, H = 1920, SAFE = 250;

function load(src) {
  const f = path.isAbsolute(src) ? src : rel(src);
  if (!existsSync(f)) throw new Error(`Snimak ne postoji: ${f}`);
  const buf = readFileSync(f), { w, h } = imgSize(buf);
  return { buf, mime: /\.png$/i.test(f) ? 'image/png' : 'image/jpeg', w, h };
}

/**
 * Okvir oko TEKSTA na snimku (tamni pikseli); svetle ivice celija i prazna pozadina otpadaju. Ostaje razmak pad px.
 */
function trimmed(img, pad = 3) {
  const r = renderPng(`<svg xmlns="http://www.w3.org/2000/svg" width="${img.w}" height="${img.h}"><image href="${dataUri(img.buf, img.mime)}" width="${img.w}" height="${img.h}"/></svg>`);
  const { width: w, height: h, pixels: p } = r;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (0.299 * p[i] + 0.587 * p[i + 1] + 0.114 * p[i + 2] < 140) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return { x: 0, y: 0, w: img.w, h: img.h };
  const x = Math.max(0, x0 - pad), y = Math.max(0, y0 - pad);
  return { x, y, w: Math.min(w, x1 + pad + 1) - x, h: Math.min(h, y1 + pad + 1) - y };
}

/**
 * Ivice snimka iz Google Sheeta: svetli/prelazni pikseli na rubu (beli red gore, bela kolona levo, bledi prelaz).
 * Sa svake strane se odseca red/kolona dok se ne poklopi sa unutrasnjoscu (8 px dalje), najvise 8 px po strani.
 */
function cleanEdges(img) {
  const r = renderPng(`<svg xmlns="http://www.w3.org/2000/svg" width="${img.w}" height="${img.h}"><image href="${dataUri(img.buf, img.mime)}" width="${img.w}" height="${img.h}"/></svg>`);
  const { width: w, height: h, pixels: p } = r;
  const px = (x, y) => { const i = (y * w + x) * 4; return [p[i], p[i + 1], p[i + 2]]; };
  // prosecna razlika po pikselu izmedju dve linije (red ili kolona)
  const diff = (a, b, horiz) => {
    const n = horiz ? w : h; let s = 0;
    for (let t = 0; t < n; t++) { const u = horiz ? px(t, a) : px(a, t), v = horiz ? px(t, b) : px(b, t); s += Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) + Math.abs(u[2] - v[2]); }
    return s / n;
  };
  const cut = (edge, dir, horiz) => { let c = 0; while (c < 8 && diff(edge + dir * c, edge + dir * (c + 8), horiz) > 20) c++; return c; };
  const top = cut(0, 1, true), bottom = cut(h - 1, -1, true), left = cut(0, 1, false), right = cut(w - 1, -1, false);
  return { x: left, y: top, w: w - left - right, h: h - top - bottom };
}

/** Deo snimka (crop {x,y,w,h}) u razmeri k na (x, y). */
const shot = (img, crop, x, y, k) =>
  `<svg x="${x}" y="${y}" width="${crop.w * k}" height="${crop.h * k}" viewBox="${crop.x ?? 0} ${crop.y ?? 0} ${crop.w} ${crop.h}"><image href="${dataUri(img.buf, img.mime)}" width="${img.w}" height="${img.h}"/></svg>`;

/**
 * spec: {id, bg?, label?, title?, subtitle?, crownStyle?, cardBg?:"cream"|"white", scale?, footer?:false, pattern?,
 *        card:[{src, full?, field?, trim?, gap?}]}
 * full = preko cele sirine kartice, bez razmaka (zaglavlje forme; visak desno se odseca; svetle ivice snimka se same odsecaju);
 * field = belo polje sa ivicom oko snimka (odgovor); trim = isecanje na tekst (otpadaju prazna pozadina i ivice celija sa snimka).
 */
export function storySvg(spec) {
  const th = theme(spec.bg ?? 'navy');
  const side = 44, cardW = W - 2 * side, pad = 32, inner = cardW - 2 * pad, fieldPad = 22;
  const items = headerItems(spec, th, { W, cx: W / 2, maxW: W - 2 * 96, titleMax: 96, titleMin: 64, titleLines: 2, crownW: 120 });

  const parts = spec.card.map((c) => { const img = load(c.src); return { ...c, img, crop: c.trim ? trimmed(img) : c.full ? cleanEdges(img) : { x: 0, y: 0, w: img.w, h: img.h } }; });
  // ista razmera za sve: najsiri snimak (bez "full") popunjava unutrasnjost kartice
  const k = spec.scale ?? Math.min(...parts.filter((c) => !c.full).map((c) => (inner - (c.field ? 2 * fieldPad : 0)) / c.crop.w));

  let y = 0, prevFull = true;
  const draw = [];
  parts.forEach((c) => {
    if (c.full) {
      // cela sirina, cela visina u pikselima; 1 px preliva gore (secen ivicom kartice) da krem ispod ne proviri
      const yy = Math.round(y), hh = Math.round(c.crop.h * k), cw = Math.min(c.crop.w, cardW / k);
      draw.push((x0, y0) => `<svg x="${x0}" y="${y0 + yy - (yy ? 0 : 1)}" width="${cw * k}" height="${hh + (yy ? 0 : 1)}" viewBox="${c.crop.x} ${c.crop.y} ${cw} ${c.crop.h}" preserveAspectRatio="none"><image href="${dataUri(c.img.buf, c.img.mime)}" width="${c.img.w}" height="${c.img.h}"/></svg>`);
      y = yy + hh; prevFull = true; return;
    }
    if (prevFull) y += pad;
    prevFull = false;
    const yy = y, ih = c.crop.h * k;
    if (c.field) {
      const bh = ih + 2 * fieldPad;
      draw.push((x0, y0) => `<rect x="${x0 + pad}" y="${y0 + yy}" width="${inner}" height="${bh}" rx="8" fill="${color('white')}" stroke="${color('line')}" stroke-width="1.5"/>` + shot(c.img, c.crop, x0 + pad + fieldPad, y0 + yy + fieldPad, k));
      y += bh + (c.gap ?? 40);
    } else {
      draw.push((x0, y0) => shot(c.img, c.crop, x0 + pad, y0 + yy, k));
      y += ih + (c.gap ?? 10);
    }
  });
  const last = parts.at(-1);
  const cardH = y - (last.full ? 0 : last.gap ?? (last.field ? 40 : 10)) + pad;

  // naslov gore u sigurnoj zoni, kartica ispod, sve centrirano vertikalno; podnozje iznad polja za odgovor
  const footY = H - SAFE - 24, zoneTop = SAFE + 40, zoneBot = footY - 80, gapTitle = 64;
  const tH = stack(items, { cy: 0 }).H;
  const total = tH + gapTitle + cardH;
  if (total > zoneBot - zoneTop) console.log(`UPOZORENJE: sadrzaj je visi od sigurne zone za ${Math.round(total - (zoneBot - zoneTop))} px; skrati ili smanji "scale".`);
  const top = zoneTop + Math.max(0, (zoneBot - zoneTop - total) / 2);
  const cardY = Math.round(top + tH + gapTitle);

  const body = `<rect width="100%" height="100%" fill="${th.bg}"/>` +
    (spec.pattern === false ? '' : crownPattern(th, W, H, typeof spec.pattern === 'string' ? spec.pattern : 'wa')) +
    stack(items, { top }).svg +
    `<clipPath id="kartica"><rect x="${side}" y="${cardY}" width="${cardW}" height="${cardH}" rx="12"/></clipPath>` +
    `<g clip-path="url(#kartica)"><rect x="${side}" y="${cardY}" width="${cardW}" height="${cardH}" fill="${color(spec.cardBg ?? 'cream')}"/>` +
    draw.map((d) => d(side, cardY)).join('') + '</g>' +
    // podnozje kao na karuselu (kruna + "Routine King"), podignuto iznad Instagram polja za odgovor
    (spec.footer === false ? '' : `<g transform="translate(0 ${footY - (H - 64)})">${cornerMark(th, W, H, 0, 1, {})}</g>`);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n<title>Story: ${spec.title ?? spec.id}</title>\n${body}\n</svg>`, k };
}
