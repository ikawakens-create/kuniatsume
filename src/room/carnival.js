// カーニバルの にわ「アマゾンの カーニバル」。島・家・インコは 本物の 絵（作り方は data/carnival_art.py）。カピバラ・リャマ・カエル・ペンギンも 本物。**ほかの 動物6こ・頭の 羽・けしきは 仮**（three.js の 見本から 作った。本物の 絵が 届いたら かえる）
// 景品（KARI）も 仮の id。公開の 前に data/assets_catalog.py へ うつす
import { GARDEN_G } from './geo.js';
import { DEFS } from './nanbei.js';
const V = 'k2';
export const KARI = [
  ['carni_ie', 'コンゴウインコの カーニバルの いえ', 'br', 6, 'house', [98, 95, 316, 354, 'k4']],
  ['carni_gondola', 'メガネグマの ロープウェイ', 'bo', 5, 'item', [98, 26, 317, 460, V]],
  ['carni_hachi', 'ハチドリの はなかざり', 'co', 4, 'item', [26, 159, 460, 327, V]],
  ['carni_sloth', 'ロープに ぶらさがる ナマケモノ', 've', 3, 'item', [97, 180, 389, 306, V]],
  ['carni_capy', 'カピバラの たいこ', 'uy', 3, 'item', [111, 73, 290, 367, 'k5']],
  ['carni_llama', 'リャマの おりもの ぐるま', 'pe', 3, 'item', [61, 81, 391, 369, 'k5']],
  ['carni_frog', 'カエルの ハープ', 'py', 2, 'item', [94, 69, 324, 382, 'k5']],
  ['carni_jaguar', 'ジャガーの まるい こや', 'gy', 2, 'item', [96, 26, 320, 460, V]],
  ['carni_penguin', 'ペンギンの タンゴ', 'ar', 2, 'item', [143, 50, 228, 420, 'k5']],
  ['carni_flamingo', 'フラミンゴの しおの みずうみ', 'cl', 2, 'item', [94, 99, 322, 387, V]],
  ['carni_booby', 'アオアシカツオドリの ダンス', 'ec', 2, 'item', [111, 99, 290, 387, V]],
];
const g = (w, d, k) => ['g', w, d, '', 'box', null, k], o = ['o', 1, 1, '', ''];
export const KARI_ROOM = { carni_capy: g(2, 2, .76), carni_llama: g(1, 2, 1.12), carni_frog: g(2, 2, .93), carni_jaguar: g(2, 2, 1.157), carni_penguin: ['g', 1, 1, 'b', 'box', null, 1.75], carni_gondola: o, carni_hachi: o, carni_sloth: o, carni_flamingo: o, carni_booby: o };

// あつめた 数で 少しずつ 豪華に: 4 旗と あかり・道の 色、7 頭の 羽と 島の 花、9 インコが つばさを 広げる・川の 花、ぜんぶ にじと 紙ふぶき・おどる
const dan = (n, all) => n >= all ? 4 : n >= 9 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
export const hane = n => n >= 7;
export const matsuri = (n, all) => dan(n, all) === 4;
// 家の やねの インコ。家の 絵（512x512）の 中での [x, y, 大きさ]。w・x・dn = 家の 大きさと 場所
export const INKO = { carni_ie: { w: 122.2, x: 0, dn: 50.9, shut: [82, -182, 365], open: [82, -182, 365] } };
export const inkoOpen = n => n >= 9;

const X = -30, W = 420; // けしきの 場所
const DAY = ['#53bef1', '#18a2b1'], NIGHT = ['#141a4d', '#13296a'];
const img = (f, x, y, w, h) => `<image href="items/kari/${f}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const rope = n => `<path d="M-46 95Q30 126 120 138T260 143T400 131" fill="none" stroke="${n ? '#241a2c' : '#5a3c2e'}" stroke-width="3.600"/><path d="M-46 95Q30 126 120 138T260 143T400 131" fill="none" stroke="${n ? '#4a3a4a' : '#8a6248'}" stroke-width="1.600"/>`;
function shell(night, sky, n, all) {
  const d = dan(n, all), y = night ? 'y' : '', bg = img((d === 4 ? 'bg4' : d === 3 ? 'bg3' : 'bg0') + y, X, -61, W, 611.7);
  let s = DEFS + `<rect x="-900" y="-700" width="2160" height="1000" fill="${sky[0]}"/><rect x="-900" y="250" width="2160" height="1100" fill="${sky[1]}"/>`;
  s += [X * 2, (X + W) * 2].map(x => `<g transform="translate(${x},0) scale(-1,1)">${bg}</g>`).join('') + bg; // 広い 画面では 左右を 反対に して つなぐ
  s += [['kUe', -62, -10, sky[0], 1, 0], ['kSt', 470, 552, sky[1], 0, 1]].map(([id, a, b, c, o, p]) => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${p}"/></linearGradient><rect x="-900" y="${a}" width="2160" height="${b - a}" fill="url(#${id})"/>`).join('');
  return s + rope(night) + img(`shima${Math.min(2, d)}${y}`, -20, 90, 400, 350);
}
// 外の 景品 [id, まん中の x, 下の はしの y, はば]
const SOTO = [['carni_hachi', 179, 63, 73], ['carni_gondola', 52, 157, 60], ['carni_sloth', 330, 143, 75], ['carni_booby', 27, 471, 73], ['carni_flamingo', 278, 482, 82]];

// ---- えらべる 庭 ---- G: マスと 見える はんい。edit: もようがえの あいだの はんい（マスを 大きく 見せる）
export const NIWA = [
  { id: 'niwa', name: 'しばふの にわ', G: GARDEN_G },
  { id: 'carnival', name: 'カーニバルの にわ', G: { ...GARDEN_G, view: [X, 28, W, 456] }, edit: [X + 14, 62, W - 28, 366], shell, hane, matsuri, page: n => n ? NIGHT : DAY, theme: 'carnival', soto: SOTO },
];
export const niwaOf = id => NIWA.find(n => n.id === id) || NIWA[0];
