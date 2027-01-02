// おうち：へやに 景品を かざる（決まりは geo.js、絵は draw.js、置く場所の 一覧は room.json ← npm run build が作る）
import PRIZES from '../gacha/prizes.json';
import ROOM from './room.json';
import CSS from './style.css';
import { SHUT, OPEN, hasParts, loadParts, turnTo } from './tobira.js';
import { initBook } from './book.js';
import { PRICE, canSwap, ownedCountries } from '../gacha/atsume.js';
import { foot, has, isSmall, anchor, surfacePoint, spots, order, clean, canPut, ROOM_G, GARDEN_G } from './geo.js';
import { HOME_HOUSE, houseFigure, houseIcon } from './house.js';
import { HOME, pattern, FLOOR_GLOW } from './pattern.js';
import { THEMES, reached, taken, arrange, gotOf } from './themes.js';
import { LIGHTS, byClock, isLight, isNight, twinkle, lightLayer, sceneNight, shooting, aurora, icetint, TINT, floorGlow, snowfall, kage, moonlight, doorLight, niji, beam, pageColors } from './light.js';
import { initKisha, onRail, TRACK, CASTLE, MERRY } from './kisha.js';
import { moriNight, hotaru } from './mori.js';
import { HANA, mizuSvg } from './savanna.js';
import { WALL as INDIA, FLOOR as MIZUMICHI, TAJ, KUJAKU, indiaNight, hanabi, kamifubuki, tajTaki, awaKage } from './india.js';
import { sotoSvg, inSoto, NIWA_CORE } from './carnival.js';
import { NIWA, niwaOf, inkoOpen } from './carnival.js';
import { tooiKuni } from './kikyu.js';
import { KANA } from '../gacha/kana.js';
import * as SH from './show.js';
import { HEYA } from '../annai.js';
import { HOT, beamBar, DEFS, shell, alwaysNight, isOpen, garden, figure, madoSvg, artScale, icon, glow } from './draw.js';
const DOOR = 'furn_104'; // さわると 回る からくりとびら
const AHIRU = 'furn_119'; // さわると 歩く アヒル
const MIZU = 'furn_bw_1'; // さわると ゾウの 鼻から 水が とびだす みずべ
const PAN = 'furn_121'; // さわると パンが とびだす かまど
const HARI = 'furn_125'; // さわると 丸く なって ころがる ハリネズミ
const JACK = 'furn_117'; // さわると とびだす びっくりばこ
const MADO = { item_in_1: 'taj', furn_114: 'tsumikishiro', furn_116: 'ehon', furn_121: 'kamado', furn_122: 'kinoko', furn_124: 'hachi', furn_bw_1: 'mizube', furn_tz_1: 'safaricar', furn_ke_2: 'beadlamp' }; // よるも まどだけ 明るい もの
const NEON = ['item_in_1', 'furn_bw_1', 'furn_tz_1', 'furn_ke_2', 'furn_121', 'furn_122', 'furn_124', 'furn_114', 'furn_116', 'furn_47', 'furn_66', 'furn_95', 'furn_104', 'furn_105', 'furn_109']; // 自分で 光る もの（よるも 暗く しない）
const NEON_COLOR = { item_in_1: [], furn_bw_1: [], furn_tz_1: [], furn_ke_2: [], furn_121: [], furn_122: [], furn_124: [], furn_114: [], furn_116: [], furn_95: [], furn_104: [], furn_105: [], furn_109: [], furn_66: ['rNo', 'rNp'] }; // ハンバーガーは オレンジと ピンク（書いて いない ものは ピンクと 水色）
const GLOW_AT = { furn_115: .66, furn_95: .5, furn_96: .3, furn_99: .68, furn_85: .84, furn_86: .6, furn_94: .5, furn_58: .12, furn_68: .8, furn_72: .3, furn_77: .68, furn_81: .21 }; // 光る 所が ふつう（上から。ゆか .35、天井 .75）と ちがう もの
const GLOW_X = { furn_99: .455, furn_68: .36, furn_77: .36 }; // 左から どこが 光るか（ふつうは まん中 .5。かいぞくせんは 宝箱、がいせんもんは 門の 中）
// よるの 光の しん（ほのお 1つずつ）[左から, 上から, 大きさ, 色]
const CORE = { [SH.CLOSET]: [[.453, .68, 48, 'rGl'], [.53, .2, 44, 'rNc']], [SH.RUNWAY]: [[.74, .78, 34, 'rGl'], [.36, .36, 36, 'rGl']], [SH.LIGHT]: [[.16, .9, 21, 'rGl'], [.5, .9, 21, 'rGl'], [.84, .9, 21, 'rGl']], item_in_1: [[.5, .703, 30, 'rGl'], [.305, .714, 20, 'rGl'], [.692, .714, 20, 'rGl'], [.5, .283, 46, 'rNc']], furn_in_2: [[.351, .33, 24, 'rGa']], furn_bw_1: [[.43, .7, 72, 'rNc'], [.13, .58, 28, 'rNc'], [.6, .84, 28, 'rNc']], furn_ke_2: [[.5, .55, 44, 'rGl']], furn_tz_1: [[.75, .74, 13, 'rGl'], [.924, .656, 13, 'rGl']], furn_121: [[.44, .7, 56, 'rGa'], [0.585, 0.225, 17, 'rNc'], [0.797, 0.319, 17, 'rNc'], [0.351, 0.371, 17, 'rNc'], [0.572, 0.492, 17, 'rNc'], [0.206, 0.525, 17, 'rNc'], [0.806, 0.577, 17, 'rNc']], furn_122: [[.42, .66, 56, 'rGa'], [0.324, 0.425, 13, 'rGa'], [0.047, 0.441, 13, 'rGa'], [0.958, 0.445, 13, 'rGa'], [0.408, 0.463, 13, 'rGa'], [0.114, 0.466, 13, 'rGa'], [0.502, 0.478, 13, 'rGa'], [0.902, 0.489, 13, 'rGa'], [0.732, 0.516, 13, 'rGa'], [0.823, 0.517, 13, 'rGa']], furn_124: [[.31, .66, 40, 'rGa']], furn_114: [[.29, .77, 30, 'rGa'], [.05, .51, 13, 'rGa'], [.155, .65, 13, 'rGa'], [.465, .78, 14, 'rGa'], [.6, .72, 18, 'rGa'], [.715, .775, 13, 'rGa'], [.93, .605, 13, 'rGa'], [.494, .09, 24, 'rGm']], furn_116: [[.5, .27, 13, 'rGa'], [.67, .43, 13, 'rGa'], [.66, .22, 10, 'rGa']], furn_118: [[.5, .72, 26, 'rGa']], furn_104: [[.5, .65, 80, 'rGa']], furn_105: [[.5, .36, 40, 'rGa']], furn_109: [[.5, .5, 74, 'rGa']], furn_95: [[.66, .48, 13, 'rGm']], furn_96: [[.073, .04], [.923, .04], [.073, .4], [.923, .4], [.5, .56]].map(([u, v]) => [u, v, 11, 'rGg']), furn_99: [[-.1, 1.04, 52, 'rGm'], [.24, .9, 20, 'rGp'], [.44, .69, 24, 'rGf']] };
const EACH = { wall_51: 'rNq', wall_52: 'rNq', wall_46: 'rNi', wall_49: 'rNk' }; // よるに 物を 1つずつ 暗く する かべがみ（LIT の 物は ちがう 色に できる）
const LIT = { item_in_1: 'rNu', [SH.CLOSET]: 'rNy', [SH.RUNWAY]: '', [SH.LIGHT]: '', furn_122: 'rNy', furn_123: 'rNy', furn_124: 'rNy', furn_125: 'rNy', furn_127: 'rNy', furn_128: 'rNy', furn_96: '', item_se_1: 'rNj', furn_101: 'rNh' }; // こおりの ホテルの よる: シャンデリアは 暗く しない、赤い ウマと ジュースは 赤を のこす（ほかは rNi）
const GLOW_COLOR = { furn_95: 'rGm', furn_99: 'rGm', furn_85: 'rGg', furn_86: 'rGg', furn_94: 'rGg', furn_58: 'rGo', furn_68: 'rGg', furn_77: 'rGg', furn_72: 'rGj' }, GLOW_SIZE = { furn_115: 52, furn_95: 52, furn_96: 60, furn_99: 40, furn_85: 58, furn_86: 46, furn_94: 40, furn_68: 74, furn_77: 78 };

// よるに キラッと 光る 場所 [左から, 上から, 大きさ]（絵を 1と して）
const SKY = { wall_51: indiaNight, wall_49: moriNight, wall_45: shooting, wall_46: aurora, wall_47: kage, wall_48: moonlight }; // よるの けしきで 動く もの
const KIRA = { [SH.CLOSET]: [[.4, .17, .6], [.55, .1, .5], [.66, .27, .7], [.53, .02, .4]], item_in_1: [[.39, .2, .6], [.6, .21, .5], [.62, .3, .7], [.4, .33, .45]], furn_bw_1: [[.13, .5, .8], [.09, .59, .5], [.6, .78, .8], [.65, .85, .5]], furn_114: [[.49, .04, .8], [.54, .12, .6], [.45, .13, .5], [.5, .17, .45]], furn_105: [[.1, .02, .6], [.93, .12, .7], [.5, .2, .5], [.02, .5, .55], [.86, .56, .6], [.4, .62, .45], [.72, .95, .5]], furn_96: [[.15, .73, .45], [.85, .73, .5], [.5, .91, .65], [.33, .3, .5], [.7, .32, .45]], furn_95: [[.5, .42, .9], [.73, .05, .7], [.13, .63, .6], [.9, .69, .8], [.8, .89, .7], [.86, .47, .5]], furn_85: [[.5, .03, .6], [.62, .37, .9], [.3, .29, .7], [.72, .47, .6], [.57, .53, 1], [.36, .68, .6], [.7, .3, .5], [.62, .63, .6]], furn_77: [[.3, .06, .8], [.62, .2, 1], [.95, .27, .9], [.45, .13, .55], [.66, .4, .6], [.12, .33, .7], [.58, .74, .75], [.9, .5, .55], [.2, .62, .5]] };
const RC = ['#b9c2cc', '#3b86e0', '#9b51f0', '#f0434f', 'rainbow', '#e9a400', '#25c3cf']; // レア度の色（ガチャと同じ）
const VIEWS = [['room', 'へや'], ['garden', 'にわ'], ['book', 'ずかん']];
const CATS = {
  room: [['item', 'おきもの'], ['furn', 'かぐ'], ['wall', 'かべ'], ['paper', 'かべがみ'], ['floor', 'ゆか']],
  garden: [['item', 'めいしょ・き'], ['furn', 'にわの もの'], ['house', 'おうち']],
};
const SKIN = { paper: 'wall', floor: 'floor', house: 'house' }; // かえる もの：タブ → 保存の なまえ（景品の kind と 同じ）
const FIRST = { ...HOME, house: HOME_HOUSE };
const FIRST_NAME = { wall: 'はじめの かべがみ', floor: 'はじめの ゆか', house: 'はじめの おうち' };
const LIFT = 34; // ひっぱっている あいだ、足もとを 指より どれだけ 上に するか（画面の px）

