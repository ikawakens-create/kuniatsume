// くにゃんと いっしょに 国を おもいだす ページ（hanashi/omoidasu/）。お話の あと: 世界地図の 問題 10もん か、あつめた 国の パズル → ごほうびの 10れん
// ゲーム（src/omoidasu.js）から もらう: もって いる 国・お話・前の 記ろく。かえす: えらんだ 国・国ごとの せいかい・記ろく
import { geoBounds, geoCentroid, geoCircle, geoContains, geoDistance, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { range, shuffle } from 'd3-array';
import { feature, neighbors } from 'topojson-client';
import { REGIONS } from '../puzzle.js';
import { COUNTRIES, TERR, POINTS } from '../countries.js';
import { OSUSUME } from '../annai.js';
import { KANA } from '../gacha/kana.js';
import NAMAE from '../hanashi/namae.json';
import HINTO from './hinto.txt';
import MONO from './mono.json';

// ===== 国の データ =====
const A2 = {}, NA = {}, KI = {};
const YOMI = { eh: 'にしサハラ', gf: 'フランスりょう ギアナ', fk: 'フォークランドしょとう' };
const CHIHOU = { 中東: 'アジアの ひだりの ほう', '北・中央アメリカ': 'きたアメリカ', 南アメリカ: 'みなみアメリカ' };
for (const [id, a2, n, , cont] of [...COUNTRIES, ...TERR]) { A2[a2] = id; NA[id] = NAMAE[id] || KANA[a2] || YOMI[a2] || n; KI[id] = CHIHOU[cont] || cont; }
const TERRS = new Set(TERR.map(t => t[0]));
const MURI = { [A2.xk]: [20.9, 42.6], [A2.tv]: [179.2, -8.5], [A2.gf]: [-53, 4] }; // 地図に ない 所は 点で かく
// 地域：ひらがなの 名前と、こたえの 場所を ずらす 国（ロシアは 西の ほう）
const CHIIKI = { eac: 'ひがしアジア', sea: 'とうなんアジア', sas: 'みなみアジア', was: 'にしアジア', ara: 'アラビアはんとう', neu: 'きたヨーロッパ', weu: 'にしヨーロッパ', ceu: 'まんなかの ヨーロッパ', seu: 'みなみヨーロッパ', eeu: 'ひがしヨーロッパ', naf: 'きたアフリカ', waf: 'にしアフリカ', caf: 'まんなかの アフリカ', eaf: 'ひがしアフリカ', saf: 'みなみの アフリカ', nam: 'きたアメリカ', cam: 'まんなかの アメリカ', car: 'カリブかいの しま', sam: 'みなみアメリカ', oce: 'オセアニア', pac: 'たいへいようの しま' };
const RE = REGIONS.map(r => ({ id: r.id, n: CHIIKI[r.id], c: r.c.split(' ').map(a => A2[a]).filter(i => i != null && !TERRS.has(i)), box: r.anchor && r.box, anc: Object.fromEntries(Object.entries(r.anchor || {}).map(([a, p]) => [A2[a], p])) }));

// ===== ヒント：はじめは なにも 言わない。まよって いると、分かりやすい 順に 1つずつ 出す =====
// だれでも 知って いる 物だけ。知られて いない 物（めずらしい おかし など）は つかわない
const YUU = { 840: 'じゆうの めがみの くに', 250: 'エッフェルとうの くに', 818: 'ピラミッドの くに', 392: 'ふじさんの くに', 156: 'パンダの くに', 356: 'カレーの くに', 36: 'コアラの くに', 76: 'サッカーが だいすきな くに', 380: 'ピザの くに', 484: 'タコスの くに', 276: 'ソーセージの くに', 528: 'ふうしゃの くに', 404: 'ライオンが いる アフリカの くに', 124: 'メープルシロップの くに', 756: 'アルプスの やまの くに', 524: 'せかいで いちばん たかい やまの くに' };
// 場所や 形の ヒント（hinto.txt。1行に 1つ。なおしたら 地図の 向きと 合うか たしかめる）
const TOKORO = {};
for (const l of HINTO.trim().split('\n')) { const k = l.indexOf(' '); if (A2[l.slice(0, k)] != null) TOKORO[A2[l.slice(0, k)]] = l.slice(k + 1); }
const tokoro = id => TOKORO[id] || `${KI[id]}の くに`;
// ヒントに 出て くる 国（「ブラジルの した」の ブラジル）。名前を 地図に 出すので、知らない 子でも わかる
const tonari = id => { const t = tokoro(id), r = Object.keys(NA).filter(i => +i !== id && BY[i] && ['の', 'と', 'から'].some(j => t.startsWith(NA[i] + j))).sort((a, b) => NA[b].length - NA[a].length)[0]; return r == null ? null : +r; };
const MATSU = 8000; // なんミリびょう まよったら ヒントを 出すか
// 名前を えらぶ 問題の さいごの ヒント：さいしょの 文字（ほかの こたえと くべつが つく 長さ）
const moji = (id, E) => { const o = E.filter(i => i !== id).map(i => NA[i]); let k = 1; while (k < NA[id].length - 1 && o.some(t => t.startsWith(NA[id].slice(0, k)))) k++; return `「${NA[id].slice(0, k)}」から はじまる くに`; };

// ===== 道具 =====
const $ = s => document.querySelector(s), App = $('#app'), cv = $('#map'), cx = cv.getContext('2d');
const el = (h, p = App) => { const t = document.createElement('template'); t.innerHTML = h.trim(); const e = t.content.firstChild; p.append(e); return e; };
// 長い 国の 名前を、きりの よい 所で 2だんに する しるし
const wakeru = n => n.length < 7 ? n : n.replace(/・/g, '・<wbr>').replace(/(.)(きょうわこく|みんしゅ|しゅちょう|れんぽう|しょとう|スタン$|バイジャン|ビンセント|クリスト|レオネ|ギニア$|アフリカ$|マケドニア|ティモール|スーダン$|ランド$|ボワール|ブルク$|シュタイン|ファソ$|ラビア$|ラデシュ|ニカ$|ロバキア)/g, '$1<wbr>$2');
// 国の 名前と こっき。ふつうの 文の 中の 名前は src/hata.js が つける
const hataI = id => { try { const u = parent !== window && parent.KUNI_HATA && parent.KUNI_HATA[NA[id]]; return u ? `<hata-k style="background-image:url(${u})"></hata-k>` : ''; } catch (e) { return ''; } };
const nafu = id => NA[id].length < 7 ? `<span class=hn>${hataI(id)}${NA[id]}</span>` : `<span data-nohata>${hataI(id)}${wakeru(NA[id])}</span>`;
const mats = ms => new Promise(r => setTimeout(r, ms));
const okuru = (t, d = {}) => parent !== window && parent.postMessage({ omoidasu: 1, t, ...d }, location.origin);

// ===== 音 =====
let ac, oto = true;
const ake = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { oto = false; } };
const ne = (f, t = 0, d = .3, ty = 'triangle', v = .2) => { if (!ac || !oto) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d); };
const KIRA = [523, 523, 784, 784, 880, 880, 784, 698, 698, 659, 659, 587, 587, 523];
const S = {
  pon: () => ne(660, 0, .12), mochi: () => ne(440, 0, .1, 'sine', .25), bu: () => { ne(196, 0, .18, 'sine', .3); ne(165, .1, .22, 'sine', .3); },
  hama: i => { const f = KIRA[i % 14]; ne(f, 0, .5, 'triangle', .3); ne(f * 2, .02, .6, 'sine', .15); ne(f * 1.5, .06, .4, 'sine', .1); },
  fan: () => [523, 659, 784, 1047].forEach((f, i) => { ne(f, i * .11, .5, 'triangle', .25); ne(f * 1.26, i * .11, .5, 'sine', .12); }), shu: () => { for (let i = 0; i < 8; i++) ne(400 + i * 90, i * .03, .12, 'sine', .08); },
};
const KOE = { nandakke: '2/koe/v18_2', soudatta: '2/koe/v18_11', yoshi: 'm1/koe/v1_6', sugoi: 'm1/koe/v2_5', sokoda: 'm1/koe/v2_6' }, KO = {};
const yomuKoe = f => KO[f] = KO[f] || fetch('../' + KOE[f] + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => ac.decodeAudioData(b)).catch(() => { delete KO[f]; return null; });
const koe = async f => { if (!ac || !oto) return; const b = await yomuKoe(f); if (b && oto) { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(); } };
App.addEventListener('pointerdown', ake, true);

