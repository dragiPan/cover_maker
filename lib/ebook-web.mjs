// Web verzija e-booka: isti HTML kao za PDF, u jednom samostalnom fajlu za browser na telefonu (fontovi ugradjeni i svedeni na koriscena slova).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const CSS = (bg) => `html{background:${bg};-webkit-text-size-adjust:100%;text-size-adjust:100%}body{margin:0 auto}
.page{height:auto;padding-bottom:72px}.body{height:auto}.page.navy{height:100vh;min-height:1500px;max-height:2400px}.page.navy .body{height:100%}
.tab tr{position:relative}.tab a:after{content:"";position:absolute;inset:0}
</style>`;
// „Nazad“ uvek vraca na tabelu, ma koliko puta je kliknuto.
const JS = `<script>try{history.scrollRestoration='manual'}catch(_){}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const h=a.getAttribute('href');try{history[location.hash?'replaceState':'pushState'](null,'',h)}catch(_){}document.querySelector(h).scrollIntoView()}));
addEventListener('popstate',()=>{const t=location.hash&&document.querySelector(location.hash);(t||document.querySelector('.tab').closest('.page')).scrollIntoView()})</script></body>`;

export async function ebookWeb(html, bg) {
  const text = html.replace(/<style>[\s\S]*?<\/style>|<script>[\s\S]*?<\/script>|<[^>]+>/g, '') + '0123456789';
  let out = html;
  for (const [all, url] of html.matchAll(/url\("(file:[^"]+)"\)/g)) {
    const font = await subsetFont(readFileSync(fileURLToPath(url)), text, { targetFormat: 'woff2' });
    out = out.replace(all, () => `url("data:font/woff2;base64,${font.toString('base64')}")`);
  }
  out = out.replace('<meta charset="utf-8">', (m) => `${m}<meta name="viewport" content="width=1080">`)
    .replace('</style>', () => CSS(bg))
    .replace(/<script>[\s\S]*?<\/script>\s*<\/body>/, () => JS);
  if (out.includes('file:')) throw new Error('Web verzija ima link ka lokalnom fajlu.');
  return out;
}
