// E-book „Priručnik kako jesti vani": HTML strane 1080x1920 (telefon) -> PDF preko Edge/Chrome (ziv tekst, linkovi).
// Svi makrosi se racunaju iz products[].per100, nikad se ne upisuju rucno.
import { pathToFileURL } from 'node:url';
import { C, CROWN_PATHS, CROWN_VIEWBOX, rel, tokens } from '../brand.mjs';
import { esc } from '../render.mjs';

const r0 = Math.round;
const nf = (n) => r0(n).toLocaleString('de-DE');
const dec = (n) => (r0(n * 10) / 10).toString().replace('.', ',');
const crown = (w, fill) => `<svg width="${w}" viewBox="0 0 ${CROWN_VIEWBOX.w} ${CROWN_VIEWBOX.h}" fill="${fill}" aria-hidden="true">${CROWN_PATHS.map((d) => `<path d="${d}"/>`).join('')}</svg>`;

export const target = (kcal, [p, c, f]) => [kcal, kcal * p / 400, kcal * c / 400, kcal * f / 900];
export const macros = (spec, items) => [0, 1, 2, 3].map((k) => items.reduce((s, [id, g]) => s + spec.products[id].per100[k] * g / 100, 0));

/** Kolicina kao sto se kupuje: cela pakovanja, pola pakovanja ili broj komada (klijent nema vagu). */
export function qty(p, g) {
  const n = g / p.pack;
  if (p.unit === 'broj') return p.pit ? `${r0(n)} kom` : `${r0(n)} kom (${r0(g)} g)`;
  if (p.unit === 'kom') return n === 1 ? '1 komad' : `${r0(n)} komada`;
  return n === 0.5 ? `pola pak. (${r0(g)} ${p.unit})` : `${r0(n)} × ${p.pack} ${p.unit}`;
}
const DRY = 'zdrava hrana';
/** Najmanji broj radnji: { n, rows }; red = grupe radnji, izmedju grupa ide „+“, svaki sledeci red pocinje sa „ili“. Vlasnik dozvoljava najvise dve po obroku. */
export function shops(spec, items) {
  const sets = items.map(([id]) => spec.products[id].stores);
  const one = sets.reduce((a, b) => a.filter((x) => b.includes(x))).filter((x) => x !== DRY);
  const all = [...new Set(sets.flat())];
  const pair = (a) => all.filter((b) => b !== a && b !== DRY && sets.every((s) => s.includes(a) || s.includes(b)));
  if (one.length) {
    const dry = items.some(([id]) => spec.products[id].pit) && !one.includes('dm') ? pair(DRY).filter((x) => !one.includes(x)) : [];
    return { n: 1, rows: [[one], ...(dry.length ? [[[DRY], dry]] : [])] };
  }
  for (const a of ['dm', DRY, ...all]) { const b = pair(a); if (b.length) return { n: 2, rows: [[[a], b]] }; }
  return { n: 3, rows: [] };
}
const pills = ({ rows }) => rows.map((r, i) => `<div class="wh">${i ? '<i>ili</i>' : ''}${r.map((g) => g.map((x) => `<span${g.length === 1 ? ' class="must"' : ''}>${x}</span>`).slice(0, 4).join('') + (g.length > 4 ? '<i>...</i>' : '')).join('<i>+</i>')}</div>`).join('');

export function ebookLint(spec) {
  const w = [];
  for (const [K, lv] of Object.entries(spec.levels)) for (const t of ['main', 'vege']) for (const c of lv[t]) {
    const id = `${K} ${t}: ${c.map((x) => x[0]).join(' + ')}`;
    const miss = c.filter(([i]) => !spec.products[i]);
    if (miss.length) { w.push(`${id}: nepoznat proizvod`); continue; }
    const e = macros(spec, c).map((v, i) => v / target(+K, spec.split)[i] - 1);
    if (Math.abs(e[0]) > 0.055 || e[1] < -0.15 || e[1] > 0.35 || Math.abs(e[2]) > 0.2 || Math.abs(e[3]) > 0.3) w.push(`${id}: van tolerancije (${e.map((x) => r0(x * 100) + '%').join(', ')})`);
    if (shops(spec, c).n > 2) w.push(`${id}: treba više od dve radnje`);
    if (t === 'vege' && c.some(([i]) => !spec.products[i].vege)) w.push(`${id}: nije bez mesa`);
  }
  for (const [i, p] of Object.entries(spec.products)) {
    const [k, a, b, c] = p.per100;
    if (a + b + c > 101) w.push(`${i}: zbir makrosa preko 100 g`);
    if (Math.abs(4 * a + 4 * b + 9 * c - k) / k > 0.15) w.push(`${i}: kalorije se ne slažu sa makrosima`);
  }
  return w;
}

