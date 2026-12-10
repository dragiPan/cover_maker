// Reels cover (9.3, 1080x1920, sigurna zona 1080x1440) i karusel (1080x1350).
// Spec je JSON; sve boje, fontovi i razmaci dolaze iz tokena. Pravila: naslov Playfair 800 do 6 reci,
// nikad zlatni tekst na krem, tekst preko fotografije samo na navy sloju 70%.
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { tokens, color, crownCentered, crownResting, crownDims, rel } from '../brand.mjs';
import { wrap, textWidth, esc, dataUri, font } from '../render.mjs';

/**
 * Kruna lezi na gornjem levom uglu prvog slova naslova i pada ka spolja (nalevo),
 * isti princip kao kruna na ivici predmeta u highlightovima.
 */
export function hangingCrown({ lineLeft, firstChar, size, baseline, w, fill, over = 0.4 }) {
  const f = font('display');
  const k = size / f.unitsPerEm;
  const bb = f.charToGlyph(firstChar).getBoundingBox();
  const on = [lineLeft + bb.x1 * k, baseline - bb.y2 * k];
  return crownResting({ on, side: 'left', s: (w * 0.72) / crownDims().w, over, gap: size * 0.03, fill });
}

const DISPLAY = tokens.fonts.display.family;

/** Tema po pozadini: koje boje sme tekst/kruna (2.3, 4.2). */
export function theme(bg) {
  if (bg === 'navy' || bg === 'navy-light') return { bg: color(bg), title: color('cream'), label: color('gold'), body: color('cream'), sub: color('gold-light'), crown: color('gold'), accent: color('gold'), muted: color('gold-light'), num: color('gold') };
  if (bg === 'cream' || bg === 'white') return { bg: color(bg), title: color('navy'), label: color('ink-soft'), body: color('navy'), sub: color('ink-soft'), crown: color('navy'), accent: color('gold'), muted: color('ink-soft'), num: color('navy') };
  throw new Error(`Pozadina "${bg}" nije dozvoljena za objave (navy, navy-light, cream, white).`);
}

/** Srpski navodnici: "tekst" -> „tekst“. */
export const quotes = (s) => String(s ?? '').replace(/"([^"]*)"/g, '„$1“');

export function lint(spec) {
  const warn = [];
  const all = JSON.stringify(spec);
  if (/[Ѐ-ӿ]/.test(all)) warn.push('Cirilica u tekstu: brend koristi samo latinicu (1).');
  const t = spec.title ?? '';
  // broje se samo reci (strelice, znakovi, brojevi sa jedinicom se ne racunaju kao posebna rec)
  if (t && t.split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w) && !/^(kg|cm|km|min|g|h)$/i.test(w)).length > tokens.titleMaxWords) warn.push(`Naslov ima vise od ${tokens.titleMaxWords} reci (9.3): "${t}"`);
  if (t && t === t.toUpperCase() && /[A-ZČĆŠŽĐ]{4}/.test(t)) warn.push('Naslov SVA VELIKA SLOVA: pravilo je recenicni oblik (5).');
  if (spec.label && spec.label.split(/\s+/).length > 3) warn.push('Oznaka iznad naslova do 3 reci (5).');
  return warn;
}

function photoLayer(spec, W, H) {
  if (!spec.photo) return '';
  const f = path.isAbsolute(spec.photo) ? spec.photo : rel(spec.photo);
  if (!existsSync(f)) throw new Error(`Fotografija ne postoji: ${f}`);
  const mime = /\.png$/i.test(f) ? 'image/png' : 'image/jpeg';
  const [fx, fy] = spec.photoFocus ?? ['Mid', 'Mid']; // Min | Mid | Max
  return `<image href="${dataUri(readFileSync(f), mime)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="x${fx}Y${fy} slice"/>`;
}

