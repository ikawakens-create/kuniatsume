// へやの 絵（SVG）。本物の絵が なければ、国旗の ついた 仮の絵を その場で 描く
import { N, HW, HH, H, P, SHELF, SILL, TOPZ, isSmall, has } from './geo.js';

const f1 = v => Math.round(v * 10) / 10;
const pg = (ps, fill, x = '') => `<polygon points="${ps.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ')}" fill="${fill}" ${x}/>`;
const shade = (h, k) => '#' + [1, 3, 5].map(a => Math.round(Math.min(255, parseInt(h.slice(a, a + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
// 直方体（at = 場所を 画面の 点に する 関数）
function box(at, i, j, w, d, z, h, c) {
  const A = at(i, j, z + h), B = at(i + w, j, z + h), C = at(i + w, j + d, z + h), D = at(i, j + d, z + h), c2 = at(i + w, j + d, z);
  return pg([D, C, c2, at(i, j + d, z)], shade(c, .92)) + pg([B, C, c2, at(i + w, j, z)], shade(c, .8)) + pg([A, B, C, D], c);
}
export const DEFS = '<defs><radialGradient id="rSh"><stop offset="0" stop-color="#2a1438" stop-opacity=".34"/><stop offset=".55" stop-color="#2a1438" stop-opacity=".22"/><stop offset="1" stop-color="#2a1438" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="rWl" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#2a1438" stop-opacity=".15"/><stop offset="1" stop-color="#2a1438" stop-opacity=".04"/></linearGradient>' +
  '<pattern id="rWp" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#fdf0dc"/><rect width="20" height="40" fill="#fbe7cb"/><circle cx="10" cy="10" r="2" fill="#f3c9a2"/><circle cx="30" cy="30" r="2" fill="#f3c9a2"/></pattern>' +
  '<pattern id="rFl" width="80" height="40" patternUnits="userSpaceOnUse"><rect width="80" height="40" fill="#eec592"/><rect y="20" width="80" height="20" fill="#e8bb84"/><path d="M0 20H80M0 40H80M30 0V20M70 20V40" stroke="#cf9a5c" stroke-width="1.4"/></pattern></defs>';
const shadow = (x, y, rx) => `<ellipse cx="${f1(x + 3)}" cy="${f1(y)}" rx="${f1(rx * 1.25)}" ry="${f1(rx * .56)}" fill="url(#rSh)"/>`;
const mat = (o, x, y) => `matrix(${[...x, ...y, ...o].map(v => Math.round(v * 1e4) / 1e4).join(',')})`;

// 何も ない へや（まどと たなは はじめから ある）
export function shell() {
  const a = P(0, N), b = P(N, N), c = P(N, 0), dn = p => [p[0], p[1] + 18], t = 7, W = N * 40;
  let s = pg([a, b, dn(b), dn(a)], '#e8c497') + pg([c, b, dn(b), dn(c)], '#d2a46d');
  s += `<rect width="${W}" height="${W}" fill="url(#rFl)" transform="${mat(P(0, 0), [HW / 40, HH / 40], [-HW / 40, HH / 40])}"/>`;
  s += `<g transform="${mat(P(0, N, H), [HW / 40, -HH / 40], [0, 1])}"><rect width="${W}" height="${H}" fill="url(#rWp)"/><rect width="${W}" height="${H}" fill="url(#rWl)"/><rect y="${H - 8}" width="${W}" height="8" fill="#f1ece6"/></g>`;
  s += `<g transform="${mat(P(0, 0, H), [HW / 40, HH / 40], [0, 1])}"><rect width="${W}" height="${H}" fill="url(#rWp)"/><rect y="${H - 8}" width="${W}" height="8" fill="#fff"/>`;
  const u0 = (SILL.u0 + .12) * 40, uw = (SILL.u1 - SILL.u0 - .24) * 40, y0 = H - 150, h = 150 - SILL.z - 4;
  s += `<g transform="translate(${f1(u0)},${y0})"><rect x="-4" y="-4" width="${f1(uw + 8)}" height="${h + 8}" rx="2" fill="#fff"/><rect width="${f1(uw / 2 - 1.5)}" height="${h}" fill="#bfe3ff"/><rect x="${f1(uw / 2 + 1.5)}" width="${f1(uw / 2 - 1.5)}" height="${h}" fill="#bfe3ff"/><path d="M8 40a7 7 0 0 1 3-13a9 9 0 0 1 16 2a6 6 0 0 1-1 11zM50 22a5 5 0 0 1 2-9a7 7 0 0 1 12 2a4 4 0 0 1-1 7z" fill="#fff"/></g></g>`;
  const A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H);
  s += pg([A, B, [B[0], B[1] - t], [A[0] - t, A[1] - t / 2]], '#fff') + pg([B, C, [C[0] + t, C[1] - t / 2], [B[0], B[1] - t]], '#f5f5f5') +
    pg([[A[0] - t, A[1] - t / 2], A, a, [A[0] - t, A[1] + H - t / 2]], '#ddd6cf') + pg([C, [C[0] + t, C[1] - t / 2], [C[0] + t, C[1] + H - t / 2], c], '#cbc3bb');
  s += box(P, SILL.u0, 0, SILL.u1 - SILL.u0, SILL.d, SILL.z - 5, 5, '#ffffff');
  s += box(P, 0, SHELF.u0, SHELF.d, SHELF.u1 - SHELF.u0, SHELF.z - 5, 5, '#d9a679');
  return s;
}

// ---- もの 1つ（足もとの まん中が 0,0） ----
const PAL = ['#f7b7a3', '#a9d8c4', '#b9cdf2', '#f6d48f', '#d9bdea', '#f3b6cd', '#bcd99a'];
const palOf = id => PAL[[...id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7) % PAL.length];
// 国旗（なければ おうちマーク）。左右を 反対に した ときも 国旗は 正しい 向き
function badge(flag, tr, w, flip) {
  const h = w * .7, inner = flag ? `<image href="${flag}" width="${w}" height="${f1(h)}" preserveAspectRatio="xMidYMid slice"/>` : `<rect width="${w}" height="${f1(h)}" fill="#fff6e6"/><path d="M${w / 2} ${h * .1}L${w * .8} ${h * .5}H${w * .7}V${h * .9}H${w * .3}V${h * .5}H${w * .2}z" fill="#e58a6a"/>`;
  return `<g transform="${tr}"><rect x="-1.5" y="-1.5" width="${w + 3}" height="${f1(h + 3)}" rx="1.5" fill="#fff"/><g${flip ? ` transform="translate(${w},0) scale(-1,1)"` : ''}>${inner}</g></g>`;
}
const front = (p, w, k = 1) => mat([p[0] - w / 2, p[1] - w * .35 - w / 4], [k, k / 2], [0, k]);
function giftBox(w, h, flag, flip) { // プレゼントの 箱
  const d = w / 2, r = '#ff8a7a', c = '#ffd9a8';
  return shadow(0, 0, w * 1.15) + pg([[-w, -h], [0, d - h], [0, d], [-w, 0]], c) + pg([[0, d - h], [w, -h], [w, 0], [0, d]], shade(c, .87)) + pg([[0, -d - h], [w, -h], [0, d - h], [-w, -h]], '#ffeed6') +
    `<path d="M${-w / 2} ${f1(-h - d / 2)}L${w / 2} ${f1(-h + d / 2)}M${w / 2} ${f1(-h - d / 2)}L${-w / 2} ${f1(-h + d / 2)}" stroke="${r}" stroke-width="${f1(w * .22)}"/>` +
    `<path transform="translate(0,${-h}) scale(${f1(w / 13)})" d="M0 0q-9-9-3-9q3 2 3 9q0-7 3-9q6 0-3 9z" fill="${r}"/>` + badge(flag, mat([-w * .84, -h * .72], [1, .5], [0, 1]), f1(w * .68), flip);
}
function shape(id, m, flag, flip) {
  const [w, d] = [m[1], m[2]], c = palOf(id), wood = '#d9a679', at = (i, j, z = 0) => [((i - w / 2) - (j - d / 2)) * HW, ((i - w / 2) + (j - d / 2)) * HH - z];
  const b = (...a) => box(at, ...a), sh = pg([at(.02, .02), at(w + .12, .02), at(w + .12, d + .1), at(.02, d + .1)], '#2a1438', 'opacity=".16"');
  const flagF = (i, j, z, s = 13) => badge(flag, front(at(i, j, z), s), s, flip);
  const legs = (h, k = .08) => [[.1, .1], [w - .1 - k, .1], [.1, d - .1 - k], [w - .1 - k, d - .1 - k]].map(([i, j]) => b(i, j, k, k, 0, h, '#b9814f')).join('');
  switch (m[4]) {
    case 'chair': return shadow(0, 2, 20) + legs(16) + b(.16, .1, .68, .14, 16, 34, c) + b(.12, .12, .76, .76, 16, 7, c) + flagF(.5, .24, 36, 11);
    case 'sofa': return sh + b(.06, .06, w - .12, .26, 4, 42, c) + b(.06, .1, .24, .82, 4, 27, c) + b(.3, .3, w - .6, .62, 4, 17, shade(c, 1.06)) + b(w - .3, .1, .24, .82, 4, 27, c) + flagF(w / 2, .32, 33);
    case 'bench': return sh + legs(12) + b(.06, .16, w - .12, .7, 12, 7, c) + flagF(w / 2, .86, 15.5, 8);
    case 'bed': return sh + b(.04, .1, .14, d - .2, 0, 46, wood) + b(.18, .14, w - .3, d - .28, 4, 16, '#fffaf2') + b(.9, .12, w - 1.04, d - .24, 5, 17, c) + b(.28, d * .28, .45, d * .44, 20, 6, '#ffffff') + b(w - .14, .1, .1, d - .2, 0, 26, wood) + flagF((w + .9) / 2, d - .12, 13, 12);
    case 'table': return shadow(0, 2, 24 * w) + legs(TOPZ.table - 4) + b(.04, .04, w - .08, d - .08, TOPZ.table - 4, 4, c) + flagF(w / 2, d - .04, TOPZ.table - 8, 11);
    case 'chest': { let s = sh + b(.06, .1, w - .12, .82, 0, TOPZ.chest, c); const n = w; for (const z of [3, 20]) for (let k = 0; k < n; k++) { const u = .16 + k * ((w - .2) / n), L = (w - .2) / n - .1; s += pg([at(u, .92, z), at(u + L, .92, z), at(u + L, .92, z + 14), at(u, .92, z + 14)], shade(c, 1.1)); if (z === 3 || k) { const q = at(u + L / 2, .92, z + 7); s += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="1.7" fill="#a8703f"/>`; } } return s + flagF(.16 + ((w - .2) / n - .1) / 2, .92, 27, 11); }
    case 'shelf': { let s = sh + b(.06, .14, w - .12, .72, 0, TOPZ.shelf, wood); const bk = ['#e98f86', '#7fb7e6', '#f2cf73', '#8fceb0', '#b79be0']; let q = 0;
      for (const z of [5, 28, 51]) { s += pg([at(.14, .86, z), at(w - .14, .86, z), at(w - .14, .86, z + 18), at(.14, .86, z + 18)], '#a8764a'); for (let u = .18; u < w - .26; u += .11) { const h = 12 + (q * 5) % 5; s += pg([at(u, .86, z), at(u + .095, .86, z), at(u + .095, .86, z + h), at(u, .86, z + h)], bk[q++ % 5]); } }
      return s + flagF(w / 2, .86, 60, 13); }
    case 'lamp': return shadow(0, 2, 15) + `<ellipse cy="0" rx="11" ry="5" fill="#7b5a45"/><rect x="-1.6" y="-62" width="3.2" height="62" fill="#7b5a45"/><path d="M-11-82H11L18-56Q0-48-18-56z" fill="${c}"/><ellipse cy="-82" rx="11" ry="3" fill="${shade(c, 1.12)}"/>` + badge(flag, 'translate(-6,-72)', 12, flip);
    case 'plant': return shadow(0, 2, 18) + '<path d="M-12-20H12L9 3Q0 7-9 3z" fill="#fff"/><g fill="#62b077"><ellipse cx="-14" cy="-44" rx="13" ry="8" transform="rotate(35 -14 -44)"/><ellipse cx="14" cy="-48" rx="13" ry="8" transform="rotate(-35 14 -48)"/><ellipse cy="-58" rx="9" ry="15"/><ellipse cx="-13" cy="-28" rx="11" ry="6"/><ellipse cx="13" cy="-30" rx="11" ry="6"/></g><path d="M0-20V-50" stroke="#3f8a55" stroke-width="2"/>' + badge(flag, 'translate(-6,-13)', 12, flip);
  }
  if (has(m, 'r')) { // しくもの
    const q = (e, col) => pg([at(e, e), at(w - e, e), at(w - e, d - e), at(e, d - e)], col), g = d === 1 ? 16 : 26, o = at(w / 2 - g * .7 / HW / 2, d / 2 - g * .49 / HW / 2);
    return q(.04, shade(c, .9)) + q(.13, '#fff8ec') + q(.22, c) + badge(flag, mat(o, [.7, .35], [-.7, .35]), g, flip);
  }
  const h = w * d === 4 ? 40 : 46; // そのほかの 家具
  return sh + b(.08, .08, w - .16, d - .16, 0, h, c) + b(.04, .04, w - .08, d - .08, h, 5, shade(c, 1.1)) + flagF(w / 2, d - .08, h / 2 + 2, 17);
}

// 本物の絵の 大きさ（へやの 中での 倍率）
export function artScale(m, art) {
  const [, , w, h] = art;
  if (m[0] === 'w') return Math.min((m[1] === 2 ? 74 : 38) / w, 52 / h);
  if (m[0] === 'c') return Math.min(52 / w, 74 / h);
  if (isSmall(m)) return Math.min(36 / w, 62 / h);
  if (m[1] * m[2] === 1) return .19;
  return Math.min((m[1] + m[2]) * HW * 1.02 / w, 130 / h);
}
// it = 景品 { id, a2, art }。 opt.flip 左右を 反対、opt.bare 影なし。もどり値は 絵と だいたいの はんい
export function figure(it, m, flag, opt = {}) {
  const flip = !!opt.flip && !has(m, 'n'), small = isSmall(m), [w, d] = [m[1], m[2]];
  let s, bx;
  if (it.art) {
    const k = artScale(m, it.art), [x, y, aw, ah, v] = it.art, W = aw * k, h = ah * k;
    const down = m[0] === 'w' ? h / 2 : m[0] === 'c' ? h : small ? 3 : w * d === 1 ? 9 : (w + d) / 2 * HH - 2;
    const cord = m[0] === 'c' ? '<path d="M0 0V-130" stroke="#8a6f5c" stroke-width="1.6"/>' : '';
    const sh = opt.bare || 'wc'.includes(m[0]) || has(m, 'r') ? '' : small ? shadow(0, 0, 14) : w * d === 1 ? shadow(0, 3, W * .42) : pg(footQuad(w, d), '#2a1438', 'opacity=".15"');
    s = cord + sh + `<image data-art="${it.id}" href="items/${it.id}.webp?v=${v}" x="${f1(-(x + aw / 2) * k)}" y="${f1(down - (y + ah) * k)}" width="${f1(512 * k)}" height="${f1(512 * k)}"/>`;
    bx = [-W / 2, down - h, W / 2, down];
  } else if (m[0] === 'w') { // がくぶち（右の かべの 向き）
    const a = m[1] === 2 ? 30 : 16, h = 17, c = palOf(it.id), q = (e, col) => pg([[-a + e, -a / 2 - h + e * 1.5], [a - e, a / 2 - h + e * .5], [a - e, a / 2 + h - e * 1.5], [-a + e, -a / 2 + h - e * .5]], col);
    s = q(0, '#b9814f') + q(3, '#fffaf0') + q(5, c) + badge(flag, front([0, 1], 18), 18, flip); bx = [-a, -h - a / 2, a, h + a / 2];
  } else if (m[0] === 'c') { // つりさげる あかり
    const c = palOf(it.id); s = `<path d="M0 6V-130" stroke="#8a6f5c" stroke-width="1.6"/><path d="M-7 4H7L22 28Q0 38-22 28z" fill="${c}"/><ellipse cy="31" rx="13" ry="4" fill="#fff3c4"/>` + badge(flag, 'translate(-7,13)', 14, flip); bx = [-22, 0, 22, 36];
  } else if (m[4]) {
    const up = has(m, 'r') ? 0 : { bench: 20, bed: 40, table: 30, chest: 40, shelf: 76, lamp: 84, plant: 72 }[m[4]] || 50, y = (w + d) / 2 * HH;
    s = shape(it.id, m, flag, flip); bx = [-(w + d) / 2 * HW, (w * d > 1 || !up ? -y : 2) - up, (w + d) / 2 * HW, y];
  } else if (small) { s = giftBox(12, 15, flag, flip); bx = [-13, -31, 13, 8]; }
  else if (w === 2) { s = shape(it.id, [m[0], w, d, m[3], 'box'], flag, flip); bx = [-42, -62, 42, 21]; }
  else { s = giftBox(19, 25, flag, flip); bx = [-20, -48, 20, 11]; }
  if (flip) { s = `<g transform="scale(-1,1)">${s}</g>`; bx = [-bx[2], bx[1], -bx[0], bx[3]]; }
  return { s, bx };
}
const footQuad = (w, d) => [[0, 0], [w, 0], [w, d], [0, d]].map(([i, j]) => [((i - w / 2) - (j - d / 2)) * HW + 3, ((i - w / 2) + (j - d / 2)) * HH + 2]);

// もちものの カードに 出す 絵
export function icon(it, m, flag) {
  if (it.art) { const [x, y, w, h, v] = it.art; return `<svg viewBox="${x} ${y} ${w} ${h}"><image data-art="${it.id}" href="items/${it.id}.webp?v=${v}" width="512" height="512"/></svg>`; }
  const { s, bx } = figure(it, m, flag, { bare: true }), p = 3, y0 = m[0] === 'c' ? bx[1] - 14 : bx[1];
  return `<svg viewBox="${f1(bx[0] - p)} ${f1(y0 - p)} ${f1(bx[2] - bx[0] + p * 2)} ${f1(bx[3] - y0 + p * 2)}">${s}</svg>`;
}
// 置ける 場所の しるし
export function glow(p, a, m, foot) {
  const st = 'fill="#22c07a" stroke="#0f8a53" stroke-width="1.4" stroke-dasharray="4 3"';
  if (p.at === 'f') { const [w, d] = foot, e = .07; return pg([P(p.i + e, p.j + e), P(p.i + w - e, p.j + e), P(p.i + w - e, p.j + d - e), P(p.i + e, p.j + d - e)], '#22c07a', 'fill-opacity=".2" stroke="#0f8a53" stroke-width="1.2" stroke-dasharray="4 3"'); }
  if (p.at === 'w') { const x = m[1] === 2 ? 34 : 17, k = p.s === 'L' ? -.5 : .5; return pg([[a[0] - x, a[1] - 19 - x * k], [a[0] + x, a[1] - 19 + x * k], [a[0] + x, a[1] + 19 + x * k], [a[0] - x, a[1] + 19 - x * k]], '#22c07a', 'fill-opacity=".28" stroke="#0f8a53" stroke-width="1.4" stroke-dasharray="4 3"'); }
  if (p.at === 'c') return `<circle cx="${f1(a[0])}" cy="${f1(a[1] + 16)}" r="17" ${st} fill-opacity=".3"/>`;
  return `<ellipse cx="${f1(a[0])}" cy="${f1(a[1])}" rx="13" ry="7" ${st} fill-opacity=".4"/>`;
}
