// じかんの ひかり：あさ・ひる・ゆう・よる・おやすみ（でんきを けした よる）
// S.light が なければ 本当の 時計に あわせる（おやすみは 自分で えらんだ ときだけ）
import { P, N, H, SILL } from './geo.js';
export const LIGHTS = [['auto', '🕒', 'とけい'], ['asa', '🌅', 'あさ'], ['hiru', '☀️', 'ひる'], ['yuu', '🌇', 'ゆう'], ['yoru', '🌙', 'よる'], ['oyasumi', '💤', 'おやすみ']];
export const byClock = h => h >= 5 && h < 10 ? 'asa' : h >= 10 && h < 16 ? 'hiru' : h >= 16 && h < 19 ? 'yuu' : 'yoru';
export const isLight = k => LIGHTS.some(l => l[0] === k && k !== 'auto');
export const isNight = k => k === 'yoru' || k === 'oyasumi';
// [ぜんたいに かける 色, こさ]。よるも 物が よく 見える 明るさに する
const TINT = { asa: ['#ffb27a', .13], yuu: ['#ff7a3c', .24], yoru: ['#2b3a9c', .36], oyasumi: ['#141c5e', .46] };
const pts = a => a.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
export const LIGHT_DEFS = '<radialGradient id="rGl"><stop offset="0" stop-color="#fff0b0" stop-opacity=".85"/><stop offset=".3" stop-color="#ffd97a" stop-opacity=".42"/><stop offset="1" stop-color="#ffc85a" stop-opacity="0"/></radialGradient>';

// へや・にわの 上に かさねる 色。lamps = あかりの 場所 [x, y, 大きさ]
export function lightLayer(k, garden, lamps) {
  let s = '';
  if (TINT[k]) {
    const [c, o] = TINT[k], dn = p => [p[0], p[1] + 18], st = `fill="${c}" fill-opacity="${o}" style="mix-blend-mode:multiply"`;
    const A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H), a = P(0, N), b = P(N, N), d = P(N, 0);
    s += garden ? `<rect x="-400" y="-400" width="1160" height="1400" ${st}/>` : `<polygon points="${pts([[A[0] - 7, A[1] - 3.5], [B[0], B[1] - 7], [C[0] + 7, C[1] - 3.5], [d[0] + 7, d[1] - 3.5], d, dn(d), dn(b), dn(a), a, [a[0] - 7, a[1] - 3.5]])}" ${st}/>`;
  }
  if (garden && isNight(k)) s += '<path d="M322 34a20 20 0 1 0 20 27a18 18 0 0 1-20-27z" fill="#ffeeb0"/>';
  if (k === 'yoru') s += lamps.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="url(#rGl)" style="mix-blend-mode:screen"/>`).join('');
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
export function pageColors(k) { const [sky, sky2, sun, hill] = SKY[k]; return { sky, sky2, sun: sun || '#fff', hill, 'sky-page': tinted(sky2, k), 'hill-page': tinted(hill, k) }; }
