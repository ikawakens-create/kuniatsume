// 中東の にわ「アラビアンナイトの さばく」。ひらいた 本の 上の 砂漠に、14の 国の 物が 出る。集めた 数で 夕方から 星の 夜に かわる（時計では かわらない）
// 絵の 作り方は data/arabian_art.py（items/arabian/ と arabian_basho.js）。物の 場所は きまって いるので、うごかせない（しまう・だす だけ）
import { HI, SORA } from './arabian_basho.js';
const V = 1; // items/arabian/ の 絵を かえたら ふやす
const f = v => Math.round(v * 10) / 10;
const pic = (href, x, y, w, h, a = '') => `<image href="items/${href}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${a}/>`;
const im = (n, x, y, w, a = '') => pic(`arabian/${n}.webp?v=${V}`, x, y, w, w * HI[n], a);
const men = (n, a = '') => pic(`arabian/${n}.webp?v=${V}`, 0, 0, 360, 740, a + ' preserveAspectRatio="none"'); // 画面 ぜんたいの 絵

// 国 → 景品。順番は 庭の外の 番号（themes.js の o）と 同じ
export const PALACE = 'house_23';
const ID = { sy: 'item_sy_2', ir: 'item_ir_2', ae: 'item_ae_4', jo: 'item_jo_2', tr: 'item_tr_4', sa: 'item_sa_4', om: 'item_om_2', kw: 'item_kw_2', lb: 'item_lb_2', ye: 'item_ye_2', qa: 'item_qa_2', bh: 'item_bh_2', il: 'item_il_2' };
const KEI = { iq: PALACE, ...ID }, KUNI = Object.keys(KEI);
export const ARABIAN_SOTO = Object.values(ID).map(id => [id]);
export const arabianNo = k => KEI[k];
export const arabianDe = id => KUNI.find(k => KEI[k] === id);
// じめんの 物 [まん中の x, 足もとの y, はば（14この とき）]。少ない うちは 大きく 見せる
const BA = { tr: [309, 366, 44], ae: [279, 403, 50], kw: [277, 460, 33], qa: [319, 428, 36], om: [304, 513, 50], lb: [46, 494, 74], ye: [56, 584, 66], jo: [114, 513, 88], sa: [244, 520, 68], bh: [143, 572, 62] };
const bai = (k, n) => { const t = n <= 2 ? 1.5 : n <= 4 ? 1.32 : n <= 7 ? 1.18 : n <= 10 ? 1.08 : 1; return k === 'tr' || k === 'kw' ? Math.min(t, 1.25) : t; };
// 旗の 場所 [物の はばの 何倍 右か, 足もとから]
const HATA = { tr: [-.05], kw: [-.95, -10], ae: [-.66, 3], qa: [.36, 3], om: [.44, 3], lb: [-.4, 3], ye: [.3, 3], jo: [.4, 3], sa: [-.72, 3], bh: [.4, 3] };
// ひとこと（国旗の カードに 出す）
export const HITOKOTO = {
  iq: 'アラビアンナイトの おはなしには、イラクの まち バグダッドが でて くるよ', sy: 'アラジンと まほうの ランプは、シリアの ひとが つたえた おはなし なんだって', ir: 'イランの じゅうたんは、ひとつずつ てで おって つくるよ', ae: 'ブルジュ・ハリファは、たかさが 828メートルも ある ビルだよ',
  jo: 'ペトラは、おおきな いわを ほって つくった まちだよ', tr: 'きのこの かたちの いわは、かぜと あめが つくったよ', sa: 'ラクダは、こぶに あぶらを ためて さばくを たびするよ', om: 'シンドバッドは、オマーンの みなとから たびに でたと いわれて いるよ',
  kw: 'まるい ところに、みずを ためて いるよ', lb: 'レバノンの こっきの まんなかに いる きだよ', ye: 'つちの れんがで つくった、とても たかい いえだよ', qa: 'オリックスは、カタールの くにの どうぶつだよ', bh: 'バーレーンの うみは、むかしから しんじゅで ゆうめいだよ', il: 'ヤツガシラは、イスラエルの くにの とりだよ',
};

// あつめた 数で: 4 花が さく、7 星の 夜、10 お城と 本の ふちが 光る、ぜんぶ 魔人が 星を まき、川が 空へ のぼる
const dan = (n, all) => n >= all ? 4 : n >= 10 ? 3 : n >= 7 ? 2 : n >= 4 ? 1 : 0;
// 空の 色: 「とけい」の ときは 集めた 数で きまる。あさ・ひる・ゆうは 明るい 庭。よるは、7こまで 夕やけを 少し 暗く するだけ
const sora = c => { const hiru = ['asa', 'hiru', 'yuu'].includes(c.hikari), d = dan(c.n, c.all); return { d, hiru, y: !hiru && d >= 2, s: c.hikari === 'yuu' ? 'sora' : hiru ? 'sorah' : d >= 3 ? 'sora10' : d === 2 ? 'sora7' : 'sora' }; };
export const arabianIro = c => SORA[sora(c).s];
const semai = () => typeof innerWidth === 'number' && innerWidth < 345;

