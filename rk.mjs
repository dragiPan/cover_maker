#!/usr/bin/env node
// Routine King Studio: CLI za highlightove, reels covere i karusele po "Routine King Design.md".
// Pomoc: node rk.mjs help
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { rel, tokens } from './lib/brand.mjs';
import { searchIcons, iconInner, iconLicense, vendorIcon } from './lib/icons.mjs';
import { save, renderPng, dataUri, esc } from './lib/render.mjs';
import { highlightSvg } from './lib/templates/highlight.mjs';
import { reelsSvg, carouselSvgs, lint } from './lib/templates/social.mjs';
import { splitSvgs, splitLintItems } from './lib/templates/split.mjs';
import { storySvg } from './lib/templates/story.mjs';
import { chatSvg } from './lib/templates/chat.mjs';
import { ebookHtml, ebookLint } from './lib/templates/ebook.mjs';
import { directLinks } from './lib/pdf-links.mjs';
import { ebookWeb } from './lib/ebook-web.mjs';

function specFile(arg, folder) {
  if (!arg) throw new Error('Navedi spec fajl, npr. specs/' + folder + '/primer.json');
  const f = existsSync(arg) ? arg : rel('specs', folder, arg.endsWith('.json') ? arg : arg + '.json');
  return readJson(path.resolve(f));
}
function warnLint(spec, extra = []) {
  const w = [...lint(spec), ...extra.flatMap(lint)];
  if (w.length) console.log(`UPOZORENJA:\n - ${w.join('\n - ')}`);
}
/** Kontakt list: slike u redu (za brzu vizuelnu proveru). guides: linije sigurne zone. */
function sheet(files, out, { thumbW = 300, guides } = {}) {
  const imgs = files.map((f) => readFileSync(f));
  const W0 = guides?.W ?? 1080, H0 = guides?.H ?? 1350;
  const th = Math.round(thumbW * H0 / W0), gap = 20, pad = 20;
  const perRow = Math.min(files.length, 5);
  const rows = Math.ceil(files.length / perRow);
  const W = pad * 2 + perRow * thumbW + (perRow - 1) * gap, H = pad * 2 + rows * th + (rows - 1) * gap;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#E9E9E9"/>`;
  imgs.forEach((b, i) => {
    const x = pad + (i % perRow) * (thumbW + gap), y = pad + Math.floor(i / perRow) * (th + gap);
    svg += `<image href="${dataUri(b)}" x="${x}" y="${y}" width="${thumbW}" height="${th}"/>`;
    if (guides?.safeH) {
      const k = thumbW / W0, sy = y + (H0 - guides.safeH) / 2 * k;
      svg += `<rect x="${x}" y="${sy}" width="${thumbW}" height="${guides.safeH * k}" fill="none" stroke="#FF00FF" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    }
  });
  writeFileSync(out, renderPng(svg + '</svg>').asPng());
  console.log('Pregled:', out);
}

const [cmd, ...args] = process.argv.slice(2);
const OUT = rel('output');
const readJson = (f) => JSON.parse(readFileSync(path.isAbsolute(f) ? f : rel(f), 'utf8'));
const SET = (process.env.RK_SET ?? 'highlights');
// pxPerUnit na nivou seta vazi za sve highlightove (ista debljina linije svuda)
const loadHighlights = () => { const j = readJson(`specs/${SET}.json`); return j.highlights.map((h) => ({ pxPerUnit: j.pxPerUnit, ...h })); };
const HL_DIR = path.join(OUT, SET);

function renderHighlights(ids, { dir = HL_DIR } = {}) {
  const all = loadHighlights();
  const list = ids.length ? all.filter((h) => ids.some((i) => h.id.includes(i))) : all;
  const reports = [];
  for (const h of list) {
    const { svg, report } = highlightSvg(h);
    save(path.join(dir, `${h.id}.png`), svg);
    // izvorni fajl: samo ikonica + kruna, providna pozadina, cist vektor (otvara se u Illustratoru/Figmi)
    mkdirSync(path.join(dir, 'izvorni'), { recursive: true });
    writeFileSync(path.join(dir, 'izvorni', `${h.id}.svg`), svg.replace(/<rect width="100%" height="100%" fill="[^"]+"\/>\n/, ''));
    h.layers.filter((l) => l.icon).forEach((l) => vendorIcon(l.icon));
    reports.push(report);
  }
  console.table(reports);
  return list;
}

/** Simulacija profila: red krugova kao na Instagramu + uvecani krugovi za proveru detalja. */
function preview({ dir = HL_DIR, list = loadHighlights(), file = '_pregled-profila.png' } = {}) {
  const F = tokens.formats.highlight;
  const imgs = list.map((h) => dataUri(readFileSync(path.join(dir, `${h.id}.png`))));
  const n = list.length;
  const small = 132, big = 300, gap = 28, pad = 40;
  const W = Math.max(pad * 2 + n * small + (n - 1) * gap, pad * 2 + 3 * big + 2 * gap);
  const rowsBig = Math.ceil(n / 3);
  const H = pad + (small + 50) * 2 + pad + rowsBig * (big + gap + 30) + pad;
  // krug prikaza 700 px iz sredine platna 1080x1920
  const circle = (x, y, d, href, ring) => {
    const s = d / F.safeCircle;
    const id = `c${Math.random().toString(36).slice(2, 8)}`;
    return `<clipPath id="${id}"><circle cx="${x + d / 2}" cy="${y + d / 2}" r="${d / 2}"/></clipPath>
<image href="${href}" clip-path="url(#${id})" x="${x - (F.w - F.safeCircle) / 2 * s}" y="${y - (F.h - F.safeCircle) / 2 * s}" width="${F.w * s}" height="${F.h * s}"/>
<circle cx="${x + d / 2}" cy="${y + d / 2}" r="${d / 2 + 4}" fill="none" stroke="${ring}" stroke-width="1.5"/>`;
  };
  const row = (y, bg, txt, ring) => `<rect x="0" y="${y - 20}" width="${W}" height="${small + 70}" fill="${bg}"/>` +
    list.map((h, i) => {
      const x = pad + i * (small + gap);
      return circle(x, y, small, imgs[i], ring) +
        `<text x="${x + small / 2}" y="${y + small + 30}" fill="${txt}" font-family="Inter" font-size="15" text-anchor="middle">${esc(h.name)}</text>`;
    }).join('');
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#FFFFFF"/>`;
  svg += row(pad, '#000000', '#F5F5F5', '#3A3A3A');
  svg += row(pad + small + 70, '#FFFFFF', '#262626', '#DBDBDB');
  const y0 = pad + (small + 70) * 2 + pad;
  list.forEach((h, i) => {
    const x = pad + (i % 3) * (big + gap), y = y0 + Math.floor(i / 3) * (big + gap + 30);
    svg += circle(x, y, big, imgs[i], '#DBDBDB') + `<text x="${x + big / 2}" y="${y + big + 24}" fill="#262626" font-family="Inter" font-size="15" text-anchor="middle">${esc(h.id)}</text>`;
  });
  svg += '</svg>';
  const out = path.join(dir, file);
  writeFileSync(out, renderPng(svg).asPng());
  console.log('Pregled:', out);
}

const HELP = `
Routine King Studio

  node rk.mjs highlights [deo-id ...]   renderuje highlightove iz specs/highlights.json u output/highlights
  node rk.mjs preview                   pravi output/highlights/_pregled-profila.png (simulacija Instagram profila)
  node rk.mjs try '<json>'              brzi probni highlight (isti format kao jedan unos u specs/highlights.json) -> output/_proba
  RK_SET=<set> node rk.mjs preview     drugi set iz specs/<set>.json -> output/<set>
  node rk.mjs reels <spec>              reels cover iz specs/reels/<spec>.json -> output/reels
  node rk.mjs carousel <spec>           karusel iz specs/carousels/<spec>.json -> output/carousels/<id>
  node rk.mjs story <spec>              IG story sa snimcima ekrana u kartici iz specs/stories/<spec>.json -> output/stories
  node rk.mjs chat <spec>               objava kao WhatsApp chat iz specs/chats/<spec>.json -> output/chats
  node rk.mjs ebook <spec>              PDF prirucnik za telefon iz specs/ebooks/<spec>.json -> output/ebooks
  node rk.mjs split <spec>             split-screen karusel (levo bez rutine, desno rutina) iz specs/carousels/<spec>.json
  node rk.mjs poses                     pregled stick poza za split karusel -> output/_proba/stick-poze.png
  node rk.mjs crowns                    pregled kandidata za krunu iz brand/crowns-candidates -> output/_proba/krune-kandidati.png
  node rk.mjs icons <rec>               trazi ikonice u Lucide i Tabler setu
  node rk.mjs icon <set:ime>            ispisuje doslovni SVG kod ikonice (za odredjivanje tacke krune)
`;

switch (cmd) {
  case 'highlights': renderHighlights(args); break;
  case 'preview': renderHighlights([]); preview(); break;
  case 'try': {
    // jedan spec ili niz specova (varijante jedna pored druge u istom pregledu)
    const base = readJson(`specs/${SET}.json`).pxPerUnit;
    const raw = JSON.parse(args[0]);
    const specs = (Array.isArray(raw) ? raw : [raw]).map((s, i) => ({ id: `proba-${i + 1}`, name: `Proba ${i + 1}`, pxPerUnit: base, ...s }));
    const dir = path.join(OUT, '_proba');
    const reps = specs.map((spec) => { const { svg, report } = highlightSvg(spec); save(path.join(dir, `${spec.id}.png`), svg); return report; });
    console.table(reps);
    preview({ dir, list: specs, file: '_pregled-proba.png' });
    break;
  }
  case 'reels': {
    const spec = specFile(args[0], 'reels');
    warnLint(spec);
    const f = path.join(OUT, 'reels', `${spec.id}.png`);
    save(f, reelsSvg(spec));
    console.log('Reels cover:', f);
    sheet([f], path.join(OUT, 'reels', `_pregled-${spec.id}.png`), { thumbW: 420, guides: { W: 1080, H: 1920, safeH: 1440 } });
    break;
  }
  case 'story': {
    const spec = specFile(args[0], 'stories');
    warnLint(spec);
    const f = path.join(OUT, 'stories', `${spec.id}.png`);
    const { svg, k } = storySvg(spec);
    save(f, svg);
    console.log(`Story: ${f} (razmera snimaka ${k.toFixed(2)})`);
    // pregled: linije = zone koje pokriva Instagram (gore profil, dole polje za odgovor)
    sheet([f], path.join(OUT, 'stories', `_pregled-${spec.id}.png`), { thumbW: 540, guides: { W: 1080, H: 1920, safeH: 1420 } });
    break;
  }
  case 'chat': {
    const spec = specFile(args[0], 'chats');
    warnLint(spec);
    const f = path.join(OUT, 'chats', `${spec.id}.png`);
    const { svg, k } = chatSvg(spec);
    save(f, svg);
    console.log(`Chat: ${f} (razmera slova ${k.toFixed(2)})`);
    sheet([f], path.join(OUT, 'chats', `_pregled-${spec.id}.png`), { thumbW: 800 });
    break;
  }
  case 'ebook': {
    // HTML -> PDF preko Edge/Chrome (tekst ostaje ziv, linkovi rade)
    const { execFileSync } = await import('node:child_process');
    const { pathToFileURL } = await import('node:url');
    const spec = specFile(args[0], 'ebooks');
    const w = ebookLint(spec);
    if (w.length) console.log(`UPOZORENJA:\n - ${w.join('\n - ')}`);
    const dir = path.join(OUT, 'ebooks'), html = path.join(dir, `_${spec.id}.html`), pdf = path.join(dir, `${spec.id}.pdf`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(html, ebookHtml(spec));
    const exe = [process.env.RK_BROWSER, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((f) => f && existsSync(f));
    if (!exe) throw new Error('Potreban je Chrome ili Edge (ili RK_BROWSER=putanja).');
    const run = (...a) => execFileSync(exe, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--virtual-time-budget=5000', ...a, pathToFileURL(html).href], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 5e7, timeout: 60000 });
    const dom = run('--dump-dom');
    run('--no-pdf-header-footer', `--print-to-pdf=${pdf}`);
    // red tabele: ivice strane 56 px = 42 pt, visina reda 72 pt
    const { bytes, links } = await directLinks(readFileSync(pdf), { hit: { x0: 42, x1: 768, h: 72 }, label: (n) => `${(+n.slice(1)).toLocaleString('de-DE')} kcal` });
    writeFileSync(pdf, bytes);
    const web = rel('web', `${spec.id}.html`);
    mkdirSync(path.dirname(web), { recursive: true });
    writeFileSync(web, await ebookWeb(readFileSync(html, 'utf8'), tokens.colors?.cream?.hex ?? tokens.colors?.cream ?? '#F6F1E7'));
    console.log(`Web: ${web}`);
    console.log(`Linkovi: ${links.map((l) => `${l.name.slice(1)} -> str. ${l.page}`).join(', ')}`);
    console.log(`E-book: ${pdf} (${dom.match(/data-pages="(\d+)"/)?.[1]} strana, prelivanje: ${dom.match(/data-overflow="([^"]*)"/)?.[1]})`);
    break;
  }
  case 'carousel': {
    const spec = specFile(args[0], 'carousels');
    warnLint(spec, spec.slides);
    const dir = path.join(OUT, 'carousels', spec.id);
    const files = carouselSvgs(spec).map((svg, i) => { const f = path.join(dir, `${spec.filePrefix ?? ''}${String(i + 1).padStart(2, '0')}.png`); save(f, svg); return f; });
    console.log(`Karusel: ${files.length} slajdova u ${dir}`);
    sheet(files, path.join(dir, '_pregled.png'));
    break;
  }
  case 'split': {
    const spec = specFile(args[0], 'carousels');
    warnLint(spec, [...spec.slides, ...splitLintItems(spec)]);
    const dir = path.join(OUT, 'carousels', spec.id);
    const files = splitSvgs(spec).map((svg, i) => { const f = path.join(dir, `${spec.filePrefix ?? ''}${String(i + 1).padStart(2, '0')}.png`); save(f, svg); return f; });
    console.log(`Split karusel: ${files.length} slajdova u ${dir}`);
    sheet(files, path.join(dir, '_pregled.png'));
    break;
  }
  case 'poses': {
    // pregled svih stick poza (lib/stick.mjs), zlatno sa krunom na navy -> output/_proba/stick-poze.png
    const { stickFigure, posesList } = await import('./lib/stick.mjs');
    const { color } = await import('./lib/brand.mjs');
    const names = posesList(), k = 12, cw = 28 * k, ch = 24 * k + 50, cols = 4;
    const W = cols * cw, H = Math.ceil(names.length / cols) * ch;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${color('navy')}"/>`;
    names.forEach((p, i) => {
      const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
      svg += `<g transform="translate(${x} ${y}) scale(${k})">${stickFigure({ pose: p, x: 14, crown: true }, color('gold'), color('navy'))}</g>`;
      svg += `<text x="${x + cw / 2}" y="${y + 24 * k + 36}" font-family="Inter" font-size="26" fill="${color('cream')}" text-anchor="middle">${p}</text>`;
    });
    mkdirSync(path.join(OUT, '_proba'), { recursive: true });
    const out = path.join(OUT, '_proba', 'stick-poze.png');
    writeFileSync(out, renderPng(svg + '</svg>').asPng());
    console.log('Pregled:', out);
    break;
  }
  case 'crowns': {
    // pregled kandidata za krunu (brand/crowns-candidates/*.svg) pored sadasnje kanonske; samo logo, ravne boje
    const { readdirSync } = await import('node:fs');
    const { CROWN_PATHS, CROWN_VIEWBOX, color } = await import('./lib/brand.mjs');
    const dir = rel('brand/crowns-candidates');
    const items = [{ label: 'Sada', vb: [CROWN_VIEWBOX.w, CROWN_VIEWBOX.h], inner: CROWN_PATHS.map((d) => `<path d="${d}"/>`).join('') }];
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.svg')).sort()) {
      const s = readFileSync(path.join(dir, f), 'utf8');
      items.push({ label: String(+f.match(/(\d+)\.svg/)[1]), vb: s.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number), inner: [...s.matchAll(/<path d="[^"]+"\/>/g)].map((m) => m[0]).join('') });
    }
    const cols = 6, cw = 300, ch = 270, bw = 180, bh = 130, rowsN = Math.ceil(items.length / cols);
    const W = cols * cw, H = rowsN * ch;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${color('navy')}"/>`;
    items.forEach((it, i) => {
      const cx = (i % cols) * cw + cw / 2, cy = Math.floor(i / cols) * ch;
      const k = Math.min(bw / it.vb[0], bh / it.vb[1]);
      svg += `<g transform="translate(${cx - it.vb[0] * k / 2} ${cy + 40 + (bh - it.vb[1] * k) / 2}) scale(${k})" fill="${color('gold')}">${it.inner}</g>`;
      svg += `<text x="${cx}" y="${cy + 40 + bh + 50}" font-family="Inter" font-weight="500" font-size="30" fill="${color('cream')}" text-anchor="middle">${it.label}</text>`;
    });
    mkdirSync(path.join(OUT, '_proba'), { recursive: true });
    const out = path.join(OUT, '_proba', 'krune-kandidati.png');
    writeFileSync(out, renderPng(svg + '</svg>').asPng());
    console.log('Pregled:', out);
    break;
  }
  case 'icons': console.log(searchIcons(args[0] ?? '').join('\n') || 'Nema rezultata.'); break;
  case 'icon': console.log(`<!-- ${args[0]} · licenca ${iconLicense(args[0])} -->\n${iconInner(args[0])}`); break;
  default: console.log(HELP);
}
