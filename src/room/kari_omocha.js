// 「おもちゃの せかい」の 仮の絵。足もとの まん中が 0,0。本物の 絵が ぜんぶ 入ったら、この ファイルは けす
// 人も おもちゃの 大きさ（せの高さ 54）。いすは 18、テーブルは 30、門は 62、えほんの ドアは 56、えんぴつは 100 くらい
import { GATE, GATE_D, parked, horseSvg, RIDE } from './kisha.js';
const LN = '#5a3324', RED = '#e8493f', YEL = '#ffc531', BLU = '#3f8fd8', GRN = '#4fb56c', WOOD = '#f3d3a0', CREAM = '#fff3da', ICE = '#a9e4f7';
const f1 = v => Math.round(v * 10) / 10;
const shade = (h, k) => '#' + [1, 3, 5].map(a => Math.round(Math.max(0, Math.min(255, parseInt(h.slice(a, a + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const O = `stroke="${LN}" stroke-width="1.100" stroke-linejoin="round"`, T = `stroke="${LN}" stroke-width=".800" stroke-linejoin="round"`;
const pa = (d, f, e = O) => `<path d="${d}" fill="${f}" ${e}/>`, li = (d, c, w = 1.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const el = (x, y, rx, ry, f, e = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}" ${e}/>`;
const X = (i, j, z = 0) => [f1((i - j) * 28), f1((i + j) * 14 - z)], I = (...p) => X(...p).join(' ');
const poly = (l, f, e = O) => pa('M' + l.map(p => I(...p)).join('L') + 'z', f, e);
const block = (i0, j0, i1, j1, z0, z1, c, e = O) => poly([[i0, j1, z0], [i1, j1, z0], [i1, j1, z1], [i0, j1, z1]], shade(c, .97), e) + poly([[i1, j1, z0], [i1, j0, z0], [i1, j0, z1], [i1, j1, z1]], shade(c, .82), e) + poly([[i0, j0, z1], [i1, j0, z1], [i1, j1, z1], [i0, j1, z1]], shade(c, 1.07), e);
// たての つつ と、とんがりやね。r = 半径（マス）
const can = (i, j, r, z0, z1, c, e = O) => { const [x, y] = X(i, j), a = f1(r * 39.6), b = f1(r * 19.8), y0 = f1(y - z0), y1 = f1(y - z1); return pa(`M${x - a} ${y1}V${y0}A${a} ${b} 0 0 0 ${x + a} ${y0}V${y1}z`, c, e) + `<path d="M${f1(x + a * .3)} ${f1(y0 + b * .95)}Q${f1(x + a * .8)} ${f1(y0 + b * .75)} ${x + a} ${y0}V${y1}L${f1(x + a * .3)} ${f1(y1 + b * .9)}z" fill="${LN}" opacity=".13"/>` + pa(`M${x - a} ${y1}a${a} ${b} 0 1 0 ${a * 2} 0a${a} ${b} 0 1 0 ${-a * 2} 0z`, shade(c, 1.08), e); };
const cone = (i, j, r, z, h, c) => { const [x, y] = X(i, j), a = f1(r * 39.6), b = f1(r * 19.8), y0 = f1(y - z), y1 = f1(y - z - h); return pa(`M${x - a} ${y0}A${a} ${b} 0 0 0 ${x + a} ${y0}L${x + 1.5} ${y1}q-1.500-2-3 0z`, c) + `<path d="M${x} ${y1}L${x + a} ${y0}Q${f1(x + a * .8)} ${f1(y0 + b * .75)} ${f1(x + a * .3)} ${f1(y0 + b * .95)}z" fill="${LN}" opacity=".14"/>` + li(`M${f1(x - a * .55)} ${f1(y0 - 2)}L${f1(x - a * .16)} ${f1(y1 + h * .3)}`, '#ffffff90', 2); };
const sq = (w, d, k = '.15') => poly([[-w / 2 + .04, -d / 2 + .04], [w / 2 + .1, -d / 2 + .04], [w / 2 + .1, d / 2 + .08], [-w / 2 + .04, d / 2 + .08]], '#2a1438', `opacity="${k}"`), sh = (rx, y = 2) => el(2, y, rx, rx * .48, '#2a1438', 'opacity=".18"');
const gl = (x, y, r, o = 1) => el(x, y, r, r, 'url(#rGh)', `opacity="${o}"`);
const onJ = (i, j, z, s) => `<g transform="matrix(.894,.447,0,1,${X(i, j, z)})">${s}</g>`; // 左てまえの 面（i と 高さ）に はる
const onI = (i, j, z, s) => `<g transform="matrix(.894,-.447,0,1,${X(i, j, z)})">${s}</g>`; // 右てまえの 面
const star = (r, c, e = '') => `<path d="${'M' + Array.from({ length: 10 }, (_, k) => { const a = k * Math.PI / 5 - Math.PI / 2, d = k % 2 ? r * .5 : r; return f1(Math.cos(a) * d) + ' ' + f1(Math.sin(a) * d); }).join('L')}z" fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round" ${e}/>`;
let card = false, only = null; // only = まどの 明かりだけを あつめる とき
const day = s => card ? '' : `<g class="rDay">${s}</g>`, night = s => card ? s : `<g class="rNight">${s}</g>`, lamp = s => { if (only) only.push(s); return night(s); };
let uid = 0; const name = () => 'rOm' + uid++ % 60;

// ---- つみきの おしろ（3x2）。まん中の 門を きしゃが くぐる。やねは 水晶 ----
const crystalRoof = (i, j, r, z, h) => { const [x, y] = X(i, j), a = r * 39.6, b = r * 19.8, t = f1(y - z - h), p = [[-a, 0], [-a * .45, b * .85], [a * .4, b * .9], [a, 0]].map(([u, v]) => [f1(x + u), f1(y - z + v)]); return pa(`M${p.map(q => q.join(' ')).join('L')}L${x} ${t}z`, ICE, 'stroke="#2f86b8" stroke-width="1.200" stroke-linejoin="round"') + pa(`M${p[0].join(' ')}L${p[1].join(' ')}L${x} ${t}z`, '#e2f9ff', '') + pa(`M${p[2].join(' ')}L${p[3].join(' ')}L${x} ${t}z`, '#6cc3e8', '') + li(`M${p[1].join(' ')}L${x} ${t}L${p[2].join(' ')}`, '#ffffff', 1.1); };
const arch = (w, h, c) => pa(`M${-w} 0V${-h + w}A${w} ${w} 0 0 1 ${w} ${-h + w}V0z`, c, T);
const win = (i, j, z, w = 4, h = 11) => onJ(i, j, z, arch(w, h, '#8a5a3c')) + lamp(onJ(i, j, z, arch(w, h, '#ffe27a')));
const winI = (i, j, z, w, h) => onI(i, j, z, arch(w, h, '#8a5a3c')) + lamp(onI(i, j, z, arch(w, h, '#ffe27a')));
const castle = (park = true) => {
  const { w } = GATE, t = i => can(i, .5, .37, 0, 26, BLU) + can(i, .5, .37, 26, 52, CREAM) + can(i, .5, .37, 52, 78, BLU) + can(i, .5, .44, 78, 83, YEL) + cone(i, .5, .43, 83, 30, RED) + win(i - .03, .87, 34);
  const face = (i0, i1, z0, z1, c) => poly([[i0, 1, z0], [i1, 1, z0], [i1, 1, z1], [i0, 1, z1]], c), id = name();
  // 門の 中：むこうの かべと、せんろ
  const inside = `<clipPath id="${id}"><path d="${GATE_D}"/></clipPath><g clip-path="url(#${id})">` + poly([[-w, -1, 0], [-w, 1, 0], [-w, 1, 70], [-w, -1, 70]], '#a8703f', '') + poly([[-w, -1], [w, -1], [w, 1], [-w, 1]], '#7a4c2c', '') + night(gl(...X(0, .6, 26), 34, .8)) + '</g>';
  return sq(3, 2) +
    block(-1.1, -.95, 1.1, 0, 0, 46, WOOD) + block(-1.1, -.95, 1.1, 0, 46, 88, CREAM) + poly([[1.1, 0, 41], [1.1, -.95, 41], [1.1, -.95, 47], [1.1, 0, 47]], '#3a86c9', T) + poly([[-1.1, 0, 41], [1.1, 0, 41], [1.1, 0, 47], [-1.1, 0, 47]], BLU, T) + winI(1.1, -.48, 56, 5.500, 18) + [-.95, -.32, .32, .95].map(i => block(i - .15, -.3, i + .15, 0, 88, 97, i * i < .2 ? RED : YEL)).join('') +
    can(0, -.5, .36, 88, 116, CREAM) + win(0, -.14, 94, 4, 13) + can(0, -.5, .42, 116, 121, YEL) + crystalRoof(0, -.5, .42, 121, 38) + el(...X(0, -.5, 158), 3, 3, YEL, T) +
    t(-1.08) + inside +
    // 門の つみき（半円を くりぬいた 青い つみきの かわりに、赤い アーチ）
    pa(`M${I(-.68, 1, 0)}L${I(-.68, 1, 74)}L${I(.68, 1, 74)}L${I(.68, 1, 0)}z${GATE_D}`, RED, `${O} fill-rule="evenodd"`) + `<path d="${GATE_D}" fill="none" stroke="${YEL}" stroke-width="3.200"/><path d="${GATE_D}" fill="none" stroke="${LN}" stroke-width=".900"/>` +
    poly([[-.68, .2, 74], [.68, .2, 74], [.68, 1, 74], [-.68, 1, 74]], '#ff6a5e') + poly([[.68, 1, 0], [.68, .2, 0], [.68, .2, 74], [.68, 1, 74]], '#bd382f') +
    // 三角の つみきと、水晶の ほうせき
    poly([[.62, 1, 74], [.62, .7, 74], [0, .7, 98], [0, 1, 98]], '#3c9a57') + poly([[-.62, 1, 74], [.62, 1, 74], [0, 1, 98]], GRN) + onJ(0, 1, 83, pa('M-6-1L0-8L6-1L0 7z', ICE, 'stroke="#2f86b8" stroke-width="1.100" stroke-linejoin="round"') + pa('M-6-1L0-8V7z', '#eafbff', '')) +
    t(1.08) + (park ? `<g class="rPark">${parked(name())}</g>` : '');
};
// ---- メリーゴーランドの オルゴール（2x2） ----
const merry = () => {
  const [rx, ry, z] = RIDE.rim, n = 12, at = (k, q = 1, h = z) => { const a = Math.PI * 2 * k / n; return [f1(Math.cos(a) * rx * q), f1(Math.sin(a) * ry * q - h)]; }, [back, front] = horseSvg(.5), top = [0, -z - 27], c = [RED, CREAM, YEL, CREAM, BLU, CREAM, GRN, CREAM, '#f08bb0', CREAM, '#a884e0', CREAM];
  const post = pa('M-5-62H5V-17H-5z', '#fff1d6', T) + li('M-2-61V-18M2.300-61V-18', '#f0c96a', 1.500);
  // ねじまき
  const key = `<g transform="translate(35,-2)">${li('M-3-3L4 0', '#b9791f', 4)}${pa('M4 0q-2-9 5-10q6 1 4 8q5 0 5 6q-3 6-8 2q-4-2-6-6z', YEL, T)}<circle cx="10" cy="-4.500" r="1.700" fill="${LN}"/><circle cx="13.500" cy="2" r="1.700" fill="${LN}"/></g>`;
  return el(3, 5, 42, 20, '#2a1438', 'opacity=".18"') + key + can(0, 0, .93, 0, 12, '#c9824a') + li('M-36.800-4A36.800 18.400 0 0 0 36.800-4', YEL, 2.400) + can(0, 0, .84, 12, 17, '#ffd9e4') + `<g class="rHorse">${back}</g>${post}<g class="rHorse">${front}</g>` +
    Array.from({ length: n }, (_, k) => k + 6).filter(k => { const a = Math.PI * 2 * (k % n + .5) / n; return Math.sin(a) < -.2; }).map(k => pa(`M${at(k).join(' ')}L${at(k + 1).join(' ')}L${top.join(' ')}z`, shade(c[k % n], .9), T)).join('') +
    Array.from({ length: n }, (_, k) => k).filter(k => Math.sin(Math.PI * 2 * (k + .5) / n) >= -.2 || k === 11 || k === 6).sort((a, b) => Math.sin(Math.PI * 2 * (a + .5) / n) - Math.sin(Math.PI * 2 * (b + .5) / n)).map(k => pa(`M${at(k).join(' ')}L${at(k + 1).join(' ')}L${top.join(' ')}z`, shade(c[k], Math.cos(Math.PI * 2 * (k + .5) / n) > .3 ? .93 : 1), T)).join('') +
    // ふちの ひらひら
    Array.from({ length: 6 }, (_, k) => k).sort((a, b) => Math.abs(b - 2.5) - Math.abs(a - 2.5)).map(k => { const [a, b] = at(k), [u, v] = at(k + 1); return pa(`M${a} ${b}L${u} ${v}v5q${f1((a - u) / 4)} 6 ${f1((a - u) / 2)} ${f1((b - v) / 2 + 1)}q${f1((a - u) / 4)} 5 ${f1((a - u) / 2)} ${f1((b - v) / 2 - 1)}z`, k % 2 ? CREAM : '#f08bb0', T); }).join('') +
    `<g class="rHorse">${Array.from({ length: 11 }, (_, k) => { const a = Math.PI * (k + .5) / 11; return el(Math.cos(a) * rx, Math.sin(a) * ry - z + 1, 1.500, 1.500, '#ffe27a'); }).join('')}</g>` + el(0, top[1], 4.500, 4.500, YEL, O) + night(gl(0, -36, 30, .35));
};
// ---- とびだす えほんの おうち（2x1）。ひらいた 本から 紙の 家が とびだす ----
const book = () => {
  const paper = (l, c) => poly(l, c, O), j = -.16, b = -.47, w = .44, wall = 62, top = 94;
  // ひらいた ページ。まん中が ひくく、ふくらんで 見える
  const page = k => { const q = (u, v, z) => I(k * u, v, z); return pa(`M${q(.96, .47, 3)}L${q(.96, .47, 7)}Q${q(.5, .47, 14)} ${q(0, .47, 5)}V${X(0, .47, 3)[1]}z`, '#f3e6cc', T) + (k > 0 ? pa(`M${q(.96, .47, 3)}L${q(.96, -.47, 3)}L${q(.96, -.47, 7)}L${q(.96, .47, 7)}z`, '#e2d2b2', T) : '') + pa(`M${q(0, -.47, 5)}Q${q(.5, -.47, 14)} ${q(.96, -.47, 7)}L${q(.96, .47, 7)}Q${q(.5, .47, 14)} ${q(0, .47, 5)}z`, '#fffdf6', T); };
  const text = (u0, u1) => [.12, .24, .36].map((v, n) => li(`M${I(u0, v, 9.500)}Q${I((u0 + u1) / 2, v, 11.500)} ${I(u1 - (n === 2 ? .18 : 0), v, 9.500)}`, '#b9c4cf', 1.600)).join('');
  const tree = (i, k, c) => { const [x, y] = X(i, -.2, 9); return `<g transform="translate(${x},${y}) skewY(26.600) scale(${k})">${pa('M-3 0V-12H3V0z', '#b9814f', T) + pa('M0-46Q10-34 7-30Q15-20 10-16Q17-8 0-8T-10-16Q-15-20-7-30Q-10-34 0-46z', c, O)}</g>`; };
  return sq(2, 1) + block(-1, -.5, 1, .5, 0, 3, BLU) + page(-1) + page(1) + text(-.86, -.3) + text(.34, .88) + tree(-.74, .95, '#5fbf78') + tree(.76, .82, '#7fcf8a') +
    // 家の 横（紙の おりめ）と 正面
    paper([[w, j, 7], [w, b, 7], [w, b, wall], [w, j, wall]], '#f0c98f') + paper([[w + .1, j + .05, wall - 5], [0, j + .05, top], [0, b, top], [w + .1, b, wall - 5]], '#d94a3f') + paper([[-w, j, 7], [w, j, 7], [w, j, wall], [0, j, top - 5], [-w, j, wall]], '#ffe9b0') +
    pa(`M${I(-w - .1, j + .05, wall - 5)}L${I(0, j + .05, top)}L${I(w + .1, j + .05, wall - 5)}L${I(w + .1, j + .05, wall - 14)}L${I(0, j + .05, top - 11)}L${I(-w - .1, j + .05, wall - 14)}z`, RED) +
    // ドア（人が とおれる 高さ）と まど
    onJ(-.1, j, 7, pa('M-7.500 0V-40Q-7.500-48 0-48T7.500-40V0z', BLU) + el(4.500, -21, 1.500, 1.500, YEL, T) + pa('M-3.800-30V-37Q-3.800-41 0-41T3.800-37V-30z', '#cfeefa', T)) + lamp(onJ(-.1, j, 7, pa('M-3.800-30V-37Q-3.800-41 0-41T3.800-37V-30z', '#ffe27a', T))) +
    ((bar) => onJ(.26, j, 30, pa('M-4.500 0V-13H4.500V0z', '#cfeefa') + bar + pa('M-6 0h12v4h-12z', GRN, T)) + lamp(onJ(.26, j, 30, pa('M-4.500 0V-13H4.500V0z', '#ffe27a') + bar)))(li('M0 0V-13M-4.500-6.500H4.500', CREAM, 1.300)) + onJ(0, j, 66, `<circle r="5" cy="-3" fill="#cfeefa" ${O}/>`) + lamp(onJ(0, j, 66, `<circle r="5" cy="-3" fill="#ffe27a" ${O}/>`));
};
// ---- びっくりばこ（1x1）。ふだんは ふたの すきまから のぞいて いる。さわると とびだす ----
const face = `<path d="M-6-13Q-13-33-7-34T-1-15zM6-13Q13-33 7-34T1-15z" fill="#fff" ${O}/><path d="M-6.500-17Q-10-29-7-30T-3-17zM6.500-17Q10-29 7-30T3-17z" fill="#ffb3c4"/><path d="M0-17Q15-17 14-4Q13 7 0 7T-14-4Q-15-17 0-17z" fill="#fff" ${O}/><circle cx="-5" cy="-6" r="1.900" fill="#3a2a48"/><circle cx="5" cy="-6" r="1.900" fill="#3a2a48"/><ellipse cx="-9.500" cy="-1.500" rx="2.800" ry="1.800" fill="#ffb3a8"/><ellipse cx="9.500" cy="-1.500" rx="2.800" ry="1.800" fill="#ffb3a8"/><path d="M-1.500-3h3l-1.500 1.700z" fill="#f0708a"/>`;
const jack = () => {
  const box = block(-.36, -.36, .36, .36, 0, 26, YEL) + onJ(0, .36, 13, star(7, RED)) + onI(.36, 0, 13, star(7, BLU)) + poly([[-.36, .36, 0], [.36, .36, 0], [.36, .36, 4], [-.36, .36, 4]], RED, T) + poly([[.36, .36, 0], [.36, -.36, 0], [.36, -.36, 4], [.36, .36, 4]], '#bd382f', T);
  const spring = Array.from({ length: 6 }, (_, k) => `<ellipse cy="${-27 - k * 5}" rx="${8.500 - k * .3}" ry="3.600" fill="none" stroke="${LN}" stroke-width="3.800"/><ellipse cy="${-27 - k * 5}" rx="${8.500 - k * .3}" ry="3.600" fill="none" stroke="${k % 2 ? '#7cc4f2' : BLU}" stroke-width="2.200"/>`).join('');
  const hole = poly([[-.32, -.32, 26], [.32, -.32, 26], [.32, .32, 26], [-.32, .32, 26]], '#7a4c2c', T), lid = poly([[-.36, -.36, 26], [-.36, .36, 26], [-.5, .36, 45], [-.5, -.36, 45]], '#ff6a5e');
  return sh(19) + day(box + hole + `<clipPath id="rJb"><path d="M-30-60H30V${f1(-26 - 4)}L0-22L-30-30z"/></clipPath><g clip-path="url(#rJb)"><g transform="translate(0,-26)">${face.replace(/<path d="M-6-13.*?<path d="M0-17/s, '<path d="M0-17')}</g></g>` + poly([[-.38, -.38, 36], [.38, -.38, 36], [.38, .38, 41], [-.38, .38, 41]], '#ff6a5e') + poly([[-.38, .38, 37.500], [.38, .38, 37.500], [.38, .38, 41], [-.38, .38, 41]], '#d94038', T) + poly([[.38, .38, 37.500], [.38, -.38, 32.500], [.38, -.38, 36], [.38, .38, 41]], '#bd382f', T)) +
    night(box + lid + hole + `<g class="rBoing">${spring}<g transform="translate(0,-62)">${pa('M-11 7Q0 14 11 7L14 14L7 12L4 17L0 13L-4 17L-7 12L-14 14z', GRN, T)}${face}<path d="M-5 0Q0 6 5 0z" fill="#e0505f" ${T}/></g></g>`);
};
// ---- ふうせんの ききゅう（天井） ----
const balloon = () => { const s = 'M0-3Q-23-1-23 20Q-22 38-5 46H5Q22 38 23 20Q23-1 0-3z'; return pa(s, RED) + pa('M-9-1Q-18 20-5 46H5Q18 20 9-1Q0-4-9-1z', YEL, '') + pa('M-3-3Q-6 20-1.500 46H1.500Q6 20 3-3z', RED, '') + pa(s, 'none') + `<path d="M8-1Q20 6 18 24Q16 38 5 46Q23 38 23 20Q22 2 8-1z" fill="${LN}" opacity=".12"/>` + li('M-16 12Q-14 5-8 3', '#ffffffd0', 3.400) + pa('M-5 46H5L3 50H-3z', '#c8392f', T) + li('M-5 47L-9 58M5 47L9 58M0 50V57', LN, 1.100) + pa('M-11 57H11L8.500 72Q0 75-8.500 72z', '#e2a965') + li('M-10 62Q0 65 10 62M-9 67Q0 70 9 67', '#a8703f', 1.200) + el(0, 57, 11, 3.200, '#8a5a3c', T) + night(gl(0, 40, 17, .55)); };
// ---- ぜんまいの アヒル（1x1） ----
const duck = () => sh(19, 3) + `<g transform="translate(13,-24)">${li('M-4 1L3-1', '#b9791f', 3.600)}${pa('M3-1Q0-11 8-12Q15-10 11-3Q18-1 15 5Q9 9 6 3z', BLU, T)}<circle cx="8.500" cy="-6.500" r="1.900" fill="#fff"/><circle cx="11" cy="2" r="1.900" fill="#fff"/></g>` + pa('M-12 1Q-20 0-19 4Q-14 8-7 5zM6 4Q-1 5 1 8Q7 11 12 7z', '#ff9a3c') + pa('M-17-14Q-14-4-9-19Q2-24 12-17Q18-24 21-22Q21-5 10 2Q-2 7-12 2Q-19-4-17-14z', '#ffd84a') + pa('M-2-13Q9-16 12-10Q8-1-2-4Q-6-8-2-13z', '#ffc21f', T) + pa('M-9-46Q5-47 6-33Q5-20-8-20Q-21-21-21-34Q-20-45-9-46z', '#ffd84a') + pa('M-10-46q0-6 5-7q-2 4 1 6z', '#ffd84a', T) + pa('M-21-33Q-30-35-30-30Q-28-25-17-26Q-11-28-14-32z', '#ff9a3c') + li('M-28-30Q-21-29-15-30', '#b9601c', 1) + el(-15, -37, 2, 2.600, '#3a2a48') + el(-15.700, -38, .7, .8, '#fff') + el(-3, -36, 1.900, 2.500, '#3a2a48') + el(-3.700, -37, .7, .8, '#fff') + el(0, -30, 3, 1.900, '#ff9f7a', 'opacity=".8"') + pa('M-16-21Q-7-16 3-21L4-17Q-7-12-16-17z', RED, T);
// ---- いろえんぴつの さく（1x1） ----
const pencils = () => sh(22, 3) + [[-.36, 74, BLU], [-.12, 88, GRN], [.12, 70, YEL], [.36, 82, RED]].map(([i, h, c]) => { const [x, y] = X(i, 0), r = 6.400, t = f1(y - h); return pa(`M${x - r} ${y - 1}L${f1(x - 2)} ${y + 3}L${f1(x + 3.500)} ${f1(y + 2)}L${x + r} ${y - 2}V${t}H${x - r}z`, c) + `<path d="M${x - r + .5} ${y - 1}L${f1(x - 2)} ${y + 2.500}V${t}H${x - r + .5}z" fill="#fff" opacity=".28"/><path d="M${f1(x + 3.500)} ${y + 1.500}L${x + r - .5} ${y - 2}V${t}H${f1(x + 3.500)}z" fill="${LN}" opacity=".16"/>` + pa(`M${x - r} ${t}q2 4 4.400 0q2.700 5 5.500 0q1.500 3 2.900 0L${x + 1.800} ${f1(t - 15)}H${x - 1.800}z`, '#f8dfb4', T) + pa(`M${x + 2.600} ${f1(t - 12.500)}H${x - 2.600}L${x - .6} ${f1(t - 20)}h1.200z`, c, T); }).join('') + ((a, b) => li(`M${a[0] - 7} ${a[1]}Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + 5)} ${b[0] + 7} ${b[1]}`, LN, 5.400) + li(`M${a[0] - 7} ${a[1]}Q${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + 5)} ${b[0] + 7} ${b[1]}`, '#ffb3c8', 3.600))(X(-.36, 0, 34), X(.36, 0, 34));
// ---- ボタンの テーブル（1x1、糸まきの 上に 大きな ボタン） ----
const button = () => { const y = -31; return sh(17) + can(0, 0, .37, 0, 4, WOOD) + can(0, 0, .3, 4, 23, '#ff8fa8') + [7, 10.500, 14, 17.500, 21].map(z => li(`M-11.900 ${-z}A11.900 5.900 0 0 0 11.900 ${-z}`, '#d9607c', 1)).join('') + li('M10-9Q18-6 16 2T24 5', LN, 2.600) + li('M10-9Q18-6 16 2T24 5', '#ff8fa8', 1.400) + can(0, 0, .37, 23, 26, WOOD) + can(0, 0, .52, 26, 31, BLU) + el(0, y, 16.500, 8, '#5fa9ea', T) + [[-4, -1.600], [4, -1.600], [-4, 1.800], [4, 1.800]].map(([a, b]) => el(a, y + b, 2, 1.200, '#1f4f86')).join('') + li(`M-4 ${y - 1.600}L4 ${y + 1.800}M4 ${y - 1.600}L-4 ${y + 1.800}`, CREAM, 1.300); };
// ---- サイコロの いす（1x1） ----
const dice = () => { const a = .3, h = 20, pip = (x, y, r = 2.300) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3f3a48"/>`; return sh(16) + block(-a, -a, a, a, 0, h, '#ffffff', `stroke="${LN}" stroke-width="2" stroke-linejoin="round"`) + el(...X(0, 0, h), 4.800, 2.600, RED) + onJ(0, a, h / 2, pip(-4.500, -4.500) + pip(4.500, 4.500)) + onI(a, 0, h / 2, pip(-5, -5) + pip(0, 0) + pip(5, 5)); };
// ---- おおきな ビーだま（小物）。びんの ふたに のせて ある ----
const marble = () => sh(9, 1) + pa(`M-9-3${Array.from({ length: 6 }, (_, k) => `l1.500 ${k < 3 ? 3 : 1.800}l1.500-${k < 3 ? 1.800 : 3}`).join('')}V-5H-9z`, YEL, T) + el(0, -5, 9, 3.200, '#ffe08a', T) + `<circle cy="-15" r="10.500" fill="#c9f1fb" ${O}/><path d="M-8-20Q0-24 3-15T8-9Q3-4-1-12T-8-20z" fill="${BLU}"/><path d="M-6-9Q-2-6 1-11T6-21Q9-16 4-10T-6-9z" fill="${RED}" opacity=".9"/><path d="M-7-17Q-6-22-1-23" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><circle cx="5.500" cy="-9" r="1.300" fill="#fff"/>` + night(gl(0, -15, 14, .55));

const DRAW = { tsumikishiro: castle, merry, ehon: book, bikkuri: jack, fukiyu: balloon, ahiru: duck, enpitsu: pencils, botan: button, saikoro: dice, biidama: marble };
export const OMOCHA = { tsumikishiro: 1, merry: 1, ehon: 1, bikkuri: 1, fukiyu: 1, ahiru: 1, enpitsu: 1, botan: 1, saikoro: 1, biidama: 1 };
export const OMOCHA_UP = { tsumikishiro: 136, merry: 92, ehon: 92, bikkuri: 98, ahiru: 54, enpitsu: 108, botan: 40, saikoro: 32, biidama: 27 }; // 絵の 上の はし
export function omocha(k, bare) { card = !!bare; const s = DRAW[k](); card = false; return s; }
// よるに 明るい まま 見せる まど（部屋の 暗さの 上に かさねる）
export const omochaLit = k => { only = []; DRAW[k](); const s = only.join(''); only = null; return s; };
