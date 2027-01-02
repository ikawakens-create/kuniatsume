// 「せかいの ファッションショー」：まほうの クローゼットから いしょうが 1まいずつ 出て、ランウェイの 先で とまる。その 国が かべの 世界地図で 光り、国旗と 名前が 出る
// 絵は data/show_kabe.cjs と data/show_art.py が つくる。show_kuni.js = 国を 光らせる 形（480x165 の かべがみの 中の 場所）
import { P, H, HW, HH } from './geo.js';
import KUNI from './show_kuni.js';
export const WALL = 'wall_52', FLOOR = 'floor_30', CLOSET = 'furn_129', RUNWAY = 'furn_130', LIGHT = 'furn_132';
// ショーに 出る いしょう（もって いる ものだけ）
export const FUKU = 'item_jp_6 item_br_6 item_es_5 item_vn_4 item_sa_5 item_na_3 item_mn_4 item_gb_7 item_mx_5 item_kr_2 item_fr_6 item_ph_5 item_gh_2 item_de_6 item_pa_2 item_cn_6 item_no_5 item_om_3 item_bo_3 item_is_2 item_gt_2'.split(' ');
export const T = 6400, TSUKU = .36; // 1まいの 時間（ミリびょう）と、先に つく とき
const f = v => +v.toFixed(1);
// ランウェイの 絵の 中の 場所 [左から, 上から]：はじまり と 丸い 台の まん中
const A = [.13, .215], B = [.74, .645];
export const daiAt = ({ bx }, flip) => [A, B].map(([u, v]) => [bx[0] + (bx[2] - bx[0]) * (flip ? 1 - u : u), bx[1] + (bx[3] - bx[1]) * v]);
// いしょうを あるかせる。s = いしょうの 絵、ms = もう すすんだ 時間（へやを 描き直しても つづきから うごく）
export const aruku = (s, r, flip, ms) => { const [a, b] = daiAt(r, flip), d = `animation-delay:${-Math.round(ms)}ms`; return `<g class="rShow" transform="translate(${f(a[0])},${f(a[1])})"><g class="rSa" style="--x:${f(b[0] - a[0])}px;--y:${f(b[1] - a[1])}px;${d}"><g class="rSb" style="${d}">${s}</g></g></g>`; };
// 世界地図で 国が 光る（右の かべの 向き）。小さい 国は 金の わで かこんで 分かる ように する
export const hikaruKuni = a2 => {
  const k = KUNI[a2], o = P(0, 0, H); if (!k) return '';
  const n = k[2].match(/-?[\d.]+/g).map(Number), w = n.filter((_, i) => !(i % 2)), h = n.filter((_, i) => i % 2), r = Math.max(9, Math.max(Math.max(...w) - Math.min(...w), Math.max(...h) - Math.min(...h)) / 2 + 4);
  const wa = (c, t) => `<circle${c} cx="${k[0]}" cy="${k[1]}" r="${f(r)}" fill="none" ${t}/>`;
  return `<g transform="matrix(${HW / 40},${HH / 40},0,1,${o[0]},${o[1]}) translate(-240,0)"><ellipse cx="${k[0]}" cy="${k[1]}" rx="26" ry="20" fill="url(#rGh)" opacity=".45"/><path d="${k[2]}" fill="#fffbe0" stroke="#fffbe0" stroke-width="2.6" stroke-linejoin="round"/><path d="${k[2]}" fill="#ffd21f" stroke="#e8731a" stroke-width=".8" stroke-linejoin="round"/>${r < 20 ? wa('', 'stroke="#8a4b12" stroke-width="3.4" opacity=".55"') + wa('', 'stroke="#ffe36b" stroke-width="2"') : ''}${wa(` class="rKw" style="transform-origin:${k[0]}px ${k[1]}px"`, 'stroke="#fff3a0" stroke-width="2"')}</g>`;
};
// ついた ときの 紙ふぶき（1回だけ）
export const fubuki = (x, y) => Array.from({ length: 3 }, (_, g) => `<g class="rFb" style="animation-delay:${g * .16}s">${Array.from({ length: 9 }, (_, k) => { const n = g * 9 + k, X = x - 62 + n * 53 % 124, Y = y - 118 + n * 37 % 84; return `<ellipse cx="${f(X)}" cy="${f(Y)}" rx="2.8" ry="1.6" transform="rotate(${n * 47 % 180} ${f(X)} ${f(Y)})" fill="${['#ff8fb1', '#ffd166', '#7fd4c1', '#8fb8ff', '#c9a4f5'][n % 5]}"/>`; }).join('')}</g>`).join('');
// よる：スカートの ライトから 丸い 台へ のびる 光。a = ライトの 下、b = 台の まん中
export const spot = (a, b) => `<linearGradient id="rSp" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f(a[1])}" y2="${f(b[1])}"><stop offset="0" stop-color="#fff3c0" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c0" stop-opacity=".12"/></linearGradient><path d="M${f(a[0] - 4)} ${f(a[1])}L${f(b[0] - 30)} ${f(b[1])}A30 15 0 0 0 ${f(b[0] + 30)} ${f(b[1])}L${f(a[0] + 4)} ${f(a[1])}z" fill="url(#rSp)" style="mix-blend-mode:screen"/>`;
// 絵が 読めない ときの かわり
export const showScene = () => '<rect width="480" height="165" fill="#8fc4c4"/><path d="M252 42H472V142H252z" fill="#2b626c" stroke="#e0b25a" stroke-width="5"/><rect class="rNight" width="480" height="165" fill="#1b2a6b" opacity=".6"/>';
export const ribbonFloor = () => `<rect width="240" height="240" fill="#fdf5e8"/><path d="${Array.from({ length: 36 }, (_, i) => (i + Math.floor(i / 6)) % 2 ? `M${i % 6 * 40} ${Math.floor(i / 6) * 40}h40v40h-40z` : '').join('')}" fill="#fbd9d9"/><path d="M12 12H228V228H12z" fill="none" stroke="#ee7a78" stroke-width="7"/>`;
// ゆかの ふちの まるい 電球
export const mameDen = (a, b, c) => `<path d="${[a, c].flatMap(q => Array.from({ length: 12 }, (_, i) => { const t = (i + .5) / 12; return `M${f(q[0] + (b[0] - q[0]) * t)} ${f(q[1] + (b[1] - q[1]) * t + 9)}h.01`; })).join('')}" fill="none" stroke="#fff6dd" stroke-width="3.6" stroke-linecap="round"/>`;
