// 「にんじゃやしき」の 仮の絵。足もとの まん中が 0,0。本物の 絵が ぜんぶ 入ったら、この ファイルは けす
// ひるの すがた（ふつうの 道具）と よるの すがた（にんじゃの 道具）が ある。card = カードの 中では、いつも よるの すがた
import { BUST } from './scene.js';
const LN = '#4a2f20', W0 = '#c08a5a', W1 = '#94603a', W2 = '#6f4428', W3 = '#4f2f1c', PL = '#f4e6c8', PS = '#dfc99f', IN = '#2f4a86', ID = '#1f3264', IL = '#5674b8', SH = '#d9482f', SD = '#a83222', G0 = '#fff0a8', G1 = '#ffd24a', G2 = '#e8a020', G3 = '#a86a12';
const f1 = v => Math.round(v * 10) / 10;
const el = (x, y, rx, ry, f, e = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
const pa = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const li = (d, c, w = 1.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sh = (rx, y = 2) => el(0, y, rx, f1(rx * .46), '#2a1438', 'opacity=".2"');
const O = `stroke="${LN}" stroke-width="1.100" stroke-linejoin="round"`;
const X = (i, j, z = 0) => [f1((i - j) * 28), f1((i + j) * 14 - z)], I = (...p) => X(...p).join(' ');
const poly = (l, f, e = O) => pa('M' + l.map(p => I(...p)).join('L') + 'z', f, e);
const block = (i0, j0, i1, j1, z0, z1, a, b, c, e = O) => poly([[i0, j1, z0], [i1, j1, z0], [i1, j1, z1], [i0, j1, z1]], b, e) + poly([[i1, j1, z0], [i1, j0, z0], [i1, j0, z1], [i1, j1, z1]], c, e) + poly([[i0, j0, z1], [i1, j0, z1], [i1, j1, z1], [i0, j1, z1]], a, e);
const onI = (p, s) => `<g transform="matrix(.894,.447,0,1,${X(...p)})">${s}</g>`; // 前の 面（i と 高さ）に はる
const gl = (x, y, rx, ry, o = 1, id = 'rGh') => el(x, y, rx, ry, `url(#${id})`, `opacity="${o}"`);
// かどの まるい しゅりけん（おもちゃ）
export const star4 = (r, c = '#7d8794', e = '#4a5160') => `<path d="M0-${r}Q${f1(r * .22)}-${f1(r * .22)} ${r} 0Q${f1(r * .22)} ${f1(r * .22)} 0 ${r}Q-${f1(r * .22)} ${f1(r * .22)}-${r} 0Q-${f1(r * .22)}-${f1(r * .22)} 0-${r}z" fill="${c}" stroke="${e}" stroke-width="${f1(r * .3)}" stroke-linejoin="round"/><circle r="${f1(r * .2)}" fill="#fff"/>`;
let card = false;
const day = s => card ? '' : `<g class="rDay">${s}</g>`, night = s => card ? s : `<g class="rNight">${s}</g>`;

// ---- からくり かいてんとびら（3x1）。まん中の じくで くるっと 回る。t = 回した かくど ----
export const SHUT = 8, OPEN = 52; // とびらの かくど（ひる、よる）
const PW = 1.12, PH = 100, FT = 122, AX = -.4, F = -.3; // とびらの はばの 半分・高さ、わくの 高さ、じくの 場所、わくの 前
const leaf = (t, gold) => { // とびらの 板
  const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), h = PW - .03, th = .045, q = (u, v, z) => [u * c - v * s, AX + u * s + v * c, z];
  // u = 板の 上の 場所、v = 前（+）と うしろ（-）。gold = 金色の うらが 見える 向き、e1 = こちらを 向いて いる はし
  const v = gold ? -th : th, e1 = c + s > 0 ? h : -h, on = (u, z) => I(...q(u, v, z)), face = (l, f, e = O) => pa('M' + l.map(p => on(...p)).join('L') + 'z', f, e), rect = (a, b, z0, z1, f, e) => face([[a, z0], [b, z0], [b, z1], [a, z1]], f, e), line = (l, k, w) => li('M' + l.map(p => on(...p)).join('L'), k, w);
  const top = pa('M' + [[-h, -th], [h, -th], [h, th], [-h, th]].map(([a, b]) => I(...q(a, b, PH - 4))).join('L') + 'z', W0, O), edge = pa('M' + [[e1, -th, 1], [e1, th, 1], [e1, th, PH - 4], [e1, -th, PH - 4]].map(p => I(...q(...p))).join('L') + 'z', W2, O);
  if (gold) { // うらは 金色。まん中に しゅりけんの かざり
    const m = X(...q(0, v, 58)), ux = X(...q(1, v, 58)), k = [(ux[0] - m[0]), (ux[1] - m[1])];
    return top + rect(-h, h, 1, PH - 4, G2) + rect(-h + .12, h - .12, 7, PH - 7, G1, `stroke="${G3}" stroke-width=".8"`) + `<g transform="matrix(${f1(k[0]) / 34},${f1(k[1]) / 34},0,1,${m})"><circle r="22" fill="${SH}" stroke="${SD}" stroke-width="1.500"/><g transform="rotate(20)">${star4(16, G0, G3)}</g></g>` + edge;
  }
  // おもては しっくいの かべ。ふつうの 家の かけじく（月と まつ）
  return top + rect(-h, h, 1, PH - 4, PL) + rect(-h, h, 1, 27, W1) + [-.8, -.4, 0, .4, .8].map(u => line([[u, 2], [u, 26]], W2, 1)).join('') + rect(-h, h, 26, 30, W0) + rect(-.36, .36, 35, 92, IN, `stroke="${ID}" stroke-width="1"`) + rect(-.27, .27, 42, 85, '#fffaf0', '') + line([[-.42, 35], [.42, 35]], W3, 3) + line([[-.42, 92], [.42, 92]], W3, 2.400) +
    (([x, y]) => el(x, y, 4.500, 5, '#ffcf5a'))(X(...q(.08, v, 73))) + line([[-.2, 46], [-.08, 54], [-.14, 62], [.02, 66]], W2, 2) + [[-.16, 63], [.04, 67], [-.02, 55]].map(([a, b]) => (([x, y]) => el(x, y, 5.500, 2.600, '#4f8a5c'))(X(...q(a, v, b)))).join('') + edge;
};
const crystalPile = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})">` + [[-9, 0, 6, 26, -14], [9, 1, 6, 24, 14], [0, 2, 8, 42, 0]].map(([a, b, w, h, r]) => `<g transform="translate(${a},${b}) rotate(${r})"><path d="M${-w} 0V${-h + 9}L0 ${-h}L${w} ${-h + 9}V0L0 4z" fill="#8fe4ff" stroke="#2f86b8" stroke-width="1.200" stroke-linejoin="round"/><path d="M${-w} 0V${-h + 9}L0 ${-h}V4z" fill="#e6fbff"/><path d="M0 ${-h}V4" stroke="#fff" stroke-width="1"/></g>`).join('') + '</g>';
const chest = (x, y) => `<g transform="translate(${x},${y})">` + pa('M-10-10L0-5V6L-10 1z', SH, O) + pa('M10-10L0-5V6L10 1z', SD, O) + pa('M-10-10L0-15L10-10L0-5z', G3, O) + [[-4, -11], [3, -11], [0, -9], [-1, -13], [5, -10]].map(([a, b]) => el(a, b, 3.600, 2.200, G1, `stroke="${G3}" stroke-width=".7"`)).join('') + pa('M-10-10L0-15L6-26L-5-21z', '#c23a26', O) + li('M-5-7.500V3.500M5-7.500V3.500', G1, 1.600) + '</g>';
const secret = () => `<linearGradient id="rZg" x2="0" y2="1"><stop offset="0" stop-color="#ffb52e"/><stop offset=".55" stop-color="#ffe07a"/><stop offset="1" stop-color="#fff6c8"/></linearGradient>` +
  poly([[-3.200, -1.700, 0], [1.500, -1.700, 0], [1.500, -1.700, 160], [-3.200, -1.700, 160]], 'url(#rZg)', '') + [-2.500, -1.900, -1.300, -.7, -.1].map(i => li(`M${I(i, -1.700, 0)}V${X(i, -1.700, 130)[1]}`, '#f0a52a', 1.600)).join('') + li(`M${I(-3, -1.700, 62)}L${I(.6, -1.700, 62)}`, '#f0a52a', 2) +
  poly([[-3.200, -1.700], [1.500, -1.700], [1.500, -.3], [-3.200, -.3]], '#ffd766', `stroke="${G2}" stroke-width="1"`) + [-1.200, -.7].map(j => li(`M${I(-3.200, j)}L${I(1.500, j)}`, '#efb030', 1)).join('') +
  gl(-8, -46, 40, 48, .9) + block(-1.560, -1.280, -.98, -.7, 0, 8, '#e2553a', SH, SD) + crystalPile(-7, -40, .86) + chest(30, -8) + [[17, -3], [22, 3], [37, 4], [-16, -21], [5, -20]].map(([x, y]) => el(x, y, 3.200, 1.900, G1, `stroke="${G3}" stroke-width=".7"`)).join('');