// ===== ちきゅう（パズルも せかいも、1つの ちきゅう）=====
const IRO = {}, PAL = ['#4fb36b', '#6cb8e8', '#e86a5c', '#f59a2e', '#f4c733', '#b273c9', '#e77fae', '#8f7be0', '#3fb7a8', '#f27d4b', '#9ac545', '#5c8de0'];
const SA = { 76: 0, 32: 1, 152: 2, 604: 3, 170: 4, 862: 5, 218: 6, 68: 7, 600: 8, 858: 9, 328: 10, 740: 11 }; // みなみアメリカは 見本で きめた 色
let W = 0, H = 0, CY = 0, RR = 0, F = [], ZURASU = {}, cam = { l: -30, b: 5, z: 1 };
const BY = {};
let chizu = { ana: new Set(), nuri: new Set(), koho: new Set(), chiiki: null, hi: 0, michi: [] };
const proj = geoOrthographic().clipAngle(90).precision(.4), path = geoPath(proj, cx);
const saizu = () => { W = App.clientWidth; H = App.clientHeight; const d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); RR = Math.min(W * .46, H * .27); };
const miru = () => proj.scale(RR * cam.z).rotate([-cam.l, -cam.b]).translate([W / 2, CY]);
const naka = id => ZURASU[id] || BY[id].m; // 国の まん中（いちばん 大きい 陸の まん中）
const chiisai = id => BY[id].r * RR * cam.z < 5; // 見えない くらい 小さい 国は、点で かく
const pos = id => { miru(); return geoDistance(naka(id), [cam.l, cam.b]) > 1.5 ? null : proj(naka(id)); };
const IE = (id, w = 360) => ((id + 540) % w + w) % w - 180; // 経度の 差を -180〜180 に
const jun = ids => ids.filter(i => BY[i]);

function egaku() {
  miru(); cx.clearRect(0, 0, W, H);
  const r = RR * cam.z, g = cx.createRadialGradient(W / 2 - r * .3, CY - r * .3, r * .1, W / 2, CY, r);
  g.addColorStop(0, '#bfeaf7'); g.addColorStop(1, '#6fbfe2');
  cx.save(); cx.shadowColor = '#9fd8ff'; cx.shadowBlur = 26; cx.fillStyle = g; cx.beginPath(); cx.arc(W / 2, CY, r, 0, 7); cx.fill(); cx.restore(); cx.lineJoin = 'round';
  const C = [cam.l, cam.b], mado = Math.min(1.62, Math.hypot(W, H) * .62 / r + .1), ch = chizu.chiiki, ten = [];
  for (const f of F) {
    const fk = geoDistance(f.c, C);
    if (fk > mado + f.r) continue;
    // ちきゅうの ふちに かかる 国が たまに 海ぜんぶを ぬる（d3の くせ）→ 大きすぎる 面は かかない
    if (fk + f.r > 1.5 && path.area(f) > r * r * Math.PI * Math.min(1, Math.sin(Math.min(f.r, 1.57)) ** 2 * 1.3) * .9 + 4) continue;
    const id = f.id, sa = ch && ch.has(id), ko = chizu.koho.has(id), nu = chizu.nuri.has(id), an = chizu.ana.has(id);
    const nuru = nu ? IRO[id] : an ? '#fffdf4' : ko ? '#ffd978' : ch ? (sa ? '#e6dcc2' : '#cfdcb4') : '#dfe8c4', sen = ko && !nu ? '#b9761d' : an ? '#a8753a' : nu ? '#fff' : ch && !sa ? '#a9b98a66' : '#9a8a62';
    cx.beginPath(); path(f); cx.fillStyle = nuru; cx.fill();
    cx.lineWidth = an ? 2.4 : nu ? 2 : ko ? 1.6 : .8; cx.strokeStyle = sen;
    if (an) cx.setLineDash([6, 5]); cx.stroke(); cx.setLineDash([]);
    if (BY[id] === f && (nu || an || ko || sa) && chiisai(id)) ten.push([id, nuru, nu ? '#fff' : sen]);
  }
  for (const [id, n, s] of ten) { const p = pos(id); if (!p) continue; cx.beginPath(); cx.arc(p[0], p[1], 7, 0, 7); cx.fillStyle = n; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = s; cx.stroke(); }
  if (chizu.hi > 0 && ch) { cx.save(); cx.globalAlpha = chizu.hi; cx.shadowColor = '#fff3a0'; cx.shadowBlur = 30; cx.lineWidth = 5; cx.strokeStyle = '#ffe14d'; cx.beginPath(); for (const i of ch) path(BY[i]); cx.stroke(); cx.restore(); }
  if (chizu.michi.length > 1) { cx.save(); cx.lineWidth = 5; cx.strokeStyle = '#fff'; cx.setLineDash([2, 11]); cx.lineCap = 'round'; cx.beginPath(); path({ type: 'LineString', coordinates: chizu.michi }); cx.stroke(); cx.restore(); }
}
let anim = 0;
const ugoku = (to, ms = 900) => new Promise(r => {
  const a = { ...cam }, cy = CY, t0 = performance.now(), me = ++anim, dl = IE(to.l - a.l);
  (function f() {
    if (me !== anim) return r();
    const u = Math.min(1, (performance.now() - t0) / ms), k = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
    cam = { l: a.l + dl * k, b: a.b + (to.b - a.b) * k, z: a.z * Math.pow((to.z || a.z) / a.z, k) }; CY = cy + ((to.cy == null ? cy : to.cy) - cy) * k; egaku();
    u < 1 ? requestAnimationFrame(f) : r();
  })();
});
// 点の 国は、点の ちかくを さわっても その国
const shita_no = (x, y) => {
  miru(); const g = proj.invert([x, y]); if (!g || Math.hypot(x - W / 2, y - CY) > RR * cam.z) return null;
  const t = [...new Set([...chizu.koho, ...chizu.ana, ...chizu.nuri])].filter(i => BY[i] && chiisai(i)).map(i => [i, pos(i)]).filter(a => a[1]).map(([i, p]) => [i, Math.hypot(p[0] - x, p[1] - y)]).sort((a, b) => a[1] - b[1])[0];
  return t && t[1] < 16 ? BY[t[0]] : F.find(f => geoDistance(f.c, g) < f.r + .02 && geoContains(f, g));
};
// 指で まわす・2本の 指で 大きく する・さわる
function mawasu(draw, tap) {
  const P = new Map(); let s, l, m = 0, d0 = 0, z0 = 1, machi = 0;
  const hajime = () => { const a = [...P.values()]; s = a[0]; l = { ...cam }; if (a.length > 1) { d0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); z0 = cam.z; m = 99; } };
  const kaku = () => { if (!machi) { machi = 1; requestAnimationFrame(() => { machi = 0; draw(); }); } };
  cv.onpointerdown = e => { if (!P.size) m = 0; P.set(e.pointerId, [e.clientX, e.clientY]); anim++; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* なし */ } hajime(); };
  cv.onpointermove = e => {
    if (!P.has(e.pointerId)) return;
    P.set(e.pointerId, [e.clientX, e.clientY]); const a = [...P.values()];
    if (a.length > 1) { cam.z = Math.max(.9, Math.min(7, z0 * Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) / (d0 || 1))); return kaku(); }
    const x = e.clientX - s[0], y = e.clientY - s[1]; m = Math.max(m, Math.hypot(x, y)); if (m < 7) return;
    const k = 57.3 / (RR * cam.z); cam.l = l.l - x * k; cam.b = Math.max(-75, Math.min(78, l.b + y * k)); kaku();
  };
  cv.onpointercancel = e => { P.delete(e.pointerId); m = 99; if (P.size) hajime(); };
  cv.onpointerup = e => { if (!P.delete(e.pointerId)) return; if (P.size) return hajime(); if (m >= 7) return; const a = App.getBoundingClientRect(); tap(e.clientX - a.left, e.clientY - a.top); };
  return () => { cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; };
}

