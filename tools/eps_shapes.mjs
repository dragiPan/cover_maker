// Cita vektorske oblike iz Illustrator EPS fajla (obican PostScript: mo/li/cv/cp/f) i razvrstava ih u mrezu.
// Upotreba: node tools/eps_shapes.mjs <fajl.eps> <kolone> <redovi> <izlazni-folder> [prefiks]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [file, cols, rows, out, prefix = 'oblik'] = process.argv.slice(2);
const t = readFileSync(file).toString('latin1');
const W = +t.match(/%%HiResBoundingBox:\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)/)[1];
const H = +t.match(/%%HiResBoundingBox:\s*[\d.]+\s+[\d.]+\s+([\d.]+)\s+([\d.]+)/)[2];
const body = t.slice(t.indexOf('%%EndPageSetup'), t.indexOf('%%PageTrailer'));
const shapes = []; let d = [], nums = [], pts = [];
for (const tok of body.split(/\s+/)) {
  if (/^-?[\d.]+$/.test(tok)) { nums.push(+tok); continue; }
  const n = nums; nums = [];
  const f = (v) => +v.toFixed(2);
  if (tok === 'mo') { d.push(`M${f(n[0])} ${f(n[1])}`); pts.push([n[0], n[1]]); }
  else if (tok === 'li') { d.push(`L${f(n[0])} ${f(n[1])}`); pts.push([n[0], n[1]]); }
  else if (tok === 'cv') { d.push(`C${n.slice(0, 6).map(f).join(' ')}`); pts.push([n[4], n[5]], [n[0], n[1]], [n[2], n[3]]); }
  else if (tok === 'cp') d.push('Z');
  else if (tok === 'clp' || tok === 'np') { d = []; pts = []; }
  else if (tok === 'f' && d.length) { shapes.push({ d: d.join(''), pts }); d = []; pts = []; }
}
const cells = Array.from({ length: cols * rows }, () => []);
for (const s of shapes) {
  const xs = s.pts.map((p) => p[0]), ys = s.pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  cells[Math.min(rows - 1, Math.floor(cy / (H / rows))) * cols + Math.min(cols - 1, Math.floor(cx / (W / cols)))].push(s);
}
mkdirSync(out, { recursive: true });
cells.forEach((c, i) => {
  const all = c.flatMap((s) => s.pts);
  const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0]));
  const y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
  const sh = (v, o) => v; // koordinate pomerene na (0,0)
  const paths = c.map((s) => `<path d="${s.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => `${+(x - x0).toFixed(2)} ${+(y - y0).toFixed(2)}`)}"/>`).join('\n  ');
  writeFileSync(`${out}/${prefix}-${String(i + 1).padStart(2, '0')}.svg`,
    `<!-- Izvor: ${file.split(/[\/]/).pop()}, mreza ${cols}x${rows}, oblik ${i + 1}. Vektor doslovno, samo pomeren na (0,0). -->\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${+(x1 - x0).toFixed(2)} ${+(y1 - y0).toFixed(2)}" fill="currentColor">\n  ${paths}\n</svg>\n`);
  console.log(i + 1, c.length, 'putanja', (x1 - x0).toFixed(1), 'x', (y1 - y0).toFixed(1));
});