let clips = 0; // 切りぬきの 名前が 重ならない ように する 番号
const door = t => {
  const hole = `M${I(-PW, F, 0)}L${I(PW, F, 0)}L${I(PW, F, PH)}L${I(-PW, F, PH)}z`, id = 'rZ' + clips++ % 200 + '_', gold = t => Math.sin((t - 45) * Math.PI / 180) > 0;
  const wall = (i0, i1, z0, z1, c = PL) => poly([[i0, F, z0], [i1, F, z0], [i1, F, z1], [i0, F, z1]], c), jamb = poly([[-PW, F, 0], [-PW, -.5, 0], [-PW, -.5, PH], [-PW, F, PH]], W2);
  const post = i => block(i - .09, -.5, i + .09, F + .05, 0, FT, W0, W1, W2);
  // わくの むこう側（ひみつの へや）→ とびらの おくの 半分 → わく → とびらの 手前の 半分
  const inner = t => `<clipPath id="${id}h"><path d="${hole}"/></clipPath><g clip-path="url(#${id}h)">${secret()}${jamb}${leaf(t, gold(t))}</g>`;
  const front = t => { // わくより 手前へ 出た ところだけ、わくの 上に 描く
    const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), h = PW - .02, near = .17 / Math.abs(s); if (near >= h) return '';
    const k = Math.sign(s), a = near * k, b = h * k, q = (u, v, z) => I(u * c - v * .05 * s, AX + u * s + v * .05 * c, z), side = l => `<path d="M${l.map(p => q(...p)).join('L')}z"/>`, T = PH - 3;
    return `<clipPath id="${id}f">${side([[a, 1, -1], [b, 1, -1], [b, 1, T], [a, 1, T]]) + side([[a, -1, -1], [b, -1, -1], [b, -1, T], [a, -1, T]]) + side([[b, -1, -1], [b, 1, -1], [b, 1, T], [b, -1, T]]) + side([[a, -1, T], [b, -1, T], [b, 1, T], [a, 1, T]])}</clipPath><g clip-path="url(#${id}f)">${leaf(t, gold(t))}</g>`; };
  const frame = block(-1.500, -.5, -PW, F, 0, FT, PL, PL, PS) + block(PW, -.5, 1.500, F, 0, FT, PL, PL, PS) + [[-1.500, -PW], [PW, 1.500]].map(([a, b]) => wall(a, b, 0, 27, W1) + wall(a, b, 26, 30, W0)).join('') + block(-1.500, -.5, 1.500, F + .03, PH, FT, W0, PL, W2) + block(-1.560, -.5, 1.560, F + .08, FT - 8, FT, W0, W1, W2) + block(-1.500, -.5, 1.500, F + .06, PH - 2, PH + 6, W0, W1, W2) + [-1.450, -PW - .06, PW + .06, 1.450].map(post).join('') + block(-1.560, -.5, 1.560, F + .08, FT - 8, FT, W0, W1, W2);
  return poly([[-1.500, -.5], [1.560, -.5], [1.560, -.1], [-1.500, -.1]], '#2a1438', 'opacity=".18"') + (t == null ? day(inner(SHUT)) + night(inner(OPEN)) + frame + night(front(OPEN)) + night(gl(-6, -48, 34, 52, .28)) : inner(t) + frame + front(t));
};