// ===== 絵と ことば =====
let D = null, ERABI = [], HO = null; // D = ゲームから もらった もの、ERABI = もって いる 国、HO = 前の 記ろく
const spr = (id, c) => { const n = MONO.k[id], g = Math.ceil(MONO.n / 12); return `<i class="${c} spr" style="background-position:${n % 12 / 11 * 100}% ${g > 1 ? Math.floor(n / 12) / (g - 1) * 100 : 0}%;background-size:1200% ${g * 100}%"></i>`; };
const te = id => D.o && D.o.te && D.o.te[id]; // お話で あった 子の 絵と ことば
const eKuni = (id, c = '') => te(id) ? `<img class="${c}" src="../${te(id)[0]}.webp" alt="">` : MONO.k[id] != null ? spr(id, c) : D.hata[id] ? `<img class="${c} fl" src="${D.hata[id]}" alt="">` : '';
const ePic = id => YUU[id] && MONO.k[id] != null ? spr(id, 'ch') : '';
const ue = h => { $('#ue').innerHTML = h ? `<div class=fuki>${h}</div>` : ''; };
const shita = h => { $('#shita').innerHTML = h; const c = $('#shita').firstElementChild; if (c) c.classList.add('deru'); };
const kun = (img, t) => `<div class=kun><img src="../1/${img}.webp" alt="くにゃん"><p>${t}</p></div>`;
const bt = (k, t, c = '') => `<button class="bt ${c}" data-k=${k}>${t}</button>`;
const erabu = () => new Promise(r => { $('#shita').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; $('#shita').onclick = null; S.pon(); r(b.dataset.k); }; });
const kami = (n = 40) => { for (let i = 0; i < n; i++) { const d = el(`<i class=kami style="z-index:9;left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 90% 62%);animation-delay:${Math.random() * .7}s"></i>`); setTimeout(() => d.remove(), 3500); } };
const deta = (id, nm = 1) => {
  const p = pos(id), k = eKuni(id); if (!p) return;
  if (k) { const d = el(`<div class=pop style="left:${p[0]}px;top:${p[1]}px${nm ? '' : ';scale:.65'}">${k}</div>`); d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.15) translateY(-14px)', offset: .3 }, { transform: 'scale(1) translateY(0)', offset: .45 }, { transform: 'scale(1)', offset: .8 }, { transform: 'scale(.3)', opacity: 0 }], { duration: 1500 }).onfinish = () => d.remove(); }
  if (nm) { const n = el(`<div class=na style="top:${p[1] + 30}px">${nafu(id)}</div>`), h = n.offsetWidth / 2 + 6; n.style.left = Math.max(h, Math.min(W - h, p[0])) + 'px'; n.animate([{ opacity: 0, translate: '0 12px' }, { opacity: 1, translate: '0 0', offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0, translate: '0 -12px' }], { duration: 1600 }).onfinish = () => n.remove(); }
};
// 下の ふきだしの 上に、ちきゅうが ぜんぶ 見える 大きさ
const mannaka = (l, b, ms = 700, zm = 1) => { const st = H - $('#shita').offsetHeight, u = 62; return ugoku({ l, b, z: Math.min(zm, (st - u - 12) / 2 / RR), cy: (st + u) / 2 }, ms); };

