// へやの 絵（SVG）。本物の絵が なければ、国旗の ついた 仮の絵を その場で 描く
import { N, BEAM, BEAM_Z, HW, HH, H, P, SHELF, SILL, TOPZ, isSmall, has, ROOM_G, GARDEN_G } from './geo.js';
import { LIGHT_DEFS } from './light.js';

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
  LIGHT_DEFS + '</defs>';
const shadow = (x, y, rx) => `<ellipse cx="${f1(x + 3)}" cy="${f1(y)}" rx="${f1(rx * 1.25)}" ry="${f1(rx * .56)}" fill="url(#rSh)"/>`;
const mat = (o, x, y) => `matrix(${[...x, ...y, ...o].map(v => Math.round(v * 1e4) / 1e4).join(',')})`;

// 何も ない へや（まどと たなは はじめから ある）。もようは rWp と rFl（room.js が pattern.js で 作る）
// 壁紙・床に あわせて、まど・たな・ふちの 色を かえる（書いて いない ものは ふつうの 色）
//   壁紙: base = かべの 下の ふち [左, 右]、frame = まどの わく、sill = まどべ、shelf = たな、top・side = かべの あつみ [左, 右]、night = まどは いつも 夜空
//     view = まどの 外の けしき（はば, たかさ）、rock = たなと まどべを 岩に する、drift = 流木に する、iron = 黒い 鉄の かざりを つける（色）、flowers = まどべに 花ばこ、bulbs = かべの 上に 電球、grass = かべの 下の 草の 色 [2つ]
//   床: edge = ゆかの あつみ [左, 右]、line = あつみの まん中の 線 [左, 右]、layers = あつみを 地層に する [上, 中, 下]（左の 色。右は 少し 暗く）、sea = 化石の かわりに 貝と ヒトデ、stone = 石だたみに する（色）
// 火山と ジャングル。よるは 火口が 赤く 光る
const volcano = (w, h) => {
  const y = h * .74, x = w * .57, leaf = (a, b, k, c) => `<path transform="translate(${f1(a)},${f1(b)}) scale(${k})" d="M0 0q-3-15-15-16q8 5 10 11q-7-4-13 0q8-1 13 5zM0 0q3-15 15-16q-8 5-10 11q7-4 13 0q-8-1-13 5zM0 0q-3-12 0-21q3 9 0 21z" fill="${c}"/>`;
  return `<g class="rDay" fill="#fff"><path d="M7 26a6 6 0 0 1 3-11a8 8 0 0 1 14 2a5 5 0 0 1-1 9z"/><path d="M${f1(x - 4)} 25q-9-4-3-11q0-10 10-8q9-6 13 3q9 3 3 10q-6 8-12 4z" opacity=".9"/></g>` +
    `<g class="rNight"><path d="M14 12a8 8 0 1 0 8 11a7 7 0 0 1-8-11z" fill="#ffe9a0"/><circle cx="${f1(x)}" cy="30" r="27" fill="url(#rGl)"/></g>` +
    `<path d="M${f1(x - 31)} ${f1(y)}L${f1(x - 8)} 31h16L${f1(x + 31)} ${f1(y)}z" fill="#9a6a58"/><path d="M${f1(x + 3)} 31h5L${f1(x + 31)} ${f1(y)}h-15z" fill="#7f5447"/><path d="M${f1(x - 8)} 31h16l5 12q-3 4-5-1q-2 11-5 2q-3 6-5 0q-4 3-10-1z" fill="#ff8a3c"/><path d="M${f1(x - 5)} 31h10l2 6q-3 3-5 0q-3 4-8 0z" fill="#ffd34d"/>` +
    `<path d="M0 ${f1(y - 4)}Q${f1(w * .2)} ${f1(y - 13)} ${f1(w * .42)} ${f1(y - 3)}T${f1(w)} ${f1(y - 6)}V${h}H0z" fill="#5fa060"/><path d="M0 ${f1(y + 6)}Q${f1(w * .3)} ${f1(y - 2)} ${f1(w * .6)} ${f1(y + 6)}T${f1(w)} ${f1(y + 3)}V${h}H0z" fill="#3f8450"/>` +
    leaf(9, h, 1.1, '#2f6e42') + leaf(w * .4, h + 2, .9, '#347a49') + leaf(w * .68, h + 1, .8, '#2f6e42') + leaf(w - 7, h, 1.15, '#347a49');
};
// 夕やけの 道と ネオンの 町。よるは 町の ネオンが 明るく 光る
const roadside = (w, h) => {
  const y = Math.round(h * .62), x = w * .5, sign = (a, b, c, d) => `<g transform="translate(${f1(a)},${b})"><rect x="-1" y="6" width="2" height="${y - b}" fill="#5b4a6b"/><rect x="-7" y="-5" width="14" height="11" rx="3" fill="#3b2f5c" stroke="${c}" stroke-width="1.8"/>${d}</g>`;
  const shop = (a, k, c) => `<rect x="${f1(a)}" y="${y - k}" width="17" height="${k + 2}" fill="#6a4a78"/><rect x="${f1(a - 1)}" y="${y - k - 1.5}" width="19" height="3" rx="1" fill="${c}"/><path d="M${f1(a + 3)} ${y - k + 6}h4M${f1(a + 10)} ${y - k + 6}h4" stroke="#ffe39a" stroke-width="4"/>`;
  return `<linearGradient id="rDn" x2="0" y2="1"><stop offset="0" stop-color="#8f7fd0"/><stop offset=".35" stop-color="#ff9fb0"/><stop offset=".62" stop-color="#ffc77a"/></linearGradient><rect width="${f1(w)}" height="${h}" fill="url(#rDn)"/><circle cx="${f1(x)}" cy="${y - 3}" r="11" fill="#fff0b0" class="rDay"/>` +
    `<g class="rNight"><rect width="${f1(w)}" height="${h}" fill="#2b2a6e"/><path d="M12 9v4M10 11h4M34 6v4M32 8h4M52 13v4M50 15h4" stroke="#fff" stroke-width="1.2"/><path d="M63 7a6 6 0 1 0 6 8a5.5 5.5 0 0 1-6-8z" fill="#ffe9a0"/></g>` +
    `<path d="M0 ${y - 5}Q${f1(w * .2)} ${y - 13} ${f1(w * .42)} ${y - 3}T${f1(w)} ${y - 7}V${y + 3}H0z" fill="#a5658a"/><rect y="${y}" width="${f1(w)}" height="${h - y}" fill="#d99a68"/><path d="M${f1(x - 2.5)} ${y}h5L${f1(x + 24)} ${h}h-48z" fill="#5c5468"/><path d="M${f1(x)} ${y + 3}v3M${f1(x)} ${y + 9}v5M${f1(x)} ${y + 18}v8" stroke="#ffe27a" stroke-width="1.8"/>` +
    shop(2, 15, '#4fd3d8') + shop(w - 20, 13, '#ff6fa8') + sign(w * .32, y - 24, '#ff6fa8', '<path d="M0-2.8l1 2.2h2.2l-1.8 1.5l.7 2.3l-2.1-1.4l-2.1 1.4l.7-2.3l-1.8-1.5h2.2z" fill="#ffe27a"/>') + sign(w * .7, y - 19, '#4fd3d8', '<path d="M-4 .5h6M0-2.5l3 3l-3 3" fill="none" stroke="#ff8fc0" stroke-width="1.7"/>') +
    `<g class="rNight"><circle cx="${f1(w * .32)}" cy="${y - 24}" r="15" fill="url(#rNp)"/><circle cx="${f1(w * .7)}" cy="${y - 19}" r="15" fill="url(#rNc)"/></g>`;
};
// 海の 中（ひかりの すじ・魚・わかめ・あわ）。よるは 暗い 海に 光る 魚
const undersea = (w, h) => {
  const fish = (x, y, k, c, e) => `<g transform="translate(${f1(x)},${f1(y)}) scale(${k})"><path d="M-7 0l-7-5v10z" fill="${e}"/><ellipse rx="9" ry="6" fill="${c}"/><path d="M-1-6q2 6 0 12" fill="none" stroke="#fff" stroke-width="2.2" opacity=".8"/><circle cx="4.5" cy="-1.2" r="1.3" fill="#2c3a5a"/></g>`;
  const weed = (x, k, c) => `<path d="M${f1(x)} ${h}q-6-${8 * k} 0-${16 * k}t0-${14 * k}q5 ${7 * k} 2 ${14 * k}t2 ${16 * k}z" fill="${c}"/>`;
  return `<linearGradient id="rUs" x2="0" y2="1"><stop offset="0" stop-color="#a8f0f0"/><stop offset=".5" stop-color="#5cc3e6"/><stop offset="1" stop-color="#3a8fd0"/></linearGradient><rect width="${f1(w)}" height="${h}" fill="url(#rUs)"/><g class="rDay" fill="#fff" opacity=".28"><path d="M10 0h9L2 ${h}h-14zM34 0h7L30 ${h}H16zM58 0h9L62 ${h}H48z"/></g><rect width="${f1(w)}" height="${h}" fill="#1f2f7c" class="rNight" opacity=".72"/>` +
    `<path d="M0 ${h - 9}Q${f1(w * .3)} ${h - 16} ${f1(w * .55)} ${h - 8}T${f1(w)} ${h - 11}V${h}H0z" fill="#f0dba8"/>` + weed(7, 1, '#3f9a78') + weed(14, .7, '#58b58a') + weed(w - 8, 1.1, '#3f9a78') + weed(w * .62, .6, '#58b58a') +
    fish(20, 20, .95, '#ff9a6b', '#ff7a5a') + fish(w - 18, 34, .8, '#ffd95a', '#f5b93a') + fish(w * .3, 46, .6, '#d9a0f0', '#b87adc') + `<g fill="none" stroke="#fff" stroke-width="1.2" opacity=".85"><circle cx="${f1(w * .7)}" cy="12" r="3"/><circle cx="${f1(w * .78)}" cy="20" r="1.8"/><circle cx="8" cy="36" r="2.2"/></g>`;
};
// パリの 町と エッフェルとう。よるは とうが 金色に 光る
const parisView = (w, h) => {
  const x = w * .27, y = h * .8, tower = c => `<path d="M${f1(x - 1)} 8h2l1.2 17l3 15L${f1(x + 13)} ${f1(y)}h-7q-6-13-12 0h-7L${f1(x - 5.2)} 40l3-15z" fill="${c}"/><path d="M${f1(x - 3.6)} 25h7.2M${f1(x - 6.4)} 40h12.8" stroke="${c}" stroke-width="2.6"/>`;
  const house = (a, b, k, c) => `<rect x="${f1(a)}" y="${f1(h - k)}" width="${b}" height="${k}" fill="${c}"/><path d="M${f1(a - 1)} ${f1(h - k)}l3-7h${b - 4}l3 7z" fill="#6f7f9c"/><rect x="${f1(a + b - 6)}" y="${f1(h - k - 10)}" width="3" height="5" fill="#c98a6a"/>` + [3, b / 2 + 1].map(u => `<rect x="${f1(a + u)}" y="${f1(h - k + 4)}" width="4" height="6.5" rx="1.6" fill="#8fb6d6" class="rDay"/><rect x="${f1(a + u)}" y="${f1(h - k + 4)}" width="4" height="6.5" rx="1.6" fill="#ffd97a" class="rNight"/>`).join('');
  return `<g class="rDay" fill="#fff"><path d="M46 20a6 6 0 0 1 3-10a8 8 0 0 1 14 2a5 5 0 0 1-1 8z"/><path d="M2 32a5 5 0 0 1 2-8a6 6 0 0 1 8 8z" opacity=".9"/></g>` +
    `<g class="rNight"><path d="M58 9a8 8 0 1 0 8 11a7 7 0 0 1-8-11z" fill="#ffe9a0"/><path d="M45 24v4M43 26h4M6 14v4M4 16h4" stroke="#fff" stroke-width="1.2"/><circle cx="${f1(x)}" cy="38" r="30" fill="url(#rGl)"/></g>` +
    `<path d="M0 ${f1(y - 3)}Q${f1(w * .3)} ${f1(y - 9)} ${f1(w * .55)} ${f1(y - 3)}T${f1(w)} ${f1(y - 6)}V${h}H0z" fill="#8fc08a"/><g class="rDay">${tower('#a8795a')}</g><g class="rNight">${tower('#ffcf5a')}</g>` +
    house(-3, 14, 11, '#f3e3c8') + house(w * .4, 15, 20, '#f6ead6') + house(w * .4 + 15, 15, 27, '#ecd9bd') + house(w - 14, 15, 17, '#f6ead6');
};
const WALL_SKIN = { wall_15: { base: ['#dcc08c', '#ecd5a4'], frame: '#c9ad85', sill: '#c9b08c', shelf: '#bfa684', top: ['#c5ebe5', '#b2e0da'], side: ['#93cfc9', '#7fbdb8'], drift: true, grass: ['#4fa58a', '#6fc0a0'], view: undersea },
   wall_24: { base: ['#c9484a', '#de5a58'], frame: '#c3ccd4', sill: '#d5dde3', shelf: '#d5dde3', top: ['#e3e9ed', '#d3dbe1'], side: ['#c3ccd4', '#aeb9c2'], view: roadside },
   wall_43: { base: ['#7d9f5c', '#8fb368'], frame: '#a98f74', sill: '#b7a78f', shelf: '#b7a78f', top: ['#c9b799', '#bfac8d'], side: ['#a8957a', '#97846b'], rock: true, grass: ['#5f9450', '#74a85c'], view: volcano },
  wall_11: { base: ['#d8c08c', '#ead6a6'], frame: '#4a505e', sill: '#565c6b', shelf: '#4f5564', top: ['#eef0f3', '#dfe3e9'], side: ['#cdd3dc', '#b9c0cc'], iron: '#3c414d', flowers: true, bulbs: true, view: parisView },
  wall_42: { base: ['#e85fa8', '#ff7cc0'], frame: '#ff7cc0', sill: '#5a4a9c', shelf: '#4fc3d0', top: ['#6a59b4', '#5d4da6'], side: ['#4a3f86', '#3d3373'], night: true } };
