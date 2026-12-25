// 「おもちゃの せかい」の うごく もの：せんろの ゆか（floor_27）を はしる きしゃと、メリーゴーランドの うま
// きしゃは「つみきの おしろ」（furn_114）に ついて くる。せんろの ゆかが ない ときや、かざりかたが あわない ときは、おしろの 門で とまって いる
// へやの 絵（SVG）を 描き直すと スマホで 重いので、うごく ものだけを うすい canvas に 描き、手前の ものに かくれる 所は けしゴムのように けす
import { HW, HH } from './geo.js';

const f1 = v => Math.round(v * 10) / 10, LINE = '#5a3324';
const shade = (h, k) => '#' + [1, 3, 5].map(a => Math.round(Math.max(0, Math.min(255, parseInt(h.slice(a, a + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

// ---- せんろ。マスの 数で あらわす 角の まるい 四角（ゆかの 絵 pattern.js と 同じ 線） ----
export const TRACK = 'floor_27', CASTLE = 'furn_114', MERRY = 'furn_115';
const RAIL = { i0: 1.5, i1: 5.5, j0: 1.5, j1: 5.5, r: 1 };
const { i0, i1, j0, j1, r: RR } = RAIL, ARC = Math.PI / 2 * RR, V = j1 - j0 - 2 * RR, U = i1 - i0 - 2 * RR;
export const LAP = 2 * (U + V) + 4 * ARC;
// s = おくの 角を 出てからの 長さ → [i, j, むき]。門を 出て、手前を まわり、まどの 下を とおって もどる
export function railAt(s) {
  s = ((s % LAP) + LAP) % LAP;
  const legs = [[i0, j0 + RR, 90], [i0 + RR, j1, 0], [i1, j1 - RR, -90], [i1 - RR, j0, 180]], len = [V, U, V, U];
  for (let k = 0; k < 4; k++) {
    const [i, j, a] = legs[k], t = a * Math.PI / 180, c = Math.cos(t), n = Math.sin(t);
    if (s < len[k]) return [i + c * s, j + n * s, t];
    s -= len[k];
    if (s < ARC) { const q = s / RR, x = i + c * len[k], y = j + n * len[k]; return [x + RR * (c * Math.sin(q) + n * (1 - Math.cos(q))), y + RR * (n * Math.sin(q) - c * (1 - Math.cos(q))), t - q]; } // 左まわり
    s -= ARC;
  }
  return [i0, j0 + RR, Math.PI / 2];
}
// ゆかの 絵に つかう 線（1マス = 40）
export const railPath = (o = 0) => { const q = v => +(v * 40).toFixed(2), R = RR + o, a = `A${q(R)} ${q(R)} 0 0 0 `; return `M${q(i0 - o)} ${q(j0 + RR)}V${q(j1 - RR)}${a}${q(i0 + RR)} ${q(j1 + o)}H${q(i1 - RR)}${a}${q(i1 + o)} ${q(j1 - RR)}V${q(j0 + RR)}${a}${q(i1 - RR)} ${q(j0 - o)}H${q(i0 + RR)}${a}${q(i0 - o)} ${q(j0 + RR)}z`; }; // o = 外がわへ ずらす マスの数
// その マスに せんろが かかって いるか
export const onRail = (i, j) => CELLS.some(([a, b]) => a > i - .2 && a < i + 1.2 && b > j - .2 && b < j + 1.2);
const STEP = .25, CELLS = Array.from({ length: Math.floor(LAP / STEP) }, (_, k) => railAt(k * STEP));

// ---- おしろの 門（おしろの まん中が 0,0。よこ 3マスの まん中、前の 面は j = 1） ----
export const GATE = { w: .315, spring: 32.3, top: 45.4 }; // 本物の おしろの絵の 門（draw.js の STAND と LIFT で、絵の門の 前の はしを ここに 合わせて ある）
const gatePts = (() => { const { w, spring, top } = GATE, l = [[-w, 0], [-w, spring]]; for (let k = 1; k < 8; k++) { const t = Math.PI * (1 - k / 8); l.push([Math.cos(t) * w, spring + Math.sin(t) * (top - spring)]); } return [...l, [w, spring], [w, 0]].map(([i, z]) => [(i - 1) * HW, (i + 1) * HH - z]); })();
const hull = l => { const p = l.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const h = []; for (const a of q) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], a) <= 0) h.pop(); h.push(a); } h.pop(); return h; }; return [...half(p), ...half(p.reverse())]; };
const f2 = p => f1(p[0]) + ' ' + f1(p[1]);
const toD = l => 'M' + l.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'z';
export const GATE_D = toD(gatePts);
// 門の あなと、そこから 前へ 出て きた ところ。きしゃは この 中だけ 見える
export const GATE_OUT = toD(hull([...gatePts, ...gatePts.map(([x, y]) => [x - HW * 2.4, y + HH * 2.4])]));

// ---- 車両。どの むきでも 描ける ように、かんたんな 立体を くみあわせる。もどり値は [形, 色, 線の 色, 線の 太さ, こさ] の 列 ----
// 色 = 1色か { g: [x0, y0, x1, y1], c: [色...] }（グラデーション）か ''（ぬらない）。おしろの絵と そろえた 木の おもちゃの 見た目：細い こげ茶の 線・木目・角の つや
export const TS = .84; // きしゃの 大きさ（門を とおれるように）
export const CARS = [['loco', 0], ['blocks', .98 * TS], ['seat', 1.84 * TS]]; // [車両, 先頭からの きょり]
const WOOD = { red: '#dc5648', blue: '#4585ba', yellow: '#f0b94e', green: '#74ad63', plain: '#deb385', dark: '#7d5038' }, EDGE = '#5b3829', THIN = .55;
const BODY = { loco: WOOD.red, blocks: WOOD.blue, seat: WOOD.yellow };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export function car(kind, t) {
  const c = Math.cos(t), n = Math.sin(t), out = [], q = (u, v, z) => { u *= TS; v *= TS; z *= TS; const i = u * c - v * n, j = u * n + v * c; return [(i - j) * HW, (i + j) * HH - z]; };
  const add = (l, col, w = THIN) => out.push([toD(l), col, EDGE, w]);
  const lit = (ni, nj, nz) => .89 + .22 * nz + .09 * nj - .12 * ni, seen = (ni, nj, nz) => .612 * (ni + nj) + .5 * nz > .001;
  // 木の 面。上から 下へ 少し 暗く、角の 内がわに つや、四角い 面には 木目
  const face = (l, col, k, grain = true) => {
    const ys = l.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), m = l.reduce((a, p) => [a[0] + p[0] / l.length, a[1] + p[1] / l.length], [0, 0]);
    add(l, { g: [0, y0, 0, y1], c: [shade(col, k * 1.07), shade(col, k * .9)] });
    const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (grain && l.length === 4) { // 木目は 長い ほうへ
      const [a, b, d, e] = len(l[0], l[1]) >= len(l[1], l[2]) ? l : [l[1], l[2], l[3], l[0]], h = len(a, e), no = Math.min(4, Math.floor(h / 2.2));
      for (let x = 1; x <= no; x++) { const r = x / (no + 1), f = .1 + .16 * (x % 2), g = .92 - .2 * (x % 3 === 1), p0 = mix(mix(a, e, r), mix(b, d, r), f), p1 = mix(mix(a, e, r), mix(b, d, r), g), w = (x % 2 ? 1 : -1) * Math.min(.9, h * .08); out.push([`M${f2(p0)}Q${f2([mix(p0, p1, .4)[0], mix(p0, p1, .4)[1] + w])} ${f2(p1)}`, '', shade(col, k * .55), .4, .5]); }
    }
    if (y1 - y0 > 2.6) out.push([toD(l.map(p => mix(p, m, Math.min(.3, .95 / (len(p, m) || 1))))), '', '#fff4dc', .5, .42]);
  };
  // u0〜u1 に のびる 柱。sec = 切り口 [v, z]（左まわり）
  const bar = (u0, u1, sec, col) => {
    sec.forEach(([v0, z0], k) => { const [v1, z1] = sec[(k + 1) % sec.length], a = (z1 - z0) / 34, b = -(v1 - v0), d = Math.hypot(a, b) || 1, nv = a / d, nz = b / d, m = [-n * nv, c * nv, nz]; if (seen(...m)) face([q(u0, v0, z0), q(u1, v0, z0), q(u1, v1, z1), q(u0, v1, z1)], col, lit(...m)); });
    for (const [u, k] of [[u0, -1], [u1, 1]]) if (seen(c * k, n * k, 0)) face(sec.map(([v, z]) => q(u, v, z)), col, lit(c * k, n * k, 0), false);
  };
  const rect = (v, z0, z1) => [[-v, z0], [v, z0], [v, z1], [-v, z1]], round = (r, z, e = 20) => Array.from({ length: e }, (_, k) => { const a = k * 2 * Math.PI / e; return [Math.cos(a) * r, z + Math.sin(a) * r * 34]; });
  // よこむきの 丸太。めんの さかいめに 線を 出さず、上に つやを 入れる
  const log = (u0, u1, r, z, col) => {
    const l = round(r, z), back = l.map(([v, h]) => q(u0, v, h)), front = l.map(([v, h]) => q(u1, v, h));
    l.forEach((_, k) => { const a = (k + .5) * 2 * Math.PI / l.length, m = [-n * Math.cos(a), c * Math.cos(a), Math.sin(a)], x = (k + 1) % l.length; if (seen(...m)) { const f = shade(col, .7 + .36 * Math.max(0, m[2]) + .16 * Math.max(0, m[1]) + (m[2] > .72 && m[2] < .97 ? .2 : 0)); out.push([toD([back[k], front[k], front[x], back[x]]), f, f, .35]); } });
    out.push([toD(hull([...back, ...front])), '', EDGE, THIN]);
    if (c + n > 0) face(front, col, 1, false);
  };
  const can = (u, r, z0, z1, col) => { const [x, y] = q(u, 0, 0), rx = f1(r * TS * 39.6), ry = f1(r * TS * 19.8); z0 *= TS; z1 *= TS; out.push([`M${f1(x - rx)} ${f1(y - z1)}V${f1(y - z0)}A${rx} ${ry} 0 0 0 ${f1(x + rx)} ${f1(y - z0)}V${f1(y - z1)}z`, { g: [f1(x - rx), 0, f1(x + rx), 0], c: [shade(col, .82), shade(col, 1.22), shade(col, .95), shade(col, .68)] }, EDGE, THIN], [`M${f1(x - rx)} ${f1(y - z1)}a${rx} ${ry} 0 1 0 ${f1(rx * 2)} 0a${rx} ${ry} 0 1 0 ${f1(-rx * 2)} 0z`, shade(col, 1.12), EDGE, THIN]); };
  const ring = (u, v, z, r) => Array.from({ length: 16 }, (_, k) => q(u + Math.cos(k * Math.PI / 8) * r, v, z + Math.sin(k * Math.PI / 8) * r * 34));
  const side = c - n > 0 ? 1 : -1, wheels = l => l.forEach(([u, r]) => { const z = r * 34; add(ring(u, .25 * side, z, r), shade(WOOD.dark, .7)); face(ring(u, .3 * side, z, r), WOOD.dark, 1, false); add(ring(u, .3 * side, z, r * .62), WOOD.yellow, .4); out.push([toD(ring(u, .3 * side, z, r * .2)), shade(WOOD.dark, .8), 'none', 0]); });
  const far = l => l.map(p => [p, q(p[0], 0, 0)[1]]).sort((a, b) => a[1] - b[1]).forEach(([p]) => p[1]()); // おくから 順に
  const body = BODY[kind];
  if (kind === 'loco') {
    bar(-.44, .46, rect(.27, 5, 11), WOOD.blue); wheels([[-.27, .15], [.05, .12], [.31, .12]]);
    far([[-.24, () => { bar(-.42, -.06, rect(.25, 11, 30), body); if (c - n) { const w = [[-.34, 18], [-.14, 18], [-.14, 27], [-.34, 27]].map(([u, z]) => q(u, .252 * side, z)); add(w, { g: [0, w[2][1], 0, w[0][1]], c: ['#8fc4dc', '#dff3f7'] }); out.push([toD(w), '', shade(WOOD.plain, .95), .9]); } bar(-.48, 0, rect(.3, 30, 33.5), WOOD.yellow); }],
      [.18, () => { log(-.06, .42, .2, 18, body); if (c + n > 0) { add(round(.155, 18).map(([v, z]) => q(.425, v, z)), WOOD.yellow, .45); add(round(.08, 18).map(([v, z]) => q(.43, v, z)), '#fff3cc', .45); } can(.3, .085, 23, 36, WOOD.dark); can(.3, .12, 34, 37.5, WOOD.yellow); can(.08, .08, 23, 27.5, WOOD.yellow); }]]);
  } else {
    bar(-.37, .37, rect(.27, 5, 9), WOOD.plain); wheels([[-.2, .12], [.2, .12]]);
    if (kind === 'blocks') { // つみきを のせた 車両
      bar(-.37, .37, rect(.27, 9, 18), body);
      far([[-.18, () => bar(-.31, -.05, rect(.16, 18, 27), WOOD.green)], [.17, () => bar(.04, .3, [[-.18, 18], [.18, 18], [0, 29]], WOOD.yellow)]]);
    } else { // せもたれの ある、人が のれる 車両
      const back = () => bar(-.37, -.27, rect(.27, 11, 25), body), seat = () => bar(-.27, .27, rect(.23, 11, 14), '#f3dfbd'), front = () => bar(.27, .37, rect(.27, 11, 18), body);
      bar(-.37, .37, rect(.27, 9, 11.5), body); far([[-.32, back], [0, seat], [.32, front]]);
    }
  }
  return out;
}
// id は 中身で 決まる（同じ 絵なら 同じ 文字に なる ように）
export const carSvg = (kind, t) => { let defs = ''; const id = `rT${kind}${Math.round(t * 100)}_`, b = car(kind, t).map(([d, f, s, w, a = 1], k) => { if (f.g) { const [x0, y0, x1, y1] = f.g.map(f1); defs += `<linearGradient id="${id}${k}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}">${f.c.map((q, m) => `<stop offset="${f1(m / (f.c.length - 1) * 10) / 10}" stop-color="${q}"/>`).join('')}</linearGradient>`; f = `url(#${id}${k})`; } return `<path d="${d}" fill="${f || 'none'}" stroke="${s}" stroke-width="${w}"${a < 1 ? ` opacity="${a}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`; }).join(''); return defs + b; };
// 門で とまって いる きしゃ（おしろの まん中が 0,0）
export const PARK = 1.2; // 先頭の 車両の まん中の j。ゆかの 台から はみ出しすぎない 場所
export const parked = id => `<clipPath id="${id}"><path d="${GATE_OUT}"/></clipPath><g clip-path="url(#${id})">${[...CARS].reverse().map(([k, back]) => { const j = PARK - .5 - back; return `<g transform="translate(${f1(-j * HW)},${f1(j * HH)})">${carSvg(k, Math.PI / 2)}</g>`; }).join('')}</g>`;

// ---- メリーゴーランド。馬の ない 絵（_kara）の 上に、馬の 絵（_uma。たてがみの 色ちがい 3とう）を 回しながら 描く ----
// 数字は もとの 絵 1024x1024 の 中の 場所。data/add_pair.py の RIDE と 同じ 式（とまった 絵も 同じ ならび）
const RIDE = { x: 512, y: 643, rx: 150, ry: 66, n: 5, size: .86, box: [262, 86, 536, 854], uma: [228, 200, 126, 204] }; // box = 絵の ある はんい、uma = 馬 1とうの はば・高さと、ぼうの 場所
const ROOF = 'M262 0L268 294L280 372L286 382L298 382L304 417L310 420L316 397L322 398L346 424L364 432L382 434L406 426L418 438L424 466L430 466L436 441L442 442L448 427L472 444L508 454L538 450L574 429L580 443L586 440L592 465L598 466L604 438L616 426L634 433L658 432L682 420L706 397L712 419L718 418L724 385L736 383L742 374L760 274L760 0z';
const COLUMN = 'M438 380L586 380L577 470L572 482L571 652L541 667L484 667L453 652L452 482L446 470z';

// ---- うごかす ----
const inline = new Map(); // 本物の 絵は、けしゴムの 形に する ために データとして もっておく
const load = u => { if (!inline.has(u)) inline.set(u, fetch(u).then(r => r.blob()).then(b => new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); })).catch(() => '')); return inline.get(u); };
async function stencil(svg, css, k) { // 絵を 1まいの 画像に する（400x400、まん中が 200,300）
  for (const u of new Set([...svg.matchAll(/href="(items\/[^"]+)"/g)].map(m => m[1]))) svg = svg.split(u).join(await load(u));
  const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="-200 -300 400 400"><style>${css}</style>${svg}</svg>`);
  await i.decode();
  // 絵の ある 所だけを 切りぬいて、画像に しておく（SVGの まま 毎回 描くと とても 重い）
  const c = document.createElement('canvas'), n = c.width = c.height = Math.round(400 * k), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0, n, n);
  const d = q.getImageData(0, 0, n, n).data; let x0 = n, y0 = n, x1 = 0, y1 = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) return null;
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0); return { c: o, x: x0 / k - 200, y: y0 / k - 300, w: o.width / k, h: o.height / k };}
// 車両 1つと、その 下の やわらかい 影
function paintCar(n, kind, t) {
  n.save(); n.transform(HW, HH, -HW, HH, 0, 0); n.rotate(t); n.scale(.62 * TS, .44 * TS); const r = n.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, 'rgba(58,32,30,.5)'); r.addColorStop(.6, 'rgba(58,32,30,.34)'); r.addColorStop(1, 'rgba(58,32,30,0)'); n.fillStyle = r; n.fillRect(-1, -1, 2, 2); n.restore();
  for (const [d, f, l, w, a = 1] of car(kind, t)) {
    const e = new Path2D(d); n.globalAlpha = a;
    if (f) { if (f.g) { const g = n.createLinearGradient(...f.g); f.c.forEach((q, k) => g.addColorStop(k / (f.c.length - 1), q)); n.fillStyle = g; } else n.fillStyle = f; n.fill(e); }
    if (w) { n.strokeStyle = l; n.lineWidth = w; n.stroke(e); }
  }
  n.globalAlpha = 1;
}
const SPEED = 1.05; // 1秒に すすむ マス
export function initKisha(canvas, done = () => {}) { // done = うまが とまった ときに よぶ
  let fps = 24, late = 0; // 1秒の コマの数
  const g = canvas.getContext('2d'), tmp = document.createElement('canvas'), h = tmp.getContext('2d'), shapes = new Map(), stencils = new Map();
  let raf = 0, last = 0, set = null, s = 0, dir = 1, wait = 0, fast = 0, spin = 0, ride = 0, puffs = [], key = '', made = 0, k = 1;
  const GATE_P = new Path2D(GATE_OUT), ROOF_P = new Path2D(ROOF), COLUMN_P = new Path2D(COLUMN);
  let uma = null; // 馬の 絵
  const PUFF = document.createElement('canvas'); { PUFF.width = PUFF.height = 48; const n = PUFF.getContext('2d'), r = n.createRadialGradient(20, 18, 2, 24, 24, 24); r.addColorStop(0, '#fff'); r.addColorStop(.6, 'rgba(250,246,242,.9)'); r.addColorStop(1, 'rgba(226,216,214,0)'); n.fillStyle = r; n.fillRect(0, 0, 48, 48); } // けむり 1つ（ふちが やわらかい）
  const BULB = document.createElement('canvas'); { BULB.width = BULB.height = 48; const n = BULB.getContext('2d'), r = n.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, '#fffdf0'); r.addColorStop(.25, 'rgba(255,240,160,.9)'); r.addColorStop(1, 'rgba(255,226,120,0)'); n.fillStyle = r; n.fillRect(0, 0, 48, 48); } // 光る まめでんきゅう
  // むきごとの 車両の 絵（1しゅうで 96とおり）。1回 描いたら とって おく
  const sprite = (kind, t) => { const q = ((Math.round(t / Math.PI * 48) % 96) + 96) % 96, id = kind + q + '/' + k.toFixed(2); if (!shapes.has(id)) { const c = document.createElement('canvas'), n = c.getContext('2d'); c.width = Math.ceil(76 * k); c.height = Math.ceil(72 * k); n.setTransform(k, 0, 0, k, 38 * k, 50 * k); n.lineJoin = n.lineCap = 'round'; paintCar(n, kind, q * Math.PI / 48); shapes.set(id, c); } return shapes.get(id); };
  // もの 1つを かさなりの 順に くらべる。手前に ある ものだけ けしゴムに つかう
  const inFront = (o, a) => !(o.i + o.w <= a.i || o.j + o.d <= a.j) && (o.i >= a.i + a.w || o.j >= a.j + a.d);
  // 1つ 描いて、手前の ものに かくれる 所を けしてから、本番の canvas へ うつす。b = 画面の はんい
  function layer(b, draw, area, skip, light) { // light = よるも 暗く しないで かさねる 光
    const [x, y, w, ht] = b, W = Math.ceil(w * k), Hh = Math.ceil(ht * k); if (tmp.width < W || tmp.height < Hh) { tmp.width = Math.max(tmp.width, W); tmp.height = Math.max(tmp.height, Hh); }
    const X = Math.round(x * k), Y = Math.round(y * k); h.setTransform(1, 0, 0, 1, 0, 0); h.globalCompositeOperation = 'source-over'; h.clearRect(0, 0, W, Hh);
    h.setTransform(k, 0, 0, k, -X, -Y); if (draw) { h.save(); draw(h); h.restore(); }
    if (set.night && draw) { h.globalCompositeOperation = 'source-atop'; h.fillStyle = area.id === MERRY ? 'rgba(70,50,120,.16)' : 'rgba(28,34,112,.4)'; h.fillRect(x - 2, y - 2, w + 4, ht + 4); h.globalCompositeOperation = 'source-over'; }
    if (light) { h.save(); light(h); h.restore(); }
    for (const o of set.objs) {
      if (o.n === skip || !o.img || !(o.gate && area.id !== MERRY ? inGate(o, area) : inFront(o, area)) || o.x + o.img.x > x + w || o.x + o.img.x + o.img.w < x || o.y + o.img.y > y + ht || o.y + o.img.y + o.img.h < y) continue;
      h.save(); h.globalCompositeOperation = 'destination-out';
      if (o.gate && area.id !== MERRY) { const c = new Path2D(); c.rect(-400, -500, 800, 800); c.addPath(GATE_P); h.translate(o.x, o.y); h.clip(c, 'evenodd'); h.translate(-o.x, -o.y); }
      h.drawImage(o.img.c, o.x + o.img.x, o.y + o.img.y, o.img.w, o.img.h); h.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(tmp, 0, 0, W, Hh, X - set.ox, Y - set.oy, W, Hh); g.setTransform(k, 0, 0, k, -set.ox, -set.oy);
  }
  const name = p => p.svg + (set.night ? 1 : 0) + k.toFixed(2);
  const inGate = (o, a) => a.j < o.j + o.d + 1 && a.i < o.i + o.w + 1; // おしろ：門より 前（1マスまで）と おくの 車両
  const P = (i, j, z = 0) => [set.P(i, j)[0], set.P(i, j)[1] - z];
  const glow = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col + a + ')'); q.addColorStop(1, col + '0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // きしゃを すすめて、描く ものを おくから 順に かえす [場所, 描く しごと]
  function train(dt) {
    const jobs = [], put = (...a) => jobs.push([a[2], () => layer(...a)]);
    const free = set.free;
    if (wait > 0) wait -= dt; else { s += dir * dt * SPEED * (fast > 0 ? 2 : 1); if (fast > 0) fast -= dt; if (free) { if (s > free[1]) { s = free[1]; dir = -1; wait = 1.2; } if (s < free[0]) { s = free[0]; dir = 1; wait = 1.2; } } else s %= LAP; }
    const list = CARS.map(([kind, back], n) => { const [i, j, t] = railAt(s - back); return { kind, i, j, t, n, p: P(i, j) }; });
    // よるは、ライトが せんろを てらす
    const a = list[0], f = railAt(s + .45 * TS), lamp = P(f[0], f[1], 18 * TS), front = Math.cos(a.t) + Math.sin(a.t);
    if (set.night) { const e = railAt(s + 1.15), m = P(e[0], e[1], 2); put([m[0] - 34, m[1] - 20, 68, 40], null, { i: e[0] - .3, j: e[1] - .3, w: .6, d: .6 }, 0, q => { q.translate(m[0], m[1]); q.scale(1, .55); glow(q, 0, 0, 33, 'rgba(255,226,120,', .75); }); }
    for (const c of list.slice().sort((x, y) => x.i + x.j - y.i - y.j)) {
      const [x, y] = c.p; put([x - 44, y - 62, 88, 92], q => {
        const e = sprite(c.kind, c.t); q.drawImage(e, x - 38, y - 50, e.width / k, e.height / k);
      }, { i: c.i - .3, j: c.j - .3, w: .6, d: .6 }, 0, set.night && !c.n && front > .2 && (q => { glow(q, lamp[0], lamp[1], 15, 'rgba(255,240,170,', .95); q.fillStyle = '#fffbe0'; q.beginPath(); q.arc(lamp[0], lamp[1], 2.6, 0, 7); q.fill(); }));
    }
    // けむり
    made += dt; if (wait <= 0 && made > (fast > 0 ? .22 : .5)) { made = 0; const e = railAt(s + .3 * TS), m = P(e[0], e[1], 40 * TS); puffs.push({ x: m[0], y: m[1], i: e[0], j: e[1], a: 0 }); }
    puffs = puffs.filter(p => (p.a += dt) < 1.5);
    if (puffs.length) { // 1つずつ 分けると 重いので、まとめて 描く
      const l = puffs.map(p => [p.x + p.a * 3, p.y - p.a * 15, 2.6 + p.a * 4, p.a]), x0 = Math.min(...l.map(p => p[0])) - 10, y0 = Math.min(...l.map(p => p[1])) - 10, p = puffs[puffs.length - 1];
      put([x0, y0, Math.max(...l.map(p => p[0])) + 10 - x0, Math.max(...l.map(p => p[1])) + 10 - y0], q => { for (const [x, y, r, a] of l) { q.globalAlpha = .95 * (1 - a / 1.5); q.drawImage(PUFF, x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); } }, { i: p.i - .3, j: p.j - .3, w: .6, d: .6 });
    }
    return jobs;
  }
  const TURN = 7.4; // 1しゅうの 秒数。ひるは さわると 1しゅうして、はじめの 場所で とまる
  function merry(m) {
    if (!uma || !(set.night || ride > 0)) return;
    const [bx, by, bw] = RIDE.box, q = (m.bx[2] - m.bx[0]) / bw, [uw, uh, ux, uy] = RIDE.uma, on = p => { p.translate(m.x, m.y); if (m.f) p.scale(-1, 1); p.translate(m.f ? -m.bx[2] : m.bx[0], m.bx[1]); p.scale(q, q); p.translate(-bx, -by); };
    const list = Array.from({ length: RIDE.n }, (_, n) => { const t = Math.PI / 2 - spin + n * 2 * Math.PI / RIDE.n; return { n, x: RIDE.x + RIDE.rx * Math.cos(t), y: RIDE.y + RIDE.ry * Math.sin(t), k: Math.sin(t), z: RIDE.size * (.94 + .06 * Math.sin(t)), up: 7 * Math.sin((Math.PI / 2 - spin) * 2 + n * 2.5) }; }).sort((a, b) => a.k - b.k);
    layer([m.x + m.bx[0], m.y + m.bx[1] + 280 * q, m.bx[2] - m.bx[0], 400 * q], c => {
      on(c); c.lineJoin = 'round'; let front = false;
      const wipe = p => { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(p); c.globalCompositeOperation = 'source-over'; };
      for (const { n, x, y, k: s, z, up } of list) {
        if (!front && s >= 0) { front = true; wipe(COLUMN_P); } // おくの 馬は 柱に かくれる
        c.fillStyle = 'rgba(96,52,60,.18)'; c.beginPath(); c.ellipse(x, y, 40, 13, 0, 0, 7); c.fill();
        c.strokeStyle = '#7a4e2e'; c.lineWidth = 2; c.fillStyle = '#c4924a'; c.beginPath(); c.ellipse(x, y, 10, 5, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#d4a45c'; c.fillRect(x - 5, 380, 10, y - 380); c.beginPath(); c.moveTo(x - 5, 380); c.lineTo(x - 5, y); c.moveTo(x + 5, 380); c.lineTo(x + 5, y); c.stroke();
        // はしで むきを かえる ときは、なめらかに 細く なって 反対を むく
        const w = s / Math.sqrt(s * s + .05) * 1.024; c.save(); c.translate(x, y - up - 10); c.scale(w * z, z); c.drawImage(uma, n % 3 * 160, 0, 160, 140, -ux, -uy, uw, uh); c.restore();
      }
      if (!front) wipe(COLUMN_P);
      wipe(ROOF_P);
    }, m, m.n);
    if (set.night) layer([m.x + m.bx[0] - 6, m.y + m.bx[1], m.bx[2] - m.bx[0] + 12, 380 * q], null, m, m.n, c => { // やねの まめでんきゅうが、じゅんばんに 光る
      const W = m.bx[2] - m.bx[0], H = m.bx[3] - m.bx[1]; m.hot.forEach(([u, v], n) => { if ((n + Math.floor(spin * 3)) % 3) return; const x = m.x + (m.f ? m.bx[2] - W * u : m.bx[0] + W * u), y = m.y + m.bx[1] + H * v; c.drawImage(BULB, x - 5, y - 5, 10, 10); });
    });
  }
  function frame(now) {
    raf = requestAnimationFrame(frame); if (now - last < 1000 / fps - 2 || !set) return;
    // おくれが つづく スマホでは、コマを へらして 軽く する
    const gap = now - last; if (last && gap < 500) { late = gap > 1600 / fps ? late + 1 : Math.max(0, late - .25); if (late > 12) { fps = 12; late = 0; } }
    const dt = Math.min(.1, (now - last) / 1000); last = now; draw(dt);
  }
  function draw(dt) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); g.setTransform(k, 0, 0, k, -set.ox, -set.oy);
    if (set.merry.length) { if (set.night) spin = (spin + dt * 2 * Math.PI / TURN) % (Math.PI * 2); else if (ride > 0) { ride -= dt / TURN; const u = Math.min(1, 1 - ride), e = .12; spin = 2 * Math.PI * (u < e ? u * u / (2 * e) : u > 1 - e ? 1 - e - (1 - u) ** 2 / (2 * e) : u - e / 2) / (1 - e); if (ride <= 0) { spin = 0; setTimeout(done); } } }
    const jobs = set.run ? train(dt) : [], back = a => set.merry.some(m => inFront(m, a)); // メリーゴーランドの うしろを とおる きしゃは、馬より 先に 描く
    for (const [a, f] of jobs) if (back(a)) f();
    for (const m of set.merry) merry(m);
    for (const [a, f] of jobs) if (!back(a)) f();
  }
  // いちばん 長く あいて いる せんろ [はじめ, おわり]（ぐるっと 1しゅう あいて いれば null、せますぎれば false）
  function free(blocks) {
    const bad = CELLS.map(([i, j]) => blocks.some(o => i > o.i - .15 && i < o.i + o.w + .15 && j > o.j - .15 && j < o.j + o.d + .15)); if (!bad.includes(true)) return null;
    const n = bad.length; let best = [0, 0]; for (let a = 0; a < n; a++) if (bad[a] && !bad[(a + 1) % n]) { let b = 1; while (!bad[(a + b) % n]) b++; if (b > best[1]) best = [a, b]; }
    const from = best[0] * STEP + CARS[CARS.length - 1][1] + .65, to = (best[0] + best[1]) * STEP - .75; return to - from > 1 ? [from, to] : false;
  }
  return {
    // o = { uma: 馬の 絵の 場所, track: せんろの ゆかか, night, objs: [{ n, id, i, j, w, d, f, x, y, bx, hot, svg }], P, view, css }。o が なければ とめる。もどり値 = [きしゃが はしるか, うまが 回るか]
    show(o) {
      if (!o || matchMedia('(prefers-reduced-motion:reduce)').matches) { set = null; cancelAnimationFrame(raf); raf = 0; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); return [false, false]; }
      const box = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), [vx, vy, vw, vh] = o.view, u = Math.min(box.width / vw, box.height / vh);
      const W = Math.round(box.width * dpr), Hh = Math.round(box.height * dpr); if (canvas.width !== W || canvas.height !== Hh) { canvas.width = W; canvas.height = Hh; }
      if (k !== u * dpr) { k = u * dpr; shapes.clear(); stencils.clear(); }
      const castle = o.track && o.objs.find(p => p.id === CASTLE), through = castle && !castle.f && castle.i + 1.5 === i0 && castle.j >= j0 + .5 && castle.j + 2 <= j1 - RR ? castle : null, way = castle ? free(o.objs.filter(p => p !== through && !p.rug)) : false;
      if (o.uma && !uma) { const i = new Image(); i.src = o.uma; i.decode().then(() => uma = i, () => {}); }
      const was = set; set = { ...o, run: way !== false, free: way, merry: o.uma ? o.objs.filter(p => p.id === MERRY) : [], ox: Math.round(vx * k - (W - vw * k) / 2), oy: Math.round(vy * k - (Hh - vh * k) / 2) };
      for (const p of set.objs) { if (p.id === MERRY && (o.night || ride > 0)) p.svg = `<g class="noUma">${p.svg}</g>`; p.gate = p === through; const id = name(p); if (!stencils.has(id)) { stencils.set(id, null); stencil(p.svg, o.css, k).then(i => { stencils.set(id, i); for (const q of (set && set.objs) || []) if (name(q) === id) q.img = i; }, () => {}); } p.img = stencils.get(id); }
      const now = JSON.stringify([way, through && through.j]); if (now !== key || !was) { key = now; puffs = []; dir = 1; wait = 0; s = way ? way[0] : through ? through.j + PARK - RR - j0 + .5 : 0; }
      if (!raf && (set.run || set.merry.length)) { last = 0; raf = requestAnimationFrame(frame); }
      return [set.run, set.merry.length > 0 && (set.night || ride > 0)];
    },
    // さわった とき：きしゃは 少しの あいだ はやく、メリーゴーランドは ひるでも 回る
    whistle() { fast = 2.4; wait = 0; }, turn() { if (ride <= 0) ride = 1; },
  };
}
