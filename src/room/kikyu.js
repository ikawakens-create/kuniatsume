// ヨーロッパの にわ「ヨーロッパの ききゅうまつり」。15の 国が、そのまま 花の 地図に なる。国の 物を 当てると、その 国に 花が さき、国旗が 立ち、気球が あがる
// 絵の 作り方は data/kikyu_art.py（items/kikyu/ と kikyu_basho.js）。物の 場所は 国の 場所なので、うごかせない（しまう・だす だけ）
import BASHO from './kikyu_basho.js';
const V = 1; // items/kikyu/ の 絵を かえたら ふやす
const f = v => Math.round(v * 10) / 10;
const im = (n, x, y, w, h = w, a = '') => `<image href="items/kikyu/${n}.webp?v=${V}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"${a}/>`;
const rnd = k => () => (k = k * 16807 % 2147483647) / 2147483647;
const X0 = -300, X1 = 660, HZ = 186; // けしきの 左・右の はし（広い 画面まで）と、空と 海の さかい目
export const OSHIRO = 'house_22';

// 国 → 景品・旗の 場所・気球の 場所 [まん中の x, y, 大きさ]。うしろから 手前への 順
const KUNI = {
  lu: ['item_lu_2', [207, 313], [260, 219, .37]], be: ['item_be_4', [186, 302], [214, 180, .42]], nl: ['item_nl_4', [205, 281], [250, 112, .48]], ie: ['item_ie_4', [12, 272], [8, 212, .5]], de: ['item_de_4', [296, 284], [308, 174, .5]], gb: ['item_gb_4', [70, 256], [58, 140, .52]],
  ad: ['item_ad_2', [144, 404], [186, 362, .36]], ch: ['item_ch_4', [262, 355], [244, 335, .4]], sm: ['item_sm_2', [293, 386], [288, 459, .43]], it: ['item_it_4', [327, 432], [358, 364, .48]], mc: ['item_mc_2', [224, 389], [208, 455, .485]], at: ['item_at_4', [300, 343], [356, 218, .52]], pt: ['item_pt_4', [4, 438], [5, 358, .54]], es: ['item_es_4', [92, 436], [72, 357, .545]],
};
const USHIRO = ['lu', 'be', 'nl', 'ie', 'de', 'gb']; // お城より うしろの 気球
const HATA = { ...Object.fromEntries(Object.entries(KUNI).map(([k, v]) => [k, v[1]])), fr: [188, 336] }, CHIISAI = ['be', 'lu', 'nl', 'mc', 'ad', 'sm'];
const SEMAI = { nl: [232, 97, .44], be: [214, 186, .42] }; // はばの せまい 画面では、右上の ボタンに かくれない 所
const semai = () => typeof innerWidth === 'number' && innerWidth < 340;
const hiroi = () => typeof innerWidth === 'number' && (innerHeight - 196) / 456 < innerWidth / 420; // よこに 広い 画面（パソコンなど）では、地図の 右の はしを うすく けす
const kikyu = k => semai() && SEMAI[k] || KUNI[k][2];
export const KIKYU_SOTO = Object.values(KUNI).map(([id]) => [id]);
// あつめた 数で 豪華に: 5 ヨット、9 空が 明るく なる・お城の 気球が 大きく なる、12 にじ、ぜんぶ お城が うかぶ・花びらが まう
const dan = (n, all) => n >= all ? 4 : n >= 12 ? 3 : n >= 9 ? 2 : n >= 5 ? 1 : 0;

