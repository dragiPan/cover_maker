// Stick figure u stilu "stick figure creator" (split karusel; vlasnik trazio 3. 12. 2026): puna okrugla glava,
// telo i udovi su linije sa zaobljenim krajevima, poza = uglovi zglobova. Emocije pokazuju SAMO usta (bez ociju);
// ljutnja dobija "kenjaru" (venu) na uglu glave, motivacija auru (power-up). Rekviziti su puni oblici u DRUGOJ boji (accent),
// a figura ima oreol boje pozadine, da se ne stapa sa kaucem, tegom i drugim likovima (praksa za citljive stick scene).
// Jedinice su jedinice mreze (scena 28 x 24). Uglovi su apsolutni, u stepenima: 0 = nadole, 90 = desno, -90 = levo, 180 = gore.
import { crownPlaced } from './brand.mjs';
import { iconInner } from './icons.mjs';

const D = Math.PI / 180;
const v = (a, len) => [Math.sin(a * D) * len, Math.cos(a * D) * len];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const f2 = (n) => n.toFixed(2);
const f0 = (a, flip) => (flip ? -a : a);

export const BODY = { head: 2.4, torso: 6.8, neck: -0.25, shoulder: 1.0, upper: 3.8, fore: 3.6, thigh: 4.8, shin: 4.6, sw: 1.6, halo: 0.9 };

/**
 * Poze: torso (kuk -> vrat), head (opciono, pravac glave), arms [[nadlaktica, podlaktica] levo, desno], legs [[butina, potkolenica] ...].
 * side: bocna poza (gleda udesno; flip okrece), usta su na prednjoj strani lica. mouth: [napred, nadole, rot] rucno.
 */
export const POSES = {
  stand: { torso: 180, arms: [[-28, -12], [28, 12]], legs: [[-14, -6], [14, 6]] },
  flex: { torso: 180, arms: [[-95, 175], [95, -175]], legs: [[-18, -8], [18, 8]] },
  powerup: { torso: 180, arms: [[-48, -8], [48, 8]], legs: [[-48, 6], [48, -6]] }, // cucanj, pesnice dole, kao power-up
  squat: { torso: 180, arms: [[-80, -115], [80, 115]], legs: [[-62, 8], [62, -8]] }, // ruke rasirene na sipki u visini vrata
  tired: { torso: 186, head: 200, arms: [[-75, -105], [70, 125]], legs: [[-55, 18], [50, -2]] }, // umoran cucanj: glava dole, sipka nakrivo, kolena popustaju
  plan: { torso: 180, arms: [[-50, -95], [15, -100]], legs: [[-14, -6], [14, 6]] }, // plan u levoj ruci sa strane, desna pise
  snack: { torso: 180, arms: [[-28, -12], [35, 165]], legs: [[-14, -6], [14, 6]] }, // saka kod usta
  hips: { torso: 180, arms: [[-50, 25], [50, -25]], legs: [[-18, -8], [18, 8]] },
  cheers: { torso: 180, arms: [[-28, -12], [115, 165]], legs: [[-14, -6], [14, 6]] },
  wave: { torso: 180, arms: [[-28, -12], [105, 150]], legs: [[-14, -6], [14, 6]] },
  sit: { torso: 188, arms: [[25, 75], [12, 70]], legs: [[90, 0], [86, -4]], side: true },
  eat: { torso: 180, arms: [[25, 150], [12, 75]], legs: [[90, 0], [86, -4]], side: true },
  lie: { torso: -90, arms: [[80, 100], [95, 85]], legs: [[125, 60], [90, 90]], mouth: [1.25, 0.6, -25] }, // lezi na ledjima: lice gleda nagore (vektor 'right'), usta ka telu,
  slump: { torso: 168, head: 140, arms: [[14, 6], [22, 12]], legs: [[-4, 0], [6, 2]], side: true },
};