// ===== パズル =====
// 国の 形の ピース（ちずと おなじ 大きさで かく）
function katachi(id) {
  miru(); const f = BY[id].d, b = geoPath(proj).bounds(f), p = 6, w = Math.ceil(b[1][0] - b[0][0] + p * 2), h = Math.ceil(b[1][1] - b[0][1] + p * 2), c = document.createElement('canvas'), q = c.getContext('2d');
  c.width = w * 2; c.height = h * 2; c.style.width = w + 'px'; c.style.height = h + 'px'; q.scale(2, 2); q.translate(p - b[0][0], p - b[0][1]); q.lineJoin = 'round';
  q.beginPath(); geoPath(proj, q)(f); q.lineWidth = 7; q.strokeStyle = '#fff'; q.stroke(); q.fillStyle = IRO[id]; q.fill(); q.lineWidth = 1.5; q.strokeStyle = '#0003'; q.stroke();
  return { c, w, h, x: b[0][0] - p + w / 2, y: b[0][1] - p + h / 2 };
}
// その 地域が たなの 上に ぴったり 入る 大きさ
function chiikiCam(R) {
  const u = 74, h = H - $('#shita').offsetHeight - 12 - u, k0 = { ...cam }, cy0 = CY, P = [];
  if (R.box) { const [a, b, c, d] = R.box; for (const x of [a, (a + c) / 2, c]) for (const y of [b, (b + d) / 2, d]) P.push([x, y]); }
  else for (const i of R.c) { const g = BY[i].d.geometry; for (const p of g.type === 'Polygon' ? [g.coordinates] : g.coordinates) p[0].forEach((q, j) => j % 3 || P.push(q)); }
  const g = P.reduce((s, p) => { const r = Math.PI / 180, c = Math.cos(p[1] * r); return [s[0] + c * Math.cos(p[0] * r), s[1] + c * Math.sin(p[0] * r), s[2] + Math.sin(p[1] * r)]; }, [0, 0, 0]);
  cam = { l: Math.atan2(g[1], g[0]) * 57.3, b: Math.atan2(g[2], Math.hypot(g[0], g[1])) * 57.3, z: 1 }; CY = 0;
  for (let n = 0; n < 6; n++) { // はしから はしまでの まん中に あわせる
    miru(); const q = P.map(p => proj(p)), X = q.map(a => a[0]), Y = q.map(a => a[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), m = proj.invert([(x0 + x1) / 2, (y0 + y1) / 2]);
    if (!m) break;
    cam.l = m[0]; cam.b = m[1]; cam.z *= Math.min((W - 30) / (x1 - x0), (h - 10) / (y1 - y0)); if (n < 2) cam.z = Math.min(cam.z, 3);
  }
  const r = { l: cam.l, b: cam.b, z: cam.z, cy: u + h / 2 }; cam = k0; CY = cy0; return r;
}
// atarashii = 形の ピース（はじめての 国）。motteru の うち 前に はめた 国は 名前の ふだ（4まいまで）。のこりは はじめから はまって いる
async function puzzle(R, motteru, atarashii) {
  const sa = new Set(R.c), mae = shuffle(motteru.filter(i => !atarashii.includes(i))), fuda = mae.slice(0, atarashii.length ? 4 : 6), maz = shuffle([...atarashii]), juku = [];
  while (maz.length || fuda.length) { if (maz.length) juku.push([maz.pop(), 1]); if (fuda.length) juku.push([fuda.pop(), 0]); }
  const ks = new Set(juku.map(j => j[0])), zen = juku.length, hatsu = atarashii.length === motteru.length; let n = 0, yoku = 0;
  chizu = { ...chizu, chiiki: sa, hi: 0, michi: [], koho: new Set(), ana: ks, nuri: new Set(mae.filter(i => !ks.has(i))) }; ZURASU = R.anc;
  shita('<div id=tana><div class=hako></div><div class=hako></div><div class=hako></div></div>'); ue(''); S.shu(); await ugoku(chiikiCam(R), 1100);
  ue(hatsu ? 'ゆびで ひっぱって、はめて みよう！' : atarashii.length ? '<b style="color:#e5383b">あたらしい くに</b>も、はめて みよう！' : 'なまえを ひっぱって、はめて みよう！');
  const tana = $('#tana'), miss = {}; let owari, te_ = 0;
  // 小さすぎて つかめない 国・画面に 入らない 国は、形では なく 名前の ふだに する
  const katachiOK = id => { if (R.anc[id]) return 0; const k = katachi(id); return Math.min(k.w, k.h) > 30 && k.w < W && k.h < H * .7; };
  const ireru = h => {
    const j = juku.shift(); h.innerHTML = ''; h.className = 'hako' + (j ? '' : ' kara'); h.onpointerdown = null; h.k = null; delete h.dataset.id; if (!j) return;
    const [id, at] = j, kt = at && katachiOK(id), nw = at && !hatsu ? '<i>NEW</i>' : ''; h.dataset.id = id;
    if (kt) {
      h.innerHTML = `${nw}<div class=e></div><span${NA[id].length > 9 ? ' style="font-size:12px"' : ''}>${nafu(id)}</span>`; const t = h.lastChild.offsetHeight + 8, e = h.querySelector('.e'), k = katachi(id), s = Math.min(1, (h.clientWidth - 10) / k.w, (h.clientHeight - t - 6) / k.h);
      e.style.bottom = t + 'px'; k.c.style.transform = `scale(${s})`; k.c.style.margin = `${-(k.h - k.h * s) / 2}px ${-(k.w - k.w * s) / 2}px`; e.append(k.c); h.k = k;
    } else {
      h.innerHTML = `${nw}<div class=e style="inset:0 0 12px"><div class=fuda>${nafu(id)}</div></div>`; const f = h.querySelector('.fuda');
      if (f.offsetWidth > h.clientWidth - 2) { f.style.maxWidth = h.clientWidth - 2 + 'px'; if (f.querySelector('wbr')) f.style.whiteSpace = 'normal'; }
      for (let z = 15; z > 9 && f.scrollWidth > f.clientWidth; z -= .5) f.style.fontSize = z + 'px';
    }
    h.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 }); h.onpointerdown = e => motsu(e, h, id, kt);
  };
  // ひっぱる：ゆびで かくれないように、ピースは ゆびの すこし 上に うく
  const motsu = (e, h, id, kt) => {
    if (te_) return; ake(); te_ = 1; e.preventDefault(); S.mochi(); try { h.setPointerCapture(e.pointerId); } catch (x) { /* なし */ }
    const a = App.getBoundingClientRect(), o = h.querySelector('.e').firstChild, f = el('<div id=te_></div>'), uku = e.pointerType === 'mouse' ? 0 : kt ? 34 : 26;
    f.append(kt ? katachi(id).c : o.cloneNode(true)); o.style.opacity = .15; const fw = f.offsetWidth, fh = f.offsetHeight, wa = $('.wa'); if (wa) wa.remove();
    let x, y; const oku = v => { x = v.clientX - a.left; y = v.clientY - a.top - uku; f.style.transform = kt ? `translate(${x - fw / 2}px,${y - fh / 2}px)` : `translate(${x - fw / 2}px,${y - fh - 12}px)`; }; oku(e); h.onpointermove = oku;
    h.onpointerup = h.onpointercancel = async v => {
      h.onpointermove = h.onpointerup = h.onpointercancel = null; oku(v); miru();
      const k = kt ? katachi(id) : null, p = kt ? [k.x, k.y] : proj(naka(id)), d = Math.hypot(p[0] - x, p[1] - y), u = shita_no(x, y), onaji = u && u.id === id;
      // ふだは、さきっぽが その国の 中。小さい 国は ちかくでも よい（となりの 国の ほうが ちかい ときは だめ）
      const chikai = Math.min(...[...chizu.ana].filter(i => i !== id).map(i => { const q = proj(naka(i)); return Math.hypot(q[0] - x, q[1] - y); }), 99);
      const atari = kt ? d < Math.max(30, Math.min(k.w, k.h) * .34) || (onaji && d < 60) : onaji || (d < 24 && d < chikai);
      if (atari) {
        if (kt) await f.animate([{ transform: f.style.transform }, { transform: `translate(${p[0] - fw / 2}px,${p[1] - fh / 2}px)` }], { duration: 110, fill: 'forwards' }).finished;
        f.remove(); chizu.ana.delete(id); chizu.nuri.add(id); egaku(); S.hama(n++); if (!miss[id]) yoku++; if (navigator.vibrate) navigator.vibrate(18); deta(id);
        ue(atarashii.includes(id) && !hatsu ? `${NA[id]}、はじめて はまった！` : `${n} / ${zen}`); te_ = 0; ireru(h); if (n === zen) owari(); return;
      }
      if (y <= H - $('#shita').offsetHeight) { S.bu(); miss[id] = (miss[id] || 0) + 1; ue(u && u.id !== id && NA[u.id] ? `そこは ${NA[u.id]} だよ` : 'おしい！ もう ちょっと！'); if (miss[id] > 1) { const q = proj(naka(id)); el(`<i class=wa style="left:${q[0]}px;top:${q[1]}px"></i>`); } }
      const b = h.getBoundingClientRect(); await f.animate([{ transform: f.style.transform, opacity: 1 }, { transform: `translate(${b.left - a.left + b.width / 2 - fw / 2}px,${b.top - a.top + 40 - fh / 2}px) scale(.4)`, opacity: .3 }], { duration: 220, easing: 'ease-in' }).finished;
      f.remove(); o.style.opacity = 1; te_ = 0;
    };
  };
  await new Promise(r => {
    owari = r; [...tana.children].forEach(ireru);
    const iv = setInterval(() => { if (!tana.isConnected) return clearInterval(iv); if (!te_ && !n) { const h = tana.children[0]; h.classList.remove('hint'); void h.offsetWidth; h.classList.add('hint'); } }, 3500); // なにも しないで いると、ピースが ゆれる
  });
  await mats(1100); S.fan(); kami(60); koe('sugoi');
  const zenbu = R.c.every(i => motteru.includes(i)); // 地域が ぜんぶ そろったら 光る
  if (zenbu) { ue(`${R.n}、<b>ぜんぶ そろった！</b>`); for (let t = 0; t < 30; t++) { chizu.hi = Math.sin(t / 30 * Math.PI * 3) ** 2; egaku(); await mats(40); } chizu.hi = 0; egaku(); }
  for (const i of shuffle([...chizu.nuri]).slice(0, 7)) { deta(i, 0); await mats(130); } // はまった 国が じゅんばんに ぴょこぴょこ
  await mats(700); ZURASU = {}; chizu.ana = new Set(); return { n: yoku, zenbu };
}
// どの 地域で あそぶか：半分 あつまった 地域の うち、あたらしい 国が ある 所（お話の 国が ある 所が さき）
function chiikiErabu() {
  const k = D.o ? D.o.kuni : [], L = RE.map(R => {
    const mo = R.c.filter(i => ERABI.includes(i)), m = mo.filter(i => (HO.hame[R.id] || []).includes(i)), n = shuffle(mo.filter(i => !m.includes(i))).sort((a, b) => k.includes(b) - k.includes(a));
    return { R, mo, m, n, iru: Math.ceil(R.c.length / 2), oh: R.c.some(i => k.includes(i)) };
  });
  const ok = shuffle(L.filter(x => x.mo.length >= x.iru)).sort((a, b) => !!b.n.length - !!a.n.length || (b.oh && !!b.n.length) - (a.oh && !!a.n.length) || !b.m.length - !a.m.length);
  if (ok.length) { const x = ok[0]; return { ...x, n: x.n.slice(0, x.m.length ? 2 : 6) }; }
  return { mada: L.sort((a, b) => (a.iru - a.mo.length) - (b.iru - b.mo.length) || b.oh - a.oh || b.mo.length - a.mo.length)[0] };
}