export function initRoom(D) {
  const el = document.getElementById('room'), $ = s => el.querySelector(s);
  document.head.appendChild(document.createElement('style')).textContent = CSS;
  const ITEMS = new Map(PRIZES.map(([id, name, a2, r, kind, art]) => [id, { id, name, a2, r, kind, art }]));
  const broken = new Set(); // 読みこめなかった 絵（仮の絵に する）
  const item = id => { const i = ITEMS.get(id); return broken.has(id) ? { ...i, art: null } : i; };
  const roomMeta = id => (Object.prototype.hasOwnProperty.call(ROOM, id) && ITEMS.has(id) ? ROOM[id] : null);
  // にわでは、名所が 本当の 大きさ（2x2）に なる。にわに 置けない ものは null
  const GM = new Map();
  for (const id of ITEMS.keys()) { const m = roomMeta(id); if (m && (m[0] === 'g')) GM.set(id, ['f', m[1], m[2], '', has(m, 'l') ? 'gift' : m[4], null, m[6]]); }
  GM.set(TAJ, ['f', 2, 2, '', 'gift', null]); // タージ・マハルは、にわでは 2x2（へやでは 3x3 の スペシャル）
  const gardenMeta = id => niwa().kimari ? null : GM.get(id) || null; // 物の 場所が きまって いる 庭には、ほかの 物は 置けない
  const inGarden = () => view === 'garden';
  const meta = id => inGarden() ? gardenMeta(id) : roomMeta(id);
  const G = () => inGarden() ? niwa().G : ROOM_G;
  const view4 = () => (inGarden() && edit && niwa().edit) || G().view; // もようがえの あいだは マスを 大きく
  const niwa = () => niwaOf(D.S().garden.niwa); // いまの 庭
  const flagOf = i => i.a2 ? D.FLAGS[i.a2] : null;
  const owned = () => (D.S().gacha && D.S().gacha.items) || {};
  const count = id => owned()[id] || 0;
  let kisha = null, book = null, view = 'room', edit = false, cat = 'item', cur = null, drag = null; // cur = { p: 置く もの, placed: もう へやに あるか }

  // ---- 保存データ（へや S.room、にわ S.garden。どちらも list に 置いた もの） ----
  const store = () => inGarden() ? D.S().garden : D.S().room;
  const L = () => store().list;
  function load() {
    const S = D.S(), get = k => S[k] && typeof S[k] === 'object' ? S[k] : (S[k] = {}), r = get('room'), g = get('garden');
    r.v = g.v = 1;
    // 前は 小さい 置物だった タージ・マハルは、へやでは 3x3 に なった。まわりの 物を 消さない ように、さいごに 場所を 確かめる（あいて いなければ もちものに もどる）
    if (Array.isArray(r.list)) r.list = [...r.list.filter(p => !p || p.id !== TAJ), ...r.list.filter(p => p && p.id === TAJ)];
    r.list = clean(r.list, roomMeta, count);
    for (const o of [r, g]) if (o.back && !(typeof o.back === 'object' && Array.isArray(o.back.list))) delete o.back;
    // 同じ ものを へやと にわの 両方には 置けない（持っている 数まで）
    g.list = clean(g.list, gardenMeta, id => count(id) - r.list.filter(p => p.id === id).length, GARDEN_G);
    for (const [o, k] of [[r, 'wall'], [r, 'floor'], [g, 'house']]) if (o[k] && !(ITEMS.has(o[k]) && ITEMS.get(o[k]).kind === k && count(o[k]) > 0) && !(o[k] === HOME_HOUSE && niwa().ie)) delete o[k];
    if (g.off && !Array.isArray(g.off)) delete g.off;
    if (g.hoka && (typeof g.hoka !== 'object' || Array.isArray(g.hoka))) delete g.hoka;
  }
  // ---- 庭を きりかえる ---- いまの 庭は S.garden に そのまま、ほかの 庭は S.garden.hoka = { しるし: { list, house, off, back } } に しまう。
  // 同じ 物は、どの 庭にも 1こずつ 置ける（見えて いる 庭は 1つだけ なので）。へやに 出て いる 物は、その あいだだけ 庭から きえて、matsu に のこす
  const NP = ['list', 'house', 'off', 'back', 'matsu'];
  function pack(g) { const o = {}; for (const k of NP) if (g[k] !== undefined) { o[k] = g[k]; delete g[k]; } return o; }
  function moveTo(id) {
    const g = D.S().garden, now = niwa().id; if (id === now) return;
    const h = g.hoka || (g.hoka = {}); h[now] = pack(g); if (id === 'niwa') delete g.niwa; else g.niwa = id;
    Object.assign(g, h[id] || { list: [] }); delete h[id];
    const all = [...(g.list || []), ...(g.matsu || [])]; delete g.matsu; let n = 0; const seen = new Set(); for (const p of all) n = Math.max(n, p.n || 0);
    for (const p of all) { if (seen.has(p.n) && p.at === 'f') p.n = ++n; seen.add(p.n); }
    g.list = all; load(); const rest = all.filter(p => !D.S().garden.list.some(q => q.n === p.n) && count(p.id) > 0); if (rest.length) g.matsu = rest;
  }
  const nextN = () => L().reduce((a, p) => Math.max(a, p.n), 0) + 1;
  const used = (o, id) => o.list.filter(p => p.id === id).length;
  const left = id => count(id) - used(D.S().room, id) - used(D.S().garden, id);
  const surf = (b, k) => { const m = meta(b.id), a = item(b.id).art; return surfacePoint(m, a, a ? artScale(m, a) : 1, k, b.f && !has(m, 'n')); };
  const at = p => anchor(p, meta, L(), surf, G());

  // ---- 絵 ----
  // かべの ものは 右の かべの 向きの 絵。左の かべでは 反対に する
  // 羽かざり：カーニバルの 庭で たくさん あつめると、羽を つけた 絵（id_hane.webp）に かわる
  const haneOn = (s, id, w = niwa(), n = got()[0]) => w.hane && w.hane(n) && w.soto && THEMES.find(t => t.id === w.theme).list.includes(id) ? s.replace(`items/${id}.webp`, `items/${id}_hane.webp`) : s;
  function fig(p) {
    const r = figure(item(p.id), meta(p.id), flagOf(item(p.id)), { flip: p.at === 'w' ? p.s === 'L' : p.f }), k = G().k; if (inGarden()) r.s = haneOn(r.s, p.id);
    return k === 1 ? r : { s: `<g transform="scale(${k.toFixed(4)})">${r.s}</g>`, bx: r.bx.map(v => v * k) };
  }
  function sprite(p, cls = '') { const a = at(p); return `<g class="${cls}${turned.has(p.n) ? ' rTurn' : ''}"${p.id === DOOR ? ` data-door="${p.n}"` : p.id === JACK ? ` data-jack="${p.n}"` : p.id === AHIRU ? ` data-ahiru="${p.n}"` : p.id === HARI ? ` data-hari="${p.n}"` : p.id === KUJAKU ? ` data-kuja="${p.n}"` : p.id === SH.RUNWAY ? ` data-dai="${p.n}"` : ''}${p.id in LIT ? ` data-lit="${LIT[p.id]}"` : ''} transform="translate(${a[0].toFixed(1)},${a[1].toFixed(1)})">${p.id === AHIRU ? `<g class="rAhi"><g>${fig(p).s}</g></g>` : fig(p).s}${p.id === TAJ && p.at === 'f' && !p.i && !p.j && !inGarden() && skin('floor') === MIZUMICHI ? tajTaki() : ''}${p.id === SH.RUNWAY && !edit && !inGarden() && p === dai() ? showSvg(p) : ''}</g>`; }
  // 上に のっている ものは 家具の すぐ あとに 描く
  function drawList() {
    const l = L(), on = b => l.filter(p => p.at === 't' && p.on === b.n).sort((a, b) => at(a)[1] - at(b)[1]);
    return [...l.filter(p => p.at === 'w'), ...l.filter(p => p.at === 's' || p.at === 'm').sort((a, b) => at(a)[1] - at(b)[1]), ...order(l, meta).flatMap(p => [p, ...on(p)]), ...l.filter(p => p.at === 'c')];
  }
  // ずかんの 絵。pid は もようの 名前が 重ならない ように する しるし
  function pic(id, pid) {
    const i = item(id), fl = flagOf(i);
    if (i.kind === 'wall' || i.kind === 'floor') return `<svg viewBox="0 0 76 52"><defs>${pat(pid + id, id)}</defs><rect x="4" y="1" width="68" height="50" rx="6" fill="url(#${pid}${id})"/>${flagOn(fl, 50, 35)}</svg>`;
    return i.kind === 'house' ? houseIcon(id, i.art) : icon(i, roomMeta(id), fl);
  }
  const flagOn = (fl, x, y) => fl ? `<rect x="${x}" y="${y}" width="20" height="14.5" rx="1.5" fill="#fff"/><image href="${fl}" x="${x + 1}" y="${y + 1}" width="18" height="12.5" preserveAspectRatio="xMidYMid slice"/>` : '';
  // ---- じかんの ひかり ----
  // もようがえの あいだは、いつも ひる（置く 場所が 見やすい ように）
  let lit = '', pickLight = false, spin = 0; const turned = new Set(); // turned = さわって 回した とびらの 番号（保存は しない）
  const light = () => edit ? 'hiru' : isLight(D.S().light) ? D.S().light : byClock(new Date().getHours());
  function lamps() {
    if (inGarden() && niwa().kimari) return []; // 夜の 光は 絵の 中
    if (inGarden()) {
      const p = GARDEN_G.P(1.5, 2.6), c = GARDEN_G.P(1.5, 1.5), h = houseNow().hikari, z = GARDEN_G.k;
      return [...(h ? h.map(([x, y, r, col]) => [c[0] + x * z, c[1] + y * z, r, col]) : [[p[0] - 14, p[1] - 14, 62]]), ...L().flatMap(q => (NIWA_CORE[q.id] || []).map(([u, v, r, col]) => { const a = at(q), { bx } = fig(q); return [a[0] + bx[0] + (bx[2] - bx[0]) * (q.f ? 1 - u : u), a[1] + bx[1] + (bx[3] - bx[1]) * v, r, col]; }))];
    }
    return drawList().filter(p => !(p.id === DOOR && !isOpenDoor(p))).filter(p => CORE[p.id] || has(meta(p.id), 'b') && !NEON.includes(p.id)).flatMap(p => { const a = at(p), { bx } = fig(p), tall = bx[3] - bx[1]; const gx = p.f ? 1 - (GLOW_X[p.id] || .5) : GLOW_X[p.id] || .5; return [...(NEON.includes(p.id) || !has(meta(p.id), 'b') ? [] : [[a[0] + bx[0] + (bx[2] - bx[0]) * gx, a[1] + bx[1] + tall * (GLOW_AT[p.id] || (p.at === 'c' ? .75 : p.at === 'w' ? .5 : .35)), GLOW_SIZE[p.id] || (p.at === 'c' ? 92 : tall > 50 ? 84 : 58), GLOW_COLOR[p.id]]]), ...(CORE[p.id] || []).map(([u, v, r, c]) => [a[0] + bx[0] + (bx[2] - bx[0]) * (p.f ? 1 - u : u), a[1] + bx[1] + tall * v, r, c])]; });
  }
  // ネオンは 黄色く てらさず、自分の 色で 光らせる
  function neon() {
    if (inGarden()) return [];
    const l = drawList(), box = p => { const a = at(p), { bx } = fig(p); return [a[0] + bx[0], a[1] + bx[1], a[0] + bx[2], a[1] + bx[3]]; };
    const base = EACH[skin('wall')], lit1 = (q, s) => { const t = q ? sprite(q) : s; return base ? `<g filter="url(#${base === 'rNk' && q && LIT[q.id] || base})">${t}</g>` : t; };
    return l.flatMap((p, i) => {
      if (!NEON.includes(p.id)) return [];
      const b = box(p), front = l.slice(i + 1).filter(q => { const c = box(q); return (!NEON.includes(q.id) || MADO[q.id]) && c[0] < b[2] && c[2] > b[0] && c[1] < b[3] && c[3] > b[1]; });
      const bar = l.some(q => q.at === 'c') ? beamBar(skin('wall')) : '', c1 = front.findIndex(q => q.at === 'c'), n = c1 < 0 ? front.length : c1;
      return [[(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[2] - b[0], b[3] - b[1], p.s === 'L', MADO[p.id] ? `<g transform="translate(${at(p).map(v => v.toFixed(1))})${p.f ? ' scale(-1,1)' : ''}">${madoSvg(item(p.id), meta(p.id))}</g>` : sprite(p), front.slice(0, n).map(q => lit1(q)).join('') + lit1(null, bar) + front.slice(n).map(q => lit1(q)).join(''), NEON_COLOR[p.id], base ? '' : dark()]];
    });
  }
  // キラキラは、手前の 物に かくれる 場所には 出さない
  function sparkles() {
    const l = drawList(), box = p => { const a = at(p), { bx } = fig(p); return [a[0] + bx[0], a[1] + bx[1], a[0] + bx[2], a[1] + bx[3]]; };
    return l.flatMap((p, i) => !KIRA[p.id] ? [] : KIRA[p.id].map(([u, v, r], n) => { const b = box(p); return [b[0] + (b[2] - b[0]) * (p.f ? 1 - u : u), b[1] + (b[3] - b[1]) * v, r, n]; }).filter(([x, y]) => !l.slice(i + 1).some(q => { const c = box(q); return x > c[0] && x < c[2] && y > c[1] && y < c[3]; })));
  }
  // だんろの 口の 中は、よるも 暗く しないで 描き直す（手前の 物に かくれる ときは 出さない）
  function flame() {
    const l = drawList(), i = l.findIndex(p => p.id === 'furn_99'), p = l[i]; if (!p) return '';
    const box = q => { const a = at(q), { bx } = fig(q); return [a[0] + bx[0], a[1] + bx[1], a[0] + bx[2], a[1] + bx[3]]; }, b = box(p), W = b[2] - b[0], H = b[3] - b[1], t = (u, v) => `${(b[0] + W * (p.f ? 1 - u : u)).toFixed(1)} ${(b[1] + H * v).toFixed(1)}`;
    const m = [b[0] + W * (p.f ? .45 : .32), b[1] + H * .51, b[0] + W * (p.f ? .68 : .55), b[1] + H * .81];
    if (l.slice(i + 1).some(q => { const c = box(q); return c[0] < m[2] && c[2] > m[0] && c[1] < m[3] && c[3] > m[1]; })) return '';
    return `<clipPath id="rFm"><path d="M${t(.324, .75)}L${t(.324, .6)}Q${t(.345, .53)} ${t(.433, .508)}Q${t(.53, .56)} ${t(.55, .62)}L${t(.55, .813)}z"/></clipPath><g clip-path="url(#rFm)">${sprite(p)}</g>`;
  }
  // ---- からくりとびら：さわると くるっと 1かい 回って、ひらく・しまる（もようがえの あいだは 回らない） ----
  const isOpenDoor = p => isNight(light()) !== turned.has(p.n);
  // しまって いる とびらの すきまが、ひるも ときどき キラッと 光る（さわると 何か ある しるし）
  const gleam = () => L().filter(p => p.id === DOOR && p.at === 'f' && !isOpenDoor(p)).map((p, n) => { const a = at(p); return [a[0] + (p.f ? 26 : -26), a[1] - 14, .75, n]; });
  // アヒルは、となりの マスが あいて いれば 歩いて いって もどる。線路や ほかの物が あれば、その場で あしぶみ する
  function walk(p) {
    const g = $(`#rObjs [data-ahiru="${p.n}"]`); if (!g || g.classList.contains('rGo') || g.classList.contains('rYura')) return;
    const rail = skin('floor') === TRACK, open = (i, j) => canPut({ ...p, i, j }, meta, L(), G()) && !(rail && onRail(i, j)), d = open(p.i + 1, p.j) ? 1 : open(p.i, p.j + 1) ? -1 : 0; // 1 = 右てまえへ、-1 = 左てまえへ
    if (d) { const s = .5, a = g.querySelector('.rAhi'); a.style.setProperty('--x', d * 28 * s + 'px'); a.style.setProperty('--y', 14 * s + 'px'); a.style.setProperty('--k', (d > 0) === !!p.f ? 1 : -1); }
    D.sfx('ok'); g.classList.add(d ? 'rGo' : 'rYura'); setTimeout(() => g.classList.remove('rGo', 'rYura'), d ? 4600 : 2300);
  }
  // ハリネズミは 丸く なって、あいて いる となりの マスまで ころがって もどる。どこも あいて いなければ、その場で くるくる 回る
  function roll(p) {
    const g = $(`#rObjs [data-hari="${p.n}"]`); if (!g || g.classList.contains('rKoro')) return;
    // 2マス あいて いれば 2マス、だめなら 1マス
    const go = [[1, 0], [0, -1], [0, 1], [-1, 0]], open = (a, b) => canPut({ ...p, i: p.i + a, j: p.j + b }, meta, L(), G()), one = go.filter(([a, b]) => open(a, b)), two = one.find(([a, b]) => open(a * 2, b * 2)), [i, j] = two ? two.map(v => v * 2) : one[0] || [0, 0], x = (i - j) * 28;
    // よるは、うしろの 光る 物の 上にも おなじ 絵が 重なって いる ので、ぜんぶ いっしょに 動かす
    const all = el.querySelectorAll(`[data-hari="${p.n}"]`), X = x * (p.f ? -1 : 1);
    all.forEach(e => { e.style.setProperty('--x', X + 'px'); e.style.setProperty('--y', (i + j) * 14 + 'px'); e.style.setProperty('--r', (X < 0 ? -360 : 360) + 'deg'); e.classList.add('rKoro'); });
    D.sfx('ok'); setTimeout(() => all.forEach(e => e.classList.remove('rKoro')), 3800);
  }
  // 庭の 外の 景品：さわると ゆれる。影の ときは、まだ ない ことを 教える
  function tapSoto(a) {
    const j = jimen(), s = j && j.soto.find(s => inSoto(s, a)), g = s && $(`#rSoto [data-soto="${s[0]}"]`); if (!g) return;
    if (g.dataset.kage) { D.sfx('tap'); return D.toast('ガチャで あたると、ここに でるよ'); }
    if (g.classList.contains('rYura')) return;
    D.sfx('ok'); g.classList.add('rYura'); setTimeout(() => g.classList.remove('rYura'), 2300);
  }
  // 庭の 家を おすと、へやに 入る（どの 庭・どの 家でも）。家の 前に ある 物を おした ときは 入らない
  function inIe([x, y]) {
    const h = houseNow(), b = h.ie || h.bx, k = GARDEN_G.k, [cx, cy] = GARDEN_G.P(1.5, 1.5), X = (x - cx) / k, Y = (y - cy) / k; if (X < b[0] || X > b[2] || Y < b[1] || Y > b[3]) return false;
    return !L().some(p => { if (p.at !== 'f') return false; const a = at(p), { bx } = fig(p), m = (bx[2] - bx[0]) * .12; return x > a[0] + bx[0] + m && x < a[0] + bx[2] - m && y > a[1] + bx[1] + m && y < a[1] + bx[3]; });
  }
  // ききゅうまつり：お城（家）を おすと へやに 入る。旗か 気球を おすと、大きな 国旗と 国の 名前が 出る
  function tapKuni(a) {
    const t = niwa().tap(a, kimari()); if (!t) return;
    if (t.ie) return hairu();
    if (t.kage) { D.sfx('tap'); return D.toast('ガチャで あたると、ここに でるよ'); }
    if (matteru) return;
    const w = niwa(), c = [...D.C.values()].find(c => c.a2 === t.kuni), box = $('#rErabu'), ms = w.ugoki && !calm() ? w.ugoki(t.kuni, $('#rSoto'), kimari()) : 0; D.sfx('ok');
    if (ms) { matteru = setTimeout(() => { matteru = 0; if (niwa() === w && inGarden() && !edit && el.classList.contains('on')) card(); }, ms); return; }
    card();
    function card() { box.innerHTML = `<div class="kc"><img src="${D.FLAGS[t.kuni]}" alt=""><h3>${KANA[t.kuni] || c.name}</h3><p>${item(w.no(t.kuni)).name}</p>${w.hitokoto ? `<p class="hk">${w.hitokoto[t.kuni]}</p>` : ''}<button type="button" class="nx" data-do="nclose">とじる</button></div>`; box.classList.add('on'); }
  }
  let annaiMate = false; // へやが できた おいわいの あいだ
  let matteru = 0; const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches; // matteru = 動きの あとで カードを 出す しるし
  // 新しく 当たった 物が 光って 出る（iro の 庭だけ）。見た 物は S.garden.mita = { 庭: [景品] } に のこす
  let deru = null;
  function atarashii(w, t) {
    if (!w.iro || edit || !el.classList.contains('on') || !inGarden()) return null;
    const g = D.S().garden, m = g.mita && typeof g.mita === 'object' && !Array.isArray(g.mita) ? g.mita : (g.mita = {}), a = Array.isArray(m[w.id]) ? m[w.id] : [], aru = t.list.filter(id => count(id) > 0);
    if (deru && deru.w === w.id && performance.now() - deru.t0 < deru.nagasa) return { ...deru, ms: Math.round(performance.now() - deru.t0) };
    deru = null; const l = aru.filter(id => !a.includes(id)); if (!l.length) return null;
    const owari = () => { m[w.id] = aru; D.save(); }; if (calm()) { owari(); return null; }
    const mae = [4, 7, 10, t.list.length], d = n => mae.filter(k => n >= k).length, from = d(aru.length - l.length), kawaru = from !== d(aru.length), oso = kawaru ? 900 : 250, ma = Math.min(450, 2600 / l.length);
    deru = { w: w.id, l: Object.keys(w.hitokoto).filter(k => l.includes(w.no(k))), dan: kawaru ? from : null, oso, ma, t0: performance.now(), nagasa: oso + ma * l.length + 2200, ms: 0 };
    setTimeout(() => D.sfx('win'), oso); setTimeout(owari, deru.nagasa); return deru;
  }
  // 物の 場所が きまって いる 庭に わたす もの
  function kimari(w = niwa(), o = D.S().garden, night = isNight(light()), mini = false) {
    const t = THEMES.find(x => x.id === w.theme), own = ownedCountries(D.S()), kuniNo = w.no, kuni = new Set([...D.C.values()].filter(c => own.has(+c.id)).map(c => c.a2)), g = D.S().gacha, id = houseOf(w, o), art = ITEMS.has(id) ? item(id).art : null;
    return { night, n: gotOf(t, count), all: t.list.length, aru: k => count(kuniNo(k)) > 0, dete: k => !(o.off || []).includes(kuniNo(k)), kage: !mini && !!g && g.room === w.theme, art: i => item(i).art, flag: k => D.FLAGS[k], hoka: tooiKuni(k => kuni.has(k)), ie: id === w.ie ? null : houseFigure(id, art, night && light() === 'yoru').s, kurai: !!art, tento: id === HOME_HOUSE, hikari: isLight(D.S().light) ? D.S().light : '', deru: mini ? null : atarashii(w, t) };
  }
  function hairu() { setView('room'); D.sfx('win'); }
  function tapDoor(e) {
    if (edit || spin || pickLight) return;
    if (inGarden() && niwa().kimari) return tapKuni(pt(e));
    if (inGarden()) { const a = pt(e); return inIe(a) ? hairu() : tapSoto(a); }
    const [x, y] = pt(e), l = drawList(), box = p => { const a = at(p), { bx } = fig(p); return x > a[0] + bx[0] && x < a[0] + bx[2] && y > a[1] + bx[1] && y < a[1] + bx[3]; }, hits = l.filter(p => box(p) && p.at === 'f'), p = hits[hits.length - 1];
    if (p && p.id === JACK) { const out = turned.has(p.n) === isNight(light()); if (turned.has(p.n)) turned.delete(p.n); else turned.add(p.n); paint(); const g = $(`#rObjs [data-jack="${p.n}"]`); if (g && out) g.classList.add('rPopNow'); D.sfx(out ? 'win' : 'tap'); return; }
    if (p && p.id === AHIRU) return walk(p);
    if (p && p.id === HARI) return roll(p);
    if (p && p.id === KUJAKU) return tojiru(p);
    if (p && (p.id === SH.CLOSET || p.id === SH.RUNWAY)) return tsugi(true);
    if (p && p.id === MIZU) { if (!$('.rMizu')) { const a = at(p), { bx } = fig(p), u = p.f ? 1 - HANA[0] : HANA[0]; D.sfx('win'); $('#rAir').insertAdjacentHTML('beforeend', mizuSvg(a[0] + bx[0] + (bx[2] - bx[0]) * u, a[1] + bx[1] + (bx[3] - bx[1]) * HANA[1])); const g = $('.rMizu'); setTimeout(() => g.remove(), 1800); } return; }
    if (p && p.id === PAN) { if (!el.classList.contains('panPon')) { D.sfx('win'); el.classList.add('panPon'); setTimeout(() => el.classList.remove('panPon'), 1300); } return; }
    if (p && p.id === CASTLE) { D.sfx('ok'); return kisha.whistle(); }
    if (p && p.id === MERRY) { D.sfx('ok'); kisha.turn(); return stage(); }
    if (!p || p.id !== DOOR) return;
    const open = isOpenDoor(p), from = open ? OPEN : SHUT, to = (open ? SHUT : OPEN) + 360, i = item(DOOR), T = 1500; let start = 0;
    const end = () => { spin = 0; if (turned.has(p.n)) turned.delete(p.n); else turned.add(p.n); paint(); if (!open) D.sfx('win'); };
    D.sfx('tap');
    if (!hasParts(i) || matchMedia('(prefers-reduced-motion:reduce)').matches) return end();
    const pic = t => figure(i, meta(DOOR), null, { flip: p.f, turn: t }).s, doors = () => el.querySelectorAll(`[data-door="${p.n}"]`);
    const step = now => {
      if (!spin) return;
      const t = Math.min(1, (now - start) / T); if (t >= 1) return end();
      const a = from + (to - from) * (1 - (1 - t) ** 2);
      for (const g of doors()) turnTo(g, a);
      spin = requestAnimationFrame(step);
    };
    const go = () => { if (spin !== me) return; start = performance.now(); for (const g of doors()) { g.innerHTML = pic(from); turnTo(g, from); } spin = requestAnimationFrame(step); };
    const me = spin = -Date.now(); // 絵を まって いる しるし（とちゅうで やめたら かわる）
    loadParts(i).then(go, () => { if (spin === me) end(); }); // 絵が 読めない ときは、回らずに ひらく
  }
  // くじゃく：羽を とじて、また ひらく（よるは うしろの 光る 物の 上にも 同じ 絵が あるので、ぜんぶ いっしょに）
  function tojiru(p) { const all = el.querySelectorAll(`[data-kuja="${p.n}"]`); if (!all.length || all[0].classList.contains('rToj')) return; D.sfx('ok'); all.forEach(e => e.classList.add('rToj')); setTimeout(() => all.forEach(e => e.classList.remove('rToj')), 2600); }
  // ---- ファッションショー ---- 床に かざって いない いしょうが 1まいずつ 出る（ぜんぶ かざって いれば、もって いる ぜんぶ）。見えて いない ときと もようがえの あいだは とまる
  let show1 = null, showT = 0; // show1 = いま 出て いる いしょう { id, t0 }
  const dai = () => L().find(p => p.id === SH.RUNWAY && p.at === 'f');
  const deban = () => { const l = SH.FUKU.filter(id => count(id) > 0), q = l.filter(id => left(id) > 0); return q.length ? q : l; };
  const mieru = () => el.classList.contains('on') && view === 'room' && !edit && !document.hidden && !!dai();
  const showSvg = p => show1 ? SH.aruku(figure(item(show1.id), meta(show1.id), flagOf(item(show1.id))).s, fig(p), p.f, performance.now() - show1.t0) : '';
  const tsuita = () => !!show1 && (calm() || performance.now() - show1.t0 >= SH.T * SH.TSUKU);
  function showLight(pon) {
    const on = mieru() && tsuita(), b = $('#rKuni'), p = dai(); el.querySelectorAll('.rMapa,.rSpot').forEach(e => e.remove());
    if (p && !edit && !inGarden() && isNight(light())) { const c = L().find(q => q.id === SH.LIGHT && q.at === 'c'); if (c) { const a = at(c), r = fig(c), o = at(p), d = SH.daiAt(fig(p), p.f)[1]; $('#rAir').insertAdjacentHTML('beforeend', `<g class="rSpot">${SH.spot([a[0], a[1] + r.bx[3] - 3], [o[0] + d[0], o[1] + d[1]])}</g>`); } }
    b.classList.toggle('on', on); if (!on) return;
    const i = item(show1.id); if (skin('wall') === SH.WALL) $('#rBeam').insertAdjacentHTML('beforeend', `<g class="rMapa">${SH.hikaruKuni(i.a2)}</g>`);
    b.innerHTML = `<img src="${D.FLAGS[i.a2]}" alt=""><span><b>${KANA[i.a2] || [...D.C.values()].find(c => c.a2 === i.a2).name}</b><small>${i.name}</small></span>`;
    if (pon && !calm()) { const o = at(p), d = SH.daiAt(fig(p), p.f)[1]; $('#rAir').insertAdjacentHTML('beforeend', `<g class="rFbs">${SH.fubuki(o[0] + d[0], o[1] + d[1])}</g>`); setTimeout(() => { const e = $('.rFbs'); if (e) e.remove(); }, 2600); }
  }
  function tsugi(sawatta) {
    clearTimeout(showT); showT = 0; const l = deban();
    if (!mieru() || !l.length) { const was = show1; show1 = null; if (was) { el.querySelectorAll('.rShow').forEach(e => e.remove()); showLight(); } if (sawatta) { D.sfx('tap'); D.toast(!dai() ? 'ランウェイを おくと はじまるよ' : 'せかいの ふくを あててね'); } return; }
    show1 = { id: l[show1 ? (l.indexOf(show1.id) + 1) % l.length : 0], t0: performance.now() }; if (sawatta) D.sfx('ok');
    const p = dai(); el.querySelectorAll('.rShow').forEach(e => e.remove()); const g = el.querySelector(`#rObjs [data-dai="${p.n}"]`); if (g) g.insertAdjacentHTML('beforeend', showSvg(p));
    showLight(); susumu();
  }
  // つぎに する こと：先に ついたら 光らせる → 時間が 来たら つぎの いしょう
  function susumu() { clearTimeout(showT); const s = show1, t = performance.now() - s.t0, go = SH.T * SH.TSUKU; showT = t < go && !calm() ? setTimeout(() => { if (show1 !== s) return; if (!mieru()) return tsugi(); showLight(true); susumu(); }, go - t) : setTimeout(() => tsugi(), Math.max(0, SH.T - t)); }
  // へやを 描いた あと：まだ はじまって いなければ はじめる
  function showtime() { if (!mieru()) { if (show1 || showT) tsugi(); } else if (!showT || !show1) tsugi(); }
  document.addEventListener('visibilitychange', () => { if (el.firstChild) showtime(); });
  // 花火：1びょうに 8回 描きかえる。見えて いない ときと もようがえの あいだは とまる
  let fire = 0;
  function uchiage() {
    const g = $('#rHanabi'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (!g) return;
    g.innerHTML = hanabi(calm ? .2 : performance.now() / 2800); if (calm || fire) return;
    fire = setInterval(() => { const q = $('#rHanabi'); if (!q || !el.classList.contains('on') || view !== 'room') { clearInterval(fire); fire = 0; } else if (!document.hidden) q.innerHTML = hanabi(performance.now() / 2800); }, 125);
  }
  // 同じ 絵が 2まい 重なって いても ずれない ように、おどりの はじまりを そろえる
  function sorou() { if (el.getAnimations) for (const a of el.querySelectorAll('.rOd')) for (const m of a.getAnimations()) if (m.animationName === 'rOd') m.startTime = 0; }
  function stopDoor() { cancelAnimationFrame(spin); spin = 0; turned.clear(); }
  const dark = () => skin('wall') === INDIA || skin('wall') === SH.WALL ? 'rNq' : skin('wall') === 'wall_46' ? 'rNi' : ['wall_48', 'wall_49'].includes(skin('wall')) ? 'rNk' : 'rNt'; // こおりの ホテルは、光る ものが 目立つ ように もっと 暗く
  function shine() {
    const k = light(), was = lit; lit = k; el.dataset.light = k;
    for (const [n, c] of Object.entries(pageColors(k, inGarden() && jimen() && jimen().page))) el.style.setProperty('--' + n, c);
    const iro = inGarden() && niwa().iro; if (iro) iro(kimari()).forEach((c, i) => el.style.setProperty(['--sky-page', '--hill-page'][i], c)); // 空の 色を 自分で きめる 庭
    const open = !inGarden() && isOpen(skin('wall')), night = open && k === 'yoru', plain = inGarden() && isNight(k) && !!jimen(); // plain = けしきが はじめから 夜の 色の 庭
    // こおりの ホテルは、物を 1つずつ 光らせる（ふちに オーロラの 色が つく）
    const each = night && !!EACH[skin('wall')];
    for (const g of $('#rObjs').children) if (each && g.dataset.lit !== '') g.setAttribute('filter', `url(#${g.dataset.lit || dark()})`); else g.removeAttribute('filter');
    if (night && !each) $('#rObjs').setAttribute('filter', `url(#${dark()})`); else $('#rObjs').removeAttribute('filter');
    if (inGarden()) {
      if ((was === 'yoru') !== (k === 'yoru') || isNight(was) !== isNight(k)) paper(); // まどの あかりと けしき
      // 物は 1つずつ 暗く する。まだ ない 景品の 影は そのまま
      if (!niwa().kimari) for (const e of el.querySelectorAll('#rObjs>g,#rHouse>g,#rSoto>g')) { if (plain) { if (!e.dataset.kage) e.setAttribute('filter', 'url(#nYr)'); } else if (e.getAttribute('filter') === 'url(#nYr)') e.removeAttribute('filter'); }
    }
    $('#rBeam').innerHTML = night ? sceneNight() : inGarden() || alwaysNight(skin('wall')) || open ? '' : beam(k);
    if (!inGarden() && isNight(k) && SKY[skin('wall')]) $('#rBeam').innerHTML += SKY[skin('wall')]();
    if (!inGarden()) { const d = L().filter(p => p.id === DOOR && p.at === 'f' && isOpenDoor(p)); if (d.length) $('#rBeam').innerHTML += doorLight(d, isNight(k) ? 1 : .8); }
    if (!inGarden() && k === 'yoru') $('#rBeam').innerHTML += niji(L().filter(p => p.id === 'furn_105' && p.at === 'f').map(p => { const a = at(p), { bx } = fig(p); return [a[0] + (bx[0] + bx[2]) / 2, a[1] + (bx[1] + bx[3]) / 2, bx[2] - bx[0], bx[3] - bx[1]]; }));
    if (!inGarden() && isNight(k) && FLOOR_GLOW[skin('floor')]) $('#rBeam').innerHTML += floorGlow(FLOOR_GLOW[skin('floor')]());
    $('#rLight').innerHTML = lightLayer(k, inGarden(), k === 'yoru' ? lamps() : [], k === 'yoru' ? neon() : [], night || plain || !!iro) + (night && skin('wall') === 'wall_46' ? flame() : '') + (!inGarden() && TINT[k] && skin('floor') === MIZUMICHI ? awaKage(...TINT[k]) : '');
    $('#rAir').innerHTML = (isNight(k) && !inGarden() && skin('wall') === 'wall_46' ? icetint() + snowfall() : isNight(k) && !inGarden() && skin('wall') === 'wall_49' ? hotaru() : !edit && !inGarden() && skin('wall') === INDIA ? kamifubuki() : '') + (isNight(k) ? twinkle(sparkles()) : edit || inGarden() ? '' : twinkle(gleam())); // うごく 光と 雪は べつの まい。へやを 描き直さないので 軽い
    uchiage(); sorou(); showLight();
  }
  function lightButton() {
    const now = isLight(D.S().light) ? D.S().light : 'auto', l = LIGHTS.find(x => x[0] === light());
    $('#rLamp').innerHTML = edit || view === 'book' ? '' : `<button type="button" data-do="light" class="rlb" aria-label="じかんの ひかり">${l[1]}</button>` + (pickLight ? `<div class="rlist">${LIGHTS.map(([k, i, n]) => `<button type="button" data-light-set="${k}" class="${k === now ? 'on' : ''}"><i>${i}</i>${n}</button>`).join('')}</div>` : '');
  }
  // ---- にわを えらぶ ----
  const niwaButton = () => { $('#rNiwa').innerHTML = !inGarden() || edit ? '' : `<button type="button" data-do="niwa"><i>🏡</i><span>にわを<br>えらぶ</span></button>`; };
  // その 庭の いまの ようすを 小さく 描く
  function mini(w) {
    const g = D.S().garden, o = w.id === niwa().id ? g : (g.hoka || {})[w.id] || { list: [] };
    if (w.kimari) { const c = kimari(w, o, false, true); return `<svg viewBox="${(w.mado || [-30, 34, 420, 450]).join(' ')}" preserveAspectRatio="xMidYMid slice">${w.shell(false, w.page(false), c.n, c.all, c)}${w.kimari(c)}</svg>`; }
    const gardenMeta = id => GM.get(id) || null, l = clean(o.list || [], gardenMeta, id => count(id), GARDEN_G), t = THEMES.find(x => x.id === w.theme), n = t ? [gotOf(t, count), t.list.length] : [0, 1];
    const s2 = (b, k) => { const m = gardenMeta(b.id), a = item(b.id).art; return surfacePoint(m, a, a ? artScale(m, a) : 1, k, b.f && !has(m, 'n')); }, k = GARDEN_G.k, hid = houseOf(w, o);
    const one = p => { const a = anchor(p, gardenMeta, l, s2, GARDEN_G), r = figure(item(p.id), gardenMeta(p.id), flagOf(item(p.id)), { flip: p.f }); return `<g transform="translate(${a.map(v => v.toFixed(1))}) scale(${k.toFixed(4)})">${haneOn(r.s, p.id, w, n[0])}</g>`; };
    return `<svg viewBox="${w.shell ? '-30 34 420 450' : '-28 14 416 446'}" preserveAspectRatio="xMidYMid slice">${w.shell ? w.shell(false, w.page(false), ...n) : garden()}${(w.soto || []).filter(s => count(s[0]) && !(o.off || []).includes(s[0])).map(s => haneOn(sotoSvg(s, item(s[0]).art), s[0], w, n[0])).join('')}<g transform="translate(${GARDEN_G.P(1.5, 1.5)}) scale(${k.toFixed(4)})">${houseFigure(hid, ITEMS.has(hid) ? item(hid).art : null, false, !!w.shell && inkoOpen(n[0])).s}</g>${order(l, gardenMeta).flatMap(p => [p, ...l.filter(q => q.at === 't' && q.on === p.n)]).map(one).join('')}${w.mae ? w.mae(false, ...n) : ''}</svg>`;
  }
  function erabu(on) {
    const box = $('#rErabu'); if (!box) return; box.classList.toggle('on', on); if (!on) { box.innerHTML = ''; return; }
    box.innerHTML = `<div class="ne"><h3>どの にわに する？</h3>${NIWA.map(w => { const now = w.id === niwa().id, t = THEMES.find(x => x.id === (w.theme || 'niwa')); return `<button type="button" data-niwa="${w.id}" class="nk${now ? ' on' : ''}"><span class="np">${mini(w)}</span><b>${w.name}</b><small>${gotOf(t, count)}/${t.list.length} あつめたよ</small>${now ? '<em>✔ いま ここ</em>' : ''}</button>`; }).join('')}<div class="nn">おいた ものは、にわごとに ちゃんと のこるよ</div><button type="button" class="nx" data-do="nclose">とじる</button></div>`;
  }
  function goNiwa(id) { erabu(false); if (id === niwa().id) return D.sfx('tap'); moveTo(id); D.save(); D.sfx('win'); scene(); update(); D.toast(niwa().name + 'に きたよ！'); }
  function setLight(k) { const S = D.S(); if (k === 'auto') delete S.light; else S.light = k; pickLight = false; stopDoor(); D.save(); D.sfx('ok'); if (inGarden() && niwa().iro) paper(); paint(); lightButton(); }

  // 壁紙と 床（なければ はじめの もの）
  const first = k => FIRST[k];
  const houseOf = (w, o) => o.house && (o.house === HOME_HOUSE || count(o.house) > 0) ? o.house : w.ie && count(w.ie) > 0 ? w.ie : HOME_HOUSE; // ie = 当てたら 自分で 出る 家（はじめの おうちに もどす ことも できる）
  const skin = k => k === 'house' ? houseOf(niwa(), D.S().garden) : store()[k] || first(k);
  const jimen = () => niwa().shell ? niwa() : null; // しばふで ない 庭
  const got = () => { const t = THEMES.find(x => x.id === niwa().theme); return t ? [gotOf(t, count), t.list.length] : [0, 1]; };
  const pat = (pid, id) => pattern(pid, id, ITEMS.has(id) ? item(id).art : null);
  const houseNow = () => { const id = skin('house'); return houseFigure(id, ITEMS.has(id) ? item(id).art : null, light() === 'yoru', !!jimen() && inkoOpen(got()[0])); };
  function paper() {
    if (inGarden()) {
      if (niwa().kimari) { const w = niwa(), c = kimari(); $('#rShell').innerHTML = w.shell(c.night, w.page(c.night), c.n, c.all, c); $('#rMae').innerHTML = $('#rHouse').innerHTML = ''; return; }
      const h = houseNow(), t = `transform="translate(${GARDEN_G.P(1.5, 1.5)}) scale(${GARDEN_G.k.toFixed(4)})"`, j = jimen(), n = isNight(light());
      $('#rShell').innerHTML = j ? j.shell(n, j.page(n), ...got()) : garden();
      $('#rMae').innerHTML = j && j.mae ? j.mae(n, ...got()) : '';
      $('#rHouse').innerHTML = `<g ${t}>${h.s}</g>` + (h.mado ? `<svg overflow="visible"><g ${t}>${h.mado}</g></svg>` : ''); return; // まどの あかりは 暗く しない
    }
    el.style.setProperty('--hook', skin('wall') === 'wall_46' ? '#8ea6cf' : '#8a6f5c'); // つるす ひもの 色
    $('#rHouse').innerHTML = $('#rMae').innerHTML = ''; $('#rShell').innerHTML = shell(skin('wall'), skin('floor')); $('#rPat').innerHTML = pat('rWp', skin('wall')) + pat('rFl', skin('floor'));
  }
  function paint() {
    const sel = cur && cur.placed ? cur.p.n : 0, kids = p => p.n === sel || (p.at === 't' && p.on === sel);
    const l = drawList(), c1 = l.findIndex(p => p.at === 'c');
    // 外の けしきでは、たなと まどべは 使う ときだけ 出す
    const need = at => l.some(p => p.at === at) || !!cur && cur.spots.some(p => p.at === at), hide = !inGarden() && isOpen(skin('wall'));
    el.classList.toggle('noShelf', hide && !need('s')); el.classList.toggle('noSill', hide && !need('m'));
    $('#rObjs').innerHTML = l.map((p, i) => (i === c1 ? beamBar(skin('wall')) : '') + sprite(p, sel && kids(p) ? 'rsel' : '')).join('');
    // 庭の 外の きまった 場所の 景品
    const j = inGarden() && jimen(), g = D.S().gacha; $('#rSoto').innerHTML = !j ? '' : j.kimari ? j.kimari(kimari()) : j.soto.map(s => { const a = item(s[0]).art; return !a ? '' : count(s[0]) ? (hidden(s[0]) ? '' : haneOn(sotoSvg(s, a), s[0])) : g && g.room === j.theme ? sotoSvg(s, a, true) : ''; }).join('');
    shine(); paintSpots(); stage(); showtime();
  }
  // きしゃと メリーゴーランドを うごかす（もようがえの あいだは とめる）。上に のって いる ものも、いっしょに 手前に ある ものとして わたす
  function stage() {
    if (!kisha) return;
    const l = L(), go = !edit && !inGarden() && view === 'room' && l.some(p => p.at === 'f' && (p.id === CASTLE || p.id === MERRY));
    const objs = go ? l.filter(p => p.at === 'f').map(p => { const [w, d] = foot(meta(p.id), p.f), [x, y] = at(p), on = l.filter(q => q.at === 't' && q.on === p.n).map(q => { const a = at(q); return `<g transform="translate(${(a[0] - x).toFixed(1)},${(a[1] - y).toFixed(1)})">${fig(q).s}</g>`; }).join(''); return { n: p.n, id: p.id, i: p.i, j: p.j, w, d, f: p.f, x, y, bx: fig(p).bx, hot: HOT[p.id], rug: has(meta(p.id), 'r'), svg: `<g class="${turned.has(p.n) ? 'rTurn' : ''}">${fig(p).s}</g>${on}` }; }) : [];
    const night = isNight(light()), hide = n => (n ? '.rDay,.rTurn .rNight{display:none}.rTurn .rDay{display:inline}' : '.rNight,.rTurn .rDay{display:none}.rTurn .rNight{display:inline}') + '.rPark,.noUma .rHorse{display:none}';
    const [run, ride] = kisha.show(go ? { uma: `items/${MERRY}_uma.webp?v=${item(MERRY).art[4]}`, track: skin('floor') === TRACK, night, objs, P: ROOM_G.P, view: ROOM_G.view, css: hide(night) } : null);
    el.classList.toggle('runTrain', run); el.classList.toggle('runHorse', ride);
  }
  function paintSpots() {
    const sp = cur ? cur.spots : [], g = p => glow(p, at(p), meta(p.id), foot(meta(p.id), p.f), G());
    // 大きい ものは 重なりが 多いので、置ける マスだけ 光らせる
    const cells = new Map();
    for (const p of sp) if (p.at === 'f') { const [w, d] = foot(meta(p.id), p.f); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) cells.set((p.i + i) + ',' + (p.j + j), { ...p, i: p.i + i, j: p.j + j }); }
    $('#rFloor').innerHTML = [...cells.values()].map(p => glow(p, null, null, [1, 1], G())).join('');
    // まだ 何も つるして いない ときも、つるす 場所を えらぶ あいだは はりを 見せる
    const bar = sp.some(p => p.at === 'c') && !L().some(p => p.at === 'c') ? beamBar(skin('wall')) : '';
    $('#rTop').innerHTML = bar + sp.filter(p => p.at !== 'f').map(g).join('');
  }
  function card(i, n) {
    const rb = RC[i.r] === 'rainbow';
    return `<button type="button" class="rc${rb ? ' rb' : ''}${cur && !cur.placed && cur.p.id === i.id ? ' sel' : ''}" data-id="${i.id}"${rb ? '' : ` style="border-color:${RC[i.r]}"`}${n ? '' : ' disabled'}><span class="ri">${icon(i, roomMeta(i.id), flagOf(i))}</span><span class="rn">${i.name}</span><em>${n ? '×' + n : used(store(), i.id) ? 'かざってる' : inGarden() ? 'へやに ある' : 'にわに ある'}</em></button>`;
  }
  // 庭の 外の 景品：タップで だす・しまう。その じめんで ない ときは 出せない
  const sotoOf = id => { const j = niwa(); return j.soto && j.soto.some(s => s[0] === id) ? j : null; };
  const hidden = id => (D.S().garden.off || []).includes(id);
  function sotoCard(i) {
    const j = niwa(), on = true, rb = RC[i.r] === 'rainbow';
    return `<button type="button" class="rc${rb ? ' rb' : ''}${on && !hidden(i.id) ? ' sel' : ''}" data-out="${i.id}"${rb ? '' : ` style="border-color:${RC[i.r]}"`}${on ? '' : ' disabled'}><span class="ri">${icon(i, roomMeta(i.id), flagOf(i))}</span><span class="rn">${i.name}</span><em>${!on ? j.short : hidden(i.id) ? 'しまってる' : '✔ でてる'}</em></button>`;
  }
  function flipSoto(id) { const g = D.S().garden, off = (g.off || []).filter(x => x !== id); edited(); if (!hidden(id)) off.push(id); if (off.length) g.off = off; else delete g.off; D.save(); D.sfx('ok'); paint(); tray(true); }
  function swatch(id) {
    const i = ITEMS.get(id), on = skin(SKIN[cat]) === id, rb = i && RC[i.r] === 'rainbow', fl = i && flagOf(i);
    return `<button type="button" class="rc sw${rb ? ' rb' : ''}${on ? ' sel' : ''}" data-skin="${id}"${i && !rb ? ` style="border-color:${RC[i.r]}"` : ''}><span class="ri">${cat === 'house' ? houseIcon(id, i ? item(id).art : null) : `<svg viewBox="0 0 76 46" preserveAspectRatio="xMidYMid slice"><defs>${pat('sw' + id, id)}</defs><rect width="76" height="46" rx="5" fill="url(#sw${id})"/>${flagOn(fl, 53, 30)}</svg>`}</span><span class="rn">${i ? i.name : FIRST_NAME[SKIN[cat]]}</span>${on ? '<em>✔ いま これ</em>' : ''}</button>`;
  }
  function reskin(id) { const k = SKIN[cat], r = store(); edited(); if (id === first(k) && !(k === 'house' && niwa().ie)) delete r[k]; else r[k] = id; D.save(); D.sfx('ok'); paper(); paint(); tray(true); }
  // いま 見ている ところの、どの タブに 入るか（置けない ものは null）
  function catOf(i) {
    if (inGarden()) return i.kind === 'house' ? 'house' : gardenMeta(i.id) || sotoOf(i.id) ? i.kind : null;
    if (i.kind === 'wall') return 'paper'; if (i.kind === 'floor') return 'floor';
    const m = roomMeta(i.id); return !m || m[0] === 'o' || (m[0] === 'g' && !has(m, 'l')) ? null : m[0] === 'w' || m[0] === 'c' ? 'wall' : isSmall(m) ? 'item' : i.kind; // 共通の 小さい 置物（トースターなど）も「おきもの」に 入れる
  }
  function tray(keep) {
    const box = $('#rTray');
    if (cur && cur.placed) {
      const m = meta(cur.p.id), turn = m[0] === 'f' || has(m, 'l') ? !has(m, 'n') : false;
      box.innerHTML = `<div class="rname">${item(cur.p.id).name}</div><div class="racts">${turn ? '<button type="button" data-do="turn"><i>🔄</i>むき</button>' : ''}<button type="button" data-do="put"><i>📦</i>しまう</button><button type="button" class="ok" data-do="ok"><i>✔</i>これで いい</button></div><div class="rhint">ゆびで うごかせるよ</div>`;
      return;
    }
    const old = box.querySelector('.rcards'), x = keep && old ? old.scrollLeft : 0;
    const have = Object.keys(owned()).filter(id => ITEMS.has(id) && count(id) > 0).map(item);
    const list = have.filter(i => catOf(i) === cat).map(i => [i, left(i.id)]).sort((a, b) => (b[1] > 0) - (a[1] > 0) || b[0].r - a[0].r);
    const sk = SKIN[cat], note = sk ? 'タップすると かわるよ' : inGarden() && niwa().kimari ? 'タップすると だす・しまう' : cur ? 'みどりの ばしょに おけるよ' : `えらんで、${inGarden() ? 'にわ' : 'へや'}に ひっぱってね`;
    box.innerHTML = `<div class="rcats">${(inGarden() && niwa().kimari ? [['item', 'くにの もの'], CATS.garden[2]] : CATS[view]).map(([k, n]) => `<button type="button" data-cat="${k}" class="${k === cat ? 'on' : ''}">${n}</button>`).join('')}</div><div class="rhint">${note}</div>` +
      (sk ? `<div class="rcards">${[first(sk), ...list.map(([i]) => i.id)].map(swatch).join('')}</div>` : list.length ? `<div class="rcards">${list.map(([i, n]) => inGarden() && sotoOf(i.id) ? sotoCard(i) : card(i, n)).join('')}</div>` : '<div class="rnone">まだ ないよ。ガチャで あててね</div>');
    box.querySelector('.rcards') && (box.querySelector('.rcards').scrollLeft = x);
  }
  function head() {
    $('#rSeg').innerHTML = VIEWS.map(([k, n]) => `<button type="button" data-view="${k}" class="${k === view ? 'on' : ''}">${n}${k === 'book' && book.gift() ? '<i class="dot"></i>' : ''}</button>`).join('');
    $('#rHead').innerHTML = edit ? '<div class="rtitle2">もようがえ</div><button type="button" class="rdone" data-do="done">できた</button>' : D.tabs('house') + `<div class="pill">${D.coin(D.S().coins)}</div>`;
  }
  function update() {
    const any = Object.keys(owned()).some(id => ITEMS.has(id) && count(id) > 0 && catOf(ITEMS.get(id)));
    el.classList.toggle('edit', edit); el.classList.toggle('book', view === 'book'); el.classList.toggle('kawa', inGarden() && !!jimen()); el.classList.toggle('kikyu', inGarden() && !edit && !!niwa().kimari); el.classList.toggle('sora', inGarden() && !!niwa().iro); el.classList.toggle('matsuri', inGarden() && !edit && !!jimen() && jimen().matsuri(...got())); if (view !== 'book') hani();
    head();
    $('#rFoot').innerHTML = edit ? '<div id="rTray"></div>' : any ? (view !== 'book' && store().back ? '<div class="rback"><button type="button" data-do="undress">↩ もとに もどす</button><button type="button" data-do="keep">✔ これで いい</button></div>' : '') + '<button type="button" class="rgo" data-do="edit">もようがえ</button>' : '<div class="rhint rbig">ガチャで あてた ものを かざれるよ</div><button type="button" class="rgo" data-act="app" data-v="gacha">ガチャへ いく</button>';
    const an = annaiMate ? '<div class="amachi"></div>' : view === 'room' ? D.AN.heya(edit, D.AN.d() === 4 ? annaiKado() : '') : ''; if (an) $('#rFoot').innerHTML = an;
    if (edit) pickLight = false;
    lightButton(); niwaButton();
    if (view === 'book') return stage();
    if (edit) tray();
    paper(); paint();
  }

  // ---- テーマ ----
  function prize(v) {
    const [id, k] = v.split(':'), n = +k, S = D.S(), t = THEMES.find(x => x.id === id), p = t && t.prizes.find(x => x[0] === n);
    if (!t || !p || !reached(t, n, count) || taken(S, id).includes(n)) return;
    if (!S.theme || typeof S.theme !== 'object' || Array.isArray(S.theme)) S.theme = {};
    S.theme[id] = [...taken(S, id), n]; S.coins += p[1]; D.save(); D.sfx('win');
    D.toast(`${p[1].toLocaleString()}コイン もらったよ！`); book.refresh(id); head();
  }
  // かけら こうかん。押した ときに もう一度 ぜんぶ 確かめる（二重に へらない・もらわない）
  function swap(id) {
    const g = D.S().gacha, i = ITEMS.get(id); if (!book.settled() || !g || !i || !THEMES.some(t => t.list.includes(id))) return;
    let c = null; if (i.a2) for (const k of D.C.values()) if (k.a2 === i.a2) c = k.id;
    if (canSwap({ r: i.r, c }, { count: count(id), own: ownedCountries(D.S()), kakera: g.kakera || 0 }) !== 'ok') return;
    g.kakera -= PRICE[i.r]; (g.items || (g.items = {}))[id] = 1;
    D.save(); D.sfx('win'); book.swapped(id); head();
  }
  // へや（にわ）を 入れかえる。前の ものは S.room.back（S.garden.back）に のこす（ed = その あと 自分で なおした）
  const PARTS = ['wall', 'floor', 'house', 'off'], parts = (a, b) => { for (const k of PARTS) if (b[k]) a[k] = b[k]; return a; };
  const free = g => id => count(id) - used(g ? D.S().room : D.S().garden, id); // もう片方に ある ものは つかわない
  const edited = () => { const r = store(); if (r.back) r.back.ed = 1; };
  function dress(id) {
    const t = THEMES.find(x => x.id === id), g = t.garden; if (g) moveTo(t.niwa); const r = g ? D.S().garden : D.S().room, m = g ? gardenMeta : roomMeta, map = g ? GARDEN_G : ROOM_G;
    if (!r.back || r.back.ed) r.back = parts({ list: r.list }, r);
    r.list = arrange(t, free(g), m, (p, m, l) => canPut(p, m, l, map), (id, n, f, m, l) => spots(id, n, f, m, l, map));
    for (const k of PARTS) if (t[k] && count(t[k]) > 0) r[k] = t[k];
    delete r.off; // 外の ものは ぜんぶ 出す
    D.save(); setView(g ? 'garden' : 'room'); if (g) scene(); D.sfx('win'); update();
  }
  // はじめての 案内：もらった 8こを、さわった じゅんに 1つずつ おいて いく（おいた ものは すぐ 保存する）
  const heyaNo = () => THEMES.find(x => x.id === HEYA), oita = id => { const r = D.S().room; return r.wall === id || r.floor === id || r.list.some(p => p.id === id); };
  const annaiKado = () => `<div class="akado">${heyaNo().list.map(id => `<button type="button" data-do="annaioku" data-kado="${id}"${oita(id) ? ' disabled' : ''} aria-label="${item(id).name}">${oita(id) ? '<i>✓</i>' : pic(id, 'ak')}</button>`).join('')}</div>`;
  function annaiOku(id) {
    const S = D.S(), t = heyaNo(), r = S.room; if (D.AN.d() !== 4 || !t.list.includes(id) || oita(id) || count(id) < 1) return;
    if (id === t.wall || id === t.floor) r[id === t.wall ? 'wall' : 'floor'] = id;
    else {
      const ato = new Set([...r.list.map(p => p.id), id]), l = arrange({ ...t, more: [] }, x => ato.has(x) ? free(false)(x) : 0, roomMeta, (p, m, l) => canPut(p, m, l, ROOM_G), (x, n, f, m, l) => spots(x, n, f, m, l, ROOM_G));
      r.list = [...l, ...r.list.filter(p => !l.some(q => q.id === p.id))];
    }
    const nokori = t.list.filter(x => !oita(x)).length; if (!nokori) D.AN.go(5);
    if (!nokori) {
      if (!S.theme || typeof S.theme !== 'object' || Array.isArray(S.theme)) S.theme = {};
      for (const [n, c] of t.prizes) if (reached(t, n, count) && !taken(S, HEYA).includes(n)) { S.theme[HEYA] = [...taken(S, HEYA), n]; S.coins += c; }
      annaiMate = true; setTimeout(() => { if (el.classList.contains('on')) D.celebrate('perfect', 'できた！<small>きみの おへや</small>'); }, 700); setTimeout(() => { annaiMate = false; if (el.classList.contains('on')) update(); }, 2900);
    }
    D.save(); D.sfx(nokori ? 'get' + (9 - nokori) : 'win'); update(); const p = r.list.find(p => p.id === id); if (p) pop(p);
  }
  function undress() {
    const r = store(), b = r.back; delete r.back; for (const k of PARTS) delete r[k];
    r.list = clean(b.list, meta, free(inGarden()), G()); parts(r, b);
    load(); D.save(); D.sfx('ok'); D.toast(inGarden() ? 'もとの にわに もどしたよ' : 'もとの へやに もどしたよ'); update();
  }
  function setView(v) { if (v === view) return; view = v; D.sfx('tap'); if (v === 'book') book.show(); else { book.clear(); scene(); } update(); }
  function scene() { stopDoor(); cat = 'item'; cur = null; el.classList.toggle('garden', inGarden()); hani(); $('#rSoto').innerHTML = ''; paper(); }
  function hani() { for (const s of ['#rSvg', '#rAir']) $(s).setAttribute('viewBox', view4().join(' ')); }

  // ---- えらぶ・置く ----
  function choose(p, placed) {
    // うごかす ときは、自分の 上に のせない（spots が 自分の 番号を のぞく）
    cur = p ? { p, placed, spots: spots(p.id, p.n, p.f, meta, L(), G()) } : null;
    paint(); tray(true);
  }
  function put(spot) {
    edited();
    const l = L(), k = l.findIndex(p => p.n === spot.n), q = { ...spot };
    if (!q.f) delete q.f;
    if (k >= 0) l[k] = q; else l.push(q);
    D.save(); D.sfx('ok');
    const again = k < 0; choose(again ? null : q, !again);
    pop(q);
  }
  function pop(p) { const i = drawList().findIndex(q => q.n === p.n), g = $('#rObjs').children[i]; if (g) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'g'); c.setAttribute('class', 'rpop'); c.append(...g.childNodes); g.append(c); } }
  function putAway() {
    edited();
    const l = L(), n = cur.p.n, kids = l.filter(p => p.at === 't' && p.on === n).length;
    store().list = l.filter(p => p.n !== n && !(p.at === 't' && p.on === n));
    D.save(); D.sfx('tap'); choose(null); if (kids) D.toast('うえの ものも しまったよ');
  }
  function turn() {
    const p = cur.p, m = meta(p.id), q = { ...p, f: p.f ? 0 : 1 };
    if (canPut(q, meta, L(), G())) return put(q);
    // その場で まわせない ときは、いちばん 近い 置ける 場所へ
    const a = at(p), s = near(spots(p.id, p.n, q.f, meta, L(), G()).filter(s => s.at === p.at), a, 60);
    if (s) put(s); else { D.sfx('ng'); D.toast('ここでは まわせないよ'); }
  }

  // ---- 指 ----
  function pt(e, dy = 0) { const m = $('#rSvg').getScreenCTM().inverse(); return [m.a * e.clientX + m.e, m.d * (e.clientY + dy) + m.f]; }
  // いちばん 近い 場所。机や たなの 上は、うしろの マスと まちがえやすいので えらばれやすく する
  function near(list, a, max) { let b = null, bd = max; for (const s of list) { const q = at(s), d0 = Math.hypot(q[0] - a[0], (q[1] - a[1]) * 1.25), d = s.at === 'f' ? d0 : d0 * .6 - 6; if (d < bd) { bd = d; b = s; } } return b; }
  // そこに ある もの（重なって いたら、まん中に 近い もの。もう えらんで いる ものは あとまわし）
  function find(a) {
    let best = null, bs = 1.15;
    for (const p of drawList()) {
      const c = at(p), { bx } = fig(p), hw = Math.max((bx[2] - bx[0]) / 2, 14), hh = Math.max((bx[3] - bx[1]) / 2, 14), rug = has(meta(p.id), 'r');
      const d = Math.max(Math.abs(a[0] - c[0] - (bx[0] + bx[2]) / 2) / hw, Math.abs(a[1] - c[1] - (bx[1] + bx[3]) / 2) / hh) + (rug ? .5 : 0) + (cur && cur.placed && cur.p.n === p.n ? .3 : 0);
      if (d <= bs) { bs = d; best = p; }
    }
    return best;
  }
  function ghost(e) {
    const a = pt(e, -LIFT), box = $('#rFoot').getBoundingClientRect(), out = e.clientY > box.top + 24;
    const s = out ? null : near(cur.spots, a, 62), key = s ? JSON.stringify(s) : '';
    const p = s || { ...cur.p, at: 'x' }, c = s ? at(s) : a;
    if (key !== drag.key || !drag.drawn) { $('#rGhost').innerHTML = `${s ? `<g>${glow(s, c, meta(s.id), foot(meta(s.id), s.f), G())}</g>` : ''}<g id="rGm">${fig(p).s}</g>`; drag.key = key; drag.drawn = true; if (s) D.sfx('tap'); }
    $('#rGm').setAttribute('transform', `translate(${c[0].toFixed(1)},${c[1].toFixed(1)})`);
    $('#rGhost').setAttribute('opacity', s ? 1 : .6);
    drag.spot = s; drag.out = out;
    $('#rFoot').classList.toggle('drop', !!(out && cur.placed));
  }
  function lift(e) {
    drag.on = true;
    if (drag.id) choose({ n: nextN(), id: drag.id, f: 0 }, false); else if (!cur || !cur.placed || cur.p.n !== drag.p.n) choose(drag.p, true);
    el.classList.add('drag'); ghost(e);
  }
  function endDrag() { drag = null; el.classList.remove('drag'); $('#rGhost').innerHTML = ''; $('#rFoot').classList.remove('drop'); }
  function down(e) {
    if (!edit || drag || (e.button != null && e.button > 0)) return;
    const c = e.target.closest('.rc'), room = e.target.closest('#rSvg');
    if (c && c.dataset.id && !c.disabled) drag = { id: c.dataset.id };
    else if (room) drag = { p: find(pt(e)), room: true };
    else return;
    Object.assign(drag, { pid: e.pointerId, x: e.clientX, y: e.clientY });
    // もちものは よこに うごかすと 一覧が うごく（touch-action: pan-x）。へやの ほうへ ひっぱると 持ちあがる
  }
  function move(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    if (!drag.on) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) < 9 || (drag.room && !drag.p)) return;
      if (drag.id && e.pointerType === 'mouse' ? false : drag.id && Math.abs(dx) > Math.abs(dy) * 1.5) return;
      lift(e);
    } else ghost(e);
    e.preventDefault();
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    const d = drag; endDrag();
    if (e.type === 'pointercancel') { if (d.on) choose(cur.placed ? cur.p : null, cur.placed); return; }
    if (d.on) {
      if (d.spot) return put(d.spot);
      if (d.out && cur.placed) return putAway();
      return choose(cur.placed ? cur.p : null, cur.placed);
    }
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return;
    // タップ
    if (d.id) { D.sfx('tap'); return cur && !cur.placed && cur.p.id === d.id ? choose(null) : choose({ n: nextN(), id: d.id, f: 0 }, false); }
    const a = pt(e), s = cur && near(cur.spots, a, cur.placed ? 26 : 60);
    if (s && !(cur.placed && d.p && d.p.n !== cur.p.n)) return put(s);
    if (d.p) { D.sfx('tap'); return choose(d.p, true); }
    choose(null);
  }
  // ボタン。ひっぱった すぐ あとの タップでは click が 来ない ことが あるので、指を はなした ときに うごかす
  const BTN = '[data-do],[data-niwa],[data-cat],[data-skin],[data-out],[data-view],[data-chip],[data-light-set],[data-btab],[data-prize],[data-set],[data-goset],[data-kou],[data-swap]';
  let press = null, pressedAt = null; // pressedAt = さいごに 指で おした ときと 場所。あとから 来る 同じ 場所の click は むしする
  function btnDown(e) { const b = e.target.closest(BTN); press = b && e.pointerType !== 'mouse' && !drag ? { b, id: e.pointerId, x: e.clientX, y: e.clientY } : null; }
  function btnUp(e) {
    const p = press; press = null;
    if (!p || p.id !== e.pointerId || e.type !== 'pointerup' || !p.b.isConnected || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14) return;
    pressedAt = { t: Date.now(), x: e.clientX, y: e.clientY }; act(p.b);
  }
  function click(e) { const b = e.target.closest(BTN); if (pressedAt && Date.now() - pressedAt.t < 600 && Math.hypot(e.clientX - pressedAt.x, e.clientY - pressedAt.y) < 24) return; const z = e.target.closest('[data-zk]'); if (z) { D.sfx('tap'); book.open(z.dataset.zk); } else if (b) act(b); else if (e.target.closest('#rSvg')) tapDoor(e); }
  function act(b) {
    if (b.dataset.lightSet) return setLight(b.dataset.lightSet);
    if (b.dataset.niwa) return goNiwa(b.dataset.niwa);
    if (b.dataset.view) return setView(b.dataset.view);
    if (b.dataset.chip) { D.sfx('tap'); return book.setChip(b.dataset.chip); }
    if (b.dataset.btab) { D.sfx('tap'); return book.setTab(b.dataset.btab); }
    if (b.dataset.prize) return prize(b.dataset.prize);
    if (b.dataset.set) { D.sfx('tap'); return book.askSet(b.dataset.set); }
    if (b.dataset.kou) { D.sfx('tap'); return book.koukan(b.dataset.kou); }
    if (b.dataset.swap) return swap(b.dataset.swap);
    if (b.dataset.goset) return dress(b.dataset.goset);
    if (b.dataset.skin) return reskin(b.dataset.skin);
    if (b.dataset.out) return flipSoto(b.dataset.out);
    if (b.dataset.cat) { cat = b.dataset.cat; cur = null; paint(); tray(); D.sfx('tap'); return; }
    switch (b.dataset.do) {
      case 'light': pickLight = !pickLight; D.sfx('tap'); lightButton(); break;
      case 'niwa': D.sfx('tap'); pickLight = false; lightButton(); erabu(true); break;
      case 'nclose': D.sfx('tap'); erabu(false); break;
      case 'undress': undress(); break;
      case 'keep': delete store().back; D.save(); D.sfx('ok'); update(); break;
      case 'edit': stopDoor(); edit = true; cur = null; D.sfx('tap'); update(); break;
      case 'done': edit = false; cur = null; D.sfx('win'); update(); if (D.AN.d() === 5) setTimeout(D.AN.owari, 900); break;
      case 'annaioku': annaiOku(b.dataset.kado); break;
      case 'annaiowari': D.AN.owari(); break;
      case 'ok': D.sfx('tap'); choose(null); break;
      case 'put': putAway(); break;
      case 'turn': turn(); break;
      case 'bclose': D.sfx('tap'); book.shut(); break;
    }
  }
  function build() {
    el.innerHTML = `<div class="phead" id="rHead"></div><div id="rSeg"></div><div id="rStage"><svg id="rSvg" viewBox="0 0 1 1">${DEFS}<defs id="rPat"></defs><g id="rShell"></g><g id="rSoto"></g><g id="rHouse"></g><g id="rBeam"></g><g id="rFloor"></g><g id="rObjs"></g><g id="rMae" pointer-events="none"></g><g id="rLight" pointer-events="none"></g><g id="rTop"></g><g id="rGhost"></g></svg><canvas id="rCar" aria-hidden="true"></canvas><svg id="rAir" viewBox="0 0 1 1" aria-hidden="true"></svg><div id="rKuni"></div><div id="rLamp"></div><div id="rNiwa"></div></div><div id="rFoot"></div><div id="rBook"></div><div id="rErabu"></div>`;
    kisha = initKisha($('#rCar'), () => stage());
    book = initBook(D, $('#rBook'), { items: ITEMS, count, pic });
    el.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('click', click);
    el.addEventListener('pointerdown', btnDown); addEventListener('pointerup', btnUp); addEventListener('pointercancel', btnUp);
    el.addEventListener('contextmenu', e => e.preventDefault());
    // 絵が 読みこめない ときは 仮の絵に かえる
    el.addEventListener('error', e => { const id = e.target.dataset && e.target.dataset.art; if (id && !broken.has(id)) { broken.add(id); book.redraw(id); if (!drag) { paper(); paint(); if (edit) tray(true); } } }, true);
  }
  function show() {
    if (!el.firstChild) build();
    load(); view = 'room'; book.clear(); edit = false; pickLight = false; broken.clear(); scene();
    el.classList.add('on'); update();
  }
  function close() { erabu(false); if (drag) endDrag(); stopDoor(); if (kisha) kisha.show(null); el.classList.remove('on'); if (el.firstChild) showtime(); }
  // 時計が すすんだら 光も かわる
  setInterval(() => { if (el.classList.contains('on') && view !== 'book' && !edit && light() !== lit) { stopDoor(); paint(); lightButton(); } }, 30000);
  return { show, close, isOpen: () => el.classList.contains('on') };
}