/** Tacke skeleta za pozu, kuk u (0,0). */
function joints(pose, flip) {
  const f = (a) => (flip ? -a : a);
  const B = BODY, hip = [0, 0];
  const neck = add(hip, v(f(pose.torso), B.torso));
  const sh = add(hip, v(f(pose.torso), B.torso - B.shoulder));
  const ha = f(pose.head ?? pose.torso);
  const head = add(neck, v(ha, B.neck + B.head));
  const limb = (o, [a, b], l1, l2) => { const m = add(o, v(f(a), l1)); return [o, m, add(m, v(f(b), l2))]; };
  const arms = pose.arms.map((a) => limb(sh, a, B.upper, B.fore));
  const legs = pose.legs.map((l) => limb(hip, l, B.thigh, B.shin));
  return { hip, neck, head, ha, arms, legs };
}

const pts = (j) => [j.neck, j.head, ...j.arms.flat(), ...j.legs.flat()];

/** Usta u lokalnim koordinatama glave (+y = ka bradi), boja pozadine na punoj glavi. */
const MOUTHS = {
  smile: (c) => `<path d="M-0.85 -0.25Q0 0.75 0.85 -0.25" fill="none" stroke="${c}" stroke-width="0.42" stroke-linecap="round"/>`,
  grin: (c) => `<path d="M-0.95 -0.35Q0 1.5 0.95 -0.35Z" fill="${c}"/>`,
  frown: (c) => `<path d="M-0.85 0.35Q0 -0.6 0.85 0.35" fill="none" stroke="${c}" stroke-width="0.42" stroke-linecap="round"/>`,
  flat: (c) => `<path d="M-0.7 0H0.7" stroke="${c}" stroke-width="0.42" stroke-linecap="round"/>`,
  shout: (c) => `<ellipse cx="0" cy="0.1" rx="0.7" ry="0.85" fill="${c}"/>`,
  grit: (c, fg) => `<rect x="-0.95" y="-0.4" width="1.9" height="0.8" rx="0.25" fill="${c}"/><path d="M-0.95 0H0.95M-0.3 -0.4V0.4M0.3 -0.4V0.4" stroke="${fg}" stroke-width="0.14"/>`,
};

/**
 * Stick figura: {pose, x, floor?=22.5 (najniza tacka), y? (kuk, umesto floor), flip?, crown?, face?, anger?, aura? (super saiyan plamen), hair?, belly?, sweat?,
 *   hold?:[{icon, at:"R"|"L"|"both", s, dx, dy, rot} | {bar:true, at:"both", half?}]}
 * fg = figura, bg = pozadina (oreol, usta), accent = rekviziti u rukama, aura, vena.
 */