// ===== 世界地図の 問題 =====
// だす 国：お話で あった 国は かならず。のこりは えらんだ 国から ランダム（前に まちがえた 国が さき、さっき 出た 国は あと）。なんばんめに 出るかも ランダム
function dasu(k) {
  const t = i => (HO.nigate.includes(i) ? 2 : 0) - (HO.mae.includes(i) ? 1 : 0), L = shuffle([...k, ...shuffle(ERABI.filter(i => !k.includes(i))).sort((a, b) => t(b) - t(a))].slice(0, 10));
  // さいごの 3もんは 黄色い 目じるしが ないので、点の ように 小さい 国は 前の ほうに 出す
  for (let i = 7; i < L.length; i++) if (BY[L[i]].r * RR * 1.25 < 5) { const j = L.findIndex((x, n) => n < 7 && BY[x].r * RR * 1.25 >= 5); if (j >= 0) [L[i], L[j]] = [L[j], L[i]]; }
  return L;
}
const HOME = ['そうだった！', 'それだ！ すごい！', 'おもいだした！', 'きみ、ものしり！', 'やったー！'];
async function sekai(L, L0) {
  chizu = { ...chizu, chiiki: null, hi: 0, ana: new Set(), nuri: new Set(), koho: new Set(ERABI), michi: [] }; ue('');
  const tb = el('<div id=tobi hidden><img src="../1/te.webp" alt=""></div>'), MON = L.length, KEKKA = {}, oh = D.o ? `<b>${D.o.nk}</b>と、` : '';
  const toi = (k, t, id, hn = '') => { $('#shita').innerHTML = `<div class="panel toi"><img class="k ${hn}" src="../1/${k}.webp" alt="くにゃん"><p>${t}</p>${id == null ? '' : eKuni(id, 'm')}</div>`; };
  // はじめに、なにを するかを くにゃんが 1つずつ 話す（さわるまで すすまない）。2回目からは 1まいだけ
  const hanasu = async (im, t, b, yure) => {
    shita(kun(im, t) + bt('x', b)); const st = H - $('#shita').offsetHeight, g = ugoku({ l: cam.l, b: 10, z: Math.min(1.1, (st - 20) / 2 / RR), cy: st / 2 + 4 }, 600); let yame = 0;
    if (yure) g.then(async () => { const l0 = cam.l; for (let i = 0; !yame; i++) { cam.l = l0 + Math.sin(i / 22) * 28; egaku(); await mats(33); } });
    await erabu(); yame = 1;
  };
  if (!HO.kai) await hanasu('te', `${oh}きみが えらんだ くにから、<b>${MON}もん</b> だすよ！`, 'うん！');
  await hanasu('ouen', HO.kai ? `${oh}きみが えらんだ くにから ${MON}もん！ <b>きいろい くに</b>を さがしてね！` : 'ちきゅうを くるくる まわして、<b>きいろい くに</b>から みつけたら タッチ！', 'いっしょに さがそう！', !HO.kai); koe('yoshi');
  toi('ouen', 'いくよ！'); await ugoku({ l: cam.l, b: 10, z: 1.25, cy: Math.round((H - 140) * .5 + 20) }, 600);
  let koko = null, n = 0;
  const tobiN = g => { miru(); const p = proj(g), mi = geoDistance(g, [cam.l, cam.b]) < 1.5; tb.hidden = !mi; if (mi) { tb.style.left = p[0] + 'px'; tb.style.top = p[1] + 'px'; } };
  // くにゃんが まえの 国から とんで くる
  const tobu = async id => {
    const q = naka(id);
    if (koko) {
      const g = geoInterpolate(koko, q), t0 = performance.now(), c0 = { ...cam }, M = [...chizu.michi]; S.shu();
      await new Promise(r => { (function f() {
        const u = Math.min(1, (performance.now() - t0) / 1100), k = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2, p = g(k), v = Math.min(1, u * 2.5);
        cam.l = c0.l + IE(p[0] - c0.l) * v; cam.b = c0.b + (p[1] - c0.b) * v; cam.z = c0.z + (1.25 - c0.z) * Math.min(1, u * 2);
        chizu.michi = [...M, ...range(0, k, .04).map(g), p]; egaku(); tobiN(p); u < 1 ? requestAnimationFrame(f) : r();
      })(); });
    } else { chizu.michi = [q]; await ugoku({ l: q[0], b: q[1], z: 1.25 }, 500); tobiN(q); }
    koko = q;
  };
  // くにゃんが とんだ 先の 国の 名前を、近くの 国を ふくむ 3つから えらぶ
  const koko_ = async id => {
    let ms = 0, t0 = Date.now(), hn = 0; toi('ouen', 'どこへ いくのかな？'); await tobu(id); chizu.ana = new Set([id]); egaku(); tobiN(koko);
    const p = pos(id), wa = el(`<i class=wa style="left:${p[0]}px;top:${p[1]}px"></i>`), kieta = new Set();
    const E3 = shuffle([id, ...ERABI.filter(i => i !== id).sort((a, b) => geoDistance(naka(a), naka(id)) - geoDistance(naka(b), naka(id))).slice(0, 2)]);
    const mon = (k, t) => { $('#shita').innerHTML = `<div class="panel koko"><div class=ue3><img src="../1/${k}.webp" alt="くにゃん"><p><small>${n + 1} / ${MON}</small>${t}</p></div><div class=g3>${E3.map(i => `<button class="bt shiro" data-i=${i} ${kieta.has(i) ? 'disabled' : ''}>${nafu(i)}</button>`).join('')}</div></div>`; };
    mon('kangaeru', '<b>ここ</b>は どこの くに？'); ue(''); t0 = Date.now();
    const HK = [YUU[id] && [YUU[id], 1], [moji(id, E3)]].filter(Boolean), tk = setInterval(() => { if (Date.now() - t0 < MATSU || hn >= HK.length) return; t0 = Date.now(); const [t, e] = HK[hn++]; S.pon(); mon('te', `<small>ヒント！</small>${e ? ePic(id) : ''}<b>${t}</b>だよ！`); }, 400);
    await new Promise(ok => { $('#shita').onclick = e => { const b = e.target.closest('[data-i]'); if (!b || b.disabled) return; const i = +b.dataset.i; if (i === id) { $('#shita').onclick = null; return ok(); } S.bu(); ms++; kieta.add(i); mon('kangaeru', `${NA[i]}では ないみたい…<br><b>もういちど！</b>`); t0 = Date.now(); }; });
    clearInterval(tk); chizu.ana = new Set(); wa.remove(); return ms;
  };
  // ちきゅうを まわして さがす
  const sagasu = async id => {
    const t_ = L0.includes(id) && te(id); let ms = 0; toi('kangaeru', `<small>${n + 1} / ${MON}</small>${t_ ? `<span>${t_[1]}</span><br>` : ''}<b>${NA[id]}</b>は どこ？`, t_ ? id : null); if (!n) koe('nandakke'); ue('');
    await new Promise(ok => {
      let hi = null, na = null, t0 = Date.now(), hn = 0, yame;
      const HS = [YUU[id] && !t_ && [YUU[id], 1], [tokoro(id)]].filter(Boolean);
      const draw = () => {
        egaku(); if (koko) tobiN(koko);
        if (hi) { const p = pos(id); hi.hidden = !p; if (p) { hi.style.left = p[0] + 'px'; hi.style.top = p[1] + 'px'; } }
        if (na) { const p = pos(na.r); na.hidden = !p; if (p) { const q = pos(id), h = na.offsetWidth / 2 + 6; na.style.left = Math.max(h, Math.min(W - h, p[0])) + 'px'; na.style.top = p[1] + (q && Math.abs(q[0] - p[0]) < 90 ? (q[1] < p[1] ? 1 : -1) * 20 : 0) + 'px'; } }
      };
      const tk = setInterval(async () => {
        if (Date.now() - t0 < MATSU || hn > HS.length) return; t0 = Date.now(); S.pon();
        if (hn < HS.length) {
          const [t, e] = HS[hn++], r = e ? null : tonari(id);
          if (r != null) { if (na) na.remove(); na = el(`<div class=na style="font-size:20px" hidden>${nafu(r)}</div>`); na.r = r; const z = Math.max(1.25, Math.min(3.2, .5 / geoDistance(naka(r), naka(id)))), p = pos(r); if (z > 1.3 || !p || Math.hypot(p[0] - W / 2, p[1] - CY) > W * .42) ugoku({ l: naka(r)[0], b: naka(r)[1], z }, 800).then(draw); else draw(); }
          $('#shita').innerHTML = `<div class="panel toi"><img class=k src="../1/te.webp" alt="くにゃん"><p><small>ヒント！</small>${e ? ePic(id) : ''}<b>${t}</b>だよ！<small>${NA[id]}は どこ？</small></p></div>`;
        } else { hn++; toi('te', `<b>こっちだよ！</b><br>ひかってる ところが ${NA[id]}！`); if (!hi) hi = el('<i class=wa hidden></i>'); await ugoku({ l: naka(id)[0], b: naka(id)[1] * .9 }, 900); draw(); }
      }, 400);
      draw();
      yame = mawasu(draw, (x, y) => {
        const f = shita_no(x, y), p = pos(id), chika = p && Math.hypot(p[0] - x, p[1] - y) < 22;
        if ((f && f.id === id) || (chika && !(f && chiisai(f.id) && chiisai(id)))) { yame(); if (hi) hi.remove(); if (na) na.remove(); clearInterval(tk); return ok(); }
        if (!f) return;
        t0 = Date.now(); S.bu(); ms++; const q = naka(id), dl = IE(q[0] - f.m[0]), db = q[1] - f.m[1];
        toi('kangaeru', `<small>そこは ${NA[f.id] || 'べつの くに'}だね</small>もっと <b>${Math.abs(dl) * .8 > Math.abs(db) ? dl > 0 ? 'みぎ' : 'ひだり' : db > 0 ? 'うえ' : 'した'}</b> かも！<br>${NA[id]}は どこ？`);
        if (ms > 1 && !hi) { hi = el('<i class=wa></i>'); draw(); }
      });
    });
    return ms;
  };
  for (const id of L) {
    const tobi = n >= 4 && n < 7;
    // ふしめの ひとこと（聞き方が かわる ときは、さわるまで 待つ）
    if (n === 4 || n === 7) { if (n === 7) { chizu.koho = new Set(); egaku(); } shita(n === 4 ? kun('ouen', 'その ちょうし！ つぎは ぼくが とんで いくよ。<b>どこの くにか</b> おしえて！') + bt('x', 'いいよ！') : kun('te', `さいごの ${MON - 7}もん！ <b>きいろい いろが きえちゃった。</b> わかるかな？`) + bt('x', 'まかせて！')); await erabu(); }
    const ms = tobi ? await koko_(id) : await sagasu(id);
    KEKKA[id] = !ms; HO.nigate = HO.nigate.filter(i => i !== id); if (ms) HO.nigate.push(id); HO.mae = [...HO.mae.filter(i => i !== id), id].slice(-10);
    chizu.nuri.add(id); S.hama(n); n++; toi('banzai', `${HOME[(n - 1) % HOME.length]}<br><b>${NA[id]}</b>！`, id, 'hane'); if (n === 1) koe('sokoda'); if (n === 7) koe('sugoi');
    if (!tobi) await tobu(id); deta(id, 0); await mats(1300);
  }
  tb.remove(); chizu.koho = new Set(); S.fan(); kami(60); return KEKKA;
}