export function ebookHtml(spec) {
  const font = (file) => pathToFileURL(rel(file)).href;
  const lvls = Object.keys(spec.levels).map(Number);
  const pages = [];
  const page = (body, { id = '', cls = '' } = {}) => {
    pages.push(`<section class="page ${cls}" ${id ? `id="${id}"` : ''}><div class="body">${body}</div></section>`);
  };
  const cells = (m) => `<div class="mac">${[['kcal', nf(m[0])], ['proteini', `${r0(m[1])} g`], ['ugljeni h.', `${r0(m[2])} g`], ['masti', `${r0(m[3])} g`]].map(([l, v]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
  const title = (c) => {
    const s = [...new Set(c.map(([i]) => spec.products[i].short))];
    return s.length === 1 ? (s[0] === 'Proteinska štanglica' ? 'Proteinske štanglice' : s[0]) : `${s[0]} i ${s[1] === 'Plazma' ? s[1] : s[1].toLowerCase()}`;
  };
  const extra = (p, g) => p.pit ? `${r0(g)} g bez koštice, ${r0(g * p.pit)} g sa košticom` : p.spoon ? 'treba kašika' : '';
  const li = ([i, g]) => { const p = spec.products[i], x = extra(p, g); return `<li><span>${esc(p.name)}${x ? `<small${p.spoon ? ' class="spoon"' : ''}>${x}</small>` : ''}</span><b>${qty(p, g)}</b></li>`; };
  const card = (c) => `<article class="card"><h3>${title(c)}</h3>${pills(shops(spec, c))}<ul>${c.map(li).join('')}</ul>${cells(macros(spec, c))}</article>`;

  // 1 naslovna
  page(`<div class="cover">${crown(210, C.gold)}<h1>Priručnik kako jesti vani</h1><p class="sub">Gotove kombinacije od 300 do 1.000 kcal za dane kad nisi kod kuće ili nemaš vremena da spremiš</p></div>`, { cls: 'navy' });
  // 2 kako radi
  page(`<h2>Kako se koristi</h2>
<ol class="steps"><li><b>Nađi kalorije obroka</b><span>Pogledaj u svom planu koliko kalorija ima obrok koji preskačeš.</span></li>
<li><b>Otvori tu stranu</b><span>Na sledećoj strani dodirni broj kalorija i ideš pravo na kombinacije.</span></li>
<li><b>Izaberi jednu i kupi je</b></li></ol>
<div class="card"><h3>Gde kupuješ</h3><p>Uz svaki obrok stoje radnje za koje sam na internetu našao da imaju te proizvode.</p><p>Svakako pogledaj i radnju blizu tebe, možda i ona ima isto ili nešto slično.</p></div>
<div class="card"><h3>Kašika za puding i jogurt</h3><p>Znaš da ćeš jesti vani? Ponesi kašiku od kuće.</p><p>Nemaš je kod sebe? Plastične kašike i pribor za jelo imaju Maxi, SuperVero i Podunavlje, na polici sa posuđem za jednokratnu upotrebu.</p><p>Možeš i u nekoj radnji blizu tebe za koju znaš da ih ima. Nije ih teško nabaviti ako zatreba.</p></div>`);
  // 3 tabela + sadrzaj
  page(`<h2>Koliko ti treba</h2><p class="lead">Dodirni kalorije da otvoriš kombinacije.</p>
<table class="tab big"><tr><th>Obrok</th><th>Proteini</th><th>Ugljeni h.</th><th>Masti</th></tr>${lvls.map((k) => { const t = target(k, spec.split); return `<tr><td><a href="#k${k}">${nf(k)} kcal</a></td><td>${r0(t[1])} g</td><td>${r0(t[2])} g</td><td>${r0(t[3])} g</td></tr>`; }).join('')}</table>
<div class="card"><h3>Ne možeš da nađeš veliki obrok?</h3><p>Spoji dva manja. Treba ti 700 kcal? Uzmi jedan obrok od 300 i jedan od 400 kcal.</p></div>`);
  // nivoi
  for (const k of lvls) {
    const L = spec.levels[k];
    const head = (tag) => `<div class="lv"><h2>${nf(k)} kcal</h2>${tag ? `<span>${tag}</span>` : ''}</div>`;
    for (let i = 0; i < L.main.length; i += 3) page(head() + L.main.slice(i, i + 3).map(card).join(''), { id: i ? '' : `k${k}`, cls: 'level' });
    page(head('Bez mesa i ribe') + L.vege.map(card).join(''), { cls: 'level' });
  }

  const F = tokens.fonts.body.files;
  return `<!doctype html><html lang="sr-Latn"><meta charset="utf-8"><title>Priručnik kako jesti vani</title><style>
@font-face{font-family:PF;src:url("${font(tokens.fonts.display.file)}");font-weight:800}
@font-face{font-family:Inter;src:url("${font(F['400'])}");font-weight:400}
@font-face{font-family:Inter;src:url("${font(F['500'])}");font-weight:500}
@page{size:1080px 1920px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font:400 36px/1.45 Inter;color:${C.navy};width:1080px}
.page{width:1080px;height:1920px;background:${C.cream};position:relative;overflow:hidden;break-after:page;padding:72px 56px 0}
.page:last-child{break-after:auto}
.body{height:1792px;display:flex;flex-direction:column;gap:32px}
h1,h2{font-family:PF;font-weight:800;line-height:1.1}
h2{font-size:88px}h3{font-size:40px;font-weight:500;line-height:1.25}
b{font-weight:500}em{font-style:normal}
.lead{font-size:36px;color:${C['ink-soft']}}
.navy{background:${C.navy};color:${C.cream}}
.cover{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:48px}
h1{font-size:124px;max-width:900px}.sub{font-size:44px;color:${C['gold-light']};max-width:820px}
.card{background:${C.white};border:2px solid ${C.line};border-radius:24px;padding:32px 36px}
.card p+p{margin-top:20px}.card h3+p,.card h3+ul{margin-top:16px}
.wh{display:flex;flex-wrap:wrap;align-items:center;gap:8px 6px;margin-top:10px}.wh span{font-size:26px;line-height:36px;padding:0 11px;border-radius:20px;background:${C.cream};border:2px solid ${C.line};white-space:nowrap}.wh .must{background:${C.navy};border-color:${C.navy};color:${C.cream}}.wh i{font-style:normal;font-size:28px;line-height:36px;font-weight:500;padding:0 3px}.card .wh+ul{margin-top:10px}.card li .spoon{display:inline-block;background:${C.gold};color:${C.navy};font-size:26px;font-weight:500;line-height:36px;padding:0 14px;border-radius:18px}.card li small{font-size:28px;color:${C['ink-soft']};margin-left:14px}
ul,ol{list-style:none}
.card li{display:flex;justify-content:space-between;gap:24px;padding:5px 0;font-size:34px;line-height:1.35}
.card li b{white-space:nowrap}
.plain li{display:block;padding:12px 0;font-size:36px}
.mac{display:grid;grid-template-columns:repeat(4,1fr);margin-top:18px;padding-top:18px;border-top:2px solid ${C.line}}
.mac b{display:block;font:800 46px/1.1 PF}.mac span{font-size:28px;color:${C['ink-soft']}}
.level .body{gap:20px}.level .card{padding:26px 36px}.lv{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.lv span{background:${C.gold};color:${C.navy};font-size:38px;font-weight:500;line-height:1;padding:20px 32px;border-radius:40px;white-space:nowrap}
.steps{counter-reset:s;display:flex;flex-direction:column;gap:36px}
.steps li{counter-increment:s;position:relative;padding-left:120px;min-height:84px}.steps li:last-child{display:flex;align-items:center}
.steps li:before{content:counter(s);position:absolute;left:0;top:0;width:84px;height:84px;border-radius:50%;background:${C.navy};color:${C.gold};font:800 46px/1 PF;font-variant-numeric:lining-nums;display:flex;align-items:center;justify-content:center}
.steps b{display:block;font-size:42px}.steps span{color:${C['ink-soft']}}
.tab{width:100%;border-collapse:separate;border-spacing:0;border-radius:24px;overflow:hidden;border:2px solid ${C.line};font-variant-numeric:tabular-nums}
th{background:${C['navy-light']};color:${C.cream};font-weight:500;font-size:32px;padding:20px 14px;text-align:right}
td{padding:22px 14px;text-align:right;background:${C.white}}tr:nth-child(odd) td{background:${C.cream}}
th:first-child,td:first-child{text-align:left;padding-left:32px}th:last-child,td:last-child{padding-right:32px}
a{color:inherit;font-weight:500;text-decoration:underline;text-decoration-color:${C.gold};text-decoration-thickness:5px;text-underline-offset:9px}
</style><body>${pages.join('')}<script>
document.fonts.ready.then(()=>{const o=[];document.querySelectorAll('.page').forEach((p,i)=>{const b=p.querySelector('.body');const w=[...p.querySelectorAll('.card,.card li,table')].some(e=>e.scrollWidth>e.clientWidth+1);const kids=[...b.children];const h=kids.length?kids.at(-1).getBoundingClientRect().bottom-b.getBoundingClientRect().top:0;if(h>1793||w)o.push((i+1)+':'+Math.round(h)+(w?' sirina':''))});document.body.dataset.overflow=o.join('; ')||'ok';document.body.dataset.pages=document.querySelectorAll('.page').length})
</script></body></html>`;
}