/** Tekst u redovima; vraca {svg, h}. */
export function textBlock(str, { x, y, size, maxW, fill, kind = 'display', weight = 500, lh = 1.15, anchor = 'middle', caps = false, ls = 0, maxLines = 99, balance = kind === 'display' }) {
  const s = caps ? str.toUpperCase() : str;
  const wo = { kind, weight, letterSpacing: ls };
  let lines = wrap(s, size, maxW, wo);
  if (balance && lines.length > 1) {
    let lo = maxW * 0.4, hi = maxW;
    for (let k = 0; k < 14; k++) { const mid = (lo + hi) / 2; if (wrap(s, size, mid, wo).length > lines.length) lo = mid; else hi = mid; }
    lines = wrap(s, size, hi, wo);
  }
  if (lines.length > maxLines) return null;
  const fam = kind === 'display' ? DISPLAY : 'Inter';
  const w = kind === 'display' ? 800 : weight;
  const lsAttr = ls ? ` letter-spacing="${(ls * size).toFixed(2)}"` : '';
  // strelica u Playfair-u izgleda ukrasno: crta se fontom Inter
  const fix = (l) => (kind === 'display' ? esc(l).replace(/→/g, '<tspan font-family="Inter" font-weight="400">→</tspan>') : esc(l));
  const svg = lines.map((l, i) => `<text x="${x}" y="${(y + size * 0.8 + i * size * lh).toFixed(1)}" font-family="${fam}" font-weight="${w}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${lsAttr}>${fix(l)}</text>`).join('\n');
  return { svg, h: lines.length * size * lh, lines };
}

/** Naslov sa automatskom velicinom: najveca velicina koja staje u maxLines redova. */
export function fitTitle(str, o) {
  for (let size = o.max; size >= o.min; size -= 2) {
    const b = textBlock(str, { ...o, size, maxLines: o.maxLines });
    if (b) return { ...b, size };
  }
  return { ...textBlock(str, { ...o, size: o.min }), size: o.min };
}

/** Vertikalni stek elemenata, centriran oko cy ili poravnat od top. */
export function stack(items, { cy, top }) {
  const H = items.reduce((a, it) => a + it.h + (it.gapAfter ?? 0), 0);
  let y = top ?? cy - H / 2;
  const out = [];
  for (const it of items) { out.push(it.draw(y)); y += it.h + (it.gapAfter ?? 0); }
  return { svg: out.join('\n'), top: top ?? cy - H / 2, H };
}

export function headerItems(spec, th, { W, cx, maxW, titleMax, titleMin, titleLines, crownW, align = 'middle' }) {
  const items = [];
  const xText = align === 'middle' ? cx : (W - maxW) / 2;
  const hang = spec.crown !== false && spec.title && (spec.crownStyle ?? 'hang') === 'hang';
  if (spec.crown !== false && !hang) {
    const h = crownW * crownDims().ratio;
    items.push({ h, gapAfter: Math.round(crownW * 0.5), draw: (y) => crownCentered({ cx: align === 'middle' ? cx : xText + crownW / 2, cy: y + h / 2, w: crownW, fill: th.crown }) });
  }
  if (spec.label) {
    const b = textBlock(spec.label, { x: xText, y: 0, size: 30, maxW, fill: th.label, kind: 'body', weight: 500, caps: true, ls: 0.08, anchor: align });
    items.push({ h: b.h, gapAfter: 28, draw: (y) => textBlock(spec.label, { x: xText, y, size: 30, maxW, fill: th.label, kind: 'body', weight: 500, caps: true, ls: 0.08, anchor: align }).svg });
  }
  if (spec.title) {
    const t = quotes(spec.title);
    const o = { x: xText, y: 0, maxW, fill: th.title, max: titleMax, min: titleMin, maxLines: titleLines, lh: 1.12, anchor: align };
    const f = fitTitle(t, o);
    const cw = crownW * 0.9, space = hang ? cw * 0.72 * crownDims().ratio * 0.95 : 0;
    items.push({
      h: f.h + space, gapAfter: spec.subtitle ? 36 : 0,
      draw: (y) => {
        const b = fitTitle(t, { ...o, y: y + space });
        if (!hang) return b.svg;
        // crownWord: kruna visi na prvom slovu te reci (umesto na prvom slovu naslova)
        let li = 0, pre = '';
        if (spec.crownWord) {
          li = b.lines.findIndex((l) => l.split(' ').includes(spec.crownWord));
          if (li < 0) throw new Error(`crownWord "${spec.crownWord}" nije rec u naslovu "${t}"`);
          const ws = b.lines[li].split(' ');
          pre = ws.slice(0, ws.indexOf(spec.crownWord)).map((w) => w + ' ').join('');
        }
        // crownGap: dodatni razmak ispred te reci (deo velicine slova), da kruna ne bude preblizu prethodnoj reci
        const gap = pre ? (spec.crownGap ?? 0.25) * b.size : 0;
        let svg = b.svg;
        if (gap) {
          const all = svg.split('\n'), before = esc(pre.trimEnd());
          all[li] = all[li].replace(`>${esc(b.lines[li])}<`, `>${before}<tspan dx="${gap.toFixed(1)}"> ${esc(spec.crownWord)}</tspan>${esc(b.lines[li].slice(pre.length + spec.crownWord.length))}<`);
          svg = all.join('\n');
        }
        const l0 = b.lines[li], lw = textWidth(l0, b.size) + gap;
        const left = (align === 'middle' ? xText - lw / 2 : xText) + (pre ? textWidth(pre, b.size) + gap : 0);
        const ch = [...(spec.crownWord ?? l0)][0];
        return svg + hangingCrown({ lineLeft: left, firstChar: ch, size: b.size, baseline: y + space + b.size * 0.8 + li * b.size * 1.12, w: cw, fill: th.crown, over: spec.crownOver ?? 0.4 });
      },
    });
  }
  if (spec.subtitle) {
    const s = quotes(spec.subtitle);
    const o = { x: xText, y: 0, size: 40, maxW, fill: th.sub, kind: 'body', weight: 400, lh: 1.45, anchor: align };
    items.push({ h: textBlock(s, o).h, draw: (y) => textBlock(s, { ...o, y }).svg });
  }
  return items;
}

