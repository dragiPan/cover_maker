// Objava kao WhatsApp chat (1080x1350): zaglavlje sa profilnom, oblacici koje salje kontakt, polje za poruku.
// WhatsApp zelena je izuzetak od palete koji je vlasnik trazio 23. 12. 2026, samo za chat; pozadina ostaje krem sa krunama.
import { readFileSync } from 'node:fs';
import { tokens, color, crownCentered, rel } from '../brand.mjs';
import { wrap, textWidth, esc, dataUri } from '../render.mjs';
import { iconInner } from '../icons.mjs';
import { theme, crownPattern, imgSize, quotes } from './social.mjs';

const WA = { head: '#008069', mic: '#00A884', out: '#D9FDD3', tick: '#53BDEB' };
const HEAD = 176, BAR = 136, M = 48;

const icon = (ref, x, y, size, stroke) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${stroke}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${iconInner(ref)}</g>`;
const text = (s, x, y, size, fill, weight = 400) =>
  `<text x="${x}" y="${y}" font-family="Inter" font-weight="${weight}" font-size="${size}" fill="${fill}">${esc(s)}</text>`;

/**
 * Mere jednog oblacica u razmeri k. Poruka: {text, size?}; sva slova iste velicine, kao na WhatsApp-u.
 * Red u *zvezdicama* = bold, red koji pocinje sa "- " = tacka liste, prazan red = razmak.
 */
function bubble(m, k, time, maxW) {
  const size = Math.round((m.size ?? 52) * k), px = 38, py = Math.round(30 * k), tSize = 26;
  const inner = maxW - 2 * px, dot = size * 0.7, rows = [], lh = Math.round(size * 1.28);
  for (const raw of quotes(m.text).split('\n')) {
    if (!raw.trim()) { rows.push({ s: '', sz: size, w: 400, indent: 0, lh: Math.round(lh * 0.5), tw: 0 }); continue; }
    const bullet = raw.startsWith('- '), l0 = bullet ? raw.slice(2) : raw, bold = /^\*.+\*$/.test(l0);
    const w = bold ? 700 : 400, indent = bullet ? dot : 0;
    wrap(bold ? l0.slice(1, -1) : l0, size, inner - indent, { kind: 'body', weight: w })
      .forEach((s, i) => rows.push({ s, sz: size, w, indent, bullet: bullet && i === 0, lh, tw: indent + textWidth(s, size, { kind: 'body', weight: w }) }));
  }
  // vreme stoji u poslednjem redu ako ima mesta (kao u WhatsApp-u), inace u svom redu
  const timeW = textWidth(time, tSize, { kind: 'body', weight: 400 }), last = rows.at(-1);
  const inline = last.tw + 44 + timeW <= inner;
  const w = 2 * px + Math.max(...rows.map((r) => r.tw), inline ? last.tw + 44 + timeW : 0);
  const h = 2 * py + rows.reduce((a, r) => a + r.lh, 0) + (inline ? 0 : tSize);
  const draw = (x, y, tail) => {
    const r = 26, c = color('white');
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
    if (tail) out += `<path d="M${x - 14} ${y + 2}H${x + r + 4}V${y + 26}H${x + 2}Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`;
    let ty = y + py;
    for (const l of rows) {
      const base = ty + l.lh / 2 + l.sz * 0.36;
      if (l.bullet) out += `<circle cx="${x + px + l.sz * 0.17}" cy="${base - l.sz * 0.3}" r="${l.sz * 0.1}" fill="${color('navy')}"/>`;
      out += text(l.s, x + px + l.indent, base, l.sz, color('navy'), l.w);
      ty += l.lh;
    }
    return out + text(time, x + w - px + 8 - timeW, y + h - 18, tSize, color('ink-soft'));
  };
  return { w, h, draw };
}

