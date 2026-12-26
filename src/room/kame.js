// カメの にわ「ゾウガメの せなか」。**絵は ぜんぶ 仮**（three.js の 見本から 作った。本物の 絵が 届いたら かえる）
// 景品（KARI）も 仮の id。公開の 前に data/assets_catalog.py へ うつす
import { GARDEN_G } from './geo.js';
import { DEFS } from './nanbei.js';
export const KARI = [["kame_palace", "おうごんの みやこ", "pe", 6, "house", [102, 36, 308, 440, "k1"]], ["kame_balloon", "オオハシの ききゅう", "br", 5, "item", [111, 36, 289, 440, "k1"]], ["kame_ride", "ナマケモノの たきすべり", "ve", 4, "furn", [92, 36, 328, 440, "k1"]], ["kame_llama", "リャマの たからぐるま", "bo", 3, "furn", [98, 36, 315, 440, "k1"]], ["kame_jaguar", "ジャガーの たからばこ", "gy", 3, "item", [98, 36, 315, 440, "k1"]], ["kame_capy", "カピバラの きんの おふろ", "uy", 3, "furn", [30, 36, 451, 440, "k1"]], ["kame_frog", "きんいろガエルの ふんすい", "co", 2, "furn", [33, 36, 446, 440, "k1"]], ["kame_penguin", "ペンギンたんけんたい", "ar", 2, "item", [37, 36, 438, 440, "k1"]], ["kame_clock", "ハチドリの 花どけい", "py", 2, "furn", [82, 36, 348, 440, "k1"]], ["kame_booby", "アオアシカツオドリの ダンス", "ec", 2, "item", [78, 36, 356, 440, "k1"]], ["kame_flamingo", "フラミンゴの ボート", "cl", 2, "item", [50, 36, 411, 440, "k1"]]];
export const KARI_ROOM = {"kame_balloon": ["o", 1, 1, "", ""], "kame_ride": ["g", 2, 2, "", "box", null, 1.387], "kame_llama": ["g", 2, 2, "", "box", null, 0.738], "kame_jaguar": ["g", 1, 1, "", "box", null, 0.74], "kame_capy": ["g", 2, 2, "", "box", null, 0.575], "kame_frog": ["g", 2, 2, "", "box", null, 0.468], "kame_penguin": ["g", 1, 1, "", "box", null, 0.671], "kame_clock": ["g", 1, 1, "", "box", null, 1.178], "kame_booby": ["o", 1, 1, "", ""], "kame_flamingo": ["o", 1, 1, "", ""]};
const X = -30, Y = -8, W = 420, H = 540; // カメの 絵の 場所
// そろった 数で かわる: 0 ねむる・3 目を さます・5 花・8 ほうせきの こうら・ぜんぶ わらう
const dan = (n, all) => n >= all ? 4 : n >= 8 ? 3 : n >= 5 ? 2 : n >= 3 ? 1 : 0;
const DAY = ['#53bef1', '#18a2b1'], NIGHT = ['#141a4d', '#13296a'];
const img = (f, x, y, w, h) => `<image href="items/kari/${f}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
function shell(night, sky, n, all) {
  const d = dan(n, all), y = night ? 'y' : '', bg = img((d === 4 ? 'bg4' : 'bg0') + y, X, -61, W, 611.7);
  let s = DEFS + `<rect x="-900" y="-700" width="2160" height="1000" fill="${sky[0]}"/><rect x="-900" y="250" width="2160" height="1100" fill="${sky[1]}"/>`;
  s += [X * 2, (X + W) * 2].map(x => `<g transform="translate(${x},0) scale(-1,1)">${bg}</g>`).join('') + bg; // 広い 画面では 左右を 反対に して つなぐ
  s += [['kUe', -62, -10, sky[0], 1, 0], ['kSt', 470, 552, sky[1], 0, 1]].map(([id, a, b, c, o, p]) => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="${p}"/></linearGradient><rect x="-900" y="${a}" width="2160" height="${b - a}" fill="url(#${id})"/>`).join('');
  return s + img(`kame${d}b${y}`, X, Y, W, H);
}
// カメの 顔は、せなかの 物より 手前
const mae = (night, n, all) => img(`kame${dan(n, all)}f${night ? 'y' : ''}`, X, Y, W, H);
// 外の 景品 [id, まん中の x, 下の はしの y, はば]
const SOTO = [['kame_balloon', 45, 172, 62], ['kame_booby', 17, 469, 76], ['kame_flamingo', 273, 461, 70]];

// ---- えらべる 庭 ---- G: マスと 見える はんい。edit: もようがえの あいだの はんい（マスを 大きく 見せる）
export const NIWA = [
  { id: 'niwa', name: 'しばふの にわ', G: GARDEN_G },
  { id: 'kame', name: 'カメの にわ', G: { ...GARDEN_G, view: [X, 28, W, 456] }, edit: [X + 14, 62, W - 28, 366], shell, mae, page: n => n ? NIGHT : DAY, theme: 'kame', soto: SOTO, thumb: ['bg0', 'kame'] },
];
export const niwaOf = id => NIWA.find(n => n.id === id) || NIWA[0];
