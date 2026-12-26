// にわの「じめん」：地面と いっしょに、空と 庭の 外の けしきも かわる。今は ナスカの じめん（floor_30、なんべいの だいちずえ）だけ
// 絵: floor_30（地面）、floor_30_soto・floor_30_soto_yoru（外の けしき）、floor_30_hei（おくの 石べい）。data/nanbei_art.py が 作る。絵を かえたら V を ふやす
import { GARDEN_G } from './geo.js';
const V = 1, f = v => Math.round(v * 10) / 10, { N, P: G } = GARDEN_G;
const pg = (ps, c, x = '') => `<path d="M${ps.map(p => f(p[0]) + ' ' + f(p[1])).join('L')}z" fill="${c}" ${x}/>`;
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// ナスカの 地上絵の ハチドリ（右むき。長い くちばし、4まいずつの 羽、おうぎの しっぽ）。上 半分を 描いて、下へ うつす
const BIRD = (() => {
  const up = [['L', 18, -11], ['Q', 13, -13, 11, -15], ['L', 16, -50], ['Q', 13, -56, 8, -51], ['L', 3, -19], ['L', 1, -55], ['Q', -3, -61, -7, -55], ['L', -6, -18], ['L', -14, -49], ['Q', -18, -54, -22, -48], ['L', -15, -14], ['L', -27, -37], ['Q', -32, -41, -34, -35], ['L', -22, -9], ['L', -34, -6], ['L', -62, -21], ['Q', -68, -20, -65, -14], ['L', -41, -4], ['L', -72, -7], ['Q', -77, -3, -72, 0]];
  let cur = [29, -11], down = '';
  for (const [c, ...v] of up) { down = (c === 'L' ? `L${cur[0]} ${-cur[1]}` : `Q${v[0]} ${-v[1]} ${cur[0]} ${-cur[1]}`) + down; cur = v.slice(-2); }
  return 'M84 0L46-4Q41-14 29-11' + up.map(([c, ...v]) => c + v.join(' ')).join('') + down + 'Q41 14 46 4z';
})();
export const bird = (c, fill, o, w = 3.4) => `<path d="${BIRD}" fill="${fill}" fill-opacity="${o}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="35" cy="-3" r="2.600" fill="${c}"/>`;
const nazca = night => { const c = night ? '#fff3b0' : '#fffaf0'; return `<g transform="translate(171,277) scale(1,.52) rotate(-17) scale(.73)"${night ? ' filter="url(#nHk)"' : ''}>${night ? bird(c, c, .2) : bird(c, '#fff6e2', .26)}</g>` + line('M150 329L74 291M155 326L79 288', c, 1.2); };
// カード・ずかんで 見せる 絵（240x240。真上から）
export const nazcaCard = art => `${art ? '' : '<rect width="240" height="240" fill="#b5694a"/>'}<g transform="translate(118,124) rotate(-24) scale(.92)">${bird('#fffaf0', '#fff6e2', .26, 4)}</g>`;

