// Split-screen karusel (comparison format, Marketing Call): 1080x1350, podela preko celog ekrana.
// Levo = klasican pristup (belo, navy stick figura BEZ krune), desno = rutina (navy, zlatna stick figura SA krunom), obe polovine sa WA krunama.
// Naslov bez pozadine lebdi preko podele: krem slova sa crnom radijalnom senkom (vlasnik, 3. 12. 2026); isto podnozje.
// Dan je krupan (Playfair 800), recenica ispod manja. Podnozje (cornerMark) u istom stilu.
// Scene: stick figure i puni rekviziti iz lib/stick.mjs + pune Tabler ikonice (tabler-filled:*).
// Slajd bez left/right se renderuje kao obican karusel slajd (cover/text/end) iz social.mjs.
import { tokens, color, crownDims } from '../brand.mjs';
import { textWidth, esc } from '../render.mjs';
import { artUnits } from './highlight.mjs';
import { stickFigure, stickProp } from '../stick.mjs';
import { theme, headerItems, stack, cornerMark, crownPattern, textBlock, quotes, hangingCrown } from './social.mjs';

const { w: W, h: H } = tokens.formats.carousel;
const HALF = W / 2, DISPLAY = tokens.fonts.display.family;
const K = 17, SW_ = 28, SH_ = 24; // scena 28 x 24 jedinica, 17 px po jedinici (476 x 408 px)
// naslov i podnozje: krem slova sa crnom radijalnom (bez pomeraja) intenzivnom senkom, preko obe polovine (vlasnik, 3. 12. 2026)
// region filtera je celo platno (userSpaceOnUse), da se senka malih elemenata (podnozje) ne sece nego postepeno nestaje
const GLOW = `<filter id="glow" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><feMorphology in="SourceAlpha" operator="dilate" radius="8" result="d"/>` +
  '<feGaussianBlur in="d" stdDeviation="20" result="b"/><feComponentTransfer in="b" result="s"><feFuncA type="linear" slope="1.7"/></feComponentTransfer>' +
  '<feMerge><feMergeNode in="s"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
// rekviziti u drugoj boji od figure: na belom zlatni (dekor, ne tekst), na navy krem
const ACCENT = { white: 'gold', cream: 'gold', navy: 'cream', 'navy-light': 'cream' };

/** "rutina" (i oblici reci) se uvek istice: Playfair 800 unutar teksta (Inter nema bold; vlasnik, 3. 12. 2026). */
export const emphRutina = (svg) => svg.replace(/>([^<>]+)</g, (m, t) => '>' + t.replace(/(rutin\p{L}*)/giu, `<tspan font-family="${DISPLAY}" font-weight="800">$1</tspan>`) + '<');

/** Slojevi scene: {stick:{...}} (crown se dodaje sam na strani rutine), {prop:"sofa"|"table"|"ground"}, ostalo kao u highlightu. */
const sceneLayers = (layers, th, crown) => layers.map((l) => {
  if (l.stick) return { raw: stickFigure({ ...l.stick, crown: crown && l.stick.crown !== false }, th.crown, th.bg, th.accent) };
  if (l.prop) return { raw: stickProp(l, th.accent, th.bg) };
  if (l.icon) return { raw: artUnits({ id: 'split-icon', layers: [l] }, th.accent, th.bg) }; // predmet u boji rekvizita
  return l;
});