// 遠くの 小さな 気球: 買った「ヨーロッパの ほかの 国」1つに 1こ、その 国旗の 色で うかぶ。HOKA は 絵（tooku）の 中の 順
const HOKA = 'no se fi dk is ee lv lt pl cz sk hu si hr rs me al mk bg ro gr md mt li ba xk va ru ua by ge am az'.split(' ');
export const tooiKuni = own => HOKA.filter(k => own(k));
const SORA = [[9, 143, 1.01], [83, 69, 1.06], [307, 98, .89], [373, 100, .99], [155, 36, 1], [100, 35, .76], [352, 132, .69], [186, 49, .61], [2, 98, .58], [336, 104, .66], [204, 28, .7], [125, 36, .68], [65, 36, .73], [-16, 123, .78], [223, 42, .43], [20, 112, .47], [285, 101, .44], [250, 172, .54], [209, 106, .45], [370, 148, .43], [-17, 91, .43], [270, 171, .51], [-20, 153, .4], [181, 24, .51], [199, 126, .48], [213, 62, .41], [346, 157, .43], [92, 128, .41], [227, 24, .42], [190, 82, .44], [350, 92, .4], [59, 79, .42], [23, 93, .41], [380, 129, .45]];
const tooku = (l, y) => l.map((k, n) => { const [x, py, s] = SORA[n], c = HOKA.indexOf(k), h = 21 * 109 / 72; return `<g opacity="${f(.66 + s * .4)}">${y ? `<circle cx="${x}" cy="${py}" r="${f(21 * s)}" fill="url(#kLt)" opacity=".75"/>` : ''}<svg x="${f(x - 10.5 * s)}" y="${f(py - 12 * s)}" width="${f(21 * s)}" height="${f(h * s)}" viewBox="${c % 6 * 72} ${Math.floor(c / 6) * 109} 72 109">${im('tooku' + y, 0, 0, 432, 654)}</svg></g>`; }).join('');

