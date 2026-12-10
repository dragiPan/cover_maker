// Ikonice iz gotovih setova (6.1): Lucide primarno, Tabler rezervno. SVG kod se kopira doslovno,
// menja se samo debljina linije (1.5) koja se zadaje na nivou grupe.
import { readFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { rel } from './brand.mjs';

const SETS = {
  lucide: { dir: rel('node_modules/lucide-static/icons'), license: 'ISC (lucide.dev)' },
  tabler: { dir: rel('node_modules/@tabler/icons/icons/outline'), license: 'MIT (tabler.io/icons)' },
  // pune (filled) Tabler ikonice: samo za stick scene u split karuselu (vlasnik, 3. 12. 2026)
  'tabler-filled': { dir: rel('node_modules/@tabler/icons/icons/filled'), license: 'MIT (tabler.io/icons)', filled: true },
};

/** "lucide:user" | "tabler:brain" | "user" (podrazumevano lucide) */
export function parseRef(ref) {
  const [set, name] = ref.includes(':') ? ref.split(':') : ['lucide', ref];
  if (!SETS[set]) throw new Error(`Nepoznat set "${set}". Dozvoljeno: lucide, tabler, tabler-filled (6.1).`);
  return { set, name };
}

export const vendorFile = (set, name) => rel('brand/icons', set, `${name}.svg`);

export function iconFile(ref) {
  const { set, name } = parseRef(ref);
  const v = vendorFile(set, name);
  if (existsSync(v)) return v;
  const f = `${SETS[set].dir}/${name}.svg`;
  if (!existsSync(f)) throw new Error(`Ikonica ${set}:${name} ne postoji. Probaj: node rk.mjs icons ${name}`);
  return f;
}

/** Vraca unutrasnje elemente ikonice (doslovno), bez korenskog <svg> i bez nevidljivog Tabler okvira. */
export function iconInner(ref) {
  const raw = readFileSync(iconFile(ref), 'utf8');
  const inner = raw.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return inner
    .replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*\/>/g, '')
    .split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

export function searchIcons(term, set = 'all') {
  const out = [];
  for (const [k, s] of Object.entries(SETS)) {
    if (set !== 'all' && set !== k) continue;
    for (const f of readdirSync(s.dir)) {
      if (f.endsWith('.svg') && f.includes(term)) out.push(`${k}:${f.slice(0, -4)}`);
    }
  }
  return out;
}

/** Pun (filled) set: crta se ispunom, bez linije. */
export const isFilled = (ref) => !!SETS[parseRef(ref).set].filled;

export const iconLicense = (ref) => SETS[parseRef(ref).set].license;

/** Kopira ikonicu iz paketa u brand/icons/<set>/ (trajna lokalna biblioteka) zajedno sa licencom. */
export function vendorIcon(ref) {
  const { set, name } = parseRef(ref);
  const dst = vendorFile(set, name);
  if (existsSync(dst)) return dst;
  mkdirSync(path.dirname(dst), { recursive: true });
  copyFileSync(`${SETS[set].dir}/${name}.svg`, dst);
  const lic = set === 'lucide' ? rel('node_modules/lucide-static/LICENSE') : rel('node_modules/@tabler/icons/LICENSE');
  copyFileSync(lic, path.join(path.dirname(dst), 'LICENSE'));
  return dst;
}
