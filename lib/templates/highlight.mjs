// Highlight thumbnail (9.2): 1080x1920, navy pozadina, zlatna linijska ikonica + puna kruna (6.2),
// ista razmera za sve (17.5 px po jedinici mreze => 24 jedinice = 420 px, linija ~26 px), bez teksta.
import { tokens, color, crownPlaced, crownResting } from '../brand.mjs';
import { iconInner, isFilled } from '../icons.mjs';
import { pixelBBox, maxRadius } from '../render.mjs';
import { readFileSync } from 'node:fs';
import { rel } from '../brand.mjs';

/** Puni oblik iz brand/figures/<ime>.svg (npr. lik koji je vlasnik dostavio), visine h jedinica mreze. */
function shapeLayer(l, fg) {
  const src = readFileSync(rel('brand/figures', `${l.shape}.svg`), 'utf8');
  const [, , , vh] = src.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const paths = [...src.matchAll(/<(path|circle)\b[^>]*\/>/g)].map((m) => m[0]).join('');
  const sc = (l.h ?? 20) / vh;
  if (/data-stroke/.test(src)) // linijska verzija: ista debljina kao ikonice (1.5 u mrezi)
    return `<g transform="translate(${l.x ?? 0} ${l.y ?? 0}) scale(${sc})" fill="none" stroke="${fg}" stroke-width="${(l.strokeWidth ?? SW) / sc}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
  return `<g transform="translate(${l.x ?? 0} ${l.y ?? 0}) scale(${sc})" fill="${fg}" stroke="none">${paths}</g>`;
}

const F = tokens.formats.highlight;
const SW = tokens.icon.strokeWidth;

/** Sloj "icon": {icon, x, y, scale} | "crown": {crown:{ax, ay, rot, s}} (glava) | "rest": {rest:{on, side, s}} (ivica predmeta) */
export function artUnits(spec, fg, bg) {
  return spec.layers.map((l) => {
    if (l.icon) {
      const sc = l.scale ?? 1;
      const t = `translate(${l.x ?? 0} ${l.y ?? 0}) scale(${sc})`;
      if (isFilled(l.icon)) return `<g transform="${t}" fill="${fg}" stroke="none">${iconInner(l.icon)}</g>`;
      // linija ostaje 1.5 vizuelno i kad je ikonica umanjena (oznaka teme)
      return `<g transform="${t}" fill="none" stroke="${fg}" stroke-width="${(l.strokeWidth ?? SW) / sc}" stroke-linecap="round" stroke-linejoin="round">${iconInner(l.icon)}</g>`;
    }
    if (l.crown) return crownPlaced({ ...l.crown, fill: fg, knockoutColor: bg });
    // kruna lezi na ivici predmeta i pada ka spolja: {rest:{on:[x,y], side, s, over, gap}}
    if (l.rest) return crownResting({ ...l.rest, fill: fg, knockoutColor: bg });
    if (l.shape) return shapeLayer(l, fg);
    if (l.raw) return l.raw;
    throw new Error(`Nepoznat sloj u ${spec.id}: ${JSON.stringify(l)}`);
  }).join('\n');
}

export function highlightSvg(spec, { bg = 'navy', fg = 'gold' } = {}) {
  const BG = color(spec.bg ?? bg), FG = color(spec.fg ?? fg);
  const K = spec.pxPerUnit ?? tokens.icon.pxPerUnit;
  const art = artUnits(spec, FG, BG);

  // 1) izmeri stvarni sadrzaj (sa debljinom linije) na providnom platnu
  const PAD = 600;
  const probe = `<svg xmlns="http://www.w3.org/2000/svg" width="${F.w}" height="${F.w}"><g transform="translate(${PAD / 2} ${PAD / 2}) scale(${K})">${art.replace(new RegExp(BG, 'g'), 'none')}</g></svg>`;
  const bb = pixelBBox(probe);
  if (!bb) throw new Error(`Prazan highlight: ${spec.id}`);

  // 2) centriraj sadrzaj u platno (+ opciono opticko pomeranje u px)
  const [nx, ny] = spec.nudge ?? [0, 0];
  const cx = F.w / 2, cy = F.h / 2;
  const tx = cx - (bb.x + bb.w / 2 - PAD / 2) + nx;
  const ty = cy - (bb.y + bb.h / 2 - PAD / 2) + ny;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${F.w}" height="${F.h}" viewBox="0 0 ${F.w} ${F.h}">
<title>Routine King highlight: ${spec.name}</title>
<rect width="100%" height="100%" fill="${BG}"/>
<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${K})">
${art}
</g>
</svg>`;

  // 3) provere: sve u krugu 700 px, sirina oko 420 px
  const full = pixelBBox(svg.replace(`<rect width="100%" height="100%" fill="${BG}"/>`, ''));
  const r = maxRadius(full.img, cx, cy);
  const report = {
    id: spec.id, name: spec.name,
    artPx: `${bb.w}x${bb.h}`,
    maxRadius: Math.round(r),
    inCircle: r <= F.safeCircle / 2,
    nameOk: [...spec.name].length <= tokens.highlightNameMax,
  };
  return { svg, report };
}
