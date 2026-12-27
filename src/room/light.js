// じかんの ひかり：あさ・ひる・ゆう・よる・おやすみ（でんきを けした よる）
// S.light が なければ 本当の 時計に あわせる（おやすみは 自分で えらんだ ときだけ）
import { P, N, H, HW, HH, SILL } from './geo.js';
import { RIBBONS, ribbon, AURORA_DEFS, PANE, TRACERY, SHOUJI, BUST } from './scene.js';
export const LIGHTS = [['auto', '🕒', 'とけい'], ['asa', '🌅', 'あさ'], ['hiru', '☀️', 'ひる'], ['yuu', '🌇', 'ゆう'], ['yoru', '🌙', 'よる'], ['oyasumi', '💤', 'おやすみ']];
export const byClock = h => h >= 5 && h < 10 ? 'asa' : h >= 10 && h < 16 ? 'hiru' : h >= 16 && h < 19 ? 'yuu' : 'yoru';
export const isLight = k => LIGHTS.some(l => l[0] === k && k !== 'auto');
export const isNight = k => k === 'yoru' || k === 'oyasumi';
// [ぜんたいに かける 色, こさ]。よるも 物が よく 見える 明るさに する
export const TINT = { asa: ['#ffb27a', .13], yuu: ['#ff7a3c', .24], yoru: ['#2b3a9c', .36], oyasumi: ['#141c5e', .46] };
const pts = a => a.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
export const LIGHT_DEFS = '<radialGradient id="rGn">' + [[0, '#fff3b8', .85], [.36, '#ffe9a0', .7], [.5, '#ff9ec4', .62], [.6, '#ffc27a', .56], [.7, '#fff08a', .5], [.79, '#8df0b0', .44], [.88, '#7fc8ff', .36], [.95, '#b99aff', .22], [1, '#b99aff', 0]].map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('') + '</radialGradient>' +
  '<radialGradient id="rGh"><stop offset="0" stop-color="#fff3a0" stop-opacity="1"/><stop offset=".45" stop-color="#ffd24a" stop-opacity=".8"/><stop offset="1" stop-color="#ffae2e" stop-opacity="0"/></radialGradient>' +
  '<radialGradient id="rGl"><stop offset="0" stop-color="#fff0b0" stop-opacity=".85"/><stop offset=".3" stop-color="#ffd97a" stop-opacity=".42"/><stop offset="1" stop-color="#ffc85a" stop-opacity="0"/></radialGradient>' +
  [['rNp', '#ff4fa8'], ['rNc', '#2fd8ff'], ['rNo', '#ff9a3c']].map(([i, c]) => `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset=".45" stop-color="${c}" stop-opacity=".26"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('') +
  `<clipPath id="rNw"><polygon points="${pts([P(0, N, H), P(0, 0, H), P(N, 0, H), P(N, 0), P(0, 0), P(0, N)])}"/></clipPath>` +
  '<radialGradient id="rGa"><stop offset="0" stop-color="#ffc85a" stop-opacity=".42"/><stop offset=".4" stop-color="#ffb040" stop-opacity=".26"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient><radialGradient id="rGf"><stop offset="0" stop-color="#c8ffd0" stop-opacity=".5"/><stop offset=".3" stop-color="#5dffa6" stop-opacity=".45"/><stop offset=".65" stop-color="#a070ff" stop-opacity=".4"/><stop offset="1" stop-color="#8a6bff" stop-opacity="0"/></radialGradient><radialGradient id="rGj"><stop offset="0" stop-color="#ffe6c8" stop-opacity=".5"/><stop offset=".35" stop-color="#f59ae6" stop-opacity=".42"/><stop offset="1" stop-color="#c77af0" stop-opacity="0"/></radialGradient><radialGradient id="rGm"><stop offset="0" stop-color="#6dffc0" stop-opacity=".5"/><stop offset=".55" stop-color="#4fe6b8" stop-opacity=".26"/><stop offset="1" stop-color="#38c8c0" stop-opacity="0"/></radialGradient><radialGradient id="rGp"><stop offset="0" stop-color="#c79bff" stop-opacity=".5"/><stop offset=".55" stop-color="#a77bff" stop-opacity=".26"/><stop offset="1" stop-color="#8a6bff" stop-opacity="0"/></radialGradient><radialGradient id="rGg"><stop offset="0" stop-color="#fff0a0" stop-opacity=".85"/><stop offset=".35" stop-color="#ffc42e" stop-opacity=".42"/><stop offset="1" stop-color="#ff9a1a" stop-opacity="0"/></radialGradient><radialGradient id="rGo"><stop offset="0" stop-color="#ffc070" stop-opacity=".8"/><stop offset=".3" stop-color="#ff8a3c" stop-opacity=".45"/><stop offset="1" stop-color="#ff6a2a" stop-opacity="0"/></radialGradient>' +
  `<clipPath id="rNr"><polygon points="${pts([P(0, N, H), P(0, 0, H), P(N, 0, H), P(N, 0, -18), P(N, N, -18), P(0, N, -18)])}"/></clipPath>` +
  // こおりの ホテルの よる：暗く して、左の ふちに 緑、右の ふちに むらさきの 光を つける
  ['rNi', .6, 'rNh', .9].map((id, i, l) => i % 2 ? '' : `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feComponentTransfer in="SourceGraphic" result="d"><feFuncR type="linear" slope="${l[i + 1]}"/><feFuncG type="linear" slope=".68"/><feFuncB type="linear" slope=".9"/></feComponentTransfer><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="2" intercept="-.8"/></feComponentTransfer><feOffset in="a" dx="1" dy=".5" result="go"/><feFlood flood-color="#6dffc4" flood-opacity="0.95"/><feComposite in2="a" operator="in"/><feComposite in2="go" operator="out" result="g"/><feOffset in="a" dx="-1" dy=".4" result="po"/><feFlood flood-color="#d08cff" flood-opacity="0.95"/><feComposite in2="a" operator="in"/><feComposite in2="po" operator="out" result="p"/><feMerge><feMergeNode in="d"/><feMergeNode in="g"/><feMergeNode in="p"/></feMerge></filter>`).join('') +
  // 足の 細い 赤い ウマは、ふちの 光が ギザギザに 見えるので 暗く する だけ
  // 明かりを けした こどもべや。ふつうの よるより 少し 暗く して、光る ものを 目立たせる
  '<filter id="rNk" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".72"/><feFuncG type="linear" slope=".72"/><feFuncB type="linear" slope=".96"/></feComponentTransfer></filter>' +
  // えいがさつえいの よる：月と 花火で 明るい。タージは まどの 光が 目立つ ように 少し 暗く
  '<filter id="rNq" color-interpolation-filters="sRGB"><feColorMatrix values=".84 0 0 0 .02 0 .84 .02 0 .04 0 .02 .94 0 .06 0 0 0 1 0"/></filter><filter id="rNu" color-interpolation-filters="sRGB"><feColorMatrix values=".72 0 0 0 .02 0 .72 .03 0 .03 0 .03 .9 0 .07 0 0 0 1 0"/></filter>' +
  // もりの パンやさんの よる：明かりの そばの 物は、あたたかい 色を のこす
  '<filter id="rNy" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".93"/><feFuncG type="linear" slope=".8"/><feFuncB type="linear" slope=".76"/></feComponentTransfer></filter>' +
  '<filter id="rNj" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncR type="linear" slope=".88"/><feFuncG type="linear" slope=".7"/><feFuncB type="linear" slope=".85"/></feComponentTransfer></filter>' +
  `<filter id="rNt" color-interpolation-filters="sRGB"><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="linear" slope="${(1 - TINT.yoru[1] + TINT.yoru[1] * parseInt(TINT.yoru[0].slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3)}"/>`).join('')}</feComponentTransfer></filter>`;

// へや・にわの 上に かさねる 色。lamps = あかりの 場所 [x, y, 大きさ, 光の 色（なければ 黄色）]
// neon = ネオンの 物 [x, y, はば, たかさ, 左の かべか, 絵, 手前の 物の 絵, 光の 色 2つ（なければ ピンクと 水色）]。
// かべに 2色の 光を ひろげ、絵は 暗く しないで 描き直す。手前の 物は、よるの 色（rNt）で その 上に もう 1回 描く（かげが 2重に ならない ように、かんばんの はんいだけ）
// 外の けしきの よる：けしきの 絵は はじめから 夜の 色なので、ゆかと ふちだけを 暗く する（物は rNt で 暗く する）。まどや とうの 光を にごらせない
export function sceneNight() {
  const [c, o] = TINT.yoru, dn = p => [p[0], p[1] + 18], A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H), a = P(0, N), b = P(N, N), d = P(N, 0);
  const ring = [[[A[0] - 7, A[1] - 3.5], [B[0], B[1] - 7], [C[0] + 7, C[1] - 3.5], [d[0] + 7, d[1] - 3.5], d, dn(d), dn(b), dn(a), a, [a[0] - 7, a[1] - 3.5]], [A, B, C, d, P(0, 0), a]].map(q => 'M' + pts(q).split(' ').join('L') + 'z').join('');
  return `<path d="${ring}" fill-rule="evenodd" fill="${c}" fill-opacity="${o}" style="mix-blend-mode:multiply"/>`;
}
// こおりの ホテルの よる：まどの 中で ゆれる オーロラと、氷の ゆかに うつる 光。細い 光の すじを 6組に 分けて、組ごとに 明るさを かえる
export function aurora() {
  const g = Array.from({ length: 6 }, () => ''), glow = (x, y, rx, ry, c, t) => `<ellipse class="rAu" style="animation-delay:${t}s" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${c})"/>`;
  for (const [k, r] of RIBBONS.entries()) for (let x = 48, i = 0; x < 188; x += 6, i++) { const h = r[4] * (1 + .35 * Math.sin(x / 9 + k * 2)), b = ribbon(r, x + 3) + 28; g[(Math.floor(i / 2) + k * 3) % 6] += `<rect x="${x}" y="${(b - h).toFixed(1)}" width="7" height="${h.toFixed(1)}" fill="url(#${r[0]})"/>`; }
  // 氷の ゆかに うつる オーロラ（まどの 下から 手前へ のびて きえる）
  const f = Array.from({ length: 3 }, () => ''), q = P(0, N);
  for (const [k, r] of RIBBONS.entries()) for (let x = 0, i = 0; x < 240; x += 8, i++) { const h = 130 + 50 * Math.sin(x / 13 + k * 2); f[(Math.floor(i / 2) + k) % 3] += `<rect x="${x}" y="${(-h - k * 56).toFixed(0)}" width="9" height="${h.toFixed(0)}" fill="url(#${r[0]})"/>`; }
  const o = P(0, N, H), floor = `<g transform="matrix(${HW / 40},${-HH / 40},${-HW / 40},${-HH / 40},${q[0]},${q[1]})" opacity=".8">${f.map((s, n) => `<g class="rAu rAt" style="animation-delay:${-n * 3.250}s">${s}</g>`).join('')}</g>`;
  return AURORA_DEFS + `<clipPath id="rWp2"><path d="${PANE}"/></clipPath><clipPath id="rFc"><polygon points="${pts([P(0, 0), P(N, 0), P(N, N), P(0, N)])}"/></clipPath><g transform="matrix(${HW / 40},${-HH / 40},0,1,${o[0]},${o[1]})"><g clip-path="url(#rWp2)">${g.map((s, n) => `<g class="rAu" style="animation-delay:${-n * 1.750}s">${s}</g>`).join('')}<g opacity=".8">${TRACERY}</g></g></g><g clip-path="url(#rFc)"><path d="M0 200H360V400H0z" fill="#141f66" opacity=".42"/>${floor}${glow(128, 290, 74, 34, 'rGm', 0)}${glow(196, 322, 80, 30, 'rGp', -4)}${glow(258, 282, 60, 26, 'rGm', -7)}</g>`;
}
// にんじゃやしきの よる：しょうじの むこうを、にんじゃの かげが そーっと 通る
export function kage() {
  const [a, b, t, u] = SHOUJI, o = P(0, 0, H);
  return `<clipPath id="rKg"><rect x="${a + 3}" y="${t + 3}" width="${b - a - 6}" height="${u - t - 27}"/></clipPath><g transform="matrix(${HW / 40},${HH / 40},0,1,${o[0]},${o[1]}) translate(-240,0)" clip-path="url(#rKg)"><g transform="translate(${a + 46},${u - 27})"><g class="rKa" fill="#4a2a38"><g transform="scale(1.500,1.600)">${BUST}<path d="M-17-1h34v14h-34z"/><path d="M-6-30.500q5.500-1.500 11 0v3.400q-5.500 1.600-11 0z" fill="#ffc65e"/></g></g></g></g>`;
}
// おもちゃの せかいの よる：高い まどから 月の 光が ゆかに おちる（まどの さんの かげも）
export function moonlight() {
  const w = (a, b, c, d) => pts([P(a + c * .25, c), P(b + c * .25, c), P(b + d * .25, d), P(a + d * .25, d)]);
  return `<clipPath id="rMn"><polygon points="${pts([P(0, 0), P(N, 0), P(N, N), P(0, N)])}"/></clipPath><g clip-path="url(#rMn)" fill="#cfe0ff" opacity=".42"><path d="M0 200H360V400H0z" fill="#101a5c" opacity=".75"/>${[[2.300, 3.250], [3.400, 4.350]].map(([a, b]) => `<polygon points="${w(a, b, 1.100, 2.700)}"/><polygon points="${w(a, b, 2.850, 4.700)}"/>`).join('')}</g>`;
}
// ひらいた からくりとびらから、金色の 光が ゆかに のびる。power = こさ
export const doorLight = (doors, power) => `<clipPath id="rKf"><polygon points="${pts([P(0, 0), P(N, 0), P(N, N), P(0, N)])}"/></clipPath><g clip-path="url(#rKf)" opacity="${power}">${doors.map((p, n) => {
  const at = (a, b) => p.f ? P(p.i + b, p.j + a) : P(p.i + a, p.j + b), a = at(1.500, .5), b = at(1.700, 3), f = l => pts(l.map(q => at(...q)));
  return `<linearGradient id="rKl${n}" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop offset="0" stop-color="#ffd86a" stop-opacity=".85"/><stop offset="1" stop-color="#ffb93c" stop-opacity="0"/></linearGradient><polygon points="${f([[.4, .2], [2.600, .2], [3.300, 3], [.1, 3]])}" fill="url(#rKl${n})"/>`;
}).join('')}</g>`;
// にじ色の 光の わ（かべ）と、ゆかに おちる 光。物の 下に 描く（手前の カエルなどに かからない）。l = [まん中 x, y, はば, 高さ]
// かべと ゆかの はしでは、まっすぐ 切れて 見えない ように うすく きえる
const NIJI_X = [P(0, N)[0], P(N, 0)[0]], NIJI_MASK = `<linearGradient id="rNx" gradientUnits="userSpaceOnUse" x1="${NIJI_X[0]}" x2="${NIJI_X[1]}" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".1" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="rNm" maskUnits="userSpaceOnUse" x="-50" y="-50" width="480" height="520"><path d="M-50-50H430V470H-50z" fill="url(#rNx)"/></mask>`;
export const niji = l => l.length ? NIJI_MASK + `<g mask="url(#rNm)" opacity=".8">${l.map(([x, y, w, h]) => { const g = (a, cy, rx, ry) => `<g clip-path="url(#${a})"><ellipse class="rNi2" cx="${x.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="url(#rGn)"/></g>`; return g('rNw', y - h * .1, w * .86, w * .86) + g('rNr', y + h * .4, w * 1.05, w * .48); }).join('')}</g>` : '';
// 氷の 家具が、よるに ゆっくり 緑と むらさきに そまる（へや ぜんたいに 2色の うすい 光を かさねる）
export const icetint = () => `<g clip-path="url(#rNr)">${[['rGm', 60, 215, 150, 0], ['rGp', 300, 245, 140, -5]].map(([c, x, y, r, t]) => `<circle class="rAu rAt" style="animation-delay:${t}s" cx="${x}" cy="${y}" r="${r}" fill="url(#${c})"/>`).join('')}</g>`;
// ゆかの もようを ゆかの 向きに 光らせる（240 = 6マス）
export const floorGlow = g => `<g transform="matrix(${HW / 40},${HH / 40},${-HW / 40},${HH / 40},${P(0, 0)})">${g}</g>`;
// へやの 中を まう きらきらの 雪。5つずつ いっしょに 動かす（1つずつ 動かすと スマホで 重い）
export const snowfall = () => `<g clip-path="url(#rNr)" fill="#fff">${Array.from({ length: 3 }, (_, g) => `<g class="rSn" style="animation-delay:${-g * 4}s">${Array.from({ length: 5 }, (_, k) => { const n = g * 5 + k + 1, x = 24 + n * 137 % 312, y = 70 + n * 89 % 210, r = [2.600, 1.500, 3.400, 1.900, 1.300][k]; return k % 2 ? `<circle cx="${x}" cy="${y}" r="${r * .7}" opacity=".85"/>` : `<path transform="translate(${x},${y}) scale(${r / 10})" d="M0-14Q1.300-1.300 14 0Q1.300 1.300 0 14Q-1.300 1.300-14 0Q-1.300-1.300 0-14z"/>`; }).join('')}</g>`).join('')}</g>`;
// 宇宙の けしきの よる：ときどき 流れ星 [どちらの かべ, 角から どこまで（はじめ, おわり）, 高さ（はじめ, おわり）, 何秒目]。物の うしろに 描く
const SHOOT = [['L', 1.6, 4.2, .93, .8, 1.5], ['R', 1.5, 3.7, .95, .86, 5], ['L', 2.8, 5.2, .9, .72, 8.5]];
export const shooting = () => `<linearGradient id="rSt"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fffbe0"/></linearGradient>` + SHOOT.map(([s, u, v, a, b, t]) => {
  const [p, q] = [[u, a], [v, b]].map(([w, z]) => s === 'L' ? P(0, w, H * z) : P(w, 0, H * z)), d = Math.hypot(q[0] - p[0], q[1] - p[1]), r = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
  return `<g transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) rotate(${r.toFixed(1)})"><g class="rSh" style="--d:${d.toFixed(0)}px;animation-delay:${t}s"><path d="M-52 0L0-1.800A1.800 1.800 0 0 1 0 1.800z" fill="url(#rSt)"/><circle r="5" fill="#fff" opacity=".25"/><circle r="2.200" fill="#fff"/></g></g>`;
}).join('');
// よるに 水晶が キラッと 光る 星 [x, y, 大きさ, 何番目]。物の 絵とは べつに 描く（絵ごと 動かすと スマホで 重い）
export const twinkle = l => l.map(([x, y, r, n]) => `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${r})"><path class="rTw" style="animation-delay:${(-(n * 4 % 9) * 4.2 / 9).toFixed(2)}s" d="M0-10Q.9-.9 10 0Q.9.9 0 10Q-.9.9-10 0Q-.9-.9 0-10z" fill="#fff"/></g>`).join('');
export function lightLayer(k, garden, lamps, neon = [], plain = false) {
  let s = plain && garden && k === 'oyasumi' ? '<rect x="-600" y="-500" width="1560" height="1600" fill="#0a1038" opacity=".28"/>' : ''; // じめんの けしきは、はじめから 夜の 色
  if (TINT[k] && !plain) {
    const [c, o] = TINT[k], dn = p => [p[0], p[1] + 18], st = `fill="${c}" fill-opacity="${o}" style="mix-blend-mode:multiply"`;
    const A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H), a = P(0, N), b = P(N, N), d = P(N, 0);
    s += garden ? `<rect x="-400" y="-400" width="1160" height="1400" ${st}/>` : `<polygon points="${pts([[A[0] - 7, A[1] - 3.5], [B[0], B[1] - 7], [C[0] + 7, C[1] - 3.5], [d[0] + 7, d[1] - 3.5], d, dn(d), dn(b), dn(a), a, [a[0] - 7, a[1] - 3.5]])}" ${st}/>`;
  }
  if (garden && isNight(k) && !plain) s += '<path d="M322 34a20 20 0 1 0 20 27a18 18 0 0 1-20-27z" fill="#ffeeb0"/>';
  s += neon.map(([x, y, w, h, left, pic, front, colors = ['rNp', 'rNc'], dim = 'rNt'], i) => {
    const g = (id, dx) => `<ellipse cx="${dx * w}" rx="${w}" ry="${h * .85}" fill="url(#${id})"/>`;
    return `${colors.length ? `<g clip-path="url(#rNw)"><g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) skewY(${left ? -26.6 : 26.6})" style="mix-blend-mode:screen">${g(colors[0], -.42)}${g(colors[1], .42)}</g></g>` : ''}${pic}${front ? `<clipPath id="rNf${i}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#rNf${i})"><g${dim ? ` filter="url(#${dim})"` : ''}>${front}</g></g>` : ''}`;
  }).join('');
  if (k === 'yoru') s += `<g style="mix-blend-mode:screen"${garden ? '' : ' clip-path="url(#rNr)"'}>` + lamps.map(([x, y, r, color = 'rGl']) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#${color})"/>`).join('') + '</g>'; // へやの 外には 光を もらさない
  return s;
}
// まどから ゆかに のびる ひかり（物の 下に 描く）
export function beam(k) {
  if (k === 'yoru') return '';
  const [c, o, sl] = { asa: ['#fff0c4', .6, -.9], hiru: ['#fffdf0', .4, 0], yuu: ['#ffd08a', .7, .7], oyasumi: ['#dfe8ff', .55, -.4] }[k], u = SILL.u0 + .2, v = SILL.u1 - .2;
  return `<polygon points="${pts([P(u + sl * .5, .8), P(v + sl * .5, .8), P(v + sl * 1.6, 3.8), P(u + sl * 1.6, 3.8)])}" fill="${c}" fill-opacity="${o}"/>`;
}
// 空・おか・たいようの 色。pageColors の あとの 2つは、画面の はしと にわの 絵の つぎめが 見えない ように、TINT を かけた 色
const SKY = { asa: ['#ffe3c4', '#ffe9cf', '#ffb85c', '#c7e0a8'], hiru: ['#bfe3ff', '#cfeaff', '#ffe27a', '#bfe3b0'], yuu: ['#ffb27d', '#ffc79a', '#ff7f50', '#c5c583'], yoru: ['#3b4a94', '#5563ac', '', '#8fae9f'], oyasumi: ['#2b3778', '#5662a8', '', '#7f9c9e'] };
const rgb = h => [1, 3, 5].map(a => parseInt(h.slice(a, a + 2), 16));
const tinted = (h, k) => { if (!TINT[k]) return h; const t = rgb(TINT[k][0]), o = TINT[k][1]; return '#' + rgb(h).map((v, i) => Math.round(v * (1 - o + o * t[i] / 255)).toString(16).padStart(2, '0')).join(''); };
export function pageColors(k, page) { const [sky, sky2, sun, hill] = SKY[k]; if (page) { const [a, b] = page(isNight(k)), t = isNight(k) ? h => h : h => tinted(h, k); return { ...pageColors(k), 'sky-page': t(a), 'hill-page': t(b) }; } return { sky, sky2, sun: sun || '#fff', hill, 'sky-page': tinted(sky2, k), 'hill-page': tinted(hill, k) }; }