const hikari = (id, l) => `<radialGradient id="${id}">${l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const DEFS = '<defs><filter id="nKg" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .87 0 0 0 0 .95 0 0 0 0 .97 0 0 0 1 0"/></filter>' + hikari('aTk', [[.4, '#ffe9b0', .6], [1, '#ffe9b0', 0]]) + hikari('aAk', [[0, '#fff1b0', .95], [.3, '#ffd670', .55], [1, '#ffc85a', 0]]) + hikari('aKh', [[0, '#5e3416', .5], [.55, '#5e3416', .36], [1, '#5e3416', 0]]) + hikari('aKy', [[0, '#231c4e', .55], [.55, '#231c4e', .4], [1, '#231c4e', 0]]) + '</defs>';
const maru = (x, y, r, a = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#aAk)"${a}/>`;
const hon = (d, y) => men(y ? 'hon7' : d >= 1 ? 'hon4' : 'hon0');

export function arabianShell(night, sky, n, all, c) {
  const { d, hiru, y, s } = sora(c), [ue, sita] = SORA[s], g = men(s), yoko = men(s + '_yoko');
  let o = DEFS + `<rect x="-1500" y="-1200" width="3360" height="1570" fill="${ue}"/><rect x="-1500" y="370" width="3360" height="1700" fill="${sita}"/>`;
  for (const x of [-2, 0, 2, 4]) o += `<g transform="translate(${x * 360},0) scale(-1,1)">${yoko}</g>`; // 広い 画面では 左右を 反対に して つなぐ
  for (const x of [-2, 2]) o += `<g transform="translate(${x * 360},0)">${yoko}</g>`;
  o += g + `<linearGradient id="aSt" x2="0" y2="1"><stop offset="0" stop-color="${sita}" stop-opacity="0"/><stop offset="1" stop-color="${sita}"/></linearGradient><rect x="-1500" y="690" width="3360" height="51" fill="url(#aSt)"/>` + (c.hikari === 'asa' ? '<rect x="-1500" y="-1200" width="3360" height="3300" fill="#ffb27a" opacity=".16"/>' : '');
  o += hiru && s === 'sorah' ? '<circle cx="44" cy="222" r="46" fill="url(#aTk)"/><circle cx="44" cy="222" r="20" fill="#fff3b8"/>' : '<circle cx="44" cy="222" r="50" fill="url(#aTk)"/><circle cx="44" cy="222" r="22" fill="#fdeeb8"/><circle cx="37" cy="217" r="4" fill="#f0d592"/><circle cx="50" cy="229" r="5" fill="#f0d592"/>';
  if (y && d >= 3) o += men('waku');
  o += hon(d, y);
  if (y && d >= 3) o += men('hoshi', ' class="arHoshi"') + men('kin') + (d === 4 ? men('kawa', ' class="arKawa"') : '');
  const m = c.deru && c.deru.dan;
  if (m != null && !hiru) o += `<g class="arKie" style="animation-delay:${-c.deru.ms}ms">${men(m >= 3 ? 'sora10' : m === 2 ? 'sora7' : 'sora')}${hon(m, m >= 2)}</g><rect class="arPika" style="animation-delay:${-c.deru.ms}ms" x="-1500" y="-1200" width="3360" height="3300" fill="#fff0b4"/>`;
  return o;
}

