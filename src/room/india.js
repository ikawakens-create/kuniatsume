// 「タージ・マハルの えいがさつえい」（インドの へや）：電球の ふち・太陽と 月・花火・紙ふぶき・水の みちと 滝・屋台の ゆげ・くじゃくの 羽
// 絵は data/india_art.py が つくる。floor_18 の 水と 滝は、ほかの かべがみでも 出る
import { P, N, H, HW, HH } from './geo.js';
export const WALL = 'wall_51', FLOOR = 'floor_18', TAJ = 'item_in_1', KUJAKU = 'item_in_5', ZOU = 'item_in_2', YATAI = 'furn_in_2';
const V = 1; // floor_18_* と くじゃくの 絵を かえたら ふやす
const f = v => Math.round(v * 10) / 10, f4 = v => Math.round(v * 1e4) / 1e4;
const im = (n, x, y, w, h) => `<image href="items/${n}.webp?v=${V}" x="${f4(x)}" y="${f4(y)}" width="${f4(w)}" height="${f4(h)}" preserveAspectRatio="none"/>`;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const puff = (cx, cy, rx, ry, n, amp) => { const p = i => { const a = i / n * Math.PI * 2 - .3; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }; let d = `M${p(0).map(f).join(' ')}`; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2 - .3; d += `Q${f(cx + Math.cos(a) * rx * amp)} ${f(cy + Math.sin(a) * ry * amp)} ${p(i + 1).map(f).join(' ')}`; } return d + 'z'; };