// ---- ひかる まきもの：黒い うるしの かざり台に かけて ある。中は 世界の 地図と 宝の 道 ----
const LAND = 'M-17-6q3-6 9-5q5 1 3 4q-3 2-4 5q0 5-3 8q-3-1-2-5q-4-3-3-7zM-1-9q4-3 7-1l-2 4q5 1 4 6q-1 5-4 6q-2-3-2-6q-4-1-5-4zM8-10q6-2 10 1q1 4-3 5q-1 3-4 2q-4-2-3-8zM13 5q4-1 5 1q0 3-4 3z';
const scroll = () => {
  const roll = (x, a) => pa(`M${x - 4}-73V${-31}Q${x}-28 ${x + 4}-31V-73Q${x}-76 ${x - 4}-73z`, '#e9d3a2', O) + pa(`M${x - 4}-68V-64Q${x}-61 ${x + 4}-64V-68Q${x}-65 ${x - 4}-68zM${x - 4}-40V-36Q${x}-33 ${x + 4}-36V-40Q${x}-37 ${x - 4}-40z`, SH) + [-75, -29].map(y => pa(`M${x - 2} ${y}v${a * (y < -50 ? -5 : 5)}h4v${a * (y < -50 ? 5 : -5)}z`, G2, O)).join('');
  return sh(20) + block(-.34, -.34, .34, .34, 0, 5, W2, W3, '#3a2013') + block(-.26, -.26, .26, .26, 5, 13, '#e2553a', SH, SD) + `<g transform="translate(0,12) scale(.9)">` + li('M0-24V-74', '#2f2226', 6) + li('M-25-27Q-14-20 0-24Q14-20 25-27M-25-74Q-12-79 0-76Q12-79 25-74', '#2f2226', 4) + li('M-1.500-24V-70', '#6b545c', 1.200) +
    pa('M-22-72Q-11-66 0-70T22-72V-32Q11-38 0-34T-22-32z', '#fff6da', O) + pa('M-22-72Q-11-66 0-70T22-72V-69Q11-65 0-67T-22-69zM-22-35Q-11-31 0-37T22-35V-32Q11-38 0-34T-22-32z', IN) + `<g transform="translate(0,-52)">${pa(LAND, '#7fb98a', 'stroke="#4f8a5c" stroke-width=".8"')}<path d="M-13 4Q-6-9 2 1T14-4" fill="none" stroke="${SH}" stroke-width="1.500" stroke-dasharray="2.500 2"/>${li('M12-7l4 5M16-7l-4 5', SH, 1.800)}</g>` + night(`<g transform="translate(0,-52)">${pa(LAND, G1, `stroke="${G2}" stroke-width=".8"`)}<path d="M-13 4Q-6-9 2 1T14-4" fill="none" stroke="${SH}" stroke-width="1.500" stroke-dasharray="2.500 2"/>${li('M12-7l4 5M16-7l-4 5', SH, 1.800)}</g>`) + roll(-23, 1) + roll(23, 1) + '</g>' + el(0, -13.500, 4.500, 2, G1, O);
};
// ---- おおきな ガマガエル（2x2）。ひるは ねむって いて、よるに 目を あける ----
const toad = () => {
  const B = '#7fae58', D = '#5b8a42', L = '#a9cf78', U = '#f3ebc0', OT = 'stroke="#33502a" stroke-width="1.300" stroke-linejoin="round"', wart = [[-29, -27, 3], [31, -25, 3.400], [36, -14, 2.400], [-36, -15, 2.600], [22, -51, 2.200], [-5, -56, 2], [8, -57, 1.600]];
  const eye = x => el(x, -57, 11.500, 11, B, OT), lid = x => li(`M${x - 6.500}-56q6.500 5.500 13 0`, '#33502a', 2), open = x => el(x, -57.500, 8, 8, '#ffd84a', `stroke="#33502a" stroke-width="1.200"`) + el(x - .5, -57, 4.600, 5.200, '#2a1c14') + el(x - 2.300, -59.500, 1.700, 1.700, '#fff') + el(x + 1.700, -55, .9, .9, '#fff');
  const foot = (x, k) => `<g transform="translate(${x},8) scale(${k},1)">${pa('M-13 3Q-17-3-9-5Q0-9 9-5Q15-1 11 4Q7 7 4 4Q0 8-4 4Q-9 8-13 3z', L, OT)}</g>`;
  return '<g transform="scale(.92)">' + el(3, 6, 52, 23, '#2a1438', 'opacity=".2"') + pa('M-27-10Q-48-16-50 0Q-50 11-34 11Q-22 10-20 0z', D, OT) + pa('M27-10Q48-16 50 0Q50 11 34 11Q22 10 20 0z', D, OT) + pa('M0-54Q30-55 38-29Q45-4 28 7Q0 16-28 7Q-45-4-38-29Q-30-55 0-54z', B, OT) + pa('M0-26Q21-26 24-8Q24 6 14 9Q0 13-14 9Q-24 6-24-8Q-21-26 0-26z', U) + li('M-15-8Q0-3 15-8M-14 0Q0 5 14 0', '#d9cc92', 1.200) + eye(-19) + eye(19) + wart.map(([x, y, r]) => el(x, y, r, r * .8, L)).join('') +
    li('M-25-36Q-13-29 0-32Q13-29 25-36', '#33502a', 2) + el(-3, -41, 1, .8, '#33502a') + el(3, -41, 1, .8, '#33502a') + el(-26, -40, 4.500, 2.800, '#f4a08a', 'opacity=".75"') + el(26, -40, 4.500, 2.800, '#f4a08a', 'opacity=".75"') + day(lid(-19) + lid(19)) + night(open(-19) + open(19)) +
    // 首に まいた あい色の ふろしき
    pa('M-34-27Q0-15 34-27L36-20Q0-6-36-20z', IN, `stroke="${ID}" stroke-width="1.200"`) + [-24, -12, 12, 24].map(x => el(x, -18.500 + Math.abs(x) * -.12, 1.500, 1.300, '#fff')).join('') + pa('M-1-14L-12-5L-6 1L1-10L9 2L14-5L4-14z', IL, `stroke="${ID}" stroke-width="1.100" stroke-linejoin="round"`) + el(1, -14, 4, 3.600, IN, `stroke="${ID}" stroke-width="1"`) + foot(-22, 1) + foot(22, -1) + '</g>';
};
// ---- てんじょうの なわばしご。ひるは まるめて あって、よるに おりて くる ----
const ladder = () => {
  const R = '#c9a063', RD = '#8a6432', H = 112, y0 = 26, w = 9.500;
  const q = .44, lip = block(-q, -q, q, q, -18, -13, W0, W1, W2) + poly([[-q + .1, -q + .1, -13], [q - .1, -q + .1, -13], [q - .1, q - .1, -13], [-q + .1, q - .1, -13]], '#c98f5e', `stroke="${W2}" stroke-width=".9"`), hole = poly([[-q + .1, -q + .1, -13], [q - .1, -q + .1, -13], [q - .1, q - .1, -13], [-q + .1, q - .1, -13]], '#24140d') + poly([[-q, -q, -13], [q, -q, -13], [q, -q - .1, 1], [-q, -q - .1, 1]], '#c98f5e'), rope = x => li(`M${x} ${y0}V${H + 14}`, RD, 3.400) + li(`M${x} ${y0}V${H + 14}`, R, 2);
  const rungs = Array.from({ length: 7 }, (_, k) => { const y = y0 + 10 + k * 13.500; return pa(`M${-w - 4} ${y - 2}h${2 * w + 8}a2 2 0 0 1 0 4.500h${-2 * w - 8}a2 2 0 0 1 0-4.500z`, k % 2 ? W0 : '#cf9a68', O) + [-w, w].map(x => li(`M${x - 2} ${y - 2.500}l4 5M${x + 2} ${y - 2.500}l-4 5`, R, 1.500)).join(''); }).join('');
  return li('M-18 0V16M18 0V16', W3, 1.800) + lip + night(hole + li(`M${-w} 11V${y0}M${w} 11V${y0}`, R, 2) + rope(-w) + rope(w) + rungs + el(-w, H + 15, 2.600, 3.400, SH, O) + el(w, H + 15, 2.600, 3.400, SH, O)) + day(li('M-11 26V34M11 26V34', R, 2.400) + pa('M-15 34h30a7 7 0 0 1 0 14h-30a7 7 0 0 1 0-14z', R, O) + [-9, 0, 9].map(x => li(`M${x - 2} 34.500q4 6.500 0 13`, RD, 1.300)).join('') + el(15, 41, 5, 7, '#cf9a68', O) + el(15, 41, 2.200, 3.200, W1) + li('M-5 34q3 7 0 14M5 34q-3 7 0 14', SH, 2)) + '';
};
// ---- にんじゃの どうぐだな（2x1・上に 物を のせられる）。ひるは ふつうの たんす、よるは 前が くるっと 回って 道具が 出る ----
const TZ = 52;
const rack = () => {
  const F0 = .36, face = (a, b, z0, z1, c, e = O) => poly([[a, F0, z0], [b, F0, z0], [b, F0, z1], [a, F0, z1]], c, e), pull = (i, z) => onI([i, F0, z], pa('M-4-2h8q0 5-4 5t-4-5z', '#2f2a30') + el(0, -2, 5, 1.500, '#4a4450'));
  const plain = [[-.86, 0], [0, .86]].map(([a, b]) => [[7, 20], [22, 34], [36, 46]].map(([z0, z1]) => face(a + .04, b - .04, z0, z1, W0) + pull((a + b) / 2, (z0 + z1) / 2 + 1)).join('')).join('');
  const tools = face(-.84, .84, 20, 47, ID) + onI([-.56, F0, 35], `<g transform="rotate(15)">${star4(8)}</g>`) + onI([-.12, F0, 39], `<g transform="rotate(-10)">${star4(5.500)}</g>`) + onI([-.14, F0, 26], `<g transform="rotate(30)">${star4(4.500, '#9aa4b2')}</g>`) +
    onI([.2, F0, 34], `<g fill="none" stroke-width="2"><ellipse cy="4" rx="7" ry="6" stroke="#d9b26a"/><ellipse cy="4" rx="3.600" ry="3" stroke="#b98d48"/></g>` + li('M5-1Q9-6 5-9Q0-12-3-7', '#d3dae2', 2.400)) + onI([.62, F0, 24], [[-6, 0, SH], [0, 0, G1], [6, 0, '#6fb58a'], [-3, -6, IL], [3, -6, SH]].map(([x, y, c]) => el(x, y, 3.600, 3.600, c, `stroke="${LN}" stroke-width=".7"`)).join('')) +
    // かくし引き出し（まきものが 入って いる）
    face(0, .84, 6, 18, W0) + pull(.42, 13) + block(-.8, F0, -.06, F0 + .3, 6, 17, G1, W0, W2) + (([x, y]) => el(x, y, 9, 3.600, '#fff6da', O) + el(x, y, 2.500, 3.600, SH))(X(-.43, F0 + .14, 19));
  return poly([[-1, -.4], [1.040, -.4], [1.040, .56], [-1, .56]], '#2a1438', 'opacity=".16"') + block(-.92, -.36, .92, F0, 0, 48, W0, W1, W2) + day(plain) + night(tools) + block(-1, -.42, 1, .44, 48, TZ, '#a8703f', W2, W3) + [[-.96, .42], [.96, .42], [.96, -.38]].map(([i, j]) => { const [x, y] = X(i, j, 50); return el(x, y, 2, 2, '#2f2a30'); }).join('');
};
// ---- からくり あんどん。紙に にんじゃの かげが うつる ----
const andon = () => {
  const post = [[-.3, -.3], [-.3, .3], [.3, -.3], [.3, .3]], p = ([i, j]) => { const [x, y] = X(i, j); return li(`M${x} ${y - 2}V${y - 62}`, '#2f2226', 3); }, side = c => poly([[-.27, .27, 18], [.27, .27, 18], [.27, .27, 58], [-.27, .27, 58]], c[0]) + poly([[.27, .27, 18], [.27, -.27, 18], [.27, -.27, 58], [.27, .27, 58]], c[1]);
  const kage = `<g transform="translate(0,15) scale(.5,.86)" fill="#3a2530">${BUST}</g>`;
  return '<g transform="scale(.8)">' + sh(16) + block(-.36, -.36, .36, .36, 0, 5, '#4a363c', '#2f2226', '#22181c') + p(post[0]) + side(['#fff6e0', '#f0dfba']) + night(side(['#fff0b0', '#ffd069'])) + onI([0, .27, 38], `<g opacity=".25">${card ? '' : kage}</g>` + night(kage)) + `<g transform="matrix(.894,-.447,0,1,${X(.27, 0, 38)})">${`<g transform="rotate(12)" opacity=".8">${star4(5, '#a8705a', '#8a5444')}</g>`}</g>` + post.slice(1).map(p).join('') + block(-.36, -.36, .36, .36, 58, 62, '#4a363c', '#2f2226', '#22181c') + li('M-9-68Q0-80 9-68', '#2f2226', 2.200) + '</g>';
};
// ---- しゅりけんの まと（右の かべの 向き） ----
const target = () => `<g transform="skewY(26.6) scale(.78,.94)">${li('M0-28V-19', '#8a6432', 1.800) + el(1.200, 1.200, 19, 19, '#8a6432') + el(0, 0, 19, 19, '#e2bd78', O) + el(0, 0, 14.500, 14.500, '#fffaf0', `stroke="${SD}" stroke-width=".8"`) + el(0, 0, 10, 10, SH) + el(0, 0, 5.500, 5.500, '#fffaf0') + el(0, 0, 2.200, 2.200, SH)}<g transform="translate(1,-1) rotate(18)">${star4(6)}</g><g transform="translate(-9,7) rotate(-12)">${star4(5)}</g><g transform="translate(10,-10) rotate(40)">${star4(5)}</g></g>`;
// ---- おだんごと おちゃ（小物） ----
const dango = () => { const stick = (x, y) => li(`M${x - 11} ${y + 4}L${x + 10} ${y - 4.500}`, '#c99a5a', 1.500) + [['#f59ab0', 5, -2.200], ['#fff8ec', -1, .2], ['#8fc06a', -7, 2.600]].map(([c, a, b]) => el(x + a, y + b, 3.900, 3.700, c, `stroke="${LN}" stroke-width=".8"`)).join('');
  return `<g transform="scale(.82)">` + sh(17) + el(0, -.5, 18, 7.500, SD, O) + el(0, -2.500, 18, 7.500, SH, O) + stick(-3, -9) + stick(-6, -4.500) + pa('M6-12V-5Q6-1 11-1Q16-1 16-5V-12z', IL, O) + el(11, -12, 5, 2.200, '#a9cf6a', O) + li('M9.500-17q-2-2.500 0-5M13-17q-2-2.500 0-5', '#ffffffb0', 1.300) + '</g>'; };