// ===== 10こ えらんで いない ときの 案内 =====
async function erabo() {
  const nk = () => 10 - ERABI.length, dots = () => `<span class=ten>${range(10).map(i => `<i class="${i < ERABI.length ? 'on' : ''}"></i>`).join('')}</span>`, osu = bt('osu', 'おすすめは？', 'shiro'); let pick = null;
  const nuru = () => { chizu = { ...chizu, chiiki: null, ana: new Set(pick == null ? [] : [pick]), nuri: new Set(ERABI), michi: [] }; egaku(); };
  const hyou = (k, t, b = '') => { $('#shita').innerHTML = kun(k, t + dots()) + b; };
  ue(''); nuru(); shita(kun('ouen', `そのまえに、くにを あつめよう！ <b>10こ</b> あると、もんだいで あそべるよ。${dots()}`) + bt('x', 'あつめる！')); mannaka(cam.l, 15, 600); await erabu();
  const st = H - 170; await ugoku({ l: cam.l, b: cam.b, z: 1.15, cy: Math.max((st + 62) / 2, 62 + RR * .9) }, 500); hyou('te', `すきな くにを さわって えらぼう！ あと <b>${nk()}こ</b>！`, osu);
  const kiku = () => { nuru(); S.pon(); hyou('kangaeru', `${eKuni(pick, 'ch')}<b>${NA[pick]}</b>に する？`, `<div class=g2>${bt('yame', 'ほかの くに', 'shiro')}${bt('kore', 'これに する！')}</div>`); };
  await new Promise(owari => {
    const sw = $('#shita'), yame = mawasu(egaku, (x, y) => { const f = shita_no(x, y); if (!f || !NA[f.id]) return; if (ERABI.includes(f.id)) { S.bu(); pick = null; nuru(); return hyou('ouen', `${NA[f.id]}は もう もってるよ！ あと <b>${nk()}こ</b>！`, osu); } pick = f.id; kiku(); });
    sw.onclick = async e => {
      const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
      if (k === 'osu') { const i = OSUSUME.find(i => !ERABI.includes(i)); if (i == null) return; await ugoku({ l: naka(i)[0], b: naka(i)[1] * .8 }, 500); pick = i; kiku(); }
      else if (k === 'yame') { pick = null; S.pon(); nuru(); hyou('te', `どの くにが いい？ あと <b>${nk()}こ</b>！`, osu); }
      else if (k === 'kore' && pick != null) {
        const id = pick; pick = null; ERABI.push(id); okuru('erabu', { id }); S.hama(ERABI.length); nuru(); deta(id, 1);
        if (nk() > 0) return hyou('banzai', `${['いいね！', 'ワクワク するね！', 'そこ、いって みたい！', 'たからの ちずみたい！'][ERABI.length % 4]} あと <b>${nk()}こ</b>！`, osu);
        sw.onclick = null; yame(); S.fan(); kami(50); hyou('banzai', '<b>10こ</b> そろった！ これで もんだいが できるよ！'); await mats(1700); owari();
      }
    };
  });
}