export function stickFigure(o, fg, bg, accent = fg) {
  const pose = typeof o.pose === 'string' ? POSES[o.pose] : o.pose;
  if (!pose) throw new Error(`Nepoznata poza "${o.pose}". Postoje: ${Object.keys(POSES).join(', ')}`);
  const j = joints(pose, o.flip);
  const B = BODY;
  const lowest = Math.max(...pts(j).map((p) => p[1]), j.head[1] + B.head) + B.sw / 2;
  const off = [o.x ?? 14, o.y ?? (o.floor ?? 22.5) - lowest];
  const P = (p) => `${f2(p[0] + off[0])} ${f2(p[1] + off[1])}`;
  const line = (ps) => `M${ps.map(P).join('L')}`;
  const d = [line([j.hip, j.neck]), ...j.arms.map(line), ...j.legs.map(line)].join('');
  const hc = add(j.head, off), up = v(j.ha, 1), right = [-up[1], up[0]], headRot = 180 - j.ha;
  let out = '';
  if (o.aura) { // power-up kao super saiyan: plamena aura IZA figure (siljci nagore) + unutrasnji sloj boje pozadine
    const feet = Math.max(...j.legs.map((l) => l[2][1]));
    const c = add([0, (j.head[1] - B.head + feet) / 2 + 1], off), ry = (feet - j.head[1] + B.head) / 2 + 2.4, rx = 9;
    const flame = (k) => {
      const p = [];
      for (let t = 0; t < 360; t += 7.5) {
        const up = Math.cos(t * D); // 1 = vrh
        const spike = up > -0.2 && Math.round(t / 7.5) % 2 ? 1 + 0.5 * Math.max(up, 0) ** 1.5 + 0.12 : 1;
        p.push([c[0] + Math.sin(t * D) * rx * k * (up > 0 ? 1 - 0.35 * up ** 2 : 1), c[1] - Math.cos(t * D) * ry * k * spike]);
      }
      return `M${p.map((q) => `${f2(q[0])} ${f2(q[1])}`).join('L')}Z`;
    };
    out += `<path d="${flame(1)}" fill="${accent}" stroke="${accent}" stroke-width="0.6" stroke-linejoin="round"/>`;
    out += `<path d="${flame(0.78)}" fill="${bg}" fill-opacity="0.55"/>`;
  }
  // oreol boje pozadine: figura se odvaja od rekvizita i drugih likova
  out += `<path d="${d}" fill="none" stroke="${bg}" stroke-width="${B.sw + B.halo}" stroke-linecap="round" stroke-linejoin="round"/>`;
  out += `<circle cx="${f2(hc[0])}" cy="${f2(hc[1])}" r="${B.head + B.halo / 2}" fill="${bg}"/>`;
  out += `<path d="${d}" fill="none" stroke="${fg}" stroke-width="${B.sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
  out += `<circle cx="${f2(hc[0])}" cy="${f2(hc[1])}" r="${B.head}" fill="${fg}"/>`;
  if (o.belly) { // stomak: blagi "bump" koji strci iz profila trupa (napred kod bocnih poza; belly:"left" = na levu stranu)
    const t = v(f0(pose.torso, o.flip), 1), dir = pose.side ? (o.flip ? -1 : 1) : o.belly === 'left' ? -1 : 1;
    const nv = [-t[1] * dir, t[0] * dir], d = 1.6, L = B.torso;
    const A = add(add(j.hip, [t[0] * L * -0.04, t[1] * L * -0.04]), off), Bp = add(add(j.hip, [t[0] * L * 0.5, t[1] * L * 0.5]), off);
    const c1 = [A[0] + nv[0] * d * 1.3 + t[0] * 0.6, A[1] + nv[1] * d * 1.3 + t[1] * 0.6], c2 = [Bp[0] + nv[0] * d * 1.3 - t[0] * 1.4, Bp[1] + nv[1] * d * 1.3 - t[1] * 1.4];
    out += `<path d="M${f2(A[0])} ${f2(A[1])}C${f2(c1[0])} ${f2(c1[1])} ${f2(c2[0])} ${f2(c2[1])} ${f2(Bp[0])} ${f2(Bp[1])}Z" fill="${fg}" stroke="${fg}" stroke-width="${B.sw}" stroke-linejoin="round"/>`;
  }
  if (o.hair) { // super saiyan kosa (opciono; vlasnik je ne zeli uz auru): siljci na temenu u boji aure
    const spikes = [-50, -25, 0, 25, 50].map((a) => {
      const base1 = add(hc, v(j.ha + a - 11, B.head * 0.9)), base2 = add(hc, v(j.ha + a + 11, B.head * 0.9)), tip = add(hc, v(j.ha + a * 1.25, B.head + 2.2 - Math.abs(a) / 50));
      return `M${f2(base1[0])} ${f2(base1[1])}L${f2(tip[0])} ${f2(tip[1])}L${f2(base2[0])} ${f2(base2[1])}Z`;
    }).join('');
    out += `<path d="${spikes}" fill="${fg}" stroke="${fg}" stroke-width="0.3" stroke-linejoin="round"/>`;
  }
  if (o.sweat) { // kapi znoja pored glave (crtane, ne emoji)
    const drop = (p, s) => `<path transform="translate(${f2(p[0])} ${f2(p[1])}) scale(${s})" d="M0 -1.2C0.5 -0.4 0.8 0 0.8 0.4A0.8 0.8 0 0 1 -0.8 0.4C-0.8 0 -0.5 -0.4 0 -1.2Z" fill="${fg}"/>`;
    out += drop(add(hc, add(v(j.ha, 1.2), [right[0] * 3.4, right[1] * 3.4])), 0.9) + drop(add(hc, add(v(j.ha, -0.6), [right[0] * 4.1, right[1] * 4.1])), 0.7) + drop(add(hc, add(v(j.ha, 0.8), [-right[0] * 3.5, -right[1] * 3.5])), 0.8);
  }
  if (o.face && o.face !== 'none') {
    if (!MOUTHS[o.face]) throw new Error(`Nepoznat izraz "${o.face}". Postoje: ${Object.keys(MOUTHS).join(', ')}`);
    const sgn = o.flip ? -1 : 1;
    const [fw, dn, rot] = pose.mouth ?? (pose.side ? [1.25, 0.55, -25] : [0, 0.95, 0]);
    const m = [hc[0] - up[0] * dn + right[0] * fw * sgn, hc[1] - up[1] * dn + right[1] * fw * sgn];
    out += `<g transform="translate(${f2(m[0])} ${f2(m[1])}) rotate(${f2(headRot + rot * sgn)}) scale(${pose.side ? 0.7 : 1} 1)">${MOUTHS[o.face](bg, fg)}</g>`;
  }
  if (o.anger) { // "kenjara": cetiri savijene crtice na gornjem desnom uglu glave
    const c = add(hc, add(v(j.ha, 2.9), [right[0] * 2.9, right[1] * 2.9]));
    const q = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => `M${sx} ${sy * 0.3}Q${sx * 0.3} ${sy * 0.3} ${sx * 0.3} ${sy}`).join('');
    out += `<g transform="translate(${f2(c[0])} ${f2(c[1])}) rotate(${f2(headRot)}) scale(1.05)"><path d="${q}" fill="none" stroke="${fg}" stroke-width="0.5" stroke-linecap="round"/></g>`;
  }
  for (const h of [].concat(o.hold ?? [])) {
    const hand = (k) => add(j.arms[k][2], off);
    const at = h.at === 'L' ? hand(0) : h.at === 'both' ? [(hand(0)[0] + hand(1)[0]) / 2, (hand(0)[1] + hand(1)[1]) / 2] : hand(1);
    const s = h.s ?? 0.4, c = [at[0] + (h.dx ?? 0), at[1] + (h.dy ?? 0)];
    if (h.bar) { // sipka sa pločama u stick stilu: duzina 2 x half, ploce na krajevima; prati nagib izmedju saka
      const hl = h.half ?? 10, a = Math.atan2(hand(1)[1] - hand(0)[1], hand(1)[0] - hand(0)[0]) / D;
      const pl = (x) => `<rect x="${f2(x - 0.9)}" y="-3.1" width="1.8" height="6.2" rx="0.5" fill="${accent}" stroke="${bg}" stroke-width="0.3"/>`;
      out += `<g transform="translate(${f2(c[0])} ${f2(c[1])}) rotate(${f2(a)})"><path d="M${-hl} 0H${hl}" stroke="${accent}" stroke-width="0.8" stroke-linecap="round"/>${pl(-hl + 1.6)}${pl(hl - 1.6)}</g>`;
      continue;
    }
    out += `<g transform="translate(${f2(c[0])} ${f2(c[1])}) rotate(${h.rot ?? 0}) scale(${s}) translate(-12 -12)" fill="${h.color === "fg" ? fg : accent}" stroke="none">${iconInner(h.icon)}</g>`;
  }
  if (o.crown) {
    // kruna nakrivo udesno 16 deg u odnosu na pravac glave (2.6); glava je puna pa je razmak samo 0.4
    const rot = 16 + headRot, R = B.head + 0.4;
    out += crownPlaced({ ax: hc[0] + R * Math.sin(rot * D), ay: hc[1] - R * Math.cos(rot * D), rot, s: o.crownS ?? 0.043, fill: fg, knockoutColor: bg });
  }
  return out;
}

/** Puni rekviziti u stick stilu: {prop:"sofa"|"table"|"chair"|"barbell", x, w, floor?}. Odvajanje delova je linija boje pozadine. */
export function stickProp(o, fg, bg) {
  const fl = o.floor ?? 22.5, x = o.x ?? 2;
  if (o.prop === 'sofa') {
    const w = o.w ?? 13, seat = fl - 1.2;
    return `<rect x="${x + 0.9}" y="${seat - 7}" width="${w - 1.8}" height="5" rx="1.2" fill="${fg}"/>` + // naslon
      `<rect x="${x}" y="${seat - 3.6}" width="${w}" height="3.6" rx="1" fill="${fg}" stroke="${bg}" stroke-width="0.5"/>` + // sediste
      `<rect x="${x - 0.4}" y="${seat - 4.8}" width="2.2" height="4.8" rx="1" fill="${fg}" stroke="${bg}" stroke-width="0.5"/>` +
      `<rect x="${x + w - 1.8}" y="${seat - 4.8}" width="2.2" height="4.8" rx="1" fill="${fg}" stroke="${bg}" stroke-width="0.5"/>` +
      `<path d="M${x + 1} ${seat}v1.2M${x + w - 1} ${seat}v1.2" stroke="${fg}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  if (o.prop === 'table') {
    const w = o.w ?? 8, h = o.h ?? 7.5, top = fl - h;
    return `<rect x="${x}" y="${top}" width="${w}" height="1" rx="0.5" fill="${fg}"/>` +
      `<path d="M${x + 1} ${top + 0.5}V${fl}M${x + w - 1} ${top + 0.5}V${fl}" stroke="${fg}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  if (o.prop === 'chair') { // bocna stolica; x = levi kraj sedista, seat = visina sedista
    const seat = o.seat ?? 17.9, w = o.w ?? 4;
    return `<rect x="${x}" y="${seat}" width="${w}" height="0.9" rx="0.45" fill="${fg}"/>` +
      `<path d="M${x + 0.45} ${seat - 5}V${fl}M${x + w - 0.45} ${seat + 0.5}V${fl}" stroke="${fg}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  if (o.prop === 'bowl') { // cinija sa hranom: polukrug + dva brega (prost oblik); x = sredina, y = dno cinije
    const r = (o.w ?? 4) / 2, y = o.y ?? fl;
    return `<circle cx="${x - r * 0.38}" cy="${y - r * 0.62}" r="${r * 0.5}" fill="${fg}" stroke="${bg}" stroke-width="0.35"/>` +
      `<circle cx="${x + r * 0.32}" cy="${y - r * 0.6}" r="${r * 0.58}" fill="${fg}" stroke="${bg}" stroke-width="0.35"/>` +
      `<path d="M${x - r} ${y - r * 0.62}H${x + r}A${r} ${r * 0.62} 0 0 1 ${x - r} ${y - r * 0.62}Z" fill="${fg}" stroke="${bg}" stroke-width="0.35"/>`;
  }
  if (o.prop === 'barbell') { // sipka spustena na pod; x = sredina
    const hl = (o.w ?? 16) / 2, y = fl - 3.1, pl = (px) => `<rect x="${px - 0.9}" y="${fl - 6.2}" width="1.8" height="6.2" rx="0.5" fill="${fg}"/>`;
    return `<path d="M${x - hl} ${y}H${x + hl}" stroke="${fg}" stroke-width="0.8" stroke-linecap="round"/>` + pl(x - hl + 1.6) + pl(x + hl - 1.6);
  }
  throw new Error(`Nepoznat rekvizit "${o.prop}" (sofa, table, chair, bowl, barbell)`);
}

export const posesList = () => Object.keys(POSES);
export const facesList = () => Object.keys(MOUTHS);