// ---- けしき（空・海・花の 地図） ----
const KUMO = [.423, .683, .623, .643]; let kq = 0;
const kumo = (x, y, s, n) => { const k = [0, 2, 1, 3, 0, 1, 2][kq++ % 7], w = [104, 92, 84, 66][k] * s, h = w * KUMO[k]; return im(`ku${k}${n}`, x - w / 2, y + 17 * s - h, w, h); };
const grad = (id, y1, y2, l) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y2}">${l.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const hikari = (id, l) => `<radialGradient id="${id}">${l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const YOTTO = [[96, 494, 1.1, 1], [352, 486, .95, 0], [0, 496, .8, 2]];
export function kikyuShell(night, sky, n, all, c) {
  const d = dan(n, all), y = night ? '_y' : '', ha = d >= 2; kq = 0;
  let s = '<defs><filter id="nKg" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .87 0 0 0 0 .95 0 0 0 0 .97 0 0 0 1 0"/></filter><filter id="kIe" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".74"/><feFuncG type="linear" slope=".7"/><feFuncB type="linear" slope=".9"/></feComponentTransfer></filter>' +
    grad('kSo', -110, HZ, night ? [[0, '#141440'], [.55, '#2e2a78'], [1, '#7a4f9e']] : ha ? [[0, '#4f9df2'], [.55, '#93cdfb'], [1, '#fff0cf']] : [[0, '#8fb4dc'], [.55, '#b9d2e8'], [1, '#e4ecee']]) +
    grad('kUm', HZ, 540, night ? [[0, '#4a4a9a'], [.25, '#2c3a88'], [1, '#16205c']] : [[0, '#a5e6f4'], [.25, '#62cdeb'], [1, '#27a3da']]) +
    hikari('kLt', [[0, '#ffd27a', .9], [1, '#ff9a4a', 0]]) + hikari('kAk', [[0, '#ffb054', .6], [.6, '#ff9646', .22], [1, '#ff8c46', 0]]) + hikari('kOs', [[0, '#ffcd78', .95], [.55, '#ffaa50', .5], [1, '#ff8c46', 0]]) +
    '<radialGradient id="kRy" gradientUnits="userSpaceOnUse" cx="150" cy="176" r="330"><stop offset="0" stop-color="#fff6d0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient></defs>' +
    `<rect x="-900" y="-900" width="2160" height="${HZ + 912}" fill="url(#kSo)"/>`;
  let r = rnd(77);
  if (night) s += [.7, 1.4, 2.1].map((w, i) => { let p = ''; for (let k = 0; k < 110; k++) p += `M${f(X0 + r() * (X1 - X0))} ${f(-240 + r() * (HZ + 230))}h0`; return `<path d="${p}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${[.6, .75, .9][i]}"/>`; }).join('');
  else if (ha) { let p = ''; for (let k = 0; k < 18; k++) { const a = k * Math.PI / 9 + .1, b = a + .16; p += `M150 176L${f(150 + Math.cos(a) * 620)} ${f(176 + Math.sin(a) * 620)}L${f(150 + Math.cos(b) * 620)} ${f(176 + Math.sin(b) * 620)}Z`; } s += `<path d="${p}" fill="url(#kRy)" opacity="${d >= 4 ? .55 : .3}"/>`; }
  if (d >= 3) s += ['#ff6f7c', '#ffa552', '#ffe05a', '#7fdc8a', '#6fb8ff', '#b08cf5'].map((q, k) => `<path d="M${-70 + k * 7} 200A${250 - k * 7} ${215 - k * 7} 0 0 1 ${430 - k * 7} 200" fill="none" stroke="${q}" stroke-width="7.4" opacity="${night ? .26 : .62}"/>`).join('');
  s += tooku(c.hoka, y);
  r = rnd(8); for (let x = X0; x < X1; x += 54) s += kumo(x + r() * 30 - 14, HZ + r() * 5, .55 + r() * .35, y);
  s += `<rect x="-900" y="${HZ + 8}" width="2160" height="1200" fill="url(#kUm)"/>`;
  r = rnd(19); let p = ''; for (let k = 0; k < 200; k++) { const v = HZ + 14 + r() * 420, l = (3 + r() * 5) * (.5 + (v - HZ) / 330); p += `M${f(X0 + r() * (X1 - X0))} ${f(v)}q${f(l / 2)} ${f(-l * .35)} ${f(l)} 0t${f(l)} 0`; }
  s += `<path d="${p}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity="${night ? .2 : .5}"/>`;
  s += (hiroi() ? `<linearGradient id="kHa" gradientUnits="userSpaceOnUse" x1="335" x2="388" y1="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="kMa" maskUnits="userSpaceOnUse" x="-60" y="150" width="460" height="360"><path d="M-60 150H400V510H-60z" fill="url(#kHa)"/></mask><g mask="url(#kMa)">${im('m0' + y, ...BASHO.m0)}</g>` : im('m0' + y, ...BASHO.m0)) + Object.keys(BASHO).filter(k => k !== 'm0' && c.aru(k)).map(k => im(`m_${k}${y}`, ...BASHO[k])).join('');
  r = rnd(12); for (let k = 0; k < 6; k++) s += kumo(212 + k * 42 + r() * 14, HZ + 4 + r() * 4, .62 + r() * .3, y);
  return s + YOTTO.slice(0, Math.min(d, 3)).map(([x, v, k, i]) => `<path d="M${f(x - 17 * k)} ${f(v + 3 * k)}q${f(8 * k)} ${f(5 * k)} ${f(17 * k)} ${f(3 * k)}t${f(17 * k)} ${f(-2 * k)}" stroke="#fff" stroke-width="${f(2.4 * k)}" stroke-linecap="round" fill="none" opacity="${night ? .4 : .9}"/>${im(`yo${i}${y}`, x - 17 * k, v - 33 * k, 34 * k, 34 * k * 1.1133)}`).join('');
}