// ---- かわりみの まるた：頭に 布を まいた、おとぼけの まるた ----
const logg = () => sh(16) + pa('M-14-1V-38Q0-31 14-38V-1Q8 7 0 7T-14-1z', W1, O) + pa('M4-35Q10-36 14-38V-1Q10 5 4 7z', W2) + li('M-10-6V-16M-4 3V-5M9-4V-13', W3, 1.200) + el(0, -38, 14, 6.500, '#e6bd84', O) + el(0, -38, 8.500, 3.800, 'none', `stroke="${W0}" stroke-width="1.200"`) + el(0, -38, 3.500, 1.600, 'none', `stroke="${W0}" stroke-width="1.100"`) + pa('M-14.500-34Q0-26 14.500-34V-27Q0-18-14.500-27z', IN, `stroke="${ID}" stroke-width="1.100"`) + pa('M13-32l10-5l-1 7l4 4l-12 1z', IL, `stroke="${ID}" stroke-width="1.100" stroke-linejoin="round"`) +
  el(-6, -16, 3.600, 4, '#fff', O) + el(5, -16, 3.600, 4, '#fff', O) + el(-5, -15, 1.500, 1.700, '#2a1c14') + el(4, -17, 1.500, 1.700, '#2a1c14') + el(-1, -8, 2.600, 2.200, '#5a2a22') + el(-10, -10, 2.200, 1.300, '#f4a08a') + el(9, -10, 2.200, 1.300, '#f4a08a') + li('M-13-20L-20-27', LN, 5) + li('M-13-20L-20-27', W0, 3) + pa('M-20-27q-8-1-7-7q7 0 7 7z', '#7fb968', O) +
  night([[-15, 5, 6], [15, 5, 6.500], [-7, 8, 5], [6, 9, 5.500], [21, 1, 4]].map(([x, y, r]) => el(x, y, r, r * .72, '#f4f1ff', 'opacity=".9"')).join(''));