// ---- 物の 場所 ---- n = 集めた 数。もどり値 { x, b, w, h }
const oki = (k, n) => { const [x, b, w0] = BA[k], w = w0 * bai(k, n), migi = 327 + (b - 284) * .072; return { x: Math.min(Math.max(x, 16 + w / 2), k === 'ae' || k === 'kw' ? x : migi - w / 2), b, w, h: w * HI[k] }; };
const ran = d => { const s = semai() ? .39 : d === 4 ? .44 : d >= 2 ? .42 : .4; return { s, x: 56 - 147 * s, y: 402 - 715 * s, b: 402 + 100 * HI.lamp * .86 }; }; // ランプの 口は いつも (56, 402)
const JU = sy => sy ? [298, 230, 108] : [284, 221, 134], TORI = sy => sy ? [42, 250, 84] : [110, 222, 140]; // じゅうたん・鳥 [まん中の x, y, はば]
const oshiroW = n => n <= 4 ? 130 : 120;
// c = { n, all, aru(国), dete(国), kage, art(景品), flag(国), ie: null（お城）か 家の 絵, tento, hikari, deru: 新しく 出る もの }
export function arabianSoto(c) {
  const { d, y } = sora(c), n = c.n, de = k => c.aru(k) && c.dete(k), sy = de('sy'), A = [], FS = [], sora_ = [];
  // 景品の 絵は 512 四方の まん中に、長い ほうを 504 に して 入って いる
  const mono = (k, x, b, w, yo) => { const a = c.art(KEI[k]), h = w * HI[k], q = Math.max(w, h) * 512 / 504, cx = x - q / 2, cy = b - h / 2 - q / 2; return pic(yo ? `arabian/${KEI[k]}_y.webp?v=${V}` : `${KEI[k]}.webp?v=${a ? a[4] : 1}`, cx, cy, q, q); };
  const kage = (x, b, w) => (y && d >= 3 ? `<ellipse cx="${f(x)}" cy="${f(b - w * .06)}" rx="${f(w * .72)}" ry="${f(w * .24)}" fill="url(#aAk)" opacity=".85"/>` : '') + `<ellipse cx="${f(x + w * .05)}" cy="${b - 1}" rx="${f(w * .6)}" ry="${f(Math.max(5.5, w * .12))}" fill="url(#${y ? 'aKy' : 'aKh'})"/>`;
  const deru = k => { const i = c.deru ? c.deru.l.indexOf(k) : -1; return i < 0 ? null : c.deru.oso + i * c.deru.ma - c.deru.ms; };
  // 新しい 物は、金色に 光って 立ち上がる
  const g = (k, s, x, b, r, cls = 'arDeru') => { const t = deru(k); return `<g data-soto="${KEI[k]}">${t == null ? s : `<g class="${cls}" style="transform-origin:${f(x)}px ${f(b)}px;animation-delay:${Math.round(t)}ms">${s}</g><circle class="arFlash" style="transform-origin:${f(x)}px ${f(b - r * .5)}px;animation-delay:${Math.round(t)}ms" cx="${f(x)}" cy="${f(b - r * .5)}" r="${f(r)}" fill="url(#aAk)"/>`}</g>`; };
  const usu = (k, s) => `<g data-soto="${KEI[k]}" data-kage="1" filter="url(#nKg)" opacity=".45">${s}</g>`;
  const hata = (k, x, b, s = .9) => { const t = deru(k); FS.push(`<g transform="translate(${f(x)} ${f(b)}) scale(${s})"><g${t == null ? '' : ` class="arDeru" style="transform-origin:0 0;animation-delay:${Math.round(t + 350)}ms"`}><ellipse rx="4" ry="1.6" fill="#5a3416" opacity=".35"/><path d="M0 0V-24" stroke="#6a4028" stroke-width="2.4" stroke-linecap="round"/><rect x="1" y="-24" width="17" height="11.5" rx="1" fill="#fff" stroke="#4a2c18"/><image href="${c.flag(k)}" x="1.5" y="-23.5" width="16" height="10.5" preserveAspectRatio="none"/></g></g>`); };
  // 道の ランタン
  if (d >= 1) for (const [x, b] of [[157, 462], [214, 452]]) A.push([b, im('akari', x - 13, b - 35, 24) + maru(x - 4, b - 17, 26, ' opacity=".75"')]);
  // 家: テント → オアシスの おしろ（10こから 明かりが つく）。ほかの 家も えらべる
  if (c.ie) A.push([418, kage(182, 418, 96) + (c.tento ? im('te', 134, 418 - 96 * HI.te * .9, 96) : `<g transform="translate(182 392) scale(.62)">${c.ie}</g>`)]);
  else {
    const w = oshiroW(n), h = w * HI.iq, kin = y && d >= 3;
    if (kin) A.push([-1, `<ellipse cx="182" cy="${f(418 - h * .5)}" rx="${f(w * .92)}" ry="${f(h)}" fill="url(#aAk)" opacity=".95"/>`]);
    A.push([418, g('iq', kage(182, 418, w) + (kin ? im('oshiro', 182 - w / 2, 418 - h, w) + [[0, .2, .34], [-.27, .2, .2], [.27, .2, .2], [0, .78, .2], [-.3, .62, .14], [.3, .62, .14]].map(([p, q, r]) => maru(182 + w * p, 418 - h * q, w * r, ' opacity=".6"')).join('') : mono('iq', 182, 418, w)), 182, 418, 80)]);
    hata('iq', 181, 422 - h);
  }
  for (const k in BA) {
    if (!de(k) && !(c.kage && !c.aru(k))) continue;
    const { x, b, w, h } = oki(k, n), yo = y && ['jo', 'ye', 'tr'].includes(k);
    if (!c.aru(k)) { A.push([b, usu(k, mono(k, x, b, w))]); continue; }
    let s = k === 'om' ? `<ellipse cx="${f(x)}" cy="${b}" rx="${f(w * .46)}" ry="5" fill="#1d4a72" opacity=".4"/>` : k === 'bh' ? '' : kage(x, b, w);
    s += k === 'sa' && d >= 3 ? im('sa2', x - w / 2, b - w * HI.sa2, w) : mono(k, x, b, w, yo);
    if (k === 'om') s += `<ellipse cx="${f(x)}" cy="${b}" rx="${f(w * .42)}" ry="3" fill="${y ? '#3f78c8' : '#8fd8e4'}" opacity=".45"/>`;
    A.push([b, g(k, s, x, b, Math.max(34, w * .8))]); const [p, q] = HATA[k]; hata(k, x + w * p, k === 'tr' ? b - h + 3 : b + q);
  }
  // ランプと 魔人（来るまでは やしの木）
  const R = ran(d), t = deru('sy'), lamp = s => im('lamp', 53, R.b - 100 * HI.lamp, 100, s);
  if (sy) {
    const t2 = t == null ? '' : `class="arMajin" style="animation-delay:${Math.round(t + 500)}ms"`;
    A.push([0, `<g data-soto="${ID.sy}"><g ${t2}><g class="arIki">${im(d === 4 ? 'g2' : 'g', R.x, R.y, 864 * R.s)}</g></g></g>`]);
    A.push([R.b, g('sy', kage(114, R.b, 70) + lamp() + maru(56, 402, 20), 114, R.b, 60)]); hata('sy', 122, R.b + 5);
  } else {
    const us = c.kage && !c.aru('sy');
    for (const [x, b, w] of [[62, 352, 48], [96, 338, 38], ...(us ? [] : [[70, 440, 46]])]) A.push([b, kage(x, b, w * .7) + im('yashi', x - w / 2, b - w * 1.25, w)]);
    if (us) A.push([R.b, usu('sy', lamp())]);
  }
  let s = A.sort((a, b) => a[0] - b[0]).map(a => a[1]).join('');
  if (d >= 1 && y) for (const [x, b, r] of [[233, 505, 17], [208, 532, 17], [322, 534, 17], ...(de('jo') ? [[114, 505, 12]] : []), ...(de('ye') ? [[56, 556, 14]] : []), ...(de('tr') ? [[316, 350, 16]] : [])]) s += maru(x, b, r, ` opacity="${d >= 3 ? .7 : .5}"`);
  if (y && d >= 3) s += hotaru(c, n, sy, de);
  // 空の 物
  for (const [k, [x, b, w]] of [['ir', JU(sy)], ['il', TORI(sy)]]) {
    const h = w * HI[k]; if (!c.aru(k)) { if (c.kage) sora_.push(usu(k, mono(k, x, b + h / 2, w))); continue; }
    if (!c.dete(k)) continue;
    sora_.push(g(k, `<g class="arYura" style="transform-origin:${x}px ${b}px;animation-delay:${k === 'ir' ? 0 : -2}s">${mono(k, x, b + h / 2, w)}</g>`, x, b + h / 2, w * .6)); const F = k === 'ir' ? (sy ? [343, 262, .8] : [341, 259, .8]) : [22, 298, .9]; hata(k, ...F); sora_.push(FS.pop());
  }
  // 7こまでの「よる」は、少し 暗く するだけ
  return s + FS.join('') + sora_.join('') + (['yoru', 'oyasumi'].includes(c.hikari) && !y ? '<rect x="-1500" y="-1200" width="3360" height="3300" fill="#1c1c5a" opacity=".3" pointer-events="none"/>' : '');
}
// 光の つぶ（10こから）。物の 上には 出さない
function hotaru(c, n, sy, de) {
  let q = 7, s = ''; const r = () => (q = q * 16807 % 2147483647) / 2147483647, B = Object.keys(BA).filter(de).map(k => oki(k, n)), w = oshiroW(n), h = w * HI.iq;
  const pt = (x, y, z) => maru(x, y, z * 3.6) + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(z * .8)}" fill="#ffe28a"/>`;
  for (let i = 0, m = 0; i < 400 && m < 30; i++) { const x = 28 + r() * 304, y = 300 + r() * 300, z = .6 + r() * r() * 2.4; if (B.some(p => Math.abs(x - p.x) < p.w * .56 && y > p.b - p.h - 4 && y < p.b + 4) || Math.abs(x - 182) < w * .52 && y > 330 && y < 422 || sy && x < 215 && y < 460) continue; m++; s += pt(x, y, z); }
  if (!c.ie) for (let i = 0; i < 16; i++) { const t = Math.PI * (1 + i / 15), k = 1 + r() * .25; s += pt(182 + Math.cos(t) * w * .62 * k, 404 + Math.sin(t) * h * .98 * k, .7 + r() * 1.2); }
  return s;
}