// ---- 太陽と 月（かべの 角。タージの うしろ）。cx, cy = まん中 ----
const taiyou = (x, y) => `<circle cx="${x}" cy="${y}" r="68" fill="#fff6c8" opacity=".35"/><circle cx="${x}" cy="${y}" r="52" fill="#fff3b4"/>`;
const tsuki = (x, y) => `<circle cx="${x}" cy="${y}" r="66" fill="#fff0b8" opacity=".16"/><circle cx="${x}" cy="${y}" r="50" fill="#fff3c4"/><circle cx="${x - 38}" cy="${y - 18}" r="5" fill="#ecdca0"/><circle cx="${x + 34}" cy="${y - 26}" r="6" fill="#ecdca0"/>`;
export const sora = (x, y) => `<g class="rDay">${taiyou(x, y)}</g><g class="rNight">${tsuki(x, y)}</g>`;
export const indiaScene = room => `<linearGradient id="rIw" x2="0" y2="1"><stop offset="0" stop-color="#ef6f8f"/><stop offset=".7" stop-color="#ffc56e"/><stop offset="1" stop-color="#b95f6c"/></linearGradient><rect width="480" height="165" fill="url(#rIw)"/><rect class="rNight" width="480" height="165" fill="#2a1d6b" opacity=".8"/>` + (room ? '' : sora(240, 129)); // 絵が 読めない ときの かわり
// ---- 電球の ふち。1つおきに 光る ----
const bulbs = (() => { const A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H), l = []; for (const [p, q] of [[A, B], [B, C]]) for (let i = 0; i < 12; i++) { const u = (i + .5) / 12; l.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - 3.5]); } for (const x of [A[0] - 3.5, C[0] + 3.5]) for (let i = 0; i < 11; i++) l.push([x, A[1] + 6 + i * 15]); return l; })();
const tama = (w, c, k) => `<path d="${bulbs.filter((_, i) => k === undefined || i % 2 === k).map(p => `M${f(p[0])} ${f(p[1])}h.01`).join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
export const denkyuu = () => tama(6.4, '#8c4a14') + tama(4.8, '#ffce5a') + [0, 1].map(k => `<g class="rDk${k ? ' b' : ''}">${tama(4.8, '#fff9d0', k)}</g>`).join('');
// よる：電球は 暗く しないで 光らせる。花火は 中を room.js が 1びょうに 8回 描きかえる
export const indiaNight = () => tama(4.8, '#ffc84a') + [0, 1].map(k => `<g class="rDk${k ? ' b' : ''}">${tama(9.5, '#ffd97a70', k) + tama(5, '#fffbdc', k)}</g>`).join('') + `<g id="rHanabi" clip-path="url(#rNw)"></g>`;

// ---- 花火（4しゅるい）。u = 0〜1 の すすみぐあい。同じ 色の 点は 1本の 線に まとめて 軽く する ----
const eo = u => 1 - (1 - u) ** 3, C = Math.cos, S = Math.sin, TAU = Math.PI * 2;
const ten = (l, r, c, o) => o < .03 || !l.length ? '' : `<path d="${l.map(p => `M${f(p[0])} ${f(p[1])}h.01`).join('')}" stroke="${c}" stroke-width="${f(r * 2)}" opacity="${f4(o)}"/>`;
const sen = (l, w, c, o) => o < .03 || !l.length ? '' : `<path d="${l.map(q => 'M' + q.map(p => `${f(p[0])} ${f(p[1])}`).join('L')).join('')}" stroke="${c}" stroke-width="${w}" opacity="${f4(o)}"/>`;
const hikaru = (x, y, r, o) => o < .03 ? '' : `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="url(#rGa)" stroke="none" opacity="${f4(o)}"/>`;
const FW = {
  // 大きく まるく ひらく（外と 中で 色が ちがう）
  maru(x, y, r, [c, c2], u) {
    const q = eo(Math.min(1, u * 1.5)), o = u < .5 ? 1 : Math.max(0, 1 - (u - .5) / .5); let s = hikaru(x, y, r * (.5 + q), o * (1 - u * .5));
    for (const [n, k, w, cc] of [[26, 1, 1.25, c], [18, .68, 1.05, c2], [10, .36, .9, '#fff6d0']]) {
      const at = b => Array.from({ length: n }, (_, i) => { const a = (i + k * .7) / n * TAU, e = k * r * q * b; return [x + C(a) * e, y + S(a) * e + u * u * (b < 1 ? 4 : 9) * k]; }), p = at(1), p0 = at(.55 + .3 * u);
      s += sen(p.map((v, i) => [p0[i], v]), .8, cc, o * .5) + [0, 1].map(m => ten(p.filter((_, i) => i % 2 === m), w, cc, o * (u > .45 ? .55 + .45 * S(m * 3 + u * 50) : 1))).join('') + ten(p, w * .45, '#fff', o * .9);
    }
    return s;
  },
  // 金色の しだれ
  shidare(x, y, r, [c, c2], u, rr) {
    const o = u < .6 ? 1 : Math.max(0, 1 - (u - .6) / .4), n = 22, l = Array.from({ length: n }, (_, i) => [i / n * TAU + rr() * .2, .6 + rr() * .45]), p = ([a, k], v) => [x + C(a) * r * k * eo(v), y + S(a) * r * k * .8 * eo(v) - r * .15 * eo(v) + r * 1.25 * v * v];
    let s = hikaru(x, y, r * .9, Math.max(0, 1 - u * 1.6));
    for (let m = 5; m >= 0; m--) { const v1 = u - m * .075, v0 = Math.max(0, v1 - .075); if (v1 > 0) s += sen(l.map(q => [p(q, v0), p(q, v1)]), f(1.25 - m * .14), m < 2 ? '#fff0b4' : m < 4 ? c : c2, o * (1 - m * .15)); }
    return s + ten(l.map(q => p(q, u)), .95, '#fffbe0', o);
  },
  // 花の 形（5まいの 花びら）
  hana(x, y, r, [c, c2], u) {
    const q = eo(Math.min(1, u * 1.7)), o = u < .6 ? 1 : Math.max(0, 1 - (u - .6) / .4), d = u * u * 5; let s = hikaru(x, y, r * q * 1.3, .7 * o);
    for (const [k, cc, w] of [[1, c, 1.15], [.7, c2, .95]]) { const n = Math.round(60 * k); s += [0, 1].map(m => ten(Array.from({ length: n }, (_, i) => i).filter(i => i % 2 === m).map(i => { const a = i / n * TAU, e = r * k * q * (.42 + .58 * Math.abs(C(a * 2.5)) ** .7), b = a - TAU / 4; return [x + C(b) * e, y + S(b) * e + d]; }), w, cc, o * (.8 + .2 * S(m * 3 + u * 40)))).join(''); }
    return s + ten(Array.from({ length: 9 }, (_, i) => [x + C(i * .698) * r * .17 * q, y + S(i * .698) * r * .17 * q + d]), 1.1, '#ffe27a', o) + ten([[x, y + d]], 1.6, '#fff6c8', o);
  },
  // 小さく パチパチ
  pachi(x, y, r, [c, c2], u, rr) {
    const d = ['', '', ''];
    for (let i = 0; i < 30; i++) { const a = rr() * TAU, e = r * Math.sqrt(rr()), b = rr() * .68, w = 1.6 + rr() * 2.4, v = (u - b) / .26; if (v <= 0 || v >= 1) continue; const k = w * S(v * 3.1416), X = x + C(a) * e, Y = y + S(a) * e + u * 4, g = k * .22; d[i % 3] += `M${f(X)} ${f(Y - k)}L${f(X + g)} ${f(Y - g)}L${f(X + k)} ${f(Y)}L${f(X + g)} ${f(Y + g)}L${f(X)} ${f(Y + k)}L${f(X - g)} ${f(Y + g)}L${f(X - k)} ${f(Y)}L${f(X - g)} ${f(Y - g)}z`; }
    return d.map((p, i) => p && `<path d="${p}" fill="${[c, c2, '#fff'][i]}" stroke="none"/>`).join('');
  },
};
// [はじまり, 長さ, しゅるい, x, y, 大きさ, 色]。3で ひとまわり。まくに かからない 場所
const HANABI = [[2.8, 1, 'maru', 116, 112, 33, ['#ff6fae', '#ffc05a']], [2.42, 1.3, 'shidare', 247, 97, 30, ['#ffcf5c', '#e8923a']], [2.9, .8, 'pachi', 182, 84, 17, ['#ffe58a', '#9fe8ff']], [2.78, .95, 'hana', 84, 152, 19, ['#6fe6ff', '#b7a1ff']],
  [.5, .95, 'maru', 262, 142, 20, ['#9df58c', '#fff0a0']], [.85, .8, 'pachi', 88, 138, 16, ['#ffb0da', '#ffe58a']], [.95, 1, 'hana', 240, 104, 27, ['#ff8ac0', '#ffd76a']], [1.2, 1.25, 'shidare', 122, 96, 29, ['#ffd36a', '#f0a04a']],
  [1.65, .95, 'maru', 182, 82, 22, ['#b59bff', '#7fe9ff']], [1.8, .8, 'pachi', 266, 134, 18, ['#9fe8ff', '#fff']], [1.95, 1, 'maru', 80, 146, 20, ['#ffa04d', '#ff6f7d']], [2.1, .8, 'hana', 228, 96, 18, ['#fff0a0', '#ff9a5c']]];
export const hanabi = t => '<g fill="none" stroke-linecap="round">' + HANABI.map(([a, d, n, x, y, r, c], i) => {
  const u = (((t - a) % 3 + 3) % 3) / d, w = (((t - a + .16) % 3 + 3) % 3) / .16; let s = '';
  if (n !== 'pachi' && w < 1) { const Y = y + 46 * (1 - eo(w)), Z = y + 46 * (1 - eo(Math.max(0, w - .4))); s = sen([[[x, Z], [x, Y]]], 1.1, '#ffe9b0', .7) + ten([[x, Y]], 1.2, '#fff', .95); } // のぼる 火の玉
  return u < 1 ? s + FW[n](x, y, r, c, u, rnd(91 + i * 37)) : s;
}).join('') + '</g>';

// ---- 紙ふぶき（rAir）。6まいずつ いっしょに おちる。水の 上には 出さない（水に うかぶ 花と まぎれる ため） ----
export const kamifubuki = () => { const r = rnd(77), cs = ['#d13d84', '#f28b3c', '#ffd95e', '#1fa99b', '#ff9cc4'];
  return `<g clip-path="url(#rNr)">${[0, 1, 2, 3].map(g => `<g class="rKf" style="animation-delay:${-g * 2}s">${Array.from({ length: 6 }, (_, k) => { let x = 30 + r() * 300; const y = 120 + r() * 170; if (y > 190 && Math.abs(x - 180) < 34) x += x < 180 ? -36 : 36; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.8" ry="1.6" transform="rotate(${f((g * 6 + k) * 47 % 180)} ${f(x)} ${f(y)})" fill="${cs[(g + k) % 5]}"/>`; }).join('')}</g>`).join('')}</g>`; };