/** spec: {id, contact, crown?:false, contactEmoji?:"slika.png", header?:"white", status?, previous?:{text, time?, width?}, avatar, avatarCrop?:[cx,cy,r] (0-1), time?, messages:[...]} */
export function chatSvg(spec) {
  const { w: W, h: H } = tokens.formats.carousel;
  const th = theme('cream'), white = color('white');
  const x0 = M + 8, maxW = W - x0 - M, zone = H - HEAD - BAR, gap = 14;
  // slova su 52 px (kao na pravom telefonu); smanjuju se samo ako poruke ne staju izmedju zaglavlja i polja za poruku
  const prev = spec.previous ? 78 : 0, chip = prev ? prev + 30 : 0; // vidljivi deo prethodne poruke
  let k = 1.01, bs, total;
  do { k -= 0.01; bs = spec.messages.map((m) => bubble(m, k, m.time ?? spec.time ?? '18:06', maxW)); total = bs.reduce((a, b) => a + b.h + gap, -gap); }
  while (total > zone - 48 - chip && k > 0.5);
  if (k < 0.75) console.log('UPOZORENJE: previse teksta, slova su sitna; skrati poruke.');

  let y = prev ? HEAD + chip : HEAD + (zone - total) / 2, body = `<rect width="100%" height="100%" fill="${th.bg}"/>` + crownPattern(th, W, H);
  if (prev) {
    // prethodna poruka onoga ko gleda (zelena, desno): zaglavlje je sece, vidi se samo dno slova, vreme i kvacice
    const p = spec.previous, w = p.width ?? 640, x = W - M - w, bot = HEAD + prev;
    body += `<rect x="${x}" y="${HEAD - 80}" width="${w}" height="${80 + prev}" rx="26" fill="${WA.out}"/>` +
      text(p.text, x + 38, HEAD + 3, 52, color('navy')) + text(p.time ?? '18:05', x + w - 142, bot - 17, 26, color('ink-soft')) +
      icon('lucide:check-check', x + w - 64, bot - 44, 36, WA.tick);
  }
  bs.forEach((b, i) => { body += b.draw(x0, y, i === 0); y += b.h + gap; });

  // zaglavlje: zeleno (stariji svetli WhatsApp) ili belo (noviji); krunica iza imena umesto emoji-ja
  const light = spec.header === 'white', ink = light ? color('navy') : white;
  const buf = readFileSync(rel(spec.avatar)), s = imgSize(buf), [cx, cy, r] = spec.avatarCrop ?? [0.5, 0.5, 0.5];
  const R = 60, ax = M + 64 + R, ay = HEAD / 2, q = R / (r * s.w);
  body += `<rect width="${W}" height="${HEAD}" fill="${light ? white : WA.head}"/>` + icon('lucide:arrow-left', M - 8, ay - 28, 56, ink) +
    `<clipPath id="av"><circle cx="${ax}" cy="${ay}" r="${R}"/></clipPath><image href="${dataUri(buf, /\.png$/i.test(spec.avatar) ? 'image/png' : 'image/jpeg')}" x="${ax - cx * s.w * q}" y="${ay - cy * s.h * q}" width="${s.w * q}" height="${s.h * q}" clip-path="url(#av)"/>` +
    text(spec.contact, ax + R + 26, ay - 2, 50, ink, 500) + text(spec.status ?? 'online', ax + R + 26, ay + 42, 32, ink) +
    (spec.contactEmoji ? `<image href="${dataUri(readFileSync(rel(spec.contactEmoji)))}" x="${ax + R + 26 + textWidth(spec.contact, 50, { kind: 'body', weight: 500 }) + 14}" y="${ay - 47}" width="54" height="54"/>` : spec.crown === false ? '' : crownCentered({ cx: ax + R + 26 + textWidth(spec.contact, 50, { kind: 'body', weight: 500 }) + 38, cy: ay - 21, w: 42, fill: color('gold') })) +
    icon('lucide:video', W - M - 226, ay - 28, 56, ink) + icon('lucide:phone', W - M - 124, ay - 24, 48, ink) + icon('lucide:ellipsis-vertical', W - M - 36, ay - 24, 48, ink);

  // polje za poruku
  const by = H - BAR + 14, bh = 92, mic = W - M - bh;
  body += `<rect x="${M}" y="${by}" width="${mic - M - 16}" height="${bh}" rx="${bh / 2}" fill="${color('white')}"/>` +
    icon('lucide:smile', M + 26, by + 23, 46, color('ink-soft')) + text('Poruka', M + 92, by + 59, 38, color('ink-soft')) +
    icon('lucide:paperclip', mic - 168, by + 24, 44, color('ink-soft')) + icon('lucide:camera', mic - 92, by + 23, 46, color('ink-soft')) +
    `<circle cx="${mic + bh / 2}" cy="${by + bh / 2}" r="${bh / 2}" fill="${WA.mic}"/>` + icon('lucide:mic', mic + 24, by + 24, 44, white);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n<title>Chat: ${esc(spec.id)}</title>\n${body}\n</svg>`, k };
}