// ===== ながれ：くにゃんが きく → えらぶ → あそぶ → ごほうびへ =====
async function hajime() {
  const o = D.o, L0 = o ? jun(o.kuni) : [], g = D.gohou, yoko = () => L0.length ? mannaka(naka(L0[0])[0], naka(L0[0])[1] * .6) : mannaka(cam.l, 12);
  chizu.nuri = new Set(ERABI); egaku();
  shita(o ? kun('kangaeru', `あれれ？ なんだっけ…<br>${o.nk}の なまえ… <b>きみ、おぼえてる？</b>`) + bt('x', 'おぼえてるよ！') : kun('kangaeru', 'あれれ？ なんだっけ…<br>くにの なまえ… <b>きみ、おぼえてる？</b>') + bt('x', 'おぼえてるよ！')); koe('nandakke'); yoko(); await erabu();
  if (ERABI.length < 10 && D.free > 0) await erabo();
  const P = chiikiErabu();
  if (P.R && !HO.hira.includes(P.R.id)) { // パズルが はじめて できる 地域
    HO.hira.push(P.R.id); okuru('oboe', { omo: HO }); shita(kun('banzai', `${P.R.n}の くにが <b>${P.mo.length}こ</b>！ はんぶん あつまったから、<b>パズル</b>が できるように なったよ！`) + bt('x', 'やったー！')); S.fan(); kami(40); chizu.nuri = new Set(P.mo);
    const c = chiikiCam(P.R); await mannaka(c.l, c.b * .8); await erabu(); chizu.nuri = new Set(ERABI);
  }
  const os = '<span class=os>おすすめ</span>', m = P.mada, susumeP = P.R && P.n.length && (P.oh || Math.random() < .5);
  shita(kun('ouen', `いっしょに おもいだそう！${g ? '<br>ごほうびは <b>10れん ガチャ</b>！' : ''}`) + `<div class=g>${bt('s', `せかいちずで おもいだす${P.R && !susumeP ? os : ''}<small>${o ? o.nk + 'と、' : ''}えらんだ くにで ${Math.min(10, ERABI.length)}もん</small>`)}${P.R ? bt('p', `パズルで おもいだす${susumeP ? os : ''}<small>${P.R.n}${P.n.length ? P.m.length ? `・あたらしい くには ${P.n.length}つだけ` : ` ${P.n.length}ピース` : '・なまえで おさらい'}</small>`, 'ao') : `<p class=mada_>パズルは、${m.R.n}が <b>${m.iru}こ</b>に なったら できるよ（いま ${m.mo.length}こ）</p>`}</div>`);
  yoko(); const e = await erabu(); let kk, DL = [], kekka = {}, n = 0, p = null;
  if (e === 's') {
    kekka = await sekai(DL = dasu(L0), L0); n = DL.filter(i => kekka[i]).length; const mis = DL.filter(i => !kekka[i]);
    kk = mis.length ? `<b>${NA[mis[0]]}</b>は、つぎも いっしょに さがそうね！` : `<b>${DL.length}こ</b>とも ばっちり！`;
  } else {
    p = await puzzle(P.R, [...P.m, ...P.n], P.n); n = p.n; HO.hame[P.R.id] = [...P.m, ...P.n];
    kk = p.zenbu && P.n.length ? `${P.R.n}が <b>ぜんぶ そろったね！</b>` : !P.n.length ? `${P.R.n}の なまえ、ばっちり！` : P.m.length ? `きょうの あたらしい くには<br><b>${P.n.map(i => NA[i]).join('と ')}</b>！` : `${P.R.n}の <b>${P.n.length}こ</b>、ばっちり！`;
  }
  // おわり：きろくと コインを のこしてから、ごほうびへ
  HO.kai++; owatta = true; const coin = await new Promise(r => { koin = r; okuru('owari', { shu: e, kekka, n, omo: HO }); setTimeout(() => r(0), 1500); });
  ue(''); chizu.chiiki = null; chizu.nuri = new Set(ERABI);
  shita(kun('banzai', `そうだった！ きみが いると、おもいだせるよ！<br>${kk}${coin ? `<br><span class=koin>コイン ＋${coin}</span>` : ''}`) + (DL.length ? `<div class="panel kinou">${DL.map(i => `<span>${eKuni(i)}<small>${nafu(i)}</small></span>`).join('')}</div>` : '') + bt('x', g ? 'ごほうびの 10れんへ ▶' : 'ちきゅうぎに もどる ▶'));
  koe('soudatta'); mannaka(cam.l, cam.b * .5, 900); await erabu(); okuru(g ? 'gacha' : 'yameru');
}
let koin = null, owatta = false;