// ---- 水の みち。ゆか（240 = 6マス）の 上に 流れる 水と、うかぶ マリーゴールド ----
const D1 = 86.25, D2 = 52; // 水の もようの くりかえしの 長さ（ゆか・滝）
export const nagare = m => `<clipPath id="rIc"><path d="M108 91L91 108L240 257V240H257z"/></clipPath><clipPath id="rIf2"><rect width="240" height="240"/></clipPath><g transform="${m}" clip-path="url(#rIf2)"><g clip-path="url(#rIc)"><g transform="matrix(.70711,.70711,-.70711,.70711,100,100)"><g transform="matrix(0,1,1,0,0,0)"><g class="rNg">${[-1, 0, 1, 2].map(k => im(FLOOR + '_mizuf', -12.2, k * D1, 24.4, D1 + .3)).join('')}</g></g></g></g></g>`;
export const ukabuHana = () => `<clipPath id="rIh"><path d="M166 285H194V372L180 379L166 372z"/></clipPath><g clip-path="url(#rIh)">${[[0, 175.8, 314, 17, -14], [1, 185, 335, 16.5, 22], [0, 176.2, 357, 18.5, 9]].map(([n, x, y, w, r], i) => { const o = `style="transform-origin:${x}px ${y}px;animation-delay:${-i}s"`;
  return `<ellipse class="rHm" ${o} cx="${x}" cy="${f(y + w * .07)}" rx="${f(w * .56)}" ry="${f(w * .34)}" fill="none" stroke="#e9fdff" stroke-width=".8"/><ellipse cx="${x + .8}" cy="${f(y + w * .1)}" rx="${f(w * .5)}" ry="${f(w * .3)}" fill="#0b5470" opacity=".38"/><g class="rUk" ${o}><g transform="translate(${x},${y}) scale(1,.7) rotate(${r})">${im(FLOOR + '_hana' + n, -w / 2, -w * .46, w, w * .977)}</g></g>`; }).join('')}</g>`;
