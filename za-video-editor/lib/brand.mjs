// Brend jezgro: tokeni, kanonska kruna (2.1) i formula za postavljanje krune (2.6).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const rel = (...p) => path.join(ROOT, ...p);

export const tokens = JSON.parse(readFileSync(rel('brand/tokens.json'), 'utf8'));
export const C = tokens.colors;

/** Vraca hex za token ("navy") ili prosledjeni hex ako je u paleti. Baca gresku za boje van palete. */
export function color(name) {
  if (C[name]) return C[name];
  const hex = String(name).toUpperCase();
  const all = { ...C, ...tokens.statusColors };
  if (Object.values(all).includes(hex)) return hex;
  throw new Error(`Boja "${name}" nije u paleti (4.1). Dozvoljeno: ${Object.keys(C).join(', ')}`);
}

// Putanje se citaju iz kanonskog fajla, nikad se ne prepisuju rucno.
const crownSvg = readFileSync(rel('brand/routine-king-kruna.svg'), 'utf8');
export const CROWN_PATHS = [...crownSvg.matchAll(/<path d="([^"]+)"\/>/g)].map((m) => m[1]);
if (CROWN_PATHS.length !== 2) throw new Error('Kanonska kruna mora imati tacno 2 putanje (telo + traka).');
const vb = crownSvg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
export const CROWN_VIEWBOX = { w: vb[0], h: vb[1] };
const BOTTOM_GAP = 1.3; // (ax, ay) lezi 1.3 jedinice krune iznad dna trake

const canonSvg = CROWN_PATHS.map((d) => `<path d="${d}"/>`).join('');

// Aktivna kruna: podrazumevano kanonska (2.1). Kandidat iz brand/crowns-candidates/<ime>.svg se ukljucuje sa setCrown(ime).
// "s" ostaje u jedinicama kanonske krune (ista sirina), pa se isti spec moze renderovati sa bilo kojom krunom.
let CUR = { paths: canonSvg, w: CROWN_VIEWBOX.w, h: CROWN_VIEWBOX.h, k: 1, bandW: CROWN_VIEWBOX.w, bottomGap: BOTTOM_GAP, anchorX: CROWN_VIEWBOX.w / 2, anchorY: CROWN_VIEWBOX.h - BOTTOM_GAP };
export function setCrown(name, widthFactor = 1) {
  if (!name) { CUR = { paths: canonSvg, w: CROWN_VIEWBOX.w, h: CROWN_VIEWBOX.h, k: 1, bandW: CROWN_VIEWBOX.w, bottomGap: BOTTOM_GAP, anchorX: CROWN_VIEWBOX.w / 2, anchorY: CROWN_VIEWBOX.h - BOTTOM_GAP }; return; }
  const src = readFileSync(rel('brand/crowns-candidates', `${name}.svg`), 'utf8');
  const [w, h] = src.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const k = (CROWN_VIEWBOX.w / w) * widthFactor; // sirina = kanonska * widthFactor
  CUR = { paths: [...src.matchAll(/<path d="[^"]+"\/>/g)].map((m) => m[0]).join(''), w, h, k, bandW: w * k, bottomGap: BOTTOM_GAP, anchorX: w / 2, anchorY: h - BOTTOM_GAP / k };
}

/**
 * Kruna po formuli 2.6: (ax, ay) = tacka gde sedi sredina dna krune.
 * rot: 12-18 na glavi lika, 0-10 iznad predmeta. s: 0.075-0.12 (u mrezi 24x24).
 */
export function crownPlaced({ ax, ay, rot = 0, s = 0.09, fill = 'currentColor', knockout = 0, knockoutColor }) {
  const t = `translate(${ax} ${ay}) rotate(${rot}) scale(${s * CUR.k}) translate(${-CUR.anchorX} ${-CUR.anchorY})`;
  // knockout: uzan razmak (boja pozadine) izmedju krune i linija ikonice; nije efekat, samo prostor.
  const ko = knockout > 0
    ? `<g transform="${t}" fill="${knockoutColor}" stroke="${knockoutColor}" stroke-width="${(knockout * 2) / (s * CUR.k)}" stroke-linejoin="round">${CUR.paths}</g>`
    : '';
  return `${ko}<g transform="${t}" fill="${fill}" stroke="none">${CUR.paths}</g>`;
}

/**
 * Kruna koja lezi na ivici i pada KA SPOLJA (fizicki logicno):
 * on = [x, y] tacka oslonca (gornji ugao predmeta/slova, u istim jedinicama kao crtez),
 * side = 'right' | 'left' (strana na koju pada), over = deo trake koji visi preko ivice (0-0.5),
 * gap = razmak od oslonca. Desno => nagib +rot (desna strana nize), levo => -rot.
 */
export function crownResting({ on, side = 'right', s = 0.09, rot = 16, over = 0.35, gap = 0.3, ...rest }) {
  const dir = side === 'left' ? -1 : 1;
  const r = (dir * rot * Math.PI) / 180;
  const band = CUR.bandW * s;                       // sirina trake
  const d = (0.5 - over) * band;             // sredina trake je toliko "unutra" od oslonca
  const ux = Math.cos(r), uy = Math.sin(r);  // pravac donje ivice trake
  const bx = on[0] - dir * d * ux, by = on[1] - dir * d * uy;
  const lift = gap + BOTTOM_GAP * s;         // (ax, ay) je BOTTOM_GAP jedinica krune iznad dna trake
  return crownPlaced({ ...rest, ax: bx + lift * Math.sin(r), ay: by - lift * Math.cos(r), rot: dir * rot, s });
}

/** Samostalna kruna: sirina w u px, gornji levi ugao (x, y). Odnos stranica se cuva. */
export function crownBox({ x, y, w, fill }) {
  const s = w / CUR.w;
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}">${CUR.paths}</g>`;
}

/** Kruna centrirana u (cx, cy) sa sirinom w. */
export function crownCentered({ cx, cy, w, fill }) {
  const h = w / (CUR.w / CUR.h);
  return crownBox({ x: cx - w / 2, y: cy - h / 2, w, fill });
}

/** Podaci o aktivnoj kruni (sirina, visina) za raspored u sablonima. */
export const crownDims = () => ({ w: CUR.w * CUR.k, h: CUR.h * CUR.k, ratio: CUR.h / CUR.w });

export const CROWN_RULES = {
  minScreenPx: 24,
  headRot: [12, 18],
  objectRot: [0, 10],
  scale: [0.04, 0.11],
};