// ---- みずぐも：水の 上を 歩く まるい くつ 2つ ----
const mizu = () => { const one = (x, y) => `<g transform="translate(${x},${y}) scale(1,.52)"><circle cx="1" cy="6" r="15.500" fill="#2a1438" opacity=".2"/>${[0, 1, 2, 3, 4].map(k => { const a = k * 72 - 90, q = (r, d) => { const t = (a + d) * Math.PI / 180; return `${f1(Math.cos(t) * r)} ${f1(Math.sin(t) * r)}`; }, s = `M${q(15.500, 4)}A15.500 15.500 0 0 1 ${q(15.500, 68)}L${q(9, 64)}A9 9 0 0 0 ${q(9, 8)}z`; return `<g transform="translate(0,4)">${pa(s, W2)}</g>` + pa(s, k % 2 ? W0 : '#cf9a68', O); }).join('')}<path d="M-9 0L9 0M-5-8L5 8M5-8L-5 8" stroke="#c9a063" stroke-width="1.800"/><rect x="-4.500" y="-8" width="9" height="16" rx="2.500" fill="${W1}" stroke="${LN}"/></g>` + li(`M${x - 5} ${y}q5-8 10 0`, SH, 2.600);
  return one(-13, -6) + one(13, 3); };

export const NINJA = { karakuri: door, makimono: scroll, gama: toad, nawabashigo: ladder, dougu: rack, andon, shurimato: target, dango, maruta: logg, mizugumo: mizu };
export const NINJA_UP = { karakuri: 118, makimono: 62, gama: 64, nawabashigo: 126, dougu: 50, andon: 62, dango: 26, maruta: 46, mizugumo: 18, shurimato: 0 };
export const ninja = (k, bare, t) => { card = !!bare; const s = NINJA[k](t); card = false; return s; };