// ---- 国旗・ひも・気球・お城 ----
const uki = (n, s, a = '') => `<g class="rUki" style="animation-delay:${(-n * 1.4 % 4).toFixed(1)}s"${a}>${s}</g>`;
const CW = 87, BW = 94, HX = 146, CB = 378; // お城の はば、気球の はば、まん中の x、お城の 下
function oshiro(d, night) {
  const y = night ? '_y' : '', u = CW / 662, cx = HX - 512 * u, by = CB - (d >= 4 ? 26 : 0), cy = by - 948 * u, b = [.46, .56, .74, .88, 1][d] * BW / 703, bx = HX - 592 * b, yy = cy + (d >= 4 ? 62 : 86) * u - 3 - 955 * b;
  const K = [[575, 930], [493, 922], [694, 922], [610, 934]], R = [[487, 155], [282, 272], [742, 272], [537, 383]], rp = i => { const q = `M${f(bx + K[i][0] * b)} ${f(yy + K[i][1] * b)}L${f(cx + R[i][0] * u)} ${f(cy + R[i][1] * u)}`; return `<path d="${q}" stroke="${night ? '#2a2350' : '#5a3620'}" stroke-width="1.7"/><path d="${q}" stroke="${night ? '#d8b98a' : '#d8a868'}" stroke-width=".9"/>`; };
  const kage = `<ellipse cx="${HX}" cy="${CB - 14}" rx="${f(CW * .46)}" ry="${f(CW * .2)}" fill="#4a3a7a" opacity="${d >= 4 ? .3 : .22}"/>`, e = rp(0) + im('oshiro' + y, cx, cy, 1024 * u) + rp(1) + rp(2) + rp(3) + im('fukuro' + y, bx, yy, 1024 * b);
  return { s: kage + (d >= 4 ? `<g class="rUki rSiro">${e}</g>` : e), hikari: night ? `<ellipse cx="${HX}" cy="${f(yy + 59)}" rx="86" ry="93" fill="url(#kOs)"/><ellipse cx="${HX}" cy="${CB - 35}" rx="68" ry="61" fill="url(#kOs)" opacity=".85"/>` : '', top: yy + 67 * b, r: BW * .5 * [.46, .56, .74, .88, 1][d], cy };
}
// c = { night, aru(国), dete(国), kage, art(景品), flag(国), ie: null（お城）か 家の 絵, n, all }
export function kikyuSoto(c) {
  const { night } = c, d = dan(c.n, c.all), all = Object.keys(KUNI), dy = k => c.aru(k) && c.dete(k) && c.art(KUNI[k][0]);
  const himo = k => { const [ax, ay] = HATA[k], [x, y, s] = kikyu(k), [bx, by] = k === 'it' ? [x - 18 * s, y + 88 * s] : [x, y + 98 * s], q = `M${ax} ${ay}Q${f((ax + bx) / 2 + (bx > ax ? 5 : -5))} ${f((ay + by) / 2 + 7)} ${f(bx)} ${f(by)}`; return `<g class="rHimo" style="transform-origin:0 ${ay}px;--k:${(1 - 3 / (by - ay)).toFixed(4)};animation-delay:${(-all.indexOf(k) * 1.4 % 4).toFixed(1)}s"><path d="${q}" fill="none" stroke="${night ? '#1c1a48' : '#fff'}" stroke-width="2.6" opacity=".55"/><path d="${q}" fill="none" stroke="${night ? '#e8d8b8' : '#7a5236'}" stroke-width="1.2"/></g>`; };
  const hata = k => { const s = CHIISAI.includes(k) ? .82 : 1; return `<g data-hata="${k}" transform="translate(${HATA[k]}) scale(${s})"><ellipse rx="4" ry="1.8" fill="#3a2a3a" opacity=".3"/><path d="M0 0V-19" stroke="#6a4028" stroke-width="2.6" stroke-linecap="round"/><path d="M0 0V-19" stroke="#ffe9c0" stroke-width="1.3" stroke-linecap="round"/><rect x=".2" y="-19.5" width="16.6" height="11.6" rx="1.4" fill="#5a3a30"/><image href="${c.flag(k)}" x="1" y="-18.7" width="15" height="10" preserveAspectRatio="none"/></g>`; };
  // 絵は どの 気球も 208めもり四方（左 -104、上 -106）
  const one = k => {
    const id = KUNI[k][0], a = c.art(id), [x, y, s] = kikyu(k); if (!a) return ''; const at = `x="${f(x - 104 * s)}" y="${f(y - 106 * s)}" width="${f(208 * s)}" height="${f(208 * s)}"`, day = `<image data-art="${id}" href="items/${id}.webp?v=${a[4]}" ${at}/>`;
    if (!c.aru(k)) return c.kage ? `<g data-soto="${id}" data-kage="1" filter="url(#nKg)" opacity=".45">${day}</g>` : '';
    if (!c.dete(k)) return ''; const g = night ? `<image href="items/kikyu/${id}_y.webp?v=${V}" ${at}/>` : day;
    return k === 'ch' ? `<g data-soto="${id}">${g}</g>` : uki(all.indexOf(k), (night ? `<ellipse cx="${x}" cy="${y}" rx="${f(78 * s)}" ry="${f(88 * s)}" fill="url(#kAk)"/>` : '') + g, ` data-soto="${id}"`);
  };
  let s = all.filter(k => k !== 'ch' && dy(k)).map(himo).join(''); const o = c.ie ? null : oshiro(d, night);
  if (d >= 4) { const q = rnd(41), g = ['', '', '']; for (let k = 0; k < 60; k++) g[k % 3] += `<path transform="translate(${f(-60 + q() * 480)} ${f(-70 + q() * 560)}) rotate(${Math.round(q() * 360)}) scale(${(.7 + q() * .7).toFixed(2)})" d="M0-4.2C3.2-3 3.4 2 0 4.2C-3.4 2-3.2-3 0-4.2Z" fill="${['#ff9cc4', '#fff', '#ffd84a', '#b99bff', '#ff8f7a'][k % 5]}"/>`; s += `<g stroke="${night ? '#4a3a7a' : '#b0688a'}" stroke-width=".5" opacity="${night ? .85 : .95}">${g.map((p, i) => `<g class="rHanab" style="animation-delay:${-i * 2}s">${p}</g>`).join('')}</g>`; }
  s += o ? o.hikari : ''; s += USHIRO.map(one).join('') + Object.keys(HATA).filter(k => k !== 'ch' && c.aru(k)).map(hata).join('');
  s += o ? o.s : `<g transform="translate(${HX} 352) scale(.56)"${night && c.kurai ? ' filter="url(#kIe)"' : ''}>${c.ie}</g>`;
  return s + all.filter(k => !USHIRO.includes(k)).map(one).join('') + (c.aru('ch') ? hata('ch') : '');
}
// おした 所に ある もの: { kuni } 旗か 気球、{ ie } お城（家）、{ kage } まだ ない 気球。手前の ものから さがす
export function kikyuTap([x, y], c) {
  const all = Object.keys(KUNI), aru = k => c.aru(k) && c.dete(k), nai = k => !c.aru(k) && c.kage;
  let b = null, bd = 1; for (const k in HATA) if (c.aru(k)) { const s = CHIISAI.includes(k) ? .82 : 1, [hx, hy] = HATA[k], q = Math.max(Math.abs(x - hx - 8 * s) / 14, Math.abs(y - hy + 11 * s) / 15); if (q < bd) { bd = q; b = k; } }
  if (b) return { kuni: b };
  const hit = k => { const [u, v, s] = kikyu(k); return k === 'ch' ? Math.abs(x - u) < 80 * s && y > v - 95 * s && y < v + 26 * s : Math.hypot((x - u) / (62 * s), (y - v) / (98 * s)) < 1; };
  const mae = all.filter(k => !USHIRO.includes(k)).reverse(), usi = [...USHIRO].reverse(), sagasu = (l, o) => { const k = l.find(k => o(k) && hit(k)); return k && (o === aru ? { kuni: k } : { kage: k }); };
  const h = c.ie ? [HX - 48, 292, HX + 48, 378, 0, 0] : (o => [HX - 44, o.cy, HX + 44, CB, o.top, o.r])(oshiro(dan(c.n, c.all), false)), ie = x > h[0] && x < h[2] && y > h[1] && y < h[3] || h[5] && Math.abs(x - HX) < h[5] && y > h[4] && y < h[1] + 4;
  return sagasu(mae, aru) || (ie ? { ie: 1 } : null) || sagasu(usi, aru) || sagasu([...mae, ...usi], nai) || null;
}
export const kuniNo = k => k === 'fr' ? OSHIRO : KUNI[k][0];
