// カーニバルの にわ「アマゾンの カーニバル」。島・家・インコは 本物の 絵（作り方は data/carnival_art.py）。動物10こ・頭の 羽・けしきも 本物（three.js の 見本から 作った。本物の 絵が 届いたら かえる）
import { GARDEN_G } from './geo.js';
import { KIKYU_SOTO, OSHIRO, kikyuShell, kikyuSoto, kikyuTap, kuniNo } from './kikyu.js';
import { ARABIAN_SOTO, PALACE, arabianShell, arabianSoto, arabianTap, arabianIro, arabianUgoki, arabianNo, HITOKOTO } from './arabian.js';
const V = 1; // items/carnival/ の 絵を かえたら ふやす

// あつめた 数で 少しずつ 豪華に: 4 旗と あかり・道の 色、7 頭の 羽と 島の 花、9 インコが つばさを 広げる・川の 花、ぜんぶ にじと 紙ふぶき・おどる
const dan = (n, all) => n >= all ? 4 : n >= 9 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
export const hane = n => n >= 7;
export const matsuri = (n, all) => dan(n, all) === 4;
// 家の やねの インコ。家の 絵（512x512）の 中での [x, y, 大きさ]。w・x・dn = 家の 大きさと 場所
export const INKO = { house_21: { w: 122.2, x: 0, dn: 50.9, shut: [82, -182, 365], open: [82, -182, 365], hikari: [[-37, 2, 17, 'rGl'], [37, 2, 17, 'rGl'], [0, 28, 24, 'rGl']] } };
export const inkoOpen = n => n >= 9;

const DEFS = `<defs><filter id="nKg" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .87 0 0 0 0 .95 0 0 0 0 .97 0 0 0 1 0"/></filter><filter id="nYr" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".84"/><feFuncG type="linear" slope=".84"/><feFuncB type="linear" slope=".92"/></feComponentTransfer></filter></defs>`; // nKg = まだ ない 景品の 影、nYr = よるの 物
const X = -30, W = 420; // けしきの 場所
const DAY = ['#67b1e4', '#54acb6'], NIGHT = ['#101749', '#15235b'];
const img = (f, x, y, w, h) => `<image href="items/carnival/${f}.webp?v=${V}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
const rope = n => `<path d="M-46 84Q30 116 120 135T260 143T400 122" fill="none" stroke="${n ? '#241a2c' : '#5a3c2e'}" stroke-width="3.600"/><path d="M-46 84Q30 116 120 135T260 143T400 122" fill="none" stroke="${n ? '#4a3a4a' : '#8a6248'}" stroke-width="1.600"/>`;
function shell(night, sky, n, all) {
  const d = dan(n, all), y = night ? 'y' : '', bg = img((d === 4 ? 'bg4' : d === 3 ? 'bg3' : 'bg0') + y, X, -71, W, 630);
  let s = DEFS + `<rect x="-900" y="-700" width="2160" height="1000" fill="${sky[0]}"/><rect x="-900" y="250" width="2160" height="1100" fill="${sky[1]}"/>`;
  s += [X * 2, (X + W) * 2].map(x => `<g transform="translate(${x},0) scale(-1,1)">${bg}</g>`).join('') + bg; // 広い 画面では 左右を 反対に して つなぐ
  s += [['kUe', -72, -30, sky[0], 1, 0], ['kSt', 515, 560, sky[1], 0, 1]].map(([id, a, b, c, o, p]) => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${p}"/></linearGradient><rect x="-900" y="${a}" width="2160" height="${b - a}" fill="url(#${id})"/>`).join('');
  return s + rope(night) + img(`shima${Math.min(2, d)}${y}`, -20, 90, 400, 350);
}
// 外の 景品 [id, まん中の x, 下の はしの y, はば]
const SOTO = [['item_co_4', 179, 62, 96], ['item_bo_2', 32, 191, 64], ['item_ve_2', 351, 191, 67], ['item_ec_2', 27, 471, 78], ['item_cl_4', 278, 482, 104]];

const f = v => Math.round(v * 10) / 10;
export function sotoSvg([id, x, y, w], art, kage) {
  const [x0, y0, aw, ah, v] = art, z = w / aw;
  return `<g data-soto="${id}"${kage ? ' data-kage="1" filter="url(#nKg)" opacity=".5"' : ''}><rect x="${f(x - w / 2)}" y="${f(y - ah * z)}" width="${w}" height="${f(ah * z)}" fill="#fff" fill-opacity="0"/><image data-art="${id}" href="items/${id}.webp?v=${v}" x="${f(x - w / 2 - x0 * z)}" y="${f(y - (y0 + ah) * z)}" width="${f(512 * z)}" height="${f(512 * z)}"/></g>`;
}
export const inSoto = ([, x, y, w], [px, py]) => Math.abs(px - x) < w / 2 && py > y - w * .7 && py < y;
// よるの 庭の 物の 光 [左から, 上から, 大きさ, 色]（絵を 1と して）
export const NIWA_CORE = { furn_ar_2: [[.66, .25, 26, 'rGl']] };

// ---- えらべる 庭 ---- G: マスと 見える はんい。edit: もようがえの あいだの はんい（マスを 大きく 見せる）
export const NIWA = [
  { id: 'niwa', name: 'しばふの にわ', G: GARDEN_G },
  { id: 'carnival', name: 'カーニバルの にわ', G: { ...GARDEN_G, view: [X, 28, W, 456] }, edit: [X + 14, 62, W - 28, 366], shell, hane, matsuri, page: n => n ? NIGHT : DAY, theme: 'carnival', soto: SOTO },
  // kimari = 物の 場所が きまって いる 庭（ほかの 家具は 置けない）。空・地図は shell、旗・気球・家は kimari が 描く。ie = 当てたら 自分で 出る 家
  { id: 'kikyu', name: 'ききゅうまつりの にわ', G: { ...GARDEN_G, view: [X, 28, W, 456] }, shell: kikyuShell, kimari: kikyuSoto, tap: kikyuTap, matsuri: () => false, page: n => n ? ['#141440', '#16205c'] : ['#8fb4dc', '#27a3da'], theme: 'kikyu', soto: KIKYU_SOTO, ie: OSHIRO, no: kuniNo },
  // iro = 空の 色を 自分で きめる 庭（時計で かわらない）。ugoki = おした ときの 動き。mado = 「にわを えらぶ」の 小さい 絵の はんい
  { id: 'arabian', name: 'アラビアンナイトの にわ', G: { ...GARDEN_G, view: [0, 112, 360, 540] }, mado: [0, 150, 360, 386], shell: arabianShell, kimari: arabianSoto, tap: arabianTap, iro: arabianIro, ugoki: arabianUgoki, hitokoto: HITOKOTO, matsuri: () => false, page: () => ['#2b2a5c', '#c08a58'], theme: 'arabian', soto: ARABIAN_SOTO, ie: PALACE, no: arabianNo },
];
export const niwaOf = id => NIWA.find(n => n.id === id) || NIWA[0];
export const sotoNiwa = id => NIWA.find(n => (n.soto || []).some(s => s[0] === id)); // 外の 景品が 出る 庭
