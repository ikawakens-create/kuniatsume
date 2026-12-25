import { crystal } from './crystal.js';
// 「こおりの ホテル」の 仮の絵。足もとの まん中が 0,0。本物の 絵が ぜんぶ 入ったら、この ファイルは けす
const LN = '#4a7196', C0 = '#f6fcff', C1 = '#dcf1fb', C2 = '#b4dcf1', C3 = '#86bfe2', C4 = '#5f9fcd', C5 = '#4682b5', RED = '#d64b4b', REDD = '#aa3540', FUR = '#e3cba8', FURD = '#c6a57c', GOLD = '#e9b250', INK = '#2f4a6e';
const f1 = v => Math.round(v * 10) / 10;
const el = (x, y, rx, ry, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
const pa = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const li = (d, c, w = 1.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const sh = (rx, y = 2) => el(0, y, rx, rx * .46, '#1c2a5a', 'opacity=".2"');
const night = s => `<g class="rNight">${s}</g>`;
const gl = (x, y, rx, ry, o = 1, id = 'rGh') => el(x, y, rx, ry, `url(#${id})`, `opacity="${o}"`);
const O = `stroke="${LN}" stroke-width="1.200" stroke-linejoin="round"`, OB = 'stroke="#7a5138" stroke-width="1.100" stroke-linejoin="round"';
const I = (i, j, z = 0) => [(i - j) * 28, (i + j) * 14 - z].map(f1).join(' ');
const poly = (l, f, e = O) => pa('M' + l.map(p => I(...p)).join('L') + 'z', f, e);
const block = (i0, j0, i1, j1, z0, z1, a = C0, b = C2, c = C3) => poly([[i0, j1, z0], [i1, j1, z0], [i1, j1, z1], [i0, j1, z1]], b) + poly([[i1, j1, z0], [i1, j0, z0], [i1, j0, z1], [i1, j1, z1]], c) + poly([[i0, j0, z1], [i1, j0, z1], [i1, j1, z1], [i0, j1, z1]], a);

// すべりだい：左おくの 高い 所から、カーブして 右てまえへ おりる。すべる 面は オーロラ色
function slide() {
  const n = 22, W = .33, at = t => { const e = t < .12 ? 0 : (t - .12) / .88; return [-1.12 + 2.45 * t, .34 * Math.sin(t * Math.PI * 1.45 + .15) - .28 * t, 104 * (1 - e) ** 1.55 + 5 * e]; };
  const P = Array.from({ length: n + 1 }, (_, k) => at(k / n)), side = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(n, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const e = (k, s, z = 0) => [P[k][0] + side[k][0] * W * s, P[k][1] + side[k][1] * W * s, P[k][2] + z], mix = t => { const c = [[126, 240, 200], [110, 214, 240], [170, 150, 250], [235, 150, 225]], q = Math.min(2.999, t * 3), i = Math.floor(q); return `rgb(${c[i].map((v, m) => Math.round(v + (c[i + 1][m] - v) * (q - i))).join(',')})`; };
  const line = (s, z) => 'M' + P.map((_, k) => I(...e(k, s, z))).join('L');
  let s = pa(`${line(1, 0)}L${I(P[n][0], P[n][1] + W, 0)}L${I(P[0][0], P[0][1] + W, 0)}z`, C2, O); // 氷の かたまりの 前の 面
  for (let k = 2; k < n - 3; k += 3) s += li(`M${I(...e(k, 1, -4))}L${I(e(k, 1)[0], e(k, 1)[1], 2)}`, k % 2 ? C1 : C3, 2.2);
  s += pa(`M${I(...e(4, 1, -30))}Q${I(e(6, 1)[0], e(6, 1)[1], 44)} ${I(...e(8, 1, -14))}L${I(e(8, 1)[0], e(8, 1)[1], 1)}L${I(e(4, 1)[0], e(4, 1)[1], 1)}z`, C5, 'opacity=".55"');
  // 流れる 氷の 手すり
  const rail = (sd, z, m) => 'M' + P.slice(3).map((_, k) => I(...e(k + 3, sd, z + m * Math.sin(k * .9)))).join('L');
  const end = (() => { const [x, y] = I(...e(n, -1, 20)).split(' ').map(Number); return `M${x} ${y}q-7 3-8 9q1 5 5 3q3-3-1-5`; })();
  const post = [4, 7, 10, 13, 16, 19, 21].map(k => `M${I(...e(k, -1, 8))}Q${I(...e(k + 1, -1, 12))} ${I(...e(k, -1, 20))}`).join('');
  s += li(rail(-1, 20, 1.500) + post + end, C5, 4.200) + li(rail(-1, 20, 1.500) + post + end, C0, 2.400);
  s += pa(`${line(-1, 10)}L${P.map((_, k) => I(...e(n - k, -1, 0))).join('L')}z`, C1, O);
  for (let k = 0; k < n; k++) s += pa('M' + [e(k, -1), e(k + 1, -1), e(k + 1, 1), e(k, 1)].map(p => I(...p)).join('L') + 'z', mix(k / n), `stroke="${mix(k / n)}" stroke-width=".8"`);
  s += li(line(-.35, .5), '#fff', 2.4) + li(line(.35, .5), '#ffffff90', 1.6);
  s += pa(`${line(1, 9)}L${P.map((_, k) => I(...e(n - k, 1, -2))).join('L')}z`, C0, O);
  for (let k = 5; k < n - 3; k += 3) { const [x, y] = I(...e(k, 1, -9)).split(' ').map(Number), q = 1.150 - k * .035, d = `M0 0q-3 12-13 13q-7-1-5-6q4-3 5 2M0 0q3 9 9 9q5-1 3-5q-3-2-4 1`; s += `<g transform="translate(${x},${y}) scale(${f1(q * 10) / 10})">${li(d, C5, 3.600) + li(d, '#fff', 2)}</g>`; } // 前の 面の うずまき
  const g = (j, z) => I(-1.2, j, z); // 上の 門
  return sh(1, 0) + pa(`M${I(-1.4, -.6)}L${I(1.4, -.6)}L${I(1.4, .75)}L${I(-1.4, .75)}z`, '#1c2a5a', 'opacity=".12"') +
    pa(`M${g(-.62, 90)}L${g(-.62, 128)}Q${g(-.5, 150)} ${g(0, 170)}Q${g(.5, 150)} ${g(.62, 128)}L${g(.62, 0)}L${g(.3, 0)}L${g(.3, 128)}Q${g(.24, 140)} ${g(0, 150)}Q${g(-.26, 140)} ${g(-.32, 128)}L${g(-.32, 90)}z`, C1, O) + s;
}
export const HOTEL = {
  iceslide: slide,
  icechandelier: () => { // 雪の 結晶の 形（ななめ 上から 見た 向き）。はりの 下に つるす
    const tip = Array.from({ length: 6 }, (_, k) => { const a = Math.PI * (k / 3 + 1 / 6); return [f1(Math.cos(a) * 30), f1(36 + Math.sin(a) * 16.500)]; });
    const drop = ([x, y], l, c) => pa(`M${x} ${y}l2.800 5L${x} ${f1(y + l)}l-2.800 ${f1(5 - l)}z`, c, `stroke="${LN}" stroke-width=".7"`), flake = (c, w, f, y = 36) => `<g transform="translate(0,${y}) scale(1,.55) rotate(30)">${crystal(34, c, w, f)}</g>`;
    const candle = ([x, y]) => pa(`M${x - 1.700} ${y}v-8h3.400v8z`, '#fff', `stroke="${C4}" stroke-width=".6"`) + pa(`M${x} ${y - 16}q3 4 0 7q-3-3 0-7z`, '#ffc257') + night(gl(x, y - 11, 9, 9, .7));
    return li('M0 0V16', C4, 2.400) + li('M0 0V16', C1, 1.200) + li(tip.map(([x, y]) => `M0 16L${f1(x * .6)} ${f1(36 + (y - 36) * .6)}`).join(''), C2, 1) + el(0, 16, 3.200, 3.200, C0, O) + tip.filter(t => t[1] < 36).map(candle).join('') + flake(C5, 4.500, C5, 37.500) + flake(C0, 2.400, '#ffffffd0') + tip.filter(t => t[1] >= 36).map(t => drop(t, 13, C1) + candle(t)).join('') + pa('M0 37L5 43L0 62L-5 43z', C1, O) + pa('M0 37L5 43L0 62z', C3);
  },
  furbed: () => poly([[-.92, -.86], [.98, -.86], [.98, .92], [-.92, .92]], '#1c2a5a', 'opacity=".16"') + // 氷の 柱を ならべた 頭の 板
    [[-.78, 46], [-.5, 56], [-.18, 66], [.16, 60], [.48, 52], [.76, 42]].map(([j, z]) => pa(`M${I(-.82, j + .17)}L${I(-.82, j + .17, z - 12)}L${I(-.82, j, z)}L${I(-.82, j - .17, z - 12)}L${I(-.82, j - .17)}z`, j > 0 ? C1 : C2, O) + li(`M${I(-.82, j, z - 3)}L${I(-.82, j, 20)}`, '#fff', 1.400)).join('') +
    block(-.8, -.78, .9, .8, 0, 17) + li(`M${I(-.25, .8, 1)}L${I(-.25, .8, 16)}M${I(.35, .8, 1)}L${I(.35, .8, 16)}M${I(.9, 0, 1)}L${I(.9, 0, 16)}`, '#fff', 1.200) +
    pa(`M${I(-.76, -.74, 27)}L${I(.86, -.74, 27)}Q${I(.98, -.7, 20)} ${I(.96, -.5, 12)}L${I(.97, -.2, 9)}L${I(.97, .1, 13)}L${I(.97, .4, 8)}L${I(.97, .8, 12)}L${I(.7, .88, 9)}L${I(.4, .88, 13)}L${I(.1, .88, 8)}L${I(-.2, .88, 12)}L${I(-.2, .78, 27)}L${I(-.76, .78, 27)}z`, FUR, OB) + pa(`M${I(.86, -.74, 27)}L${I(.86, .76, 27)}L${I(-.2, .78, 27)}`, 'none', `stroke="${FURD}" stroke-width="1.200"`) +
    li(`M${I(.2, -.4, 28)}l4 2M${I(.5, 0, 28)}l4 2M${I(.1, .3, 28)}l4 2M${I(.6, .5, 28)}l4 2M${I(.4, -.6, 28)}l4 2`, FURD, 1.500) + poly([[-.2, -.76, 28.500], [.08, -.76, 28.500], [.08, .8, 28.500], [-.2, .8, 28.500]], RED, OB) + poly([[-.2, .8, 28.500], [.08, .8, 28.500], [.08, .9, 12], [-.2, .9, 12]], REDD, OB) +
    [-.38, .36].map(j => { const [x, y] = I(-.5, j, 33).split(' ').map(Number); return el(x, y, 17, 9.500, '#fff', OB) + el(x + 1, y + 2.500, 12, 5, '#eee4d8'); }).join(''),
  icedesk: () => poly([[-.96, -.4], [1.040, -.4], [1.040, .5], [-.96, .5]], '#1c2a5a', 'opacity=".16"') + block(-.9, -.3, .9, .34, 0, 34, C1, C2, C3) + li(`M${I(-.3, .34, 2)}L${I(-.3, .34, 32)}M${I(.3, .34, 2)}L${I(.3, .34, 32)}`, '#fff', 1.500) + block(-.98, -.38, .98, .42, 34, 40, C0, C1, C2) +
    `<g transform="matrix(.894,.447,0,1,0,-12)"><path d="M0-6V6M-5.200-3L5.200 3M-5.200 3L5.200-3" transform="translate(0,2)" stroke="${C5}" stroke-width="2.200" stroke-linecap="round"/></g>`,
  aurorafire: () => sh(20) + block(-.42, -.38, .42, .38, 0, 52, C1, C2, C3) + block(-.5, -.46, .5, .46, 52, 58, C0, C1, C2) + pa(`M${I(-.28, .38, 3)}L${I(-.28, .38, 26)}Q${I(0, .38, 46)} ${I(.28, .38, 26)}L${I(.28, .38, 3)}z`, '#33406e', O) +
    `<g transform="translate(${I(0, .38, 5).replace(' ', ',')}) skewY(26.600)">` + pa('M-6.500 0Q-8-9-3-14Q-3-9-1-9Q-1-20 2-26Q3-17 6-13Q9-5 6 0z', '#4fe0b0') + pa('M-4 0Q-5-6-1-9Q0-15 2-17Q3-10 5-6Q6-2 4 0z', '#b28cff') + pa('M-1.500 0Q-2-4 1-8Q3-4 2.500 0z', '#f4eaff') + '</g>' + night(gl(-10, -8, 30, 26, .9, 'rGm')) + li(`M${I(-.42, .38, 26)}L${I(-.3, .38, 26)}M${I(.42, .1, 18)}L${I(.42, -.38, 18)}M${I(.42, .38, 34)}L${I(.42, -.1, 34)}`, '#fff', 1.300) + pa(`M${I(-.34, .46, 52)}l1 5l2-4l1.500 8l2-7l2 4z`, C0, `stroke="${C3}" stroke-width=".6"`),
  icedeer: () => sh(18) + el(0, -1, 19, 8.500, C3, O) + el(0, -5, 19, 8.500, C1, O) + // 氷の トナカイ（左てまえ向きで すわる）
    pa('M-13-6Q-18-20-7-27L8-28Q19-22 16-7Q2 0-13-6z', C2, O) + pa('M8-28Q19-22 16-7Q9-4 6-4Q14-14 8-28z', C4) + pa('M-13-6Q-9-12 0-10Q2-5-4-3z', C1, O) + pa('M-10-24Q-12-40-7-46L6-46Q9-34 7-24Q-2-18-10-24z', C1, O) + pa('M2-46H6Q9-34 7-24Q4-22 1-22Q5-34 2-46z', C3) +
    pa('M-20-48Q-19-59-7-60Q7-60 6-49Q3-42-8-42Q-19-41-20-48z', C0, O) + pa('M4-56l11-5l-7 10z', C2, O) + el(-18, -48.500, 2.200, 1.800, INK) + el(-9, -52, 1.600, 2.200, INK) +
    li('M-6-60Q-15-70-14-84M-13-73L-22-78M-14-79L-8-87M2-60Q11-68 12-82M10-71L19-75M12-77L6-85', C5, 5) + li('M-6-60Q-15-70-14-84M-13-73L-22-78M-14-79L-8-87M2-60Q11-68 12-82M10-71L19-75M12-77L6-85', C0, 2.800) + li('M-8-34L-5-26M-4-15L4-16', '#fff', 1.500),
  juicetower: () => { const cup = (x, y, k = 1, c = RED) => `<g transform="translate(${x},${y}) scale(${k})">` + pa('M-6-15L-5 0Q0 2.500 5 0L6-15z', '#eef9ff', O) + pa('M-5.600-10L-5 0Q0 2.500 5 0L5.600-10Q0-8-5.600-10z', c) + el(0, -15, 6, 2.200, '#fff', O) + '</g>'; return '<g transform="scale(.62)">' + sh(18) + el(0, -2, 21, 9, C3, O) + el(0, -6, 21, 9, C0, O) + cup(-12, -5) + cup(12, -5, 1, '#8b4fa8') + cup(0, -1) + el(0, -20, 14, 5.500, C1, O) + cup(-6.500, -20, .95, '#8b4fa8') + cup(6.500, -20, .95) + cup(0, -36, .95) + el(-1, -52, 3, 3, RED, OB) + el(3, -51, 2.600, 2.600, '#8b4fa8', OB) + li('M0-55l3-4', '#5d8a4e', 1.500) + '</g>'; },
  hatstand: () => sh(15) + el(0, 0, 14, 6, C3, O) + el(0, -3, 14, 6, C0, O) + pa('M-2.500-4L-2-86H2L2.500-4z', C1, O) + li('M0-70L-16-80M0-70L16-80M0-52L-15-61M0-52L15-60', C4, 4.200) + li('M0-70L-16-80M0-70L16-80M0-52L-15-61M0-52L15-60', C0, 2.400) + el(0, -88, 4, 4, C0, O) +
    pa('M-27-76Q-28-91-17-92Q-6-91-7-76z', RED, OB) + pa('M-28.500-79H-5.500V-72.500H-28.500z', '#fff6ea', OB) + el(-17, -94, 4.500, 4.500, '#fff6ea', OB) + li('M-25-84l3-3l3 3l3-3l3 3l3-3', '#fff', 1.400) + pa('M7-75Q6-89 17-90Q28-89 27-75z', '#e6a13e', OB) + pa('M5.500-78H28.500V-71.500H5.500z', '#fff6ea', OB) + el(17, -92, 4.200, 4.200, '#fff6ea', OB) +
    pa('M10-60Q17-56 20-60L20-28H13L13-54z', RED, OB) + li('M13.500-36H19.500M13.500-32H19.500M13.500-44H19.500', '#fff6ea', 2) + pa('M-19-61q-5 3-4 13q1 5 5 4q4-1 3-6q3 0 3-3q0-3-4-3l1-5z', '#7d9fc4', OB) + li('M-20-59h6', '#fff6ea', 3),
  furrug: () => '<g transform="scale(.78)">' + pa('M-50 5Q-46-5-34-6Q-30-17-20-14Q-8-21 4-18Q16-22 22-14Q36-15 36-5Q50-1 47 8Q42 15 32 14Q26 24 14 21Q2 28-10 23Q-24 27-28 16Q-44 16-50 5z', '#5b7fb8', 'opacity=".55"') + pa('M-50 2Q-46-8-34-9Q-30-20-20-17Q-8-24 4-21Q16-25 22-17Q36-18 36-8Q50-4 47 5Q42 12 32 11Q26 21 14 18Q2 25-10 20Q-24 24-28 13Q-44 13-50 2z', '#fff', 'stroke="#8d7fae" stroke-width="1.700" stroke-linejoin="round"') + pa('M-46 4Q-40 10-27 9Q-22 19-10 16Q2 21 13 14Q25 16 31 7Q42 8 46 3Q42 12 32 11Q26 21 14 18Q2 25-10 20Q-24 24-28 13Q-44 13-46 4z', '#d9cfe6') + pa('M-26-1Q-18-9 0-9Q18-9 24-2Q14 6-2 6Q-18 6-26-1z', '#fdf3ea') + li('M-36-2q3-3 5-1M-20-12q3-3 5-1M8-16q3-2 5 1M28-9q3-1 4 2M-14 11q-2 3-5 1M12 11q-2 3-5 1M-30 5q-2 2-4 0M33 3q-1 3-4 2M-8-3q3-3 5-1M8 0q3-2 5 1', '#b3a3cb', 1.500) + '</g>',
};
export const HOTEL_UP = { iceslide: 128, furbed: 52, icedesk: 38, aurorafire: 60, icedeer: 86, juicetower: 37, hatstand: 98, furrug: 0 };
