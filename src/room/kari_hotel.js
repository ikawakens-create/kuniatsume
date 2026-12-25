// 「こおりの ホテル」の 仮の絵。足もとの まん中が 0,0。本物の 絵が ぜんぶ 入ったら、この ファイルは けす
import { crystal } from './crystal.js';
const LN = '#4a7196', C0 = '#f6fcff', C1 = '#dcf1fb', C2 = '#b4dcf1', C3 = '#86bfe2', C4 = '#5f9fcd', C5 = '#4682b5', INK = '#2f3f7e';
const V = '#5e58be', VD = '#433d98', VL = '#817cdb', SV = '#e6ebf5', SD = '#8b98bb', FE = '#8d86b4', FS = '#d8d3e8'; // ビロード・銀・白い 毛皮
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

// 面の 向きに 絵を はる：かべ向き（j と 高さ）、前の 面（i と 高さ）、上の 面
const onJ = (p, s) => `<g transform="matrix(-.894,.447,0,1,${I(...p).replace(' ', ',')})">${s}</g>`;
const onI = (p, s) => `<g transform="matrix(.894,.447,0,1,${I(...p).replace(' ', ',')})">${s}</g>`;
const onTop = (p, s) => `<g transform="matrix(.7,.35,-.7,.35,${I(...p).replace(' ', ',')})">${s}</g>`;
// 先の とがった アーチ（はば w、かたの 高さ y、てっぺん t。足もとが 0）
const ogee = (w, y, t) => `M${-w} 0V${-y}Q${f1(-w * .9)} ${f1(-(y + (t - y) * .62))} 0 ${-t}Q${f1(w * .9)} ${f1(-(y + (t - y) * .62))} ${w} ${-y}V0`;
const gem = (x, y, w, h, a = C0, b = C3) => pa(`M${f1(x - w)} ${f1(y - h * .3)}L${x} ${f1(y - h)}L${f1(x + w)} ${f1(y - h * .3)}L${x} ${y}z`, a, `stroke="${LN}" stroke-width=".8" stroke-linejoin="round"`) + pa(`M${x} ${f1(y - h)}L${f1(x + w)} ${f1(y - h * .3)}L${x} ${y}z`, b);
const curl = 'M0 0q-3 12-13 13q-7-1-5-6q4-3 5 2M0 0q3 12 13 13q7-1 5-6q-4-3-5 2'; // くるっとした つる