const FLOOR_SKIN = { floor_17: { stone: '#c3c0bd' }, floor_09: { layers: ['#f3e2bd', '#e8cf9f', '#d8b887'], sea: true }, floor_03: { edge: ['#d3dbe1', '#b3bec7'], line: ['#d9534f', '#b9403f'] }, floor_21: { edge: ['#4a3f86', '#372e68'] }, floor_22: { layers: ['#d9b98a', '#b98a5e', '#8c6446'] } };
const PLAIN = { base: ['#f1ece6', '#fff'], frame: '#fff', sill: '#ffffff', shelf: '#d9a679', top: ['#fff', '#f5f5f5'], side: ['#ddd6cf', '#cbc3bb'], edge: ['#e8c497', '#d2a46d'] };
export const alwaysNight = wall => !!(WALL_SKIN[wall] && WALL_SKIN[wall].night);
// 地層と 化石（アンモナイト・ほね・はっぱ・あしあと）
function strata(a, b, [c1, c2, c3], sea) {
  const L = N * 40, face = (o, y, k, fossils) => `<g transform="${mat(o, [HW / 40, y], [0, 1])}">` + `<rect width="${L}" height="18" fill="${shade(c1, k)}"/><path d="M0 6q20-2.5 40 0t40 0t40 0t40 0t40 0t40 0V18H0z" fill="${shade(c2, k)}"/><path d="M0 12.5q30 2 60 0t60 0t60 0t60 0V18H0z" fill="${shade(c3, k)}"/>${fossils}</g>`;
  const ink = 'fill="none" stroke="#f6e8cc" stroke-width="1.5" stroke-linecap="round"';
  const shell = x => `<circle cx="${x}" cy="9.5" r="5.6" fill="#f0dfbd"/><path d="M${x} 9.5a1.4 1.4 0 0 1 2.4 1a3 3 0 0 1-5 .6a4 4 0 0 1 5.6-5" fill="none" stroke="#a87c50" stroke-width="1.1"/>`;
  const bone = (x, y, t) => `<g transform="translate(${x},${y}) rotate(${t})" fill="#f6e8cc"><rect x="-6" y="-1.2" width="12" height="2.4"/><circle cx="-6.5" cy="-1.6" r="2"/><circle cx="-6.5" cy="1.6" r="2"/><circle cx="6.5" cy="-1.6" r="2"/><circle cx="6.5" cy="1.6" r="2"/></g>`;
  const fern = x => `<path d="M${x - 9} 12Q${x} 10 ${x + 9} 6M${x - 5} 11.3l-1-4M${x - 1} 10.3l-1-4M${x + 3} 9l-1-4M${x - 4} 11.3l3 3.4M${x} 10l3 3.4M${x + 4} 8.4l3 3" ${ink}/>`;
  if (sea) {
    const scallop = (x, c) => `<path d="M${x} 14.5l-7-6q0-6 7-6t7 6z" fill="${c}" stroke="#c98a6a" stroke-width=".7"/><path d="M${x} 14l-4-9M${x} 14V3M${x} 14l4-9" stroke="#c98a6a" stroke-width=".8"/>`;
    const star = (x, c) => `<path transform="translate(${x},9)" d="M0-6.5L1.9-2.2L6.4-2L2.9 1L4 5.6L0 3L-4 5.6L-2.9 1L-6.4-2L-1.9-2.2z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
    const snail = x => `<circle cx="${x}" cy="9" r="5.4" fill="#f7c9b0"/><path d="M${x} 9a1.4 1.4 0 0 1 2.4 1a3 3 0 0 1-5 .6a4 4 0 0 1 5.6-5" fill="none" stroke="#c07a5a" stroke-width="1.1"/>`;
    return face(a, HH / 40, 1, scallop(30, '#fff1e2') + star(82, '#f08a70') + snail(134) + scallop(186, '#f9c8d4') + star(222, '#ffb35a')) + face(b, -HH / 40, .88, snail(28) + scallop(80, '#f9c8d4') + star(130, '#f08a70') + scallop(180, '#fff1e2') + snail(218));
  }
  return face(a, HH / 40, 1, bone(34, 9, 12) + shell(88) + fern(142) + bone(196, 10, -14)) + face(b, -HH / 40, .84, fern(40) + bone(92, 10, 10) + shell(150) + bone(206, 9, -10));
}
// 石だたみの ふち（2だんの まるい 石）
function cobbles(a, b, c) {
  const L = N * 40, W = [17, 22, 15, 20, 24, 16, 19], face = (o, y, k, s) => { let r = `<rect width="${L}" height="18" fill="${shade(c, .72 * k)}"/>`;
    for (const q of [0, 1]) for (let x = q ? -9 : 0, i = s + q * 3; x < L; i++) { const v = W[i % 7], x0 = Math.max(0, x), x1 = Math.min(L, x + v); r += `<rect x="${f1(x0 + .7)}" y="${q ? 9.5 : .8}" width="${f1(Math.max(1, x1 - x0 - 1.4))}" height="7.8" rx="2.8" fill="${shade(c, k * [1, .93, 1.05, .97, 1.02][i % 5])}"/>`; x += v; }
    return `<g transform="${mat(o, [HW / 40, y], [0, 1])}">${r}</g>`; };
  return face(a, HH / 40, 1, 0) + face(b, -HH / 40, .86, 2);
}
// 岩の たな。下を ごつごつに する（at = 前の 面の 場所 → 画面の 点）
function rocks(at, len, c) {
  const down = [9, 15, 11, 18, 12, 16, 8], n = down.length - 1, low = down.map((z, i) => at(len * i / n, -z + 2));
  let s = pg([at(0, 5), at(len, 5), ...low.slice().reverse()], shade(c, .86));
  for (let i = 0; i < n; i++) s += pg([at(len * i / n, 1), at(len * (i + .55) / n, 2.5), low[i]], shade(c, i % 2 ? .74 : .95));
  return s + [.12, .5, .86].map(t => { const p = at(len * t, 4); return `<path d="M${f1(p[0] - 6)} ${f1(p[1] - 1)}q3-5 6-1q3-4 6 1q-2 6-4 2q-2 7-4 0q-3 4-4-2z" fill="#7fae5e"/>`; }).join('');
}
// 流木の たな。下を 丸く けずれた 木に して、木の すじと 小さな 貝を つける
function driftwood(at, len, c) {
  const down = [3, 7, 5, 9, 6, 8, 2], n = down.length - 1, low = down.map((z, i) => at(len * i / n, -z));
  const line = (u, v, z) => { const p = at(len * u, z), q = at(len * v, z - .6); return `M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}`; }, s = at(len * .82, 1), k = at(len * .3, -1);
  return pg([at(0, 5), at(len, 5), ...low.slice().reverse()], shade(c, .88), `stroke="${shade(c, .88)}" stroke-width="2" stroke-linejoin="round"`) + `<path d="${line(.05, .42, 2) + line(.5, .74, 3) + line(.36, .66, -2) + line(.1, .24, -1.5)}" stroke="${shade(c, .68)}" stroke-width="1.1" stroke-linecap="round"/><ellipse cx="${f1(k[0])}" cy="${f1(k[1])}" rx="2.6" ry="1.8" fill="${shade(c, .66)}"/>` +
    `<path transform="translate(${f1(s[0])},${f1(s[1])}) scale(.8)" d="M0-6.5L1.9-2.2L6.4-2L2.9 1L4 5.6L0 3L-4 5.6L-2.9 1L-6.4-2L-1.9-2.2z" fill="#f08a70" stroke="#f08a70" stroke-width="1.6" stroke-linejoin="round"/>`;
}
// 鉄の たな。下に くるくる まいた 黒い 鉄の かざりを つける
function ironwork(at, len, c) {
  const p = (u, z) => at(u, z).map(f1).join(' '), n = Math.round(len / .54), g = len / n;
  let d = `M${p(0, -9)}L${p(len, -9)}`;
  for (let i = 0; i < n; i++) { const u = i * g, m = u + g / 2; d += `M${p(u, 0)}L${p(u, -9)}M${p(m, -8)}C${p(u, -8)} ${p(u + .02, 1)} ${p(m - .1, -1)}M${p(m, -8)}C${p(u + g, -8)} ${p(u + g - .02, 1)} ${p(m + .1, -1)}`; }
  for (const [u, e] of [[.12, .5], [len - .12, -.5]]) d += `M${p(u, -9)}L${p(u, -22)}Q${p(u + e * .9, -20)} ${p(u + e, -10)}`;
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round"/>`;
}
// まどべの 花ばこ。赤・ピンク・白の 花と、たれる はっぱ（at は rocks と 同じ）
function flowerBox(at, len) {
  const n = 11, col = ['#e8615c', '#ff9fb8', '#fff6ea', '#e8615c', '#ffd166']; let g = '', b = '';
  for (let i = 0; i < n; i++) {
    const p = at(len * (i + .5) / n, 3), x = f1(p[0]), y = p[1] + (i % 2 ? 2.5 : 0), d = [5, 10, 7, 13, 6][i % 5];
    g += `<path d="M${x} ${f1(y)}q-3 ${f1(d / 2)} 0 ${d}q3-${f1(d / 2)} 0-${d}" fill="#4f9560"/><circle cx="${x}" cy="${f1(y + 1)}" r="4.6" fill="${i % 2 ? '#6fb277' : '#5aa268'}"/>`;
    b += [[0, 0], [-2.1, 1.5], [2.1, 1.5], [-1.3, -2], [1.3, -2]].map(([u, v]) => `<circle cx="${f1(p[0] + u)}" cy="${f1(y + v - .6)}" r="1.7" fill="${col[i % 5]}"/>`).join('') + `<circle cx="${x}" cy="${f1(y - .6)}" r="1" fill="#ffe9a0"/>`;
  }
  return g + b;
}
// かべの 上に わたす 小さな 電球。よるは 光る（光は light.js が かさねる。場所は bulbSpots）
const BULB = [(u, v) => P(0, u, v), (u, v) => P(u, 0, v)].flatMap(at => [0, 2, 4].map(u => [at(u, H - 13), at(u + 1, H - 31), at(u + 2, H - 13)]));
const BULB_AT = BULB.flatMap(([p, q, e]) => [.12, .31, .5, .69, .88].map(t => [0, 1].map(k => p[k] * (1 - t) ** 2 + q[k] * 2 * t * (1 - t) + e[k] * t * t + k * 3)));
const bulbs = () => `<path d="${BULB.map(([p, q, e]) => `M${p.map(f1)}Q${q.map(f1)} ${e.map(f1)}`).join('')}" fill="none" stroke="#6a6f7d"/>` + BULB_AT.map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.3" fill="#ffe08a" stroke="#d9b05a" stroke-width=".6"/>`).join('');
export const bulbSpots = wall => WALL_SKIN[wall] && WALL_SKIN[wall].bulbs ? BULB_AT : [];
export function shell(wall, floor) {
  const k = { ...PLAIN, ...WALL_SKIN[wall], ...FLOOR_SKIN[floor] }, sky = k.night ? 'fill="#2b2f7a"' : 'class="rSky"';
  const a = P(0, N), b = P(N, N), c = P(N, 0), dn = p => [p[0], p[1] + 18], t = 7, W = N * 40;
  let s = k.layers ? strata(a, b, k.layers, k.sea) : k.stone ? cobbles(a, b, k.stone) : pg([a, b, dn(b), dn(a)], k.edge[0]) + pg([c, b, dn(b), dn(c)], k.edge[1]) + (k.line ? [a, c].map((q, i) => pg([[q[0], q[1] + 5], [b[0], b[1] + 5], [b[0], b[1] + 13], [q[0], q[1] + 13]], k.line[i])).join('') : '');
  s += `<rect width="${W}" height="${W}" fill="url(#rFl)" transform="${mat(P(0, 0), [HW / 40, HH / 40], [-HW / 40, HH / 40])}"/>`;
  s += `<g transform="${mat(P(0, N, H), [HW / 40, -HH / 40], [0, 1])}"><rect width="${W}" height="${H}" fill="url(#rWp)"/><rect width="${W}" height="${H}" fill="url(#rWl)"/><rect y="${H - 8}" width="${W}" height="8" fill="${k.base[0]}"/></g>`;
  s += `<g transform="${mat(P(0, 0, H), [HW / 40, HH / 40], [0, 1])}"><rect width="${W}" height="${H}" fill="url(#rWp)"/><rect y="${H - 8}" width="${W}" height="8" fill="${k.base[1]}"/>`;
  const u0 = (SILL.u0 + .12) * 40, uw = (SILL.u1 - SILL.u0 - .24) * 40, y0 = H - 150, h = 150 - SILL.z - 4;
  s += `<g transform="translate(${f1(u0)},${y0})"><rect x="-4" y="-4" width="${f1(uw + 8)}" height="${h + 8}" rx="2" fill="${k.frame}"/><rect width="${f1(uw / 2 - 1.5)}" height="${h}" ${sky}/><rect x="${f1(uw / 2 + 1.5)}" width="${f1(uw / 2 - 1.5)}" height="${h}" ${sky}/>${k.view ? `<svg width="${f1(uw)}" height="${h}">${k.view(uw, h)}</svg>` + `<rect x="${f1(uw / 2 - 1.5)}" width="3" height="${h}" fill="${k.frame}"/>` : `${k.night ? '' : '<g class="rDay"><path d="M8 40a7 7 0 0 1 3-13a9 9 0 0 1 16 2a6 6 0 0 1-1 11zM50 22a5 5 0 0 1 2-9a7 7 0 0 1 12 2a4 4 0 0 1-1 7z" fill="#fff"/></g>'}<g${k.night ? '' : ' class="rNight"'}><path d="M22 15a9 9 0 1 0 9 12a8 8 0 0 1-9-12z" fill="#ffe9a0"/><path d="M52 22v5M49.5 24.5h5M62 42v4M60 44h4M12 52v4M10 54h4" stroke="#fff" stroke-width="1.3"/></g>`}</g></g>`;
  const A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H);
  s += pg([A, B, [B[0], B[1] - t], [A[0] - t, A[1] - t / 2]], k.top[0]) + pg([B, C, [C[0] + t, C[1] - t / 2], [B[0], B[1] - t]], k.top[1]) +
    pg([[A[0] - t, A[1] - t / 2], A, a, [A[0] - t, A[1] + H - t / 2]], k.side[0]) + pg([C, [C[0] + t, C[1] - t / 2], [C[0] + t, C[1] + H - t / 2], c], k.side[1]);
  if (k.grass) for (const [u, z] of [.3, .95, 1.5, 2.2, 2.9, 3.6, 4.2, 4.9, 5.5].entries()) for (const L of [0, 1]) { const p = L ? P(0, z) : P(z + .2, 0); s += `<path d="M${f1(p[0] - 5)} ${f1(p[1])}q0-7-4-9q6 1 6 7q0-9 3-12q1 5 0 12q2-6 6-7q-4 4-3 9z" fill="${k.grass[(u + L + 1) % 2]}"/>`; }
  s += box(P, SILL.u0, 0, SILL.u1 - SILL.u0, SILL.d, SILL.z - 5, 5, k.sill);
  s += box(P, 0, SHELF.u0, SHELF.d, SHELF.u1 - SHELF.u0, SHELF.z - 5, 5, k.shelf);
  if (k.drift) s += driftwood((u, z) => P(SILL.u0 + u, SILL.d, SILL.z - 5 + z), SILL.u1 - SILL.u0, k.sill) + driftwood((u, z) => P(SHELF.d, SHELF.u0 + u, SHELF.z - 5 + z), SHELF.u1 - SHELF.u0, k.shelf);
  if (k.iron) s += ironwork((u, z) => P(SILL.u0 + u, SILL.d, SILL.z - 5 + z), SILL.u1 - SILL.u0, k.iron) + ironwork((u, z) => P(SHELF.d, SHELF.u0 + u, SHELF.z - 5 + z), SHELF.u1 - SHELF.u0, k.iron);
  if (k.flowers) s += flowerBox((u, z) => P(SILL.u0 + u, SILL.d, SILL.z - 5 + z), SILL.u1 - SILL.u0);
  if (k.bulbs) s += bulbs();
  if (k.rock) s += rocks((u, z) => P(SILL.u0 + u, SILL.d, SILL.z - 5 + z), SILL.u1 - SILL.u0, k.sill);
  if (k.rock) s += rocks((u, z) => P(SHELF.d, SHELF.u0 + u, SHELF.z - 5 + z), SHELF.u1 - SHELF.u0, k.shelf);
  return s;
}