// おした 所に いちばん 近い 物。1つ 1つ、直径 44 より 大きい まる
export function arabianTap([x, y], c) {
  const { d } = sora(c), n = c.n, de = k => c.aru(k) && c.dete(k), sy = de('sy'), R = ran(d), L = [], h = oshiroW(n) * HI.iq;
  const add = (o, u, v, rx, ry = rx) => L.push([Math.hypot((x - u) / Math.max(rx, 23), (y - v) / Math.max(ry, 23)), o]), mie = k => de(k) ? { kuni: k } : c.kage && !c.aru(k) ? { kage: k } : null;
  for (const k in BA) if (mie(k)) { const p = oki(k, n), v = p.b - Math.min(p.h / 2, 26 * bai(k, n)); add(mie(k), p.x, v, p.w * .55, Math.min(p.h * .55, 40)); if (de(k)) add(mie(k), p.x + p.w * HATA[k][0] + 8, (k === 'tr' ? p.b - p.h + 3 : p.b + HATA[k][1]) - 16, 23); }
  if (mie('sy')) { add(mie('sy'), 110, R.b - 28, 52, 34); if (sy) add(mie('sy'), R.x + 450 * R.s, R.y + 260 * R.s, 190 * R.s, 250 * R.s); }
  for (const [k, [u, v, w]] of [['ir', JU(sy)], ['il', TORI(sy)]]) if (mie(k)) add(mie(k), u, v, w * .5, w * HI[k] * .55);
  if (de('il')) add(mie('il'), 30, 282, 23); if (de('ir')) add(mie('ir'), 347, 246, 23);
  if (c.ie) add({ ie: 1 }, 182, 390, 50, 36); else { add({ ie: 1 }, 182, 418 - h * .42, 60, h * .55); add({ kuni: 'iq' }, 189, 404 - h, 23); }
  L.sort((a, b) => a[0] - b[0]); return L[0] && L[0][0] < 1 ? L[0][1] : null;
}
// おした ときの 動き。もどり値 = 国旗の カードを 出すまでの 時間（ミリびょう）
export function arabianUgoki(k, box, c) {
  const G = [...box.querySelectorAll(`[data-soto="${KEI[k]}"]`)]; if (!G.length) return 0;
  const once = (e, cls, ms) => { e.classList.remove(cls); void e.getBoundingClientRect(); e.classList.add(cls); setTimeout(() => e.classList.remove(cls), ms); };
  if (k === 'ir') { box.append(G[0]); once(G[0], 'arMawari', 1900); return 1750; }
  if (k !== 'sy') { for (const g of G) { const b = g.getBBox(); g.style.transformOrigin = `${f(b.x + b.width / 2)}px ${f(b.y + b.height)}px`; once(g, 'arPyon', 600); } return 420; }
  // 魔人が わらって、両手から 星を まく
  const { d } = sora(c), R = ran(d), e = document.createElementNS('http://www.w3.org/2000/svg', 'g'); let s = d === 4 ? '' : `<g class="arWarai">${im('g2', R.x, R.y, 864 * R.s)}</g>`;
  for (let i = 0; i < 26; i++) { const m = i % 2, a = (m ? -.2 : Math.PI + .2) + (i / 26 - .5) * 2.6, l = 44 + i * 37 % 76; s += `<path class="arMaku" style="--x:${f(Math.cos(a) * l)}px;--y:${f(Math.sin(a) * l + 26)}px;animation-delay:${i * 28}ms" transform="translate(${f(R.x + (m ? 590 : 262) * R.s)} ${f(R.y + 150 * R.s)})" d="M0-11L2.6-2.6L11 0L2.6 2.6L0 11L-2.6 2.6L-11 0L-2.6-2.6Z" fill="${['#ffe27a', '#fff6c8', '#ffc95a'][i % 3]}"/>`; }
  once(G[0], 'arNobi', 1300); e.setAttribute('pointer-events', 'none'); e.innerHTML = s; box.append(e); setTimeout(() => e.remove(), 2000); return 1500;
}