// すべりだい：高い 門から、ゆったりした S字で おりる。下は 水晶の 束、両がわは レースの ような 手すり
function slide() {
  const n = 30, W = .36, at = t => { const e = t < .08 ? 0 : (t - .08) / .92; return [-1.15 + 2.4 * t, -.1 + .5 * Math.sin(t * Math.PI * 1.9 + .55), 100 * (.5 + .5 * Math.cos(Math.PI * Math.min(1, e * 1.040) ** .82)) + 4]; };
  const P = Array.from({ length: n + 1 }, (_, k) => at(k / n)), side = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(n, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
  const e = (k, s, z = 0) => [P[k][0] + side[k][0] * W * s, P[k][1] + side[k][1] * W * s, P[k][2] + z], xy = (...a) => I(...e(...a)).split(' ').map(Number), mix = t => { const c = [[126, 240, 200], [110, 214, 240], [170, 150, 250], [235, 150, 225]], q = Math.min(2.999, t * 3), i = Math.floor(q); return `rgb(${c[i].map((v, m) => Math.round(v + (c[i + 1][m] - v) * (q - i))).join(',')})`; };
  const line = (s, z) => 'M' + P.map((_, k) => I(...e(k, s, z))).join('L'), back = (s, z) => P.map((_, k) => I(...e(n - k, s, z))).join('L');
  const g = (j, z) => I(-1.2, j - .02, z), gate = (w, y, t) => `M${g(-w, 0)}L${g(-w, y)}Q${g(-w * .9, y + (t - y) * .62)} ${g(0, t)}Q${g(w * .9, y + (t - y) * .62)} ${g(w, y)}L${g(w, 0)}`;
  let s = pa(`M${I(-1.4, -.6)}L${I(1.35, -.8)}L${I(1.35, .75)}L${I(-1.4, .8)}z`, '#1c2a5a', 'opacity=".13"');
  s += pa(`${gate(.56, 118, 166)}L${g(.42, 0)}L${g(.42, 116)}Q${g(.38, 140)} ${g(0, 150)}Q${g(-.38, 140)} ${g(-.42, 116)}L${g(-.42, 0)}z`, C1, O) + li(gate(.49, 117, 158), '#fff', 1.500);
  // 水晶の 束（おくから 手前へ）
  s += pa(`${line(1, -3)}L${I(P[n][0], P[n][1] + W * .5, 0)}L${I(e(0, 1)[0], e(0, 1)[1], 0)}z`, '#8fa9e6', '');
  for (let k = 0; k < n - 2; k += 2) { const [x, y] = xy(k, 1, -2), z = P[k][2] - 2, w = 4.200 + (k % 3) * .9, dn = y + z, c = ['#eaf8ff', '#c9d2fa', '#b9e6f6'][k / 2 % 3]; if (z < 9) continue; s += pa(`M${f1(x - w)} ${f1(y + 7)}L${x} ${f1(y - 1)}L${f1(x + w)} ${f1(y + 7)}L${f1(x + w * .8)} ${f1(dn)}L${x} ${f1(dn + 3)}L${f1(x - w * .8)} ${f1(dn)}z`, c, `stroke="${C4}" stroke-width=".9" stroke-linejoin="round"`) + pa(`M${x} ${f1(y - 1)}L${f1(x + w)} ${f1(y + 7)}L${f1(x + w * .8)} ${f1(dn)}L${x} ${f1(dn + 3)}z`, '#7f9be0', 'opacity=".45"') + li(`M${f1(x - w * .4)} ${f1(y + 10)}V${f1(Math.max(y + 11, dn - 6))}`, '#fff', 1.200); }
  for (const [k, h, w] of [[4, 34, 5], [9, 26, 4.500], [14, 22, 4], [19, 15, 3.500], [1, 24, 4]]) { const [x, y] = I(e(k, 1)[0] + .06, e(k, 1)[1] + .16, 0).split(' ').map(Number); s += gem(x, y + 2, w, h, '#f4fbff', '#9fb4ee'); }
  // おくの 手すり（とがった アーチの レース）
  let lace = '', top = 'M' + P.slice(2).map((_, k) => I(...e(k + 2, -1, 24))).join('L');
  for (let k = 2; k < n - 1; k += 2) { const a = I(...e(k, -1, 4)), b = I(...e(k + 1, -1, 22)), c = I(...e(k + 2, -1, 4)); lace += `M${a}Q${I(...e(k, -1, 16))} ${b}Q${I(...e(k + 2, -1, 16))} ${c}`; }
  const [ex, ey] = xy(n, -1, 24); top += `q-7 2-8 8q1 5 5 3q3-3-1-5M${ex} ${ey}L${I(...e(n, -1, 2))}`;
  s += pa(`${top.split('q')[0]}L${P.slice(2).map((_, k) => I(...e(n - k, -1, 2))).join('L')}z`, '#eaf6ff', 'opacity=".5"') + li(lace, C4, 2.400) + li(lace, '#fff', 1.200) + li(top, C5, 4) + li(top, C0, 2.300);
  for (let k = 0; k < n; k++) s += pa('M' + [e(k, -1), e(k + 1, -1), e(k + 1, 1), e(k, 1)].map(p => I(...p)).join('L') + 'z', mix(k / n), `stroke="${mix(k / n)}" stroke-width=".8"`);
  s += li(line(-.4, .5), '#fff', 2.200) + li(line(.3, .5), '#ffffff90', 1.500);
  // 前の ふち と、下に たれる レース
  s += pa(`${line(1, 6)}L${back(1, -3)}z`, C0, O);
  let hang = '', dots = ''; for (let k = 1; k < n - 1; k += 2) { hang += `M${I(...e(k, 1, -3))}Q${I(...e(k, 1, -9))} ${I(...e(k + 1, 1, -13))}Q${I(...e(k + 2, 1, -9))} ${I(...e(Math.min(n, k + 2), 1, -3))}`; const [x, y] = xy(k + 1, 1, -14); if (P[k][2] > 15) dots += el(x, y, 1.500, 1.900, '#fff', `stroke="${C4}" stroke-width=".6"`); }
  s += pa(hang, '#f6fcff', `stroke="${C4}" stroke-width=".9"`) + dots;
  const [fx, fy] = xy(n, 1, 6); s += li(`M${fx} ${fy}q-7 2-8 8q1 5 5 3q3-3-1-5`, C5, 3.800) + li(`M${fx} ${fy}q-7 2-8 8q1 5 5 3q3-3-1-5`, C0, 2.200);
  // 門の 柱と かざり
  const [ax, ay] = g(0, 166).split(' ').map(Number);
  return s + [-.49, .49].map(j => { const [x, y] = g(j, 118).split(' ').map(Number); return gem(x, y + 4, 4, 15, C0, '#9fb4ee'); }).join('') + `<g transform="translate(${ax},${ay + 3})">${crystal(13, C5, 3.200, C5)}${crystal(13, C0, 1.500, '#fff')}</g>`;
}
// らせん階段：まん中の 水晶の 柱を 1まわり半して、かべの 門へ のぼる。段は オーロラ色
const spiral = () => {
  const N = 27, R = 1.06, TOP = 112, rad = Math.PI / 180, mix = t => { const c = [[235, 150, 225], [170, 150, 250], [110, 214, 240], [126, 240, 200]], q = Math.min(2.999, t * 3), i = Math.floor(q); return `rgb(${c[i].map((v, m) => Math.round(v + (c[i + 1][m] - v) * (q - i))).join(',')})`; };
  const pt = (d, r, z) => [f1(Math.cos(d * rad) * r * 39.600), f1(Math.sin(d * rad) * r * 19.800 - z)], M = l => 'M' + l.map(p => p.join(' ')).join('L');
  const steps = Array.from({ length: N }, (_, k) => {
    const a = 140 - k * 20, b = a - 20, z = 5 + (TOP - 5) * k / (N - 1), r = k < 2 ? 1.200 - k * .07 : R, mid = Math.sin((a - 10) * rad), arc = (h, q = r) => [0, 1, 2, 3, 4].map(m => pt(a - m * 5, q, h)), t = k / (N - 1), low = k ? 7 : 5;
    const tread = pa(M([pt(a, .1, z), ...arc(z), pt(b, .1, z)]) + 'z', mix(t), `stroke="#fff" stroke-width="1.100" stroke-linejoin="round"`) + li(M(arc(z, r * .8)), '#ffffffb0', 1);
    const face = mid > -.15 ? pa(M([...arc(z), ...arc(z - low).reverse()]) + 'z', C0, `stroke="${C4}" stroke-width=".8" stroke-linejoin="round"`) : '', under = mid <= -.15 ? pa(M([pt(a, .1, z - 5), ...arc(z - 5), pt(b, .1, z - 5)]) + 'z', '#8fa4e4') : '';
    const riser = pa(M([pt(a, .1, z), pt(a, r, z), pt(a, r, z - 4.500), pt(a, .1, z - 4.500)]) + 'z', '#a9b6ee');
    const [x0, y0] = pt(a, r * .98, z), [x1, y1] = pt(b, r * .98, z + 4), [xm, ym] = pt(a - 10, r * .98, z + 2), H = 17, d = `M${x0} ${y0}V${f1(y0 - H)}M${x0} ${y0}Q${x0} ${f1(y0 - 11)} ${xm} ${f1(ym - H + 2)}Q${x1} ${f1(y1 - 11)} ${x1} ${y1}`, top = `M${x0} ${f1(y0 - H)}L${x1} ${f1(y1 - H)}`;
    const rail = k ? li(d, C4, 2) + li(d, '#fff', 1.050) + li(top, C5, 3.600) + li(top, C0, 2) : '';
    return { mid, z, s: mid > 0 ? riser + face + tread + rail : rail + under + riser + tread + face };
  });
  const col = pa(`M-4.500 0V-126L0-134L4.500-126V0L0 3z`, C1, O) + pa('M0-134L4.500-126V0L0 3z', '#a9b6ee') + li('M-2-4V-122', '#fff', 1.300);
  // かべの 門と おどりば
  const g = (i, z) => I(i, -.84, z), gate = (w, y, t) => `M${g(.02 - w, TOP - 6)}L${g(.02 - w, y)}Q${g(.02 - w * .9, y + (t - y) * .62)} ${g(.02, t)}Q${g(.02 + w * .9, y + (t - y) * .62)} ${g(.02 + w, y)}L${g(.02 + w, TOP - 6)}`, [fx, fy] = g(.02, 158).split(' ').map(Number);
  const door = pa(gate(.42, 134, 156) + 'z', '#6f7fd6', `stroke="${C5}" stroke-width="5"`) + pa(gate(.42, 134, 156) + 'z', '#7f8fe0', 'stroke="#f6fcff" stroke-width="3"') + `<g transform="translate(${fx},${fy + 1})">${crystal(10, C5, 2.800, C5)}${crystal(10, C0, 1.300, '#fff')}</g>`;
  const by = s => s.sort((p, q) => p.z - q.z).map(p => p.s).join('');
  const base = [[-34, 13, 5, 17], [36, 9, 5, 24], [27, 16, 4, 15], [43, 3, 4, 17]].map(([x, y, w, h]) => gem(x, y, w, h, '#f4fbff', '#9fb4ee')).join('');
  return el(2, 2, 49, 24.500, '#1c2a5a', 'opacity=".16"') + el(0, 0, 44, 22, '#8fa4e4', O) + el(0, -3, 44, 22, C0, O) + `<g transform="translate(0,-3) scale(1,.5)">${crystal(40, '#a9c0ee', 2)}</g>` + door + by(steps.filter(p => p.mid <= 0)) + col + by(steps.filter(p => p.mid > 0)) + base;
};
const bed = () => {
  const post = j => { const [x, y] = I(-.86, j).split(' ').map(Number); return pa(`M${x - 2.200} ${y}V${y - 80}h4.400V${y}z`, C1, O) + li(`M${x - .8} ${y - 6}V${y - 77}`, '#fff', 1) + el(x, y - 26, 3.600, 1.800, SV, O) + el(x, y - 78, 4, 2, SV, O) + gem(x, y - 78, 4, 15, C0, '#9fb4ee'); };
  // 霜の ような うすい カーテン（柱から ななめに たれる）
  const veil = (j, d) => { const p = (u, z) => I(-.86 + u, j + d * .02, z); return pa(`M${p(0, 76)}Q${p(.5, 70)} ${p(.62, 40)}Q${p(.56, 20)} ${p(.7, 3)}Q${p(.4, 6)} ${p(.32, 1)}Q${p(.16, 5)} ${p(0, 2)}z`, '#f4fbff', `opacity=".62" stroke="#a9b9e6" stroke-width="1"`) + li(`M${p(.08, 72)}Q${p(.24, 60)} ${p(.2, 6)}M${p(.16, 70)}Q${p(.42, 60)} ${p(.44, 7)}`, '#fff', 1.200); };
  const fringe = l => { let d = ''; l.forEach(([a, b, m]) => { for (let q = 0; q < m; q++) { const t = (q + .5) / m, [x, y] = I(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 7).split(' ').map(Number); d += el(x, y, 5.600, 5, '#fff', `stroke="${FE}" stroke-width="1"`); } }); l.forEach(([a, b, m]) => { for (let q = 0; q < m; q++) { const t = (q + .5) / m, [x, y] = I(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 8).split(' ').map(Number); d += el(x, y, 4.600, 4, '#fff') + li(`M${f1(x - 2)} ${f1(y + 2)}q2 1.500 4 0`, FS, 1); } }); return d; };
  return poly([[-.95, -.9], [1, -.9], [1, .95], [-.95, .95]], '#1c2a5a', 'opacity=".15"') + post(-.84) + veil(-.8, 1) +
    onJ([-.84, 0, 20], pa(ogee(23, 14, 50) + 'z', V, `stroke="${SV}" stroke-width="3"`) + pa(ogee(23, 14, 50) + 'z', 'none', `stroke="${SD}" stroke-width=".8"`)) + onJ([-.84, 0, 47], crystal(31, C5, 5.500, C5) + crystal(31, C0, 2.800, '#e8f6ffee')) +
    [[.86, -.74], [.86, .78], [-.7, .78]].map(([i, j]) => { const [x, y] = I(i, j).split(' ').map(Number); return pa(`M${x - 3} ${y - 9}q-3 5 0 9h6q3-4 0-9z`, SV, `stroke="${SD}" stroke-width="1"`); }).join('') +
    poly([[-.8, .82, 26], [.9, .82, 26], [.9, .82, 7], [-.8, .82, 7]], V, '') + poly([[.9, .82, 26], [.9, -.78, 26], [.9, -.78, 7], [.9, .82, 7]], VD, '') + poly([[-.8, -.78, 27], [.9, -.78, 27], [.9, .82, 27], [-.8, .82, 27]], VL, `stroke="${VD}" stroke-width="1"`) +
    [-.45, 0, .45].map(i => onI([i + .1, .82, 23], `<g transform="scale(.42)">${li(curl, SV, 3)}</g>`)).join('') + [-.4, .1, .55].map(j => `<g transform="matrix(.894,-.447,0,1,${I(.9, j, 23).replace(' ', ',')})"><g transform="scale(.42)">${li(curl, '#c9d0ec', 3)}</g></g>`).join('') +
    fringe([[[.9, -.78], [.9, .82], 7], [[.9, .82], [-.8, .82], 8]]) + onTop([.38, .02, 27], crystal(27, '#eef2ff', 2.600)) +
    // 毛皮の おりかえし
    Array.from({ length: 7 }, (_, q) => { const [x, y] = I(-.2, -.72 + q * .245, 28).split(' ').map(Number); return el(x, y, 7.500, 5.400, '#fff', `stroke="${FE}" stroke-width="1"`); }).join('') + Array.from({ length: 7 }, (_, q) => { const [x, y] = I(-.2, -.72 + q * .245, 28.500).split(' ').map(Number); return el(x, y, 6.600, 4.600, '#fff') + li(`M${f1(x - 2)} ${f1(y + 2.500)}q2.500 1 5-1`, FS, 1); }).join('') +
    [-.4, .38].map(j => { const [x, y] = I(-.56, j, 33).split(' ').map(Number); return pa(`M${x - 16} ${y - 6}Q${x} ${y - 13} ${x + 16} ${y - 5}Q${x + 13} ${y + 2} ${x + 16} ${y + 8}Q${x} ${y + 13} ${x - 16} ${y + 6}Q${x - 13} ${y} ${x - 16} ${y - 6}z`, '#fff', `stroke="${FE}" stroke-width="1.100"`) + li(`M${x - 10} ${y + 5}q10 4 20 1`, FS, 1.600); }).join('') + (([x, y]) => pa(`M${x - 9} ${y - 4}L${x + 1} ${y - 11}L${x + 11} ${y - 3}L${x + 1} ${y + 5}z`, VL, `stroke="${VD}" stroke-width="1" stroke-linejoin="round"`) + `<g transform="translate(${x + 1},${y - 3})">${crystal(6, '#eef2ff', 1)}</g>`)(I(-.4, 0, 34).split(' ').map(Number)) +
    post(.86) + veil(.9, 1);
};
const desk = () => { // 前は 3つの アーチと 細い 柱
  const col = (i, j) => { const [x, y] = I(i, j).split(' ').map(Number); return pa(`M${x - 1.900} ${y - 3}V${y - 32}h3.800V${y - 3}z`, C0, O) + el(x, y - 2, 3.400, 1.900, SV, O) + el(x, y - 32, 3.400, 1.800, SV, O); };
  const [bx, by] = I(.2, .3, 43).split(' ').map(Number), [kx, ky] = I(-.02, .3, 43).split(' ').map(Number);
  return poly([[-1, -.42], [1.040, -.42], [1.040, .52], [-1, .52]], '#1c2a5a', 'opacity=".15"') + block(-.86, -.3, .86, .3, 0, 34, C1, '#a9b6ee', '#8596dc') +
    [-.57, 0, .57].map(i => onI([i, .31, 2], pa(ogee(7.800, 14, 28) + 'z', V, `stroke="${C0}" stroke-width="2.600"`) + pa(ogee(7.800, 14, 28) + 'z', 'none', `stroke="${C4}" stroke-width=".7"`) + `<g transform="translate(0,-13)">${crystal(i ? 6 : 8, SV, 1.300)}</g>`)).join('') + `<g transform="matrix(.894,-.447,0,1,${I(.87, 0, 2).replace(' ', ',')})">${pa(ogee(7.800, 14, 28) + 'z', VD, `stroke="${C1}" stroke-width="2.200"`)}</g>` +
    [[.9, -.32], [-.88, .36], [-.29, .36], [.29, .36], [.9, .36]].map(c => col(...c)).join('') +
    // やわらかい 丸みの ある 天板
    [[37, 40, '#8ea6dc'], [40, 43, C0]].map(([a, z, c]) => pa(`M${I(-1, -.36, z)}L${I(.86, -.42, z)}Q${I(1.040, -.42, z)} ${I(1.040, -.28, z)}L${I(1.040, .34, z)}Q${I(1.040, .5, z)} ${I(.86, .48, z)}L${I(-.86, .48, z)}Q${I(-1.020, .48, z)} ${I(-1.020, .32, z)}z`, c, O)).join('') +
    li(`M${I(-.9, .4, 43)}L${I(.84, .4, 43)}Q${I(.96, .4, 43)} ${I(.96, .26, 43)}L${I(.96, -.3, 43)}`, '#b9c6ea', 1) + pa(`M${kx - 7} ${ky}L${kx + 1} ${ky + 4}L${kx + 6} ${ky}L${kx - 2} ${ky - 4}z`, '#3f6fc9', `stroke="${INK}" stroke-width=".8"`) + pa(`M${bx - 4.500} ${by}Q${bx - 4.500} ${by - 7} ${bx} ${by - 7}Q${bx + 4.500} ${by - 7} ${bx + 4.500} ${by}z`, SV, `stroke="${SD}" stroke-width="1"`) + el(bx, by - 8, 1.300, 1.300, SV, `stroke="${SD}" stroke-width=".8"`);
};
const fire = () => { // とがった アーチの だんろ。アーチの 上に 水晶が ならぶ
  const p = (i, j, z) => I(i, j, z), F = .4, B = -.34, w = .46, sh2 = z => z, arc = (j, k = 1) => `M${p(-w * k, j, 0)}L${p(-w * k, j, 34)}Q${p(-w * .85 * k, j, 56)} ${p(0, j, 68)}Q${p(w * .85 * k, j, 56)} ${p(w * k, j, 34)}L${p(w * k, j, 0)}`;
  const on = t => { const a = [w, 34], b = [w * .85, 56], c = [0, 68], u = Math.abs(t), q = 1 - u, x = u * u * a[0] + 2 * u * q * b[0], z = u * u * a[1] + 2 * u * q * b[1] + q * q * c[1]; return [Math.sign(t) * x, z]; };
  return sh(21) + pa(`M${p(w, F, 0)}L${p(w, B, 0)}L${p(w, B, 34)}Q${p(w * .85, B, 56)} ${p(0, B, 68)}L${p(0, F, 68)}Q${p(w * .85, F, 56)} ${p(w, F, 34)}z`, '#8fa4e4', O) + li(`M${p(w, .02, 3)}L${p(w, .02, 36)}Q${p(w * .85, .02, 56)} ${p(.04, .02, 67)}`, '#c6d2f8', 1.600) + pa(`${arc(F)}z`, C1, O) +
    onI([0, F, 3], pa(ogee(9.500, 20, 42) + 'z', '#322f74', `stroke="${SV}" stroke-width="2.400"`) + pa(ogee(9.500, 20, 42) + 'z', 'none', `stroke="${SD}" stroke-width=".7"`) + pa('M-6.500 0Q-8-9-3-15Q-3-10-1-10Q-1-22 2-29Q3-18 6-14Q9-6 6 0z', '#4fe0b0') + pa('M-4 0Q-5-6-1-10Q0-16 2-19Q3-11 5-7Q6-2 4 0z', '#b28cff') + pa('M-1.500 0Q-2-4 1-8Q3-4 2.500 0z', '#f4eaff')) + night(gl(0, -10, 24, 24, .9, 'rGm')) +
    [-w, w].map(i => { const [x, y] = p(i * .97, F).split(' ').map(Number); return pa(`M${x - 2.300} ${y}V${y - 36}h4.600V${y}z`, C0, O) + el(x, y, 4, 2.200, SV, O) + el(x, y - 36, 4, 2.100, SV, O) + gem(x, y - 36, 3.200, 12, C0, '#9fb4ee'); }).join('') +
    [-.75, -.5, -.25, .25, .5, .75, 0].map((t, k) => { const [i, z] = on(t), [x, y] = p(i, F, z).split(' ').map(Number); return gem(x, y + 2, k === 6 ? 4.200 : 3, k === 6 ? 20 : 12 - Math.abs(t) * 3, C0, k % 2 ? '#a9b4f0' : C3); }).join('');
};
const deer = () => { // すらっと 立つ 氷の 彫刻
  const ant = 'M-10-70Q-19-78-19-92M-18-83L-27-88M-19-88L-14-97M-6-70Q3-77 6-90M3-80L12-83M5-86L0-95', tips = [[-19, -92], [-27, -88], [-14, -97], [6, -90], [12, -83], [0, -95]];
  return sh(17) + el(0, 0, 19, 8, '#8fa4e4', O) + el(0, -3, 19, 8, C0, O) + li('M-12-3q12 5 24 0', '#c6d2f8', 1.300) +
    pa('M3-30L5-19L3.500-5H7L9.500-19L10-30z', C4, O) + pa('M-11-36L-19-27L-16-17L-12.500-18L-14.500-26L-5-31z', C4, O) +
    pa('M-11-44Q-2-50 8-47Q17-45 16.500-36Q16-28 10-28Q0-25-7-29Q-13-34-11-44z', C1, O) + pa('M-6-29Q4-30 16.500-36Q16-28 10-28Q0-25-7-29z', '#8fb0ea') + pa('M16-44q5-3 4 3q-2 2-4 1z', C0, O) +
    pa('M-10-35L-7-20L-8.500-4H-4.500L-3-20L-2-31z', C1, O) + pa('M-6-33L-4.500-20L-6-4H-4.500L-3-20L-2-31z', '#8fb0ea') + pa('M7-34Q9-23 13-20L11-4H15L17.500-20Q15-28 16.500-37z', C1, O) + pa('M13-35Q12-25 15.500-20L13.500-4H15L17.500-20Q15-28 16.500-37z', '#8fb0ea') +
    pa('M-11-41Q-17-54-13-64L-4-63Q-4-52 2-46Q-3-35-11-41z', C0, O) + pa('M-6-62L-4-63Q-4-52 2-46Q-1-39-6-39Q-8-52-6-62z', '#a9c4f0') + pa('M-5-68l9-5l-4 9z', C2, O) + pa('M-25-60Q-26-64-21-66L-13-72Q-5-72-4-66Q-5-59-13-58L-21-56.500Q-25-57-25-60z', C0, O) + pa('M-13-58Q-5-59-4-66Q-9-61-20-58z', '#a9c4f0') + el(-24.500, -61.500, 1.700, 1.400, INK) + el(-13.500, -65.500, 1.500, 2, INK) +
    li(ant, '#6a74c8', 4) + li(ant, '#e9f3ff', 2.200) + tips.map(([x, y]) => gem(x, y + 4, 2.500, 9, '#f6fbff', '#a99bf0')).join('') + pa('M-12-46Q-6-42 0-47L-1-43Q-7-38-12-42z', V, `stroke="${VD}" stroke-width=".7"`) + el(-7, -40, 2.600, 3, SV, `stroke="${SD}" stroke-width=".9"`);
};
const juice = () => { // カウンターに のる 大きさ。細い 足の グラスを 3だん
  const cup = (x, y, c) => pa(`M${x - 5.500} ${y - 17}Q${x - 5} ${y - 9} ${x} ${y - 8}Q${x + 5} ${y - 9} ${x + 5.500} ${y - 17}z`, '#f4fbff', `stroke="${LN}" stroke-width="1"`) + pa(`M${x - 5} ${y - 14.500}Q${x - 4.300} ${y - 9.300} ${x} ${y - 8.700}Q${x + 4.300} ${y - 9.300} ${x + 5} ${y - 14.500}z`, c) + li(`M${x} ${y - 8}V${y - 1}M${x - 3} ${y}H${x + 3}`, LN, 1.500), tray = (y, r) => el(0, y + 1.500, r, r * .36, SD) + el(0, y, r, r * .36, SV, `stroke="${SD}" stroke-width="1"`);
  const P = '#f77fb8', U = '#9a6ae6', A = '#58cbe8';
  return sh(13) + tray(-2, 18) + li('M0-3V-40', SD, 2.400) + cup(-10, -3, A) + cup(10, -3, U) + cup(0, 0, P) + tray(-20, 12.500) + cup(-5.800, -20, U) + cup(5.800, -19, P) + tray(-38, 6.500) + cup(0, -38, A) + gem(0, -54, 3.600, 12, '#fff', '#c7b4ff');
};
const cloak = () => { // 氷の 枝の 台に、白い 毛皮の ふちの 青い マントと 白い 耳あて
  const tree = 'M1-2Q-2-30 1-56Q2-74 0-90M0-60Q9-66 19-77M10-69Q14-70 21-68M0-74Q-7-80-13-90M0-82Q5-88 8-97', B = '#3f74cf', BD = '#2b4f9f', fur = l => l.map(([x, y, r]) => el(x, y, r, r * .9, '#fff', `stroke="${FE}" stroke-width=".9"`)).join('') + l.map(([x, y, r]) => el(x, y, r - .9, r * .9 - .9, '#fff')).join('');
  return sh(15) + pa('M-13 0L-7-8L-2-4L3-10L7-4L13-1L6 4L-6 4z', C1, O) + li(tree, C5, 5.500) + li(tree, C0, 3.200) + [[19, -77], [-13, -90], [8, -97], [21, -68]].map(([x, y]) => gem(x, y + 3, 2.600, 9, C0, '#a9b4f0')).join('') +
    '<g transform="translate(0,-1) scale(.92,.86)">' + pa('M-10-76Q-1-82 5-75Q9-60 11-40Q12-26 15-14Q8-9 3-13Q-3-8-9-12Q-15-8-21-13Q-17-30-15-46Q-14-64-10-76z', B, `stroke="${BD}" stroke-width="1.200" stroke-linejoin="round"`) + pa('M5-75Q9-60 11-40Q12-26 15-14Q8-9 3-13Q5-40-1-72z', BD, 'opacity=".55"') + li('M-9-66Q-14-40-14-18M-4-66Q-6-40-6-17', '#7fa6ea', 1.500) + `<g transform="translate(-8,-30)">${crystal(6.500, SV, 1.200)}</g>` +
    fur([[-20, -12, 4], [-14, -9, 4], [-8, -11, 4], [-2, -9, 4], [4, -12, 4], [10, -10, 4], [15, -13, 4], [-11, -75, 4.500], [-5, -79, 4.500], [2, -78, 4.500], [6, -73, 4.200], [-8, -70, 4], [-1, -69, 4.200]]) + el(-3, -67, 2, 2, SV, `stroke="${SD}" stroke-width=".9"`) + '</g>' +
    li('M13-63Q14-76 20-76Q27-76 27-63', SD, 2.600) + li('M13-63Q14-76 20-76Q27-76 27-63', SV, 1.300) + fur([[13, -60, 5.200], [27, -60, 5.200]]);
};
const rug = () => { // 雪の 結晶の 形の 白い 毛皮
  const ring = (r, d, y) => Array.from({ length: 43 }, (_, k) => { const a = k * Math.PI / 21, q = r + d * Math.cos(a * 6); return `${k ? 'A3.200 2.400 0 0 1 ' : 'M'}${f1(Math.sin(a) * q)} ${f1(-Math.cos(a) * q * .5 + y)}`; }).join('') + 'z'; // もこもこの ふち
  return pa(ring(37, 9, 4), '#5b6fb8', 'opacity=".5"') + pa(ring(36, 9, 1.500), FS, `stroke="${FE}" stroke-width="1.300" stroke-linejoin="round"`) + pa(ring(34.500, 9, -.8), '#fff') + `<g transform="scale(1,.5)">${crystal(33, '#cfc6ea', 2.400)}</g>` + li('M-31 0q3-2 5 0M26 2q3-2 5 0M-12-13q3-2 5 0M9 13q3-2 5 0', FS, 1.200);
};
export const HOTEL = {
  iceslide: slide, icespiral: spiral,
  icechandelier: () => { // 雪の 結晶の 形（ななめ 上から 見た 向き）。はりの 下に つるす
    const tip = Array.from({ length: 6 }, (_, k) => { const a = Math.PI * (k / 3 + 1 / 6); return [f1(Math.cos(a) * 30), f1(36 + Math.sin(a) * 16.500)]; });
    const drop = ([x, y], l, c) => pa(`M${x} ${y}l2.800 5L${x} ${f1(y + l)}l-2.800 ${f1(5 - l)}z`, c, `stroke="${LN}" stroke-width=".7"`), flake = (c, w, f, y = 36) => `<g transform="translate(0,${y}) scale(1,.55) rotate(30)">${crystal(34, c, w, f)}</g>`;
    const candle = ([x, y]) => pa(`M${x - 1.700} ${y}v-8h3.400v8z`, '#fff', `stroke="${C4}" stroke-width=".6"`) + pa(`M${x} ${y - 16}q3 4 0 7q-3-3 0-7z`, '#ffc257') + night(gl(x, y - 11, 9, 9, .7));
    return li('M0 0V16', C4, 2.400) + li('M0 0V16', C1, 1.200) + li(tip.map(([x, y]) => `M0 16L${f1(x * .6)} ${f1(36 + (y - 36) * .6)}`).join(''), C2, 1) + el(0, 16, 3.200, 3.200, C0, O) + tip.filter(t => t[1] < 36).map(candle).join('') + flake(C5, 4.500, C5, 37.500) + flake(C0, 2.400, '#ffffffd0') + tip.filter(t => t[1] >= 36).map(t => drop(t, 13, C1) + candle(t)).join('') + pa('M0 37L5 42L0 56L-5 42z', C1, O) + pa('M0 37L5 42L0 56z', C3);
  },
  furbed: bed, icedesk: desk, aurorafire: fire, icedeer: deer, juicetower: juice, hatstand: cloak, furrug: rug,
};
export const HOTEL_UP = { iceslide: 134, icespiral: 150, furbed: 70, icedesk: 41, aurorafire: 70, icedeer: 92, juicetower: 62, hatstand: 98, furrug: 0 };