// ===== やめる =====
$('#yame').onclick = () => {
  S.pon(); if (owatta) return okuru('yameru'); if ($('.mae')) return;
  const m = el(`<div class=mae><div class=hako_><p>ここで やめる？<small>とちゅうで やめると、つぎは<br>さいしょからに なるよ。</small></p>${bt('tsuzuki', 'つづける')}${bt('oto', oto ? 'おとを けす' : 'おとを だす', 'shiro')}${bt('yameru', 'やめる', 'shiro')}</div></div>`);
  m.onclick = e => { const b = e.target.closest('[data-k]'); if (!b && e.target !== m) return; const k = b ? b.dataset.k : 'tsuzuki'; if (k === 'oto') { oto = !oto; b.textContent = oto ? 'おとを けす' : 'おとを だす'; return S.pon(); } m.remove(); S.pon(); if (k === 'yameru') okuru('yameru'); };
};

// ===== はじまり =====
const kazu = a => Array.isArray(a) ? a.filter(i => NA[i] && BY[i]) : [];
function chizuYomu(t) {
  F = feature(t, t.objects.countries).features.map(f => { f.id = f.properties.name === 'Kosovo' ? A2.xk : +f.id; return f; });
  for (const id in MURI) if (!F.some(f => f.id === +id)) F.push({ type: 'Feature', id: +id, properties: {}, geometry: geoCircle().center(MURI[id]).radius(.3).precision(30)() });
  for (const f of F) {
    const P = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates, X = P.map(p => { const g = { type: 'Feature', geometry: { type: 'Polygon', coordinates: p } }, q = geoBounds(g); return { p, g, m: geoCentroid(g), a: ((q[1][0] - q[0][0]) + 360) % 360 * (q[1][1] - q[0][1]), q }; }).sort((a, b) => b.a - a.a), o = X[0];
    // 形の ピース：とおくに はなれた 土地（アラスカ、ガラパゴスなど）は 入れない。インドネシアは ぜんぶ
    const r = geoDistance(o.m, o.q[1]) + .105, c = f.id === 360 ? X : X.filter(x => geoDistance(x.m, o.m) < r);
    f.d = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: c.map(x => x.p) } }; f.m = o.m; f.c = geoCentroid(f); f.r = Math.min(1.3, geoDistance(f.c, geoBounds(f)[1]));
    if (NA[f.id] && (!BY[f.id] || BY[f.id].r < f.r)) BY[f.id] = f; // おなじ 番号の 小島が べつに ある（オーストラリア）
  }
  for (const i in SA) IRO[i] = PAL[SA[i]];
  // となりの 国と、近くの 国とは ちがう 色に する
  const ids = Object.keys(BY).map(Number), g = t.objects.countries.geometries, nb = neighbors(g), TO = {}; g.forEach((_, i) => { const a = F[i].id; TO[a] = [...(TO[a] || []), ...nb[i].map(k => F[k].id)]; });
  for (const i of ids.sort((a, b) => (TO[b] || []).length - (TO[a] || []).length)) {
    if (IRO[i]) continue;
    const t = new Set((TO[i] || []).map(j => IRO[j])), k = PAL.filter(c => !t.has(c)), d = ids.filter(j => IRO[j]).sort((a, b) => geoDistance(BY[a].m, BY[i].m) - geoDistance(BY[b].m, BY[i].m)).slice(0, 9).map(j => IRO[j]);
    IRO[i] = (k.length ? k : PAL).map(c => [d.indexOf(c) < 0 ? 99 : d.indexOf(c), c]).sort((a, b) => b[0] - a[0])[Math.abs(i) % 2 && d.length > 8 ? 1 : 0][1];
  }
}
const yomi = Promise.all([fetch('../1/map.json').then(r => r.json()), document.fonts.load('800 20px Maru', 'くに').catch(() => 0)]).then(([t]) => { chizuYomu(t); saizu(); CY = Math.round(H * .37); egaku(); });
yomi.then(() => okuru('yoi')).catch(() => okuru('dame'));
addEventListener('message', async e => {
  if (e.origin !== location.origin || !e.data || !e.data.omoidasu) return;
  if (e.data.coin != null) { if (koin) koin(e.data.coin); return; }
  if (D || !e.data.kuni) return;
  D = e.data; await yomi; oto = !!D.oto; const h = D.omo || {}; ERABI = jun(D.kuni);
  HO = { kai: h.kai | 0, hame: {}, nigate: kazu(h.nigate), mae: kazu(h.mae), hira: Array.isArray(h.hira) ? h.hira : [] }; for (const R of RE) { const a = kazu((h.hame || {})[R.id]).filter(i => R.c.includes(i)); if (a.length) HO.hame[R.id] = a; }
  hajime().catch(x => { console.error(x); okuru('dame'); });
  // 電波が なくても また あそべるように、声と 絵を しまって おく
  if (navigator.serviceWorker && navigator.serviceWorker.controller) for (const f of ['mono.webp', 'maru.woff2', ...['te', 'ouen', 'banzai', 'kangaeru'].map(f => `../1/${f}.webp`), ...Object.values(KOE).map(f => `../${f}.mp3`)]) await fetch(f).catch(() => 0);
});
addEventListener('resize', () => { saizu(); egaku(); });
window.__t = { NA, BY, RE, YUU, TOKORO, tokoro, tonari, moji, katachi, pos, naka, dasu, chiikiErabu, chiikiCam, egaku, get cam() { return cam; }, set cam(v) { cam = v; }, get chizu() { return chizu; }, get W() { return W; }, get CY() { return CY; }, get HO() { return HO; }, get D() { return D; }, set ERABI(v) { ERABI = v; }, get ERABI() { return ERABI; } };