const doc = (W, H, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n<title>${esc(title)}</title>\n${body}\n</svg>`;

// ---------------------------------------------------------------- Reels cover
export function reelsSvg(spec) {
  const { w: W, h: H } = tokens.formats.reels;
  const safe = tokens.formats.reels.safe;
  const th = theme(spec.photo ? 'navy' : spec.bg ?? 'navy');
  const cx = W / 2, maxW = W - 2 * 96;
  const items = headerItems(spec, th, { W, cx, maxW, titleMax: 120, titleMin: 72, titleLines: 3, crownW: 132 });
  if (spec.handle !== false) {
    items[items.length - 1].gapAfter = 56;
    items.push({ h: 32, draw: (y) => textBlock(tokens.handle, { x: cx, y, size: 32, maxW, fill: th.muted, kind: 'body', weight: 500 }).svg });
  }
  const safeTop = (H - safe.h) / 2, safeBot = safeTop + safe.h;
  let body = '';
  if (spec.photo) {
    // tekst ide na navy sloj 70% (7); sloj pokriva tekst sa sigurnosnim razmakom
    const pos = spec.textPosition ?? 'bottom'; // bottom | center | top
    const st0 = stack(items, { cy: 0 });
    const pad = 72, bandH = st0.H + pad * 2;
    const bandTop = pos === 'top' ? safeTop : pos === 'center' ? H / 2 - bandH / 2 : safeBot - bandH;
    const st = stack(items, { top: bandTop + pad });
    const full = spec.overlay === 'full';
    body = photoLayer(spec, W, H) +
      `\n<rect x="0" y="${full ? 0 : bandTop}" width="${W}" height="${full ? H : bandH}" fill="${color('navy')}" fill-opacity="${tokens.photoOverlay.opacity}"/>\n` + st.svg;
  } else if (spec.images) {
    // naslov gore u sigurnoj zoni, ispod panel sa slikom (npr. kadar iz klipa), pozadina sa krunama kao karusel
    const st = stack(items, { top: safeTop + (spec.top ?? 40) });
    const iy = st.top + st.H + 56;
    body = `<rect width="100%" height="100%" fill="${th.bg}"/>` + (spec.pattern === false ? '' : crownPattern(th, W, H, typeof spec.pattern === 'string' ? spec.pattern : 'wa')) +
      st.svg + imagesRow(spec.images, th, { x: 72, y: iy, w: W - 144, h: safeBot - iy });
  } else {
    const st = stack(items, { cy: H / 2 + (spec.offsetY ?? 0) });
    body = `<rect width="100%" height="100%" fill="${th.bg}"/>\n${st.svg}`;
  }
  return doc(W, H, `Reels: ${spec.title ?? spec.id}`, body);
}

// ---------------------------------------------------------------- Karusel

/** Dimenzije PNG-a iz zaglavlja (IHDR). Slike u karuselu su PNG (isecci, snimci ekrana). */
function pngSize(buf) { return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }; }
/** Dimenzije JPG/PNG (JPG: SOF segment). */
export function imgSize(buf) {
  if (buf[0] === 0x89) return pngSize(buf);
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const mk = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (mk >= 0xc0 && mk <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mk)) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
    i += 2 + len;
  }
  return { w: 3, h: 4 };
}

/**
 * Red panela sa slikama unutar slajda: [{src?, label?, fit?: "bottom"|"contain", placeholder?}].
 * bottom = isecak osobe poravnat na dno panela (rez tela pada na ivicu panela); contain = snimak ekrana sa marginom.
 * Bez src => placeholder (isprekidan okvir sa opisom sta nedostaje).
 */
const f0 = (m) => m.src && (path.isAbsolute(m.src) ? m.src : rel(m.src));

function imagesRow(images, th, { x, y, w, h, gap = 24 }) {
  const n = images.length, hasLabels = images.some((m) => m.label);
  const labH = hasLabels ? 72 : 0, pw0 = (w - gap * (n - 1)) / n, ph = h - labH;
  const onDark = th.bg === color('navy') || th.bg === color('navy-light');
  const panel = onDark ? color('navy-light') : color('white');
  let out = '';
  images.forEach((m, i) => {
    const slot = x + i * (pw0 + gap), id = `ph${Math.random().toString(36).slice(2, 8)}`;
    // fotografija (cover) dobija uspravan panel po obliku slike (aspect = sirina/visina), centriran u svom delu
    // fotografija: panel ima tacan oblik slike (vidi se cela, bez secenja); aspect u specu je izuzetak
    let aspect = m.aspect;
    if (!aspect && f0(m) && existsSync(f0(m))) { const s = imgSize(readFileSync(f0(m))); aspect = s.w / s.h; }
    const pw = (m.fit ?? 'cover') === 'cover' ? Math.min(pw0, ph * (aspect ?? 0.78)) : pw0;
    const px = slot + (pw0 - pw) / 2;
    const f = m.src && (path.isAbsolute(m.src) ? m.src : rel(m.src));
    if (f && existsSync(f)) {
      const buf = readFileSync(f), mime = /\.png$/i.test(f) ? 'image/png' : 'image/jpeg';
      out += `<clipPath id="${id}"><rect x="${px}" y="${y}" width="${pw}" height="${ph}" rx="12"/></clipPath>`;
      out += `<rect x="${px}" y="${y}" width="${pw}" height="${ph}" rx="12" fill="${panel}"${onDark ? '' : ` stroke="${color('line')}" stroke-width="1"`}/>`;
      const fit = m.fit ?? 'cover';
      if (fit === 'cover') {
        // originalna fotografija sa svojom pozadinom popunjava panel; fokus po visini (Min = gore)
        out += `<image href="${dataUri(buf, mime)}" x="${px}" y="${y}" width="${pw}" height="${ph}" preserveAspectRatio="xMidY${m.focus ?? 'Min'} slice" clip-path="url(#${id})"/>`;
      } else if (fit === 'contain') {
        const pad = 14;
        out += `<image href="${dataUri(buf, mime)}" x="${px + pad}" y="${y + pad}" width="${pw - 2 * pad}" height="${ph - 2 * pad}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${id})"/>`;
      } else {
        const s = pngSize(buf), k = Math.min(pw / s.w, (ph - 28) / s.h);
        const iw = s.w * k, ih = s.h * k;
        out += `<image href="${dataUri(buf, mime)}" x="${px + (pw - iw) / 2}" y="${y + ph - ih * 0.97}" width="${iw}" height="${ih}" clip-path="url(#${id})"/>`;
      }
    } else {
      out += `<rect x="${px}" y="${y}" width="${pw}" height="${ph}" rx="12" fill="none" stroke="${th.muted}" stroke-width="2" stroke-dasharray="10 8"/>`;
      const lines = wrap(`NEDOSTAJE: ${m.placeholder ?? m.src ?? 'slika'}`, 26, pw - 48, { kind: 'body', weight: 500 });
      lines.forEach((l, j) => { out += `<text x="${px + pw / 2}" y="${y + ph / 2 + (j - (lines.length - 1) / 2) * 34}" font-family="Inter" font-weight="500" font-size="26" fill="${th.muted}" text-anchor="middle">${esc(l)}</text>`; });
    }
    if (m.label) out += `<text x="${px + pw / 2}" y="${y + ph + 56}" font-family="${DISPLAY}" font-weight="800" font-size="44" fill="${th.title}" text-anchor="middle">${esc(m.label)}</text>`;
  });
  return out;
}

export function cornerMark(th, W, H, i, n, spec) {
  const m = 64, y = H - m;
  if (spec.footer === 'handle') { // stari raspored: kruna levo, broj slajda, @coach_dragi desno
    const crown = crownCentered({ cx: m + 26, cy: y - 17, w: 52, fill: th.crown });
    const handle = `<text x="${W - m}" y="${y - 6}" font-family="Inter" font-weight="500" font-size="26" fill="${th.muted}" text-anchor="end">${tokens.handle}</text>`;
    const num = spec.numbers === false ? '' : `<text x="${W / 2}" y="${y - 6}" font-family="Inter" font-weight="500" font-size="24" fill="${th.muted}" text-anchor="middle">${i + 1} / ${n}</text>`;
    return crown + handle + num;
  }
  // podrazumevano: mala ravna kruna + "Routine King" (Playfair 800), centrirano, isto na svim slajdovima
  const size = 30, cw = 34, gap = 14, name = 'Routine King';
  const tw = textWidth(name, size), x0 = W / 2 - (cw + gap + tw) / 2;
  return crownCentered({ cx: x0 + cw / 2, cy: y - 11, w: cw, fill: th.crown }) +
    `<text x="${x0 + cw + gap}" y="${y}" font-family="${DISPLAY}" font-weight="800" font-size="${size}" fill="${th.title}">${name}</text>`;
}

/** Pozadina sa ponovljenom krunom (kao WhatsApp pozadina): jedva vidljiva, redovi pomereni naizmenicno. */
export function crownPattern(th, W, H, style = 'wa') {
  const onDark = th.bg === color('navy') || th.bg === color('navy-light');
  let out = '';
  if (style === 'fine') {
    // fina: sitne krune (30 px), gusto, 5% providnosti; manje se mesa sa tekstom
    const fill = onDark ? color('cream') : color('navy'), step = 150;
    out = '<g fill-opacity="0.05">';
    for (let r = 0, y = step / 2; y < H + step; r++, y += step * 0.87)
      for (let x = (r % 2 ? step / 2 : 0) + step / 4; x < W + step; x += step) out += crownCentered({ cx: x, cy: y, w: 30, fill });
  } else {
    // wa: kao vlasnikove WhatsApp pozadine (assets/wa-pozadina-*.png): kruna 64 px, 230 x 190 px, naizmenicni redovi
    const fill = onDark ? color('navy-light') : color('line'), dx = 230, dy = 190;
    out = `<g fill-opacity="${onDark ? 0.6 : 0.37}">`;
    for (let r = 0, y = 101; y < H + dy; r++, y += dy)
      for (let x = (r % 2 ? dx / 2 : 0) + 82 - dx; x < W + dx; x += dx) out += crownCentered({ cx: x, cy: y, w: 64, fill });
  }
  return out + '</g>';
}

function slideSvg(slide, i, n, spec) {
  const { w: W, h: H } = tokens.formats.carousel;
  const base = spec.bg ?? 'navy', other = base === 'navy' ? 'cream' : 'navy';
  const bgName = slide.bg ?? (spec.alternate && i % 2 ? other : base);
  const th = theme(slide.photo ? 'navy' : bgName);
  const cx = W / 2, side = 96, maxW = W - 2 * side;
  const kind = slide.kind ?? (i === 0 ? 'cover' : 'text');
  let body = `<rect width="100%" height="100%" fill="${th.bg}"/>` + (spec.pattern === false ? '' : crownPattern(th, W, H, typeof spec.pattern === 'string' ? spec.pattern : 'wa'));
  const footerZone = 140;

  if (kind === 'cover' || kind === 'end') {
    const items = headerItems({ crown: slide.crown ?? true, ...slide }, th, { W, cx, maxW, titleMax: slide.titleMax ?? 112, titleMin: 64, titleLines: 3, crownW: slide.crownW ?? 120 });
    if (slide.cta) { // dugme (8): na tamnom zlatno sa navy tekstom, na svetlom navy sa krem tekstom; radius 8
      const size = 40, bw = textWidth(slide.cta, size, { kind: 'body', weight: 500 }) + 2 * 56, bh = 104;
      const dark = th.bg === color('navy') || th.bg === color('navy-light');
      items[items.length - 1].gapAfter = 64;
      items.push({ h: bh, draw: (y) => `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${dark ? color('gold') : color('navy')}"/>` +
        `<text x="${cx}" y="${y + bh / 2 + size * 0.36}" font-family="Inter" font-weight="500" font-size="${size}" fill="${dark ? color('navy') : color('cream')}" text-anchor="middle">${esc(quotes(slide.cta))}</text>` });
    }
    if (slide.photo) {
      const st0 = stack(items, { cy: 0 }), pad = 64, bandH = st0.H + pad * 2;
      const bandTop = H - footerZone - bandH - 24;
      body = photoLayer(slide, W, H) + `<rect x="0" y="${bandTop}" width="${W}" height="${H - bandTop}" fill="${color('navy')}" fill-opacity="${tokens.photoOverlay.opacity}"/>` + stack(items, { top: bandTop + pad }).svg;
    } else if (slide.images) {
      const st = stack(items, { top: slide.top ?? 120 });
      const iy = st.top + st.H + 56;
      body += st.svg + imagesRow(slide.images, th, { x: 72, y: iy, w: W - 144, h: H - footerZone - iy - 10 });
    } else body += stack(items, { cy: (H - footerZone) / 2 + 30 }).svg;
  } else {
    // sadrzajni slajd: oznaka, naslov, kratka zlatna linija, tekst ili lista (levo poravnato)
    const x = side;
    const items = [];
    if (slide.label) items.push({ h: 30 * 1.15, gapAfter: 24, draw: (y) => textBlock(slide.label, { x, y, size: 30, maxW, fill: th.label, kind: 'body', weight: 500, caps: true, ls: 0.08, anchor: 'start' }).svg });
    if (slide.title) {
      const t = quotes(slide.title);
      const o = { x, y: 0, maxW, fill: th.title, max: 80, min: 52, maxLines: 3, lh: 1.15, anchor: 'start' };
      items.push({ h: fitTitle(t, o).h, gapAfter: 40, draw: (y) => fitTitle(t, { ...o, y }).svg });
    }
    const size = slide.textSize ?? 40;
    if (slide.text) {
      const s = quotes(slide.text);
      const o = { x, y: 0, size, maxW, fill: th.body, kind: 'body', weight: 400, lh: 1.5, anchor: 'start' };
      items.push({ h: textBlock(s, o).h, gapAfter: slide.items ? 36 : 0, draw: (y) => textBlock(s, { ...o, y }).svg });
    }
    (slide.items ?? []).forEach((it, k) => {
      const s = quotes(it);
      const numW = 64;
      const o = { x: x + numW, y: 0, size, maxW: maxW - numW, fill: th.body, kind: 'body', weight: 400, lh: 1.45, anchor: 'start' };
      const h = textBlock(s, o).h;
      items.push({
        h, gapAfter: 28,
        draw: (y) => `<text x="${x}" y="${y + size * 0.8}" font-family="${DISPLAY}" font-weight="800" font-size="${size}" fill="${th.num}">${k + 1}</text>` + textBlock(s, { ...o, y }).svg,
      });
    });
    if (slide.images) {
      const st = stack(items, { top: slide.top ?? 120 });
      const iy = st.top + st.H + 48;
      body += st.svg + imagesRow(slide.images, th, { x: side, y: iy, w: maxW, h: H - footerZone - iy - 10 });
    } else body += (slide.top != null ? stack(items, { top: slide.top }) : stack(items, { cy: (H - footerZone) / 2 + 20 })).svg;
  }
  return doc(W, H, `Karusel ${i + 1}/${n}: ${slide.title ?? ''}`, body + '\n' + cornerMark(th, W, H, i, n, spec));
}

export function carouselSvgs(spec) {
  return spec.slides.map((s, i) => slideSvg(s, i, spec.slides.length, spec));
}