// にわ（空・しばふ・みち・さく）。おうちは house.js
export function garden() {
  const { N: n, P: G } = GARDEN_G, a = G(0, n), b = G(n, n), c = G(n, 0), dn = (p, z) => [p[0], p[1] + z];
  let s = '<rect x="-400" y="-400" width="1160" height="1400" class="rSky2"/><circle cx="318" cy="52" r="20" class="rSun"/><g class="rNight"><path d="M40 90v6M37 93h6M96 40v5M93.5 42.5h5M150 66v4M148 68h4M210 34v6M207 37h6M262 78v4M260 80h4M18 130v4M16 132h4M330 110v5M327.5 112.5h5" stroke="#fff" stroke-width="1.5"/></g><g fill="#fff" class="rDay"><ellipse cx="52" cy="62" rx="26" ry="10"/><ellipse cx="66" cy="55" rx="15" ry="11"/><ellipse cx="258" cy="96" rx="20" ry="8"/><ellipse cx="248" cy="91" rx="11" ry="8"/></g><path d="M-400 210Q-160 150 20 204Q180 150 360 200Q520 150 760 210V1000H-400z" class="rHill"/>';
  s += pg([a, b, dn(b, 18), dn(a, 18)], '#b9875c') + pg([c, b, dn(b, 18), dn(c, 18)], '#9e6e47') + pg([G(0, 0), c, b, a], '#a5d77f') + pg([a, b, dn(b, 4), dn(a, 4)], '#6fb556') + pg([c, b, dn(b, 4), dn(c, 4)], '#5ea548');
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) s += pg([G(i, j), G(i + 1, j), G(i + 1, j + 1), G(i, j + 1)], '#9ccf76');
  for (let j = 3; j < n; j++) for (const e of [.08, .56]) { const k = 1.12 + (e > .5 ? .08 : 0); s += pg([G(k, j + e), G(k + .7, j + e), G(k + .7, j + e + .36), G(k, j + e + .36)], '#efe6d8', 'stroke="#d8cab2" stroke-width="1.2" stroke-linejoin="round"'); }
  const post = (i, j) => { const p = G(i, j); return `<rect x="${f1(p[0] - 1.8)}" y="${f1(p[1] - 14)}" width="3.6" height="15" rx="1.4" fill="#fff" stroke="#dccdb8" stroke-width=".7"/>`; };
  const rail = (p, q) => [5, 10].map(z => `<path d="M${f1(p[0])} ${f1(p[1] - z)}L${f1(q[0])} ${f1(q[1] - z)}" stroke="#fff" stroke-width="2.2"/>`).join('');
  s += rail(G(0, 0), a) + rail(G(0, 0), c); for (let k = 0; k <= n * 2; k++) s += post(0, k / 2) + post(k / 2, 0);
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
    case 'fridge': return sh + b(.08, .08, .84, .84, 0, 72, c) + pg([at(.12, .92, 46), at(.88, .92, 46), at(.88, .92, 48), at(.12, .92, 48)], shade(c, .7)) + [[54, 64], [26, 40]].map(([z0, z1]) => pg([at(.76, .92, z0), at(.82, .92, z0), at(.82, .92, z1), at(.76, .92, z1)], '#fff')).join('') + flagF(.42, .92, 50, 13);
    case 'stove': return sh + b(.06, .06, .88, .88, 0, 36, c) + b(.06, .06, .88, .1, 36, 8, shade(c, .9)) + [.3, .68].map(u => { const q = at(u, .55, 36.5); return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="6.5" ry="3.3" fill="#4a4650"/>`; }).join('') + pg([at(.18, .94, 6), at(.82, .94, 6), at(.82, .94, 24), at(.18, .94, 24)], '#4a4650') + pg([at(.26, .94, 10), at(.74, .94, 10), at(.74, .94, 20), at(.26, .94, 20)], '#ffc27a');
    case 'sink': { const t = at(1.5, .28, 36); return sh + b(.06, .1, w - .12, .82, 0, 32, c) + b(.02, .06, w - .04, .9, 32, 4, '#f4efe8') + pg([at(1.1, .3, 36.5), at(1.75, .3, 36.5), at(1.75, .78, 36.5), at(1.1, .78, 36.5)], '#a9c4d0') + `<path d="M${f1(t[0])} ${f1(t[1])}v-13q0-5-5-4l-2 1v4" fill="none" stroke="#8a97a0" stroke-width="2.6" stroke-linecap="round"/>` + [.12, .72, 1.32].map(u => pg([at(u, .92, 5), at(u + .54, .92, 5), at(u + .54, .92, 27), at(u, .92, 27)], shade(c, 1.1))).join(''); }
    case 'arcade': return sh + b(.1, .1, .8, .8, 0, 30, c) + b(.1, .1, .8, .5, 30, 36, shade(c, .95)) + pg([at(.18, .6, 34), at(.82, .6, 34), at(.82, .6, 58), at(.18, .6, 58)], '#3a3560') + pg([at(.24, .6, 38), at(.76, .6, 38), at(.76, .6, 54), at(.24, .6, 54)], '#8fe0f0') + b(.06, .06, .88, .58, 66, 9, '#ffd34d') + [.32, .5, .68].map((u, n) => { const q = at(u, .76, 30.5); return `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="2.8" ry="1.6" fill="${['#ff5a5f', '#ffffff', '#4aa8e0'][n]}"/>`; }).join('');
    case 'hockey': { const q = (u, v) => at(u, v, 30.5), e = (p, r, f) => `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${r}" ry="${r / 2}" fill="${f}"/>`; return sh + legs(16) + b(.04, .06, w - .08, .88, 16, 14, c) + pg([q(.14, .16), q(w - .14, .16), q(w - .14, .84), q(.14, .84)], '#eafaff') + pg([q(w / 2 - .02, .16), q(w / 2 + .02, .16), q(w / 2 + .02, .84), q(w / 2 - .02, .84)], '#ff7a6b') + e(q(.4, .5), 5, '#ff5a5f') + e(q(1.6, .5), 5, '#4aa8e0') + e(q(1.2, .4), 3, '#4a4650'); }
    case 'dance': { const pad = (u, v, f) => pg([at(u, v, 9), at(u + .24, v, 9), at(u + .24, v + .2, 9), at(u, v + .2, 9)], f); let s = sh + b(.1, .06, w - .2, .3, 0, 66, c) + pg([at(.34, .36, 30), at(w - .34, .36, 30), at(w - .34, .36, 58), at(.34, .36, 58)], '#3a3560') + pg([at(.42, .36, 34), at(w - .42, .36, 34), at(w - .42, .36, 54), at(.42, .36, 54)], '#8fe0f0') + b(.04, .38, w - .08, .58, 0, 9, '#5a4a9c'); for (const u of [.12, 1.14]) s += pad(u, .56, '#ff7cc0') + pad(u + .5, .56, '#4fd3e0') + pad(u + .25, .42, '#ffd34d') + pad(u + .25, .72, '#ffd34d'); return s; }
    case 'taiko': { const q = at(.5, .72, 32); return sh + b(.1, .08, .8, .4, 0, 72, c) + pg([at(.18, .48, 44), at(.82, .48, 44), at(.82, .48, 66), at(.18, .48, 66)], '#8fe0f0') + b(.3, .5, .4, .4, 0, 18, '#7a5236') + `<g transform="translate(${f1(q[0])},${f1(q[1])})"><path d="M-17-3V9Q0 22 17 9V-3z" fill="#e0483e"/><ellipse cy="-3" rx="17" ry="9.5" fill="#fff3da" stroke="#b8322a" stroke-width="2"/><path d="M-9-9L5-3M10-11L2-2" stroke="#c98d52" stroke-width="2.6" stroke-linecap="round"/></g>`; }
    case 'mole': { let s = sh + b(.08, .08, .84, .14, 0, 42, shade(c, .95)) + b(.06, .22, .88, .72, 0, 28, c); [[.28, .42], [.7, .42], [.48, .6], [.28, .8], [.7, .8]].forEach(([u, v], n) => { const q = at(u, v, 28.5); s += `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="6" ry="3.2" fill="#4a3a30"/>` + (n % 2 ? `<path d="M${f1(q[0] - 4.5)} ${f1(q[1])}v-5a4.5 5 0 0 1 9 0v5z" fill="#a8764a"/><circle cx="${f1(q[0])}" cy="${f1(q[1] - 4)}" r="1.4" fill="#ff8aa0"/>` : ''); }); return s; }
    case 'medal': { const q = (u, z) => at(u, .92, z); let s = sh + b(.08, .08, .84, .84, 0, 30, '#e9b93a') + b(.12, .12, .76, .76, 30, 36, '#fff0b8') + pg([q(.16, 33), q(.84, 33), q(.84, 62), q(.16, 62)], '#5a4a9c') + b(.05, .05, .9, .9, 66, 10, '#ffd34d'); for (let n = 0; n < 9; n++) { const p = at(.24 + (n % 5) * .13, .92, 36 + Math.floor(n / 5) * 7); s += `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="4" ry="3" fill="#ffe27a" stroke="#c98d12" stroke-width=".8"/>`; } return s; }
    case 'photo': return sh + b(.06, .1, w - .12, .82, 0, 72, '#f7b6d2') + b(.04, .08, w - .08, .86, 72, 6, '#ff8fc0') + pg([at(.16, .92, 6), at(1, .92, 6), at(1, .92, 62), at(.16, .92, 62)], '#fff4fa') + [.3, .46, .62, .78].map(u => pg([at(u, .92, 6), at(u + .06, .92, 6), at(u + .06, .92, 62), at(u, .92, 62)], '#ffc9df')).join('') + pg([at(1.16, .92, 32), at(1.78, .92, 32), at(1.78, .92, 58), at(1.16, .92, 58)], '#8fe0f0') + pg([at(1.3, .92, 14), at(1.64, .92, 14), at(1.64, .92, 20), at(1.3, .92, 20)], '#c9588f');
    case 'volcano': return shadow(0, 2, 20) + '<path d="M-24 3Q-13-10-8-44H8Q13-10 24 3Q0 13-24 3z" fill="#8f6454"/><path d="M4-44H8Q13-10 24 3Q16 7 8 8z" fill="#745044"/><path d="M-8-44H8L11-28Q7-20 5-29Q2-12-1-27Q-5-16-10-30z" fill="#ff8a3c"/><ellipse cy="-44" rx="8.5" ry="3.6" fill="#ffd34d"/><path d="M0-68q9 8 5 17q-5 6-10 0q-3-7 2-10q0 4 2 4q3-4 1-11z" fill="#ffb04a"/>';
    case 'fern': return shadow(0, 2, 22) + '<ellipse cx="-10" cy="2" rx="11" ry="6" fill="#a39b8c"/><ellipse cx="11" cy="3" rx="9" ry="5" fill="#8f8779"/>' + [[-64, 40], [-38, 48], [-13, 54], [13, 54], [38, 48], [64, 40]].map(([r, h], n) => `<g transform="translate(0,-2) rotate(${r})"><path d="M0 0Q-15-${h * .5} 0-${h}Q15-${h * .5} 0 0z" fill="${n % 2 ? '#5aa35c' : '#458a4e'}"/><path d="M0-3V-${h - 5}" stroke="#2f6e42" stroke-width="1.4"/></g>`).join('');
    case 'babyegg': return shadow(0, 2, 22) + '<ellipse cy="0" rx="24" ry="10" fill="#b98a5e"/><ellipse cy="-3" rx="18" ry="6.5" fill="#8c6446"/><circle cy="-32" r="13" fill="#8fcf8a"/><path d="M-6-46l3-6l3 5l3-5l3 6z" fill="#ffb04a"/><circle cx="-5" cy="-33" r="2.2" fill="#3a2a48"/><circle cx="6" cy="-33" r="2.2" fill="#3a2a48"/><path d="M-3-27q3 3 6 0" fill="none" stroke="#3a2a48" stroke-width="1.4" stroke-linecap="round"/><path d="M-17-21l6-5l5 6l6-6l6 6l5-6l6 5Q18 1 0 1T-17-21z" fill="#fff4dc"/><circle cx="-8" cy="-11" r="3" fill="#9fc98a"/><circle cx="7" cy="-8" r="3.6" fill="#9fc98a"/>';
    case 'stego': { let s = sh; for (const [u, h] of [[.3, 12], [.7, 18], [1.1, 20], [1.5, 15], [1.8, 9]]) { const p = at(u, .5, 58); s += `<path d="M${f1(p[0] - 9)} ${f1(p[1] + 5)}l9-${h + 9}l9 ${h + 13}z" fill="#ff9a6b"/>`; } s += b(.08, .2, w - .16, .66, 0, 58, '#8cc48a');
      for (const z of [6, 32]) { s += pg([at(.2, .86, z), at(w - .2, .86, z), at(w - .2, .86, z + 20), at(.2, .86, z + 20)], '#5f8f62'); for (let u = .26, q = z; u < w - .32; u += .13) s += pg([at(u, .86, z), at(u + .11, .86, z), at(u + .11, .86, z + 13 + q % 5), at(u, .86, z + 13 + q % 5)], ['#e98f86', '#7fb7e6', '#f2cf73', '#b79be0', '#fff4dc'][q++ % 5]); }
      return s; }
    case 'counter': return sh + b(.08, .12, w - .16, .74, 0, 36, '#e05a55') + [.2, .5, .8, 1.1, 1.4, 1.7].map(u => pg([at(u, .86, 5), at(u + .12, .86, 5), at(u + .12, .86, 33), at(u, .86, 33)], '#fff4ea')).join('') + b(.02, .04, w - .04, .92, 36, 6, '#dfe6ea');
    case 'stool': return shadow(0, 2, 15) + '<ellipse cy="1" rx="12" ry="6" fill="#b3bec7"/><ellipse cy="-1" rx="12" ry="6" fill="#dfe6ea"/><rect x="-2.5" y="-26" width="5" height="25" fill="#b3bec7"/><path d="M-15-32V-26Q0-14 15-26V-32z" fill="#c9484a"/><path d="M-15-29Q0-17 15-29" fill="none" stroke="#dfe6ea" stroke-width="2"/><ellipse cy="-33" rx="15" ry="7.5" fill="#ee6a62"/>';
    case 'shake': return shadow(0, 0, 9) + '<path d="M3-22L8-40" stroke="#ee6a62" stroke-width="2.6"/><path d="M-8-22H8L5 1Q0 4-5 1z" fill="#ffb3c8"/><path d="M-9-22q-1-6 4-6q2-6 7-3q7 0 7 9q-9 4-18 0z" fill="#fff"/><circle cx="-1" cy="-32" r="3" fill="#e0383f"/>';
    case 'car': { const wheel = (u, r) => { const p = at(u, .92, 8); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${r * .8}" ry="${r}" fill="#3f3a48"/><ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${r * .4}" ry="${r * .5}" fill="#eef2f4"/>`; }; return sh + b(.04, .1, w - .08, .22, 6, 36, '#ff9cc6') + b(.04, .1, .34, .82, 6, 20, '#ff9cc6') + b(.38, .32, w - .76, .56, 6, 13, '#fff4ea') + b(w - .38, .1, .34, .82, 6, 20, '#ff9cc6') + pg([at(.06, .92, 12), at(w - .06, .92, 12), at(w - .06, .92, 15), at(.06, .92, 15)], '#dfe6ea') + wheel(.32, 8) + wheel(w - .32, 8); }
    case 'pump': { const q = at(.5, .82, 50); return sh + b(.2, .2, .6, .62, 0, 6, '#dfe6ea') + b(.24, .24, .52, .54, 6, 56, '#d9433f') + pg([at(.3, .78, 38), at(.7, .78, 38), at(.7, .78, 56), at(.3, .78, 56)], '#fff8ea') + `<path d="M${f1(q[0] - 4)} ${f1(q[1] + 2)}l6 1" stroke="#d9433f" stroke-width="1.8"/>` + b(.2, .2, .6, .62, 62, 4, '#dfe6ea') + '<circle cy="-76" r="10" fill="#fff8ea" stroke="#dfe6ea" stroke-width="2.4"/><path d="M0-82l1.8 4h4l-3.2 2.6l1.2 4.2l-3.8-2.6l-3.8 2.6l1.2-4.2l-3.2-2.6h4z" fill="#d9433f"/><path d="M14-34q12 4 8 20q-3 10-9 6" fill="none" stroke="#3f3a48" stroke-width="3" stroke-linecap="round"/>'; }
    case 'ship': { const hull = '#9fd8ee', q = (u, v, z) => at(u, v, z), g = (u, v, z, r) => { const p = q(u, v, z); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="#ffd34d" stroke="#d99a1a" stroke-width=".9"/>`; }, m0 = q(1.35, .9, 36), m1 = q(1.5, .9, 104);
      return sh + b(.1, .3, .8, 1.4, 0, 58, shade(hull, .92)) + b(.9, .3, 2, 1.4, 0, 34, hull) + [.35, 1.05, 1.75, 2.4].map(u => { const p = q(u, 1.7, 18); return `<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="5" ry="5.5" fill="#4a7fa8"/>`; }).join('') + pg([q(.1, 1.7, 26), q(2.9, 1.7, 26), q(2.9, 1.7, 29), q(.1, 1.7, 29)], '#fff') +
        `<path d="M${f1(m0[0])} ${f1(m0[1])}L${f1(m1[0])} ${f1(m1[1])}" stroke="#7fb8d6" stroke-width="5" stroke-linecap="round"/><path d="M${f1(m1[0])} ${f1(m1[1] + 4)}q18 2 26 12q-14 2-27 10z" fill="#4a5a8c"/><circle cx="${f1(m1[0] + 9)}" cy="${f1(m1[1] + 14)}" r="3.4" fill="#fff"/>` +
        [[1.1, 1.3, 37, 7], [1.5, 1.4, 38, 8], [1.9, 1.3, 38, 7], [2.3, 1.35, 37, 6], [1.3, 1, 43, 6], [1.75, 1.05, 45, 7], [2.1, 1, 42, 6], [2.6, 1.9, 5, 5], [2.3, 1.95, 4, 4]].map(p => g(...p)).join('') + `<path d="M${q(1.95, 1.35, 46).map(f1)}l5-6l5 6l-5 7z" fill="#ff7fae"/><path d="M${q(1.2, 1.35, 44).map(f1)}l4-5l4 5l-4 6z" fill="#7fe0b0"/>`; }
    case 'shellbed': return sh + '<path d="M-46-16Q-54-74-8-82Q30-86 44-40Q46-24 34-14z" fill="#f7c3dc"/><path d="M-30-18Q-34-58-18-76M-10-16Q-10-60 2-80M12-14Q16-52 22-72" fill="none" stroke="#e79ac0" stroke-width="3"/><path d="M-52-6Q-50 24 0 27Q50 24 52-6Q40-22 0-22T-52-6z" fill="#ffe0ee"/><ellipse cy="-6" rx="42" ry="18" fill="#fffaf2"/><path d="M-6 11Q38 10 41-5Q34-16 14-19Q2-6-6 11z" fill="#a9d8f0"/><circle cx="-22" cy="-12" r="9" fill="#fff" stroke="#e4d6ea" stroke-width="1.5"/>';
    case 'sub': { const o = (u, z, r) => { const p = at(u, .9, z); return `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="#8fe0f0" stroke="#e08a2a" stroke-width="2.4"/>`; }, t = at(1, .5, 44); return sh + `<path d="M${f1(t[0])} ${f1(t[1])}v-14h8" fill="none" stroke="#e08a2a" stroke-width="4" stroke-linecap="round"/>` + `<g transform="skewY(26.6)"><rect x="-44" y="-36" width="80" height="42" rx="21" fill="#ffd34d"/><rect x="-44" y="-12" width="80" height="18" rx="9" fill="#f0b52e"/><rect x="-16" y="-50" width="26" height="18" rx="7" fill="#ffe07a"/><path d="M38-30l10-6v32l-10-6z" fill="#e08a2a"/></g>` + o(.4, 24, 7) + o(1, 24, 7) + o(1.55, 24, 6); }
    case 'octopus': return sh + b(.1, .1, w - .2, .34, 4, 44, '#b794ea') + b(.1, .3, w - .2, .6, 4, 16, '#cdb0f5') + [.2, .7, 1.2, 1.7].map(u => { const p = at(u, .94, 6); return `<path d="M${f1(p[0] - 5)} ${f1(p[1] - 12)}q-6 14 4 14q8-1 5-7" fill="none" stroke="#a37fdc" stroke-width="6" stroke-linecap="round"/>`; }).join('') + (p => `<circle cx="${f1(p[0] - 9)}" cy="${f1(p[1] - 4)}" r="3" fill="#3a2a48"/><circle cx="${f1(p[0] + 9)}" cy="${f1(p[1] + 5)}" r="3" fill="#3a2a48"/><path d="M${f1(p[0] - 4)} ${f1(p[1] + 4)}q3 5 8 3" fill="none" stroke="#3a2a48" stroke-width="1.8" stroke-linecap="round"/>`)(at(1, .44, 36));
    case 'turtle': return shadow(0, 2, 22) + '<ellipse cx="-19" cy="4" rx="9" ry="5" fill="#8fd0a0"/><ellipse cx="18" cy="6" rx="9" ry="5" fill="#8fd0a0"/><ellipse cx="22" cy="-8" rx="8" ry="5" fill="#7fc090"/><circle cx="-24" cy="-12" r="9" fill="#9fdcb0"/><circle cx="-27" cy="-13" r="1.7" fill="#3a2a48"/><path d="M-23-18Q-22 4 0 5T23-18z" fill="#5fae8a"/><ellipse cy="-19" rx="24" ry="12" fill="#7fcaa4"/><ellipse cy="-20" rx="18" ry="8.5" fill="#a9e2c2"/>';
    case 'coral': return shadow(0, 2, 20) + '<ellipse cy="2" rx="18" ry="7" fill="#cbb490"/><g fill="none" stroke-linecap="round" stroke-width="7"><path d="M-6 0V-22M-6-10Q-18-12-18-26M-6-16Q4-20 3-32" stroke="#ff8a90"/><path d="M12 2V-14M12-6Q22-8 22-20M12-10Q5-12 6-20" stroke="#ffa66b"/></g>';
    case 'kelp': return shadow(0, 2, 18) + '<ellipse cy="2" rx="16" ry="7" fill="#a39b8c"/>' + [[-9, 34, '#3f9a78'], [0, 46, '#58b58a'], [9, 36, '#46a582']].map(([x, h, c]) => `<path d="M${x} 0q-8-${h / 4} 0-${h / 2}t0-${h / 2}" fill="none" stroke="${c}" stroke-width="6.5" stroke-linecap="round"/>`).join('');
    case 'arch': { const c1 = '#a9dcf0', z = 62, gold = pg([at(1.05, 1.62), at(1.95, 1.62), at(1.95, 1.62, 48), at(1.5, 1.62, 62), at(1.05, 1.62, 48)], '#ffd97a'); return sh + b(.2, .3, 2.6, 1.4, 0, 5, '#cfeaf5') + b(.3, .4, .75, 1.2, 5, z, c1) + b(1.05, .4, .9, .3, 5, z, '#ffe9a8') + gold + b(1.95, .4, .75, 1.2, 5, z, c1) + b(.3, .4, 2.4, 1.2, z + 5, 18, '#bfe8f7') + b(.2, .3, 2.6, 1.4, z + 23, 5, '#dff5fd') + b(.35, .45, 2.3, 1.1, z + 28, 9, c1) + [.5, 2.15].map(u => pg([at(u, 1.6, 20), at(u + .36, 1.6, 20), at(u + .36, 1.6, 52), at(u, 1.6, 52)], '#dff5fd')).join(''); }
    case 'croissant': return sh + b(.1, .1, w - .2, .32, 4, 38, '#e0a04a') + b(.06, .1, .3, .8, 4, 26, '#d08a38') + b(.36, .34, w - .72, .58, 4, 17, '#f6cf86') + b(w - .36, .1, .3, .8, 4, 26, '#d08a38') + [.5, .85, 1.2].map(u => pg([at(u, .42, 24), at(u + .12, .42, 24), at(u + .3, .42, 42), at(u + .18, .42, 42)], '#c47c2e')).join('');
    case 'bicycle': { const o = (u, z) => at(u, .5, z).map(f1).join(' '), wheel = u => { const p = at(u, .5, 17); return `<g transform="translate(${f1(p[0])},${f1(p[1])}) skewY(26.6)"><circle r="16" fill="none" stroke="#4a4f5c" stroke-width="3"/><path d="M-16 0H16M0-16V16M-11-11L11 11M-11 11L11-11" stroke="#b9c2cc" stroke-width="1"/></g>`; }, k = at(1.72, .5, 42);
      return sh + wheel(.42) + wheel(1.58) + `<path d="M${o(.42, 17)}L${o(.95, 17)}L${o(.72, 42)}zM${o(.95, 17)}L${o(1.42, 40)}L${o(.72, 38)}M${o(1.58, 17)}L${o(1.4, 52)}M${o(1.28, 54)}L${o(1.52, 54)}" fill="none" stroke="#5fb8a8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M${o(.6, 46)}L${o(.86, 46)}" stroke="#7a5236" stroke-width="6" stroke-linecap="round"/><path d="M${f1(k[0] - 11)} ${f1(k[1] - 4)}h22l-3 15h-16z" fill="#c98d52"/>` + [[-8, -7, '#ff8fb0'], [0, -11, '#ffd34d'], [8, -7, '#ff6f61'], [-3, -4, '#fff'], [4, -4, '#c79bf0']].map(([x, y, c]) => `<circle cx="${f1(k[0] + x)}" cy="${f1(k[1] + y)}" r="5" fill="${c}"/>`).join(''); }
    case 'street': return shadow(0, 2, 15) + '<path d="M-11 3Q0 9 11 3L6-6H-6z" fill="#3f4450"/><rect x="-2" y="-62" width="4" height="60" fill="#3f4450"/><circle cy="-34" r="3.4" fill="#3f4450"/><path d="M-9-84H9L6-62H-6z" fill="#ffe7a0" stroke="#3f4450" stroke-width="2"/><path d="M-12-84L0-95L12-84z" fill="#3f4450"/><circle cy="-96" r="2.4" fill="#3f4450"/>';
    case 'poodle': return shadow(0, 2, 18) + '<ellipse cy="-10" rx="15" ry="12" fill="#fff"/><circle cx="17" cy="-16" r="5" fill="#fff"/><rect x="-11" y="-8" width="6" height="12" rx="3" fill="#f4eaf0"/><rect x="3" y="-8" width="6" height="12" rx="3" fill="#f4eaf0"/><circle cx="-4" cy="-33" r="11" fill="#fff"/><circle cx="-14" cy="-31" r="6.5" fill="#f1e2ea"/><circle cx="7" cy="-31" r="6.5" fill="#f1e2ea"/><circle cx="-8" cy="-33" r="1.7" fill="#3a2a48"/><circle cx="0" cy="-33" r="1.7" fill="#3a2a48"/><ellipse cx="-4" cy="-28" rx="2.4" ry="1.7" fill="#3a2a48"/><path d="M-16-42Q-10-51 1-48Q9-45 7-40Q-4-45-16-42z" fill="#e8615c"/><path d="M-13-22Q-3-17 7-22L8-17Q-3-12-13-17z" fill="#5a8fd0"/>';
    case 'easel': return shadow(0, 2, 17) + '<path d="M-14 4L0-66L14 6M0-60L6-8" fill="none" stroke="#b9814f" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M-18-22L18-12" stroke="#a06c40" stroke-width="4" stroke-linecap="round"/><path d="M-17-58L17-48V-14L-17-24z" fill="#fffaf0" stroke="#d9c3a0" stroke-width="1.4"/><path d="M-15-34L15-25V-16L-15-25z" fill="#8fc08a"/><path d="M0-49L5-22L1-24L-1-25L-5-25z" fill="#c98a6a"/>';
    case 'bones': return sh + b(.2, .5, w - .4, d - 1, 0, 8, '#8a6f5c') + '<g fill="none" stroke="#6fbfd8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M46-20Q28-50 4-52Q-16-54-22-78M4-50L10-26L2-6M-6-52L-12-30L-4-12M-14-62L-22-54"/></g><g fill="none" stroke="#dff6ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M46-20Q28-50 4-52Q-16-54-22-78M4-50L10-26L2-6M-6-52L-12-30L-4-12M-14-62L-22-54"/></g><path d="M-14-94Q-24-100-36-92L-54-82Q-56-76-48-76L-30-74L-48-70Q-46-64-36-65L-18-70Q-10-80-14-94z" fill="#dff6ff" stroke="#6fbfd8" stroke-width="2" stroke-linejoin="round"/><circle cx="-26" cy="-87" r="3" fill="#4a8fa8"/>';
    case 'gift': return giftBox(30, 36, flag, flip); // にわの 名所
    case 'doghouse': return sh + b(.2, .2, .6, .6, 0, 20, c) + pg([at(.3, .8), at(.7, .8), at(.7, .8, 13), at(.5, .8, 17), at(.3, .8, 13)], '#6b4a35') + pg([at(.8, .2, 20), at(.8, .8, 20), at(.8, .5, 36)], shade(c, .8)) + pg([at(.1, .9, 16), at(.9, .9, 16), at(.9, .5, 37), at(.1, .5, 37)], '#ee6a5c') + pg([at(.9, .1, 16), at(.9, .5, 37), at(.9, .5, 33), at(.9, .16, 14)], '#b84a40');
    case 'fountain': { const e = (y, rx, col) => `<ellipse cy="${y}" rx="${rx}" ry="${f1(rx / 2)}" fill="${col}"/>`; return shadow(0, 2, 40) + e(4, 46, '#a9a39a') + '<path d="M-46-6V4H46V-6z" fill="#c4beb4"/>' + e(-6, 46, '#ddd8cf') + e(-6, 39, '#5ab4ec') + '<path d="M-5-8L-4-34H4L5-8z" fill="#c4beb4"/>' + e(-34, 19, '#c4beb4') + e(-37, 19, '#ddd8cf') + e(-37, 15, '#7cc8f2') + '<path d="M0-38V-54M0-54Q-12-58-15-39M0-54Q12-58 15-39M-18-35Q-28-34-30-9M18-35Q28-34 30-9" fill="none" stroke="#d8f1ff" stroke-width="3" stroke-linecap="round"/>'; }
    case 'flowers': { let s = sh + b(.08, .12, w - .16, d - .24, 0, 8, '#c98d52') + pg([at(.16, .2, 8), at(w - .16, .2, 8), at(w - .16, d - .2, 8), at(.16, d - .2, 8)], '#7a5236'); const q = ['#ff6f91', '#ffd34d', '#ff5a5f', '#c79bf0']; let n = 0; for (const v of [.32, .52, .72]) for (let u = .28 + (n % 2) * .1; u < w - .2; u += .28) { const p = at(u, v * d, 8); s += `<path d="M${f1(p[0])} ${f1(p[1])}v-9" stroke="#4f9a45" stroke-width="1.6"/><path d="M${f1(p[0] - 4)} ${f1(p[1] - 15)}q2 2 4-1q2 3 4 1q1 8-4 8t-4-8z" fill="${q[n++ % 4]}"/>`; } return s; }
    case 'gbench': return sh + legs(12) + b(.08, .2, w - .16, .1, 12, 24, '#ffffff') + [18, 26].map(z => pg([at(.12, .3, z), at(w - .12, .3, z), at(w - .12, .3, z + 2), at(.12, .3, z + 2)], '#d9d2c8')).join('') + b(.08, .3, w - .16, .5, 12, 4, '#ffffff');
    case 'slide': return sh + [[.25, .6], [.25, 1.3], [.8, .6], [.8, 1.3]].map(([i, j]) => b(i, j, .08, .08, 0, 44, '#4aa8e0')).join('') + b(.22, .56, .7, .86, 40, 5, '#ffd34d') + pg([at(.92, .66, 45), at(1.9, .66, 5), at(1.9, 1.32, 5), at(.92, 1.32, 45)], '#ff7a6b') + pg([at(.92, 1.32, 45), at(1.9, 1.32, 5), at(1.9, 1.32, 12), at(.92, 1.32, 53)], '#e0574a') + pg([at(.92, .66, 45), at(1.9, .66, 5), at(1.9, .66, 12), at(.92, .66, 53)], '#ff9b8d') + [8, 18, 28, 38].map(z => { const p = at(.25, .64, z), q = at(.25, 1.34, z); return `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="#2f86bd" stroke-width="2.4"/>`; }).join('');
    case 'swing': { const p = (i, j, z) => at(i, j, z).map(f1).join(' '), wd = '#b9814f'; let s = sh + `<g fill="none" stroke-linecap="round"><path d="M${p(.1, .1, 0)}L${p(.18, .5, 62)}L${p(.1, .9, 0)}M${p(w - .1, .1, 0)}L${p(w - .18, .5, 62)}L${p(w - .1, .9, 0)}M${p(.1, .5, 62)}L${p(w - .1, .5, 62)}" stroke="${wd}" stroke-width="4.5"/>`; for (const u of [.5, 1.2]) s += `<path d="M${p(u, .5, 62)}L${p(u, .5, 16)}M${p(u + .34, .5, 62)}L${p(u + .34, .5, 16)}" stroke="#8a7a6a" stroke-width="1.4"/>`; return s + '</g>' + b(.48, .38, .4, .24, 14, 3, '#ff7a6b') + b(1.18, .38, .4, .24, 14, 3, '#4aa8e0'); }
    case 'tree': return shadow(0, 2, 20) + '<path d="M-5 4L-4-26H4L5 4z" fill="#9a6a44"/><circle cx="0" cy="-48" r="25" fill="#58b55c"/><circle cx="-14" cy="-38" r="15" fill="#4fa553"/><circle cx="13" cy="-57" r="13" fill="#6cc76a"/>';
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
export const artScale = (m, art) => fitScale(m, art) * (m[6] || 1);
function fitScale(m, art) {
  const [, , w, h] = art;
  if (m[0] === 'w') return Math.min((m[1] === 2 ? 74 : 38) / w, 52 / h);
  if (m[0] === 'c') return Math.min(47 / w, 67 / h); // 3つ ならべても 重ならない 大きさ
  if (isSmall(m)) return Math.min(36 / w, 62 / h);
  if (m[1] * m[2] === 1) return .19;
  return Math.min((m[1] + m[2]) * HW * 1.02 / w, (m[4] === 'gift' ? 170 : 130) / h); // gift = にわの 名所（背の 高い ものは 高く）
}
// はりから つるす 金具と 短い ひも（はりの 下が 0,0）。CORD = ひもの 長さ
const CORD = 20;
const hook = y => `<path d="M0 0V${y}" stroke="#8a6f5c" stroke-width="1.6"/><path d="M-3.4-1h6.8v3a3.4 3 0 0 1-6.8 0z" fill="#8a6f5c"/>`;
// つるす ものが ある ときだけ 出す、かべから かべへ わたした 木の はり
export function beamBar() {
  const [x0, y] = P(0, BEAM, BEAM_Z), [x1] = P(BEAM, 0, BEAM_Z), r = .17, top = BEAM_Z + 7, low = BEAM_Z - 3;
  // かべに 付く 受けの 板（at = かべの 場所を 画面の 点に する 関数）
  const plate = (at, c) => pg([at(BEAM - r, top), at(BEAM + r, top), at(BEAM + r, low), at(BEAM - r, low)], c);
  return plate((u, z) => P(0, u, z), '#a87a50') + plate((u, z) => P(u, 0, z), '#9a6f48') +
    pg([[x0, y - 6], [x0 + 6, y - 9], [x1 - 6, y - 9], [x1, y - 6]], '#e0b98d') + pg([[x0, y - 6], [x1, y - 6], [x1, y], [x0, y]], '#c08f61') +
    `<path d="M${f1(x0)} ${f1(y)}H${f1(x1)}" stroke="#9a6f48" stroke-width="1"/>`;
}
// it = 景品 { id, a2, art }。 opt.flip 左右を 反対、opt.bare 影なし。もどり値は 絵と だいたいの はんい
export function figure(it, m, flag, opt = {}) {
  const flip = !!opt.flip && !has(m, 'n'), small = isSmall(m), [w, d] = [m[1], m[2]];
  let s, bx;
  if (it.art) {
    const k = artScale(m, it.art), [x, y, aw, ah, v, night] = it.art, W = aw * k, h = ah * k;
    const down = m[0] === 'w' ? h / 2 : m[0] === 'c' ? h + CORD : small ? 3 : (w * d === 1 ? 9 : (w + d) / 2 * HH - 2) * Math.min(1, m[6] || 1);
    const cord = m[0] === 'c' ? hook(CORD + 1) : '';
    const sh = opt.bare || 'wc'.includes(m[0]) || has(m, 'r') ? '' : small ? shadow(0, 0, 14) : w * d === 1 ? shadow(0, 3, W * .42) : pg(footQuad(w, d), '#2a1438', 'opacity=".15"');
    const box = `x="${f1(-(x + aw / 2) * k)}" y="${f1(down - (y + ah) * k)}" width="${f1(512 * k)}" height="${f1(512 * k)}"`;
    s = cord + sh + `<image data-art="${it.id}" href="items/${it.id}.webp?v=${v}" ${box}/>` + (night ? `<image class="rNight" href="items/${it.id}_yoru.webp?v=${night}" ${box}/>` : '');
    bx = [-W / 2, down - h, W / 2, down];
  } else if (m[4] === 'jelly') { // くらげの ランプ
    s = hook(CORD + 4) + `<g transform="translate(0,${CORD})"><g fill="none" stroke="#a9e6ee" stroke-width="3.5" stroke-linecap="round"><path d="M-13 24q-5 9 0 16M-5 26q5 9 0 20M4 26q-5 9 0 18M13 24q5 8 0 15"/></g><path d="M-22 26Q-22 0 0 0T22 26Q16 31 11 26Q6 31 0 26Q-6 31-11 26Q-16 31-22 26z" fill="#c9f3f5"/><path d="M-13 14Q-10 5-2 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="-6" cy="18" r="1.8" fill="#3a2a48"/><circle cx="6" cy="18" r="1.8" fill="#3a2a48"/></g>`; bx = [-22, CORD, 22, 46 + CORD];
  } else if (m[4] === 'porthole') { // ふねの まるい まど（右の かべの 向き）
    s = '<g transform="skewY(26.6)"><circle r="19" fill="#d9a441"/><circle r="14.5" fill="#5cc3e6"/><path d="M-13 6Q0 0 13 7Q8 14.5 0 14.5T-13 6z" fill="#3a8fd0"/><path d="M-4 0l-6-4v8z" fill="#ff7a5a"/><ellipse cx="1" rx="6" ry="4" fill="#ff9a6b"/><circle cx="4" cy="-1" r="1" fill="#3a2a48"/></g>'; bx = [-19, -26, 19, 26];
  } else if (m[4] === 'awning') { // カフェの ひよけ（右の かべの 向き。てまえに はり出す）
    const q = (u, z, o) => [u * 30 - o, u * 15 + o * .5 - z], cs = ['#e8615c', '#fff6ea'], n = 7; s = '';
    for (let i = 0; i < n; i++) { const u = -1 + 2 * i / n, v = -1 + 2 * (i + 1) / n, c = cs[i % 2], e = q(u, -8, 13), g = q(v, -8, 13); s += pg([q(u, 16, 0), q(v, 16, 0), g, e], c) + `<path d="M${e.map(f1)}L${g.map(f1)}v5q-${f1((g[0] - e[0]) / 2)} 5-${f1(g[0] - e[0])} ${f1(e[1] - g[1])}z" fill="${shade(c, .88)}"/>`; }
    bx = [-43, -31, 30, 38];
  } else if (m[4] === 'burger') { // ハンバーガーの ネオン（右の かべの 向き）
    const l = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    s = `<g transform="skewY(26.6)"><rect x="-34" y="-22" width="68" height="44" rx="10" fill="#3b2f5c"/>${l('M-24-4Q-22-16 0-16T24-4z', '#ffb04a') + l('M-26 2q6 5 13 0t13 0t13 0t13 0', '#7be07a') + l('M-24 8H24', '#ff5f8f') + l('M-24 13H24Q22 18 16 18H-16Q-22 18-24 13z', '#ffb04a')}</g>`; bx = [-34, -39, 34, 39];
  } else if (m[0] === 'w') { // がくぶち（右の かべの 向き）
    const a = m[1] === 2 ? 30 : 16, h = 17, c = palOf(it.id), q = (e, col) => pg([[-a + e, -a / 2 - h + e * 1.5], [a - e, a / 2 - h + e * .5], [a - e, a / 2 + h - e * 1.5], [-a + e, -a / 2 + h - e * .5]], col);
    s = q(0, '#b9814f') + q(3, '#fffaf0') + q(5, c) + badge(flag, front([0, 1], 18), 18, flip); bx = [-a, -h - a / 2, a, h + a / 2];
  } else if (m[0] === 'c') { // つりさげる あかり
    const c = palOf(it.id); s = hook(CORD + 6) + `<g transform="translate(0,${CORD})"><path d="M-7 4H7L22 28Q0 38-22 28z" fill="${c}"/><ellipse cy="31" rx="13" ry="4" fill="#fff3c4"/>${badge(flag, 'translate(-7,13)', 14, flip)}</g>`; bx = [-22, CORD, 22, 36 + CORD];
  } else if (m[4]) {
    const up = has(m, 'r') ? 0 : { bench: 20, bed: 40, table: 30, chest: 40, shelf: 76, fridge: 74, stove: 46, sink: 52, arcade: 77, hockey: 32, dance: 68, taiko: 74, mole: 44, medal: 78, photo: 80, volcano: 70, fern: 56, babyegg: 54, stego: 80, counter: 44, stool: 42, shake: 40, car: 44, pump: 88, ship: 84, shellbed: 58, sub: 50, octopus: 46, turtle: 36, coral: 40, kelp: 50, arch: 76, croissant: 44, bicycle: 56, street: 98, poodle: 50, easel: 68, bones: 74, lamp: 84, plant: 72, gift: 50, doghouse: 34, fountain: 40, flowers: 24, gbench: 30, slide: 46, swing: 52, tree: 72 }[m[4]] || 50, y = (w + d) / 2 * HH;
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
export function glow(p, a, m, foot, { P } = ROOM_G) {
  const st = 'fill="#22c07a" stroke="#0f8a53" stroke-width="1.4" stroke-dasharray="4 3"';
  if (p.at === 'f') { const [w, d] = foot, e = .07; const q = [P(p.i + e, p.j + e), P(p.i + w - e, p.j + e), P(p.i + w - e, p.j + d - e), P(p.i + e, p.j + d - e)]; return pg(q, '#fff', 'fill-opacity=".45" stroke="#fff" stroke-width="2.4"') + pg(q, '#22c07a', 'fill-opacity=".25" stroke="#0f8a53" stroke-width="1.3" stroke-dasharray="4 3"'); }
  if (p.at === 'w') { const x = m[1] === 2 ? 34 : 17, k = p.s === 'L' ? -.5 : .5; return pg([[a[0] - x, a[1] - 19 - x * k], [a[0] + x, a[1] - 19 + x * k], [a[0] + x, a[1] + 19 + x * k], [a[0] - x, a[1] + 19 - x * k]], '#22c07a', 'fill-opacity=".28" stroke="#0f8a53" stroke-width="1.4" stroke-dasharray="4 3"'); }
  if (p.at === 'c') return `<circle cx="${f1(a[0])}" cy="${f1(a[1] + 16)}" r="17" ${st} fill-opacity=".3"/>`;
  return `<ellipse cx="${f1(a[0])}" cy="${f1(a[1])}" rx="13" ry="7" ${st} fill-opacity=".4"/>`;
}