const cloud = (x, y, k, c, o) => `<path transform="translate(${x},${y}) scale(${k})" d="M-22 7a9 9 0 0 1 2-18a14 14 0 0 1 26-5a12 12 0 0 1 15 22z" fill="${c}" opacity="${o}"/>`;
const grad = (id, l) => `<radialGradient id="${id}">${l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
export const DEFS = `<defs>${grad('nHi', [[0, '#fff3c0', .9], [.45, '#fff0b8', .4], [1, '#fff0b8', 0]])}<filter id="nKm" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.500"/></filter><filter id="nHk" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="nKg" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .87 0 0 0 0 .95 0 0 0 0 .97 0 0 0 1 0"/></filter><filter id="nYr" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".84"/><feFuncG type="linear" slope=".84"/><feFuncB type="linear" slope=".92"/></feComponentTransfer></filter></defs>`;
const STARS = Array.from({ length: 70 }, (_, k) => { const r = n => { const v = Math.sin((k + 1) * n) * 43758.5453; return v - Math.floor(v); }; return `<circle cx="${f(r(12.9898) * 376 - 8)}" cy="${f(r(78.233) * 112 - 4)}" r="${f(.5 + r(39.425) * .9)}" opacity="${f(.5 + r(94.673) * .5)}"/>`; }).join('');
function shell(night, sky) {
  const a = G(0, N), b = G(N, N), c = G(N, 0), o = G(0, 0), dn = (p, z) => [p[0], p[1] + z];
  // 外の けしき。広い 画面では 左右を 反対に して つなぐ
  const bg = `<image href="items/floor_30_soto${night ? '_yoru' : ''}.webp?v=${V}" x="-66" y="-120" width="492" height="656" preserveAspectRatio="none"/>`;
  let s = DEFS + `<rect x="-600" y="-500" width="1560" height="700" fill="${sky[0]}"/><rect x="-600" y="200" width="1560" height="900" fill="${sky[1]}"/>` + [-132, 852].map(x => `<g transform="translate(${x},0) scale(-1,1)">${bg}</g>`).join('') + bg;
  // 絵の 上と 下の はしを、画面の はしの 色に なじませる（たてに 長い スマホ）
  s += [['nUe', -121, -70, sky[0], 1, 0], ['nSt', 455, 537, sky[1], 0, 1]].map(([id, y0, y1, c, o0, o1]) => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o0}"/><stop offset="1" stop-color="${c}" stop-opacity="${o1}"/></linearGradient><rect x="-600" y="${y0}" width="1560" height="${y1 - y0}" fill="url(#${id})"/>`).join('');
  s += night ? `<g fill="#fff">${STARS}</g>` : '<circle cx="318" cy="46" r="44" fill="url(#nHi)" opacity=".8"/><circle cx="318" cy="46" r="17" fill="#ffe9a8"/><g filter="url(#nKm)">' + cloud(52, 64, .95, '#c9dcec', .8) + cloud(52, 60, .9, '#fff', .95) + cloud(262, 84, .62, '#d3e0ea', .8) + cloud(262, 81.5, .58, '#fff', .95) + '</g>';
  // 地面の 台（赤い 土の 3つの 層）
  for (const [z0, z1, l, r] of [[0, 24, '#b97450', '#97583a'], [8, 13, '#cf8e66', '#b06e4a'], [18, 24, '#985639', '#7c4229']]) s += pg([dn(a, z0), dn(b, z0), dn(b, z1), dn(a, z1)], l) + pg([dn(c, z0), dn(b, z0), dn(b, z1), dn(c, z1)], r);
  const k = (c[0] - o[0]) / 768; s += `<image href="items/floor_30.webp?v=${V}" width="768" height="768" transform="matrix(${k},${k / 2},${-k},${k / 2},${o})" preserveAspectRatio="none"/>`;
  // おくの 石べい（おくの 角から 左右へ。上の 面を 細く そえる）
  const Z = 13; for (const [e, top] of [[a, '#cbbfa6'], [c, '#b9ac93']]) s += `<image href="items/floor_30_hei.webp?v=${V}" width="840" height="64" preserveAspectRatio="none" transform="matrix(${(e[0] - o[0]) / 840},${(e[1] - o[1]) / 840},0,${Z / 64},${o[0]},${o[1] - Z})"/>` + pg([dn(o, -Z), dn(e, -Z), dn(e, -Z - 3), dn(o, -Z - 3)], top, 'stroke="#5a3722" stroke-width=".7" stroke-linejoin="round"');
  if (night) s += pg([dn(a, -Z - 3), dn(o, -Z - 3), dn(c, -Z - 3), dn(c, 24), dn(b, 24), dn(a, 24)], '#2a3488', 'opacity=".5" style="mix-blend-mode:multiply"');
  return s + nazca(night);
}
// 外の きまった 場所に 出る 景品 [id, 水ぎわの まん中の x, 下の はしの y, はば]。まだ ない ときは、「あつめたい にわ」に えらんで いる あいだだけ うすい 影で 見せる
const SOTO = [['item_gy_2', 80, 402, 68], ['item_sr_2', 284, 403, 78]];
// じめんの 景品: { shell(よるか, [空の 色, 草の 色]), page: 画面の はしの 色, theme: 影を 出す テーマ, soto }
const DAY = ['#82bee3', '#8fae4d'], NIGHT = ['#10153d', '#2b4446'];
export const JIMEN = { floor_30: { shell, page: night => night ? NIGHT : DAY, theme: 'nanbei', soto: SOTO, where: 'ナスカの じめん', short: 'ナスカで' } };
export const isJimen = id => !!JIMEN[id];
export const jimenOf = id => Object.values(JIMEN).find(j => j.soto.some(s => s[0] === id)); // 外の 景品が 出る じめん
export function sotoSvg([id, x, y, w], art, kage) {
  const [x0, y0, aw, ah, v] = art, z = w / aw;
  return `<g data-soto="${id}"${kage ? ' data-kage="1" filter="url(#nKg)" opacity=".5"' : ''}><rect x="${f(x - w / 2)}" y="${f(y - ah * z)}" width="${w}" height="${f(ah * z)}" fill="#fff" fill-opacity="0"/><image data-art="${id}" href="items/${id}.webp?v=${v}" x="${f(x - w / 2 - x0 * z)}" y="${f(y - (y0 + ah) * z)}" width="${f(512 * z)}" height="${f(512 * z)}"/></g>`;
}
export const inSoto = ([, x, y, w], [px, py]) => Math.abs(px - x) < w / 2 && py > y - w * .7 && py < y;

// よるの マチュピチュ（house_21）：まどと 入り口の あかり、水晶の 光。場所は 元の 絵（1024x1024）で はかり、512x512 の 絵の 場所に なおす
const q = (x, y) => [(x - 96) * .5642 + 21, (y - 105) * .5642 + 37.6];
const MADO = [[[447, 498], [463, 505], [462, 545], [445, 538]], [[407, 481], [419, 485], [419, 505], [407, 501]], [[486, 511], [499, 516], [499, 537], [486, 532]], [[554, 503], [568, 496], [568, 526], [554, 532]], [[332, 470], [342, 474], [342, 488], [332, 484]], [[651, 462], [661, 458], [661, 473], [651, 477]]];
const HIKARI = [[453, 522, 15, 'rGl'], [413, 492, 9, 'rGl'], [493, 525, 9, 'rGl'], [561, 514, 11, 'rGl'], [337, 480, 9, 'rGl'], [656, 468, 9, 'rGl'], [157, 640, 10, 'rNc'], [715, 562, 10, 'rNc'], [837, 668, 10, 'rNc'], [597, 785, 10, 'rNc']];
export const HOUSE_NIGHT = { house_21: { mado: MADO.map(l => pg(l.map(p => q(...p)), '#ffd86a')).join(''), hikari: HIKARI.map(([x, y, r, c]) => [...q(x, y), r, c]) } };
// よるの 庭の 物の 光 [左から, 上から, 大きさ, 色]（絵を 1と して）
export const NIWA_CORE = { carni_penguin: [[.66, .25, 26, 'rGl']], furn_cl_2: [[.42, .32, 26, 'rGl']], furn_co_2: [[.74, .74, 10, 'rGl'], [.97, .66, 10, 'rGl']], item_ve_1: [[.5, .74, 26, 'rNc']] };
export const JIKO = ['furn_bo_1']; // よるの 絵（星空の 水）を 暗く しない もの