// 滝：角で おれまがる 2つの 面に ながす。w = はばの 半分、h = 高さ、n = 白い すじの 数
function taki(id, x, y, w, h, n) {
  let s = '';
  for (const q of [-1, 1]) {
    const X = q < 0 ? -w : 0, k = id + (q < 0 ? 'l' : 'r'), r = `x="${X}" y="-1" width="${w}" height="${h + 1}"`;
    let l = ''; for (let i = 0; i < n * 3; i++) l += `M${f(X + w * ((i * 7 % (n * 3)) + .5) / (n * 3))} ${f(-D2 + i * D2 * 2 / (n * 3))}q1.1 3.5 .3 8q-1.4-4-.3-8z`;
    s += `<clipPath id="${k}"><rect ${r}/></clipPath><g transform="matrix(1,${-q * .5},0,1,${x},${y})"><g clip-path="url(#${k})"><g class="rTk">${[-1, 0].map(j => im(FLOOR + '_mizu', -w, j * D2, 2 * w, D2 + .3)).join('')}<path d="${l}" fill="#fff" opacity=".7"/></g><rect ${r} fill="${q < 0 ? '#e8fdff' : '#1d6f8c'}" opacity="${q < 0 ? .16 : .2}"/><rect ${r} fill="url(#rIt)"/></g><path d="M${q * w} 0V${h}" stroke="#2f7f96" stroke-width=".9" stroke-linecap="round"/></g>`;
  }
  return s + `<path d="M${x - w} ${y - w * .5 + .4}Q${x - w * .3} ${y + .2} ${x} ${y + .4}Q${x + w * .3} ${y + .2} ${x + w} ${y - w * .5 + .4}" fill="none" stroke="#eafcff" stroke-width="1.1" stroke-linecap="round" opacity=".65"/>`;
}
// あわ：先に ふちを ぜんぶ、その 上に 中を かいて、1つの かたまりに 見せる
const awaPath = l => l.map(([x, y, k], i) => puff(x, y, 4.6 * k, 3.3 * k, 6 + i % 2, 1.3)).join('');
const awa = l => { const d = awaPath(l); return `<path d="${d}" fill="none" stroke="#4f9db0" stroke-width="1.6" stroke-linejoin="round"/><path d="${d}" fill="url(#rIa)"/>`; };
const AWA = [[-15, .62, 0], [15.5, .58, 0], [-10.5, .9, .5], [11, .85, 0], [-5.5, .8, 1.5], [6, .95, .6], [0, 1.1, 1], [-13, .4, 3.5], [9, .4, 4.2], [-2.5, .5, 4.5]].map(([d, e, z]) => [180 + d, 399.5 - Math.abs(d) * .5 + z, e]);
export const TAKI_DEFS = '<radialGradient id="rIa" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#eefbfc"/><stop offset="1" stop-color="#a5dde6"/></radialGradient><linearGradient id="rIt" x2="0" y2="1"><stop offset="0" stop-color="#0f6f8a" stop-opacity=".22"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#f2feff" stop-opacity=".75"/></linearGradient>';
export const maeTaki = () => taki('rIb', 180, 380, 14.1, 19, 3) + awa(AWA); // へやの 手前の 角
export const awaKage = (c, o) => `<clipPath id="rIk"><path d="M150 383L180 398L210 383V420H150z"/></clipPath><path clip-path="url(#rIk)" d="${awaPath(AWA)}" fill="${c}" fill-opacity="${o}" style="mix-blend-mode:multiply"/>`; // 暗さは ゆかの ふちまでなので、はみ出した あわも 同じだけ 暗く する
// タージの 台の 角から おちる 水（タージが いちばん おくに ある ときだけ）。タージの 足もとの まん中から の 場所
export const tajTaki = () => taki('rIj', 0, 43.2, 6.5, 8, 1) + awa([[-6.5, .5], [6.5, .45], [-3.3, .6], [3.5, .6], [0, .7]].map(([d, e]) => [d, 51.5 - Math.abs(d) * .45, e]));