/** Nedelja: 7 znakova (P U S C P S N): 1 = trening, 0 = slobodno, x = planiran pa propusten, - = jos nije doslo. */
function week(str, th, { cx, y }) {
  const days = ['P', 'U', 'S', 'Č', 'P', 'S', 'N'];
  const sq = 52, gap = 10, x0 = cx - (7 * sq + 6 * gap) / 2;
  return [...str].map((c, i) => {
    const x = x0 + i * (sq + gap);
    let o = c === '1'
      ? `<rect x="${x}" y="${y}" width="${sq}" height="${sq}" rx="8" fill="${th.crown}"/>`
      : `<rect x="${x + 1.5}" y="${y + 1.5}" width="${sq - 3}" height="${sq - 3}" rx="7" fill="${th.bg}" stroke="${th.crown}" stroke-width="3"${c === '-' ? ' stroke-opacity="0.3"' : ''}/>`;
    if (c === '1') o += `<path d="M${x + 14} ${y + 27}L${x + 22} ${y + 35}L${x + 38} ${y + 17}" fill="none" stroke="${th.bg}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; // uradjeno
    if (c === 'x') { const p = 16; o += `<path d="M${x + p} ${y + p}L${x + sq - p} ${y + sq - p}M${x + sq - p} ${y + p}L${x + p} ${y + sq - p}" stroke="${th.crown}" stroke-width="3.5" stroke-linecap="round"/>`; }
    return o + `<text x="${x + sq / 2}" y="${y + sq + 34}" font-family="Inter" font-weight="500" font-size="26" fill="${th.sub}" text-anchor="middle">${days[i]}</text>`;
  }).join('');
}

function half(side, th, x0, { top, bottom }, crown) {
  const cx = x0 + HALF / 2, maxW = HALF - 2 * 48;
  let out = '';
  // oznaka strane (npr. "5x nedeljno"): Inter 500, velika slova, 0.08em, u okviru radiusa 8 px
  if (side.tag) {
    const size = 28, ls = 0.08, t = side.tag.toUpperCase();
    const tw = textWidth(t, size, { kind: 'body', weight: 500, letterSpacing: ls }) + 48;
    out += `<rect x="${cx - tw / 2}" y="${top}" width="${tw}" height="58" rx="8" fill="${th.bg}" stroke="${th.crown}" stroke-width="2"/>`;
    out += `<text x="${cx}" y="${top + 39}" font-family="Inter" font-weight="500" font-size="${size}" letter-spacing="${(ls * size).toFixed(2)}" fill="${th.crown}" text-anchor="middle">${esc(t)}</text>`;
  }
  // scena + do 3 reda teksta centrirani izmedju oznake i dna (ili kalendara); iste pozicije na obe polovine
  // scene:false = slajd bez figura (poziv publici): samo tekst, krupniji, centriran
  const noScene = side.scene === false;
  const size = noScene ? 38 : 34, lh = 1.35, sceneH = noScene ? 0 : SH_ * K, weekH = side.week ? 100 : 0;
  const o = { x: cx, size, maxW, kind: 'body', lh };
  const textH = noScene ? [side.text, side.sub].filter(Boolean).reduce((a, t) => a + textBlock(quotes(t), { ...o, y: 0 }).h, 0) : 3 * size * lh + (side.result ? 40 : 0);
  const areaTop = top + 58 + 20, areaBot = bottom - weekH - 20;
  const sceneTop = Math.round((areaTop + areaBot - (sceneH + (noScene ? 0 : 24) + textH)) / 2);
  if (!noScene) {
    const art = artUnits({ id: 'split', layers: sceneLayers(side.scene ?? [{ stick: { pose: 'stand' } }], th, crown) }, th.crown, th.bg);
    out += `<g transform="translate(${cx - (SW_ / 2) * K} ${sceneTop}) scale(${K})">${art}</g>`;
  }
  // tekst ispod scene: glavni red (text, Inter 400) + naglasak (sub, Inter 500; gold-light na navy)
  let y = sceneTop + sceneH + (noScene ? 0 : 24);
  if (side.text) { const b = textBlock(quotes(side.text), { ...o, y, fill: th.body, weight: 400 }); out += b.svg; y += b.h; }
  if (side.sub) { const b = textBlock(quotes(side.sub), { ...o, y, fill: crown ? th.sub : th.body, weight: 500 }); out += b.svg; y += b.h; }
  // rezultat (npr. USPEŠNO / NEUSPEŠNO): Playfair 800, velika slova po zahtevu vlasnika
  if (side.result) out += `<text x="${cx}" y="${y + 58}" font-family="${DISPLAY}" font-weight="800" font-size="54" letter-spacing="2" fill="${th.crown}" text-anchor="middle">${esc(side.result)}</text>`;
  if (side.week) out += week(side.week, th, { cx, y: bottom - 100 });
  return out;
}

/**
 * Naslov kao tipografski blok (vlasnik, 3. 12. 2026: "fensi", moderno, sve VELIKA slova, isti font): svaki red je
 * Playfair 800 velikim slovima, a velicina se bira tako da svi redovi budu iste sirine (justified stack).
 * Kratak red koji bi bio prevelik dobija razmak izmedju slova umesto vece velicine. *rec* = zlatni red/rec.
 * lines: [{text, max}] ; Wt = sirina bloka (ako null, sirina prvog reda). Vraca {svg, H, first}.
 */
function capsStack(lines, { cx, top, maxW, Wt = null, fill, accent }) {
  const CAP = 0.708, GAP = 0.27; // visina velikih slova (em); razmak = mesto za kvacicu/akcenat (Š, Č, Ć)
  const L = lines.map((l) => {
    const raw = l.text.toUpperCase(), acc = /^\*.*\*$/.test(raw), text = raw.replace(/^\*|\*$/g, '');
    return { text, acc, w1: textWidth(text, 1), n: [...text].length, max: l.max };
  });
  const width = Wt ?? Math.min(maxW, L[0].w1 * L[0].max);
  let y = top, svg = '', first = null;
  L.forEach((l, i) => {
    let size = Math.min(l.max, width / l.w1), ls = 0;
    if (size < width / l.w1 && l.n > 1) ls = Math.min(0.22, (width - l.w1 * size) / (size * (l.n - 1)));
    const w = l.w1 * size + ls * size * (l.n - 1), x = cx - w / 2;
    if (i > 0) y += size * GAP;
    const base = y + size * CAP;
    svg += `<text x="${x.toFixed(1)}" y="${base.toFixed(1)}" font-family="${DISPLAY}" font-weight="800" font-size="${size.toFixed(1)}"${ls ? ` letter-spacing="${(ls * size).toFixed(2)}"` : ''} fill="${l.acc ? accent : fill}">${esc(l.text)}</text>`;
    if (!first) first = { left: x, size, baseline: base, ch: [...l.text][0] };
    y = base;
  });
  return { svg, H: y - top, first, width };
}
const titleLines = (s) => quotes(s).split('\n').map((t) => t.trim()).filter(Boolean);

/**
 * Uvodni slajd u editorijalnom (svajcarskom) stilu po vlasnikovom uzoru (assets/685d794d...jpg): tanke linije,
 * reci razlicitih velicina smaknute levo/desno, krupan podnaslov. slide.typo = redovi:
 *   {text, size, align: 0 (levo) .. 1 (desno), gold?}, {rule:true}, {note} (Inter 500, levo).
 * Bez typo: zavrsni slajd u klasicnom stilu (naslov Playfair 800 centriran, kruna visi na prvom slovu, podnaslov, dugme).
 */
function titleSlide(slide, i, n, spec) {
  const th = theme(slide.bg ?? 'navy'), cx = W / 2;
  const pattern = spec.pattern === false ? null : typeof spec.pattern === 'string' ? spec.pattern : 'wa';
  let body = `<rect width="100%" height="100%" fill="${th.bg}"/>` + (pattern ? crownPattern(th, W, H, pattern) : '');
  const sub = slide.subtitleSize ?? 54;
  if (slide.typo) {
    const x0 = 72, maxW = W - 2 * x0, CAP = 0.708;
    const layout = (top) => {
      let y = top, svg = '', prev = null;
      for (const r of slide.typo) {
        if (r.rule) { y += prev === 'text' ? 44 : prev ? 28 : 0; svg += `<rect x="${x0}" y="${y}" width="${maxW}" height="3" fill="${th.title}" fill-opacity="0.85"/>`; y += 3; prev = 'rule'; continue; }
        if (r.note) {
          y += r.gap ?? 56;
          const b = textBlock(quotes(r.note), { x: cx, y, size: r.size ?? sub, maxW, fill: color('gold'), kind: 'body', weight: 500, lh: 1.3, anchor: 'middle', balance: false });
          svg += b.svg; y += b.h - (r.size ?? sub) * 0.3; prev = 'note'; continue;
        }
        const t = r.text.toUpperCase(), w = textWidth(t, r.size), x = x0 + (r.align ?? 0) * (maxW - w);
        y += prev === 'rule' ? 40 + r.size * 0.24 + (r.crown ? 44 : 0) : prev === 'text' ? r.size * 0.2 + (r.gap ?? 0) : r.size * 0.24;
        const base = y + r.size * CAP;
        svg += `<text x="${x.toFixed(1)}" y="${base.toFixed(1)}" font-family="${DISPLAY}" font-weight="800" font-size="${r.size}" fill="${r.gold ? th.crown : th.title}">${esc(t)}</text>`;
        if (r.crown) svg += hangingCrown({ lineLeft: x, firstChar: [...t][0], size: r.size, baseline: base, w: 96, fill: th.crown });
        y = base; prev = 'text';
      }
      return { svg, H: y - top };
    };
    const h = layout(0).H;
    body += layout(Math.round((H - 130 - h) / 2 + 10)).svg;
  } else {
    const maxW = W - 2 * 96;
    const isBox = (l) => /^\*.*\*$/.test(l);
    const tl = titleLines(slide.title), boxed = tl.some(isBox);
    const items = boxed ? [] : headerItems({ crown: true, title: slide.title }, th, { W, cx, maxW, titleMax: slide.titleMax ?? 112, titleMin: 64, titleLines: 3, crownW: 120 });
    if (boxed) { // red u *...* je zlatnim slovima (boja dugmeta); kruna visi na prvom slovu prvog reda
      const pad = 40, txt = tl.map((l) => l.replace(/^\*|\*$/g, '')), box = tl.map(isBox);
      const size = Math.min(slide.titleMax ?? 112, ...txt.map((t) => maxW / textWidth(t, 1)));
      const crownH = 120 * 0.9 * 0.72 * crownDims().ratio * 0.95, lineH = size * 1.2, cl = Math.max(0, box.indexOf(true)); // kruna visi na zlatnom redu (vlasnik)
      items.push({ h: crownH + txt.length * lineH + 20, draw: (y0) => txt.map((t, k) => {
        const y = y0 + k * lineH + (k >= cl ? crownH * (cl ? 0.75 : 1) : 0) + (k ? 20 : 0), w = textWidth(t, size), base = y + size * 0.8;
        let o = false ? `<rect x="${cx - w / 2 - pad}" y="${y - size * 0.08}" width="${w + 2 * pad}" height="${size * 1.2}" rx="8" fill="${color('gold')}"/>` : '';
        o += `<text x="${cx}" y="${base}" font-family="${DISPLAY}" font-weight="800" font-size="${size}" fill="${box[k] ? color('gold') : th.title}" text-anchor="middle">${esc(t)}</text>`;
        if (k === cl) o += hangingCrown({ lineLeft: cx - w / 2, firstChar: [...t][0], size, baseline: base, w: 120 * 0.9, fill: th.crown });
        return o;
      }).join('') });
    }
    if (slide.subtitle) {
      const so = { x: cx, y: 0, size: sub, maxW, fill: th.sub, kind: 'body', weight: 500, lh: 1.3, balance: true };
      items[items.length - 1].gapAfter = 48;
      items.push({ h: textBlock(quotes(slide.subtitle), so).h, draw: (y) => textBlock(quotes(slide.subtitle), { ...so, y }).svg });
    }
    if (slide.cta) {
      // dugme: rucni prelom (\n) u vise redova (dugacak poziv ne sme do ivica)
      const size = 44, lh = 1.3, cl = quotes(slide.cta).split('\n'), bh = 116 + (cl.length - 1) * size * lh;
      const bw = Math.max(...cl.map((l) => textWidth(l, size, { kind: 'body', weight: 500 }))) + 2 * 60;
      items[items.length - 1].gapAfter = 72;
      items.push({ h: bh, draw: (y) => `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="${color('gold')}"/>` +
        cl.map((l, k) => `<text x="${cx}" y="${y + bh / 2 + size * 0.36 + (k - (cl.length - 1) / 2) * size * lh}" font-family="Inter" font-weight="500" font-size="${size}" fill="${color('navy')}" text-anchor="middle">${esc(l)}</text>`).join('') });
    }
    body += stack(items, { cy: slide.footer === false ? H / 2 : (H - 140) / 2 + 30 }).svg;
  }
  if (slide.footer !== false) body += cornerMark(th, W, H, i, n, spec);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<title>Split ${i + 1}/${n}: ${esc(slide.title ?? '')}</title>
${body}
</svg>`;
}

/** Naslov/podnozje preko obe polovine: krem sa crnom radijalnom senkom. */
const glowInk = (svg) => `<g filter="url(#glow)">${svg.replaceAll('#INK#', color('cream'))}</g>`;

function splitSlide(slide, i, n, spec) {
  const L = theme(spec.left ?? 'white'), R = theme(spec.right ?? 'navy');
  L.accent = color(ACCENT[spec.left ?? 'white']); R.accent = color(ACCENT[spec.right ?? 'navy']);
  const INK = { bg: 'none', title: '#INK#', crown: '#INK#', label: '#INK#', sub: '#INK#', muted: '#INK#' };
  const pattern = spec.pattern === false ? null : typeof spec.pattern === 'string' ? spec.pattern : 'wa';
  const area = (id, th, x) => `<clipPath id="${id}"><rect x="${x}" y="0" width="${HALF}" height="${H}"/></clipPath><rect x="${x}" y="0" width="${HALF}" height="${H}" fill="${th.bg}"/>` +
    (pattern ? `<g clip-path="url(#${id})">${crownPattern(th, W, H, pattern)}</g>` : '');
  let body = GLOW + area('cl', L, 0) + area('cr', R, HALF);

  // naslov: blok velikih slova; dan (label) krupno, recenica (title) iste sirine ispod (razmak slova ako je kratka)
  const titleTop = 104, lines = []; // vise vazduha od vrha (vlasnik)
  if (slide.label) lines.push({ text: slide.label, max: 150 });
  if (slide.title) for (const t of titleLines(slide.title)) lines.push({ text: t, max: slide.label ? 74 : 120 });
  let st;
  if (spec.dayStyle === 'box') { // proba (vlasnik): dan na zlatnoj plocici (radius 8), krem slova, bez senke
    const padX = 44, padY = 30;
    st = capsStack(lines.map((l) => ({ ...l, max: Math.min(l.max, 104) })), { cx: W / 2, top: titleTop + padY, maxW: W - 2 * 80 - 2 * padX, fill: color(spec.dayInk ?? 'cream'), accent: color(spec.dayInk ?? 'cream') });
    body += `<rect x="${W / 2 - st.width / 2 - padX}" y="${titleTop}" width="${st.width + 2 * padX}" height="${st.H + 2 * padY}" rx="8" fill="${color('gold')}"/>` + st.svg;
    st = { ...st, H: st.H + 2 * padY };
  } else {
    st = capsStack(lines, { cx: W / 2, top: titleTop, maxW: W - 2 * 80, fill: '#INK#', accent: '#INK#' });
    body += glowInk(st.svg);
  }

  const geo = { top: titleTop + st.H + 84, bottom: H - 130 }; // oznake strana odvojene od naslova
  body += half(slide.left ?? {}, L, 0, geo, false) + half(slide.right ?? {}, R, HALF, geo, true);
  body += glowInk(cornerMark(INK, W, H, i, n, spec)); // standardno podnozje, centrirano, preko podele
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n<title>Split ${i + 1}/${n}: ${esc(slide.title ?? '')}</title>\n${body}\n</svg>`;
}

/** Za lint: oznake strana se proveravaju kao oznake (do 3 reci). */
export const splitLintItems = (spec) => spec.slides.flatMap((s) => [s.left, s.right]).filter((x) => x?.tag).map((x) => ({ label: x.tag }));

export function splitSvgs(spec) {
  const n = spec.slides.length;
  return spec.slides.map((s, i) => emphRutina(s.left || s.right ? splitSlide(s, i, n, spec) : titleSlide(s, i, n, spec)));
}