// ---- ピンクの 石の ふち（アーチの ほりもの） ----
export function ishiFuchi(a, b, mat, shade) {
  const L = N * 40, face = (o, y, k) => `<g transform="${mat(o, [HW / 40, y], [0, 1])}"><rect width="${L}" height="18" fill="${shade('#ec9a9c', k)}"/><path d="${Array.from({ length: 12 }, (_, i) => `M${i * 20 + 4} 18V11Q${i * 20 + 10} 4 ${i * 20 + 16} 11V18z`).join('')}" fill="${shade('#c9687a', k)}"/><rect width="${L}" height="3.2" fill="${shade('#fff0e2', k)}"/></g>`;
  return face(a, HH / 40, 1) + face(b, -HH / 40, .88);
}
// ---- 物の うごき ----
// くじゃく：ひらいた 羽 → 半分 → とじた 羽 と、3まいの 絵を 順に 見せる（体の 場所は 同じ）。box = 絵の 場所
export const kujaku = (hiraita, box) => `<g class="kjA">${hiraita}</g>` + ['hanbun', 'tojita'].map((n, i) => `<image class="kj${'BC'[i]}" href="items/${KUJAKU}_${n}.webp?v=${V}" ${box}/>`).join('');
// カレーの ゆげ。x, y = なべの 口の まん中
export const yuge = (x, y) => [-5, 0, 5].map((d, i) => `<path class="rYg" style="animation-delay:${-i}s" d="M${f(x + d)} ${f(y)}q-3-5 0-9q3-4 0-9" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`).join('');
