import { geoOrthographic, geoPath, geoContains, geoCentroid, geoArea, geoInterpolate, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import HI from 'world-atlas/countries-50m.json';
import MID from './mid.json';
import LOW from './low.json';
import { COUNTRIES, POINTS, TERR } from './countries.js';
import FLAGS from './flags.json';
import ISL from './islands.json';
import { polygonHull } from 'd3-polygon';
import { initPuzzle } from './puzzle.js';
import { kawari } from './kawari.js';
import { initGacha } from './gacha/gacha.js';
import { initRoom } from './room/room.js';
import { initOmoidasu } from './omoidasu.js';
import { initHanashi } from './hanashi.js';
import { initAnnai } from './annai.js';
import { initMondai } from './mondai.js';
import { mukeru } from './hata.js';
import { KANA } from './gacha/kana.js';
import NAMAE from './hanashi/namae.json';

// ---------- 国データ ----------
const C = new Map(); // id -> {id,a2,name,cap,reg}
for (const [id, a2, name, cap, reg] of COUNTRIES) C.set(id, { id, a2, name, cap, reg, capL: '首都', modes: 'name cap flag' });
// 地域（196か国に入らないところ）
for (const [id, a2, name, cap, reg, note, modes, capL] of TERR) C.set(id, { id, a2, name, cap, reg, note, modes, capL, terr: true });
const inMode = (id, mode) => C.get(id).modes.includes(mode);
const ALLC = [...COUNTRIES, ...TERR];
const REGIONS = ['アジア', '中東', 'ヨーロッパ', 'アフリカ', '北・中央アメリカ', '南アメリカ', 'オセアニア'];

const ALIAS = { 'Kosovo': -1, 'Somaliland': 706, 'N. Cyprus': 196 };
function feats(topo) {
  return feature(topo, topo.objects.countries).features.map(f => {
    const nm = f.properties.name;
    let id = f.id != null ? +f.id : null;
    if (nm in ALIAS) id = ALIAS[nm];
    if (nm === 'Ashmore and Cartier Is.') id = null;
    return { f, id: C.has(id) ? id : null };
  }).flatMap(splitGuiana);
}
// フランスの形から、フランス領ギアナ（南アメリカ）を切り分ける
function splitGuiana(it) {
  if (it.id !== 250 || it.f.geometry.type !== 'MultiPolygon') return [it];
  const inGF = poly => poly[0].every(([x, y]) => x > -55 && x < -51 && y > 1.5 && y < 6.5);
  const cs = it.f.geometry.coordinates, gf = cs.filter(inGF), fr = cs.filter(p => !inGF(p));
  if (!gf.length) return [it];
  const mk = (c, id) => ({ f: { type: 'Feature', id: String(id), properties: it.f.properties, geometry: { type: 'MultiPolygon', coordinates: c } }, id });
  return [mk(fr, 250), mk(gf, 254)];
}
const FH = feats(HI), FM = feats(MID), FLW = feats(LOW);
// 見えない国（裏側・画面外）を描かないための、国ごとの範囲（中心と半径）
for (const it of [...FH, ...FM, ...FLW]) {
  const c = geoCentroid(it.f); let r = 0;
  const walk = a => { if (typeof a[0] === 'number') { const d = geoDistance(c, a); if (d > r) r = d; } else a.forEach(walk); };
  walk(it.f.geometry.coordinates); it.c = c; it.r = r;
}

// 小さい国は丸印で表示
const area = new Map();
for (const { f, id } of FH) if (id != null) area.set(id, (area.get(id) || 0) + geoArea(f));
const MARK = new Map(); // id -> [lon,lat]
for (const id of C.keys()) {
  if (POINTS[id]) { MARK.set(id, POINTS[id]); continue; }
  if ((area.get(id) || 0) < 0.0003) {
    const fs = FH.filter(x => x.id === id).map(x => x.f);
    if (fs.length) MARK.set(id, geoCentroid({ type: 'FeatureCollection', features: fs }));
  }
}
const CENTER = new Map();
for (const id of C.keys()) {
  if (MARK.has(id)) {
    // 島がいくつかのまとまりに分かれる国は、いちばん大きいまとまりの中心
    const cl = ISL[id] ? ISL[id].cl.slice().sort((a, b) => b.length - a.length)[0] : null;
    CENTER.set(id, cl ? geoCentroid({ type: 'MultiPoint', coordinates: cl }) : MARK.get(id)); continue;
  }
  // 一番大きい陸地の中心
  let best = null, ba = -1;
  for (const { f, id: fid } of FH) {
    if (fid !== id) continue;
    const polys = f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates];
    for (const p of polys) { const g = { type: 'Polygon', coordinates: p }; const a = geoArea(g); if (a > ba) { ba = a; best = g; } }
  }
  CENTER.set(id, best ? geoCentroid(best) : [0, 0]);
}

// ---------- 保存データ ----------
const KEY = 'kuniatsume_v1';
const TIERS = [10, 15, 20, 30, 50, 100, 0]; // 0 = 全部
const MODES = { name: '国名', cap: '首都', flag: '国旗' };
const REWARD = 15, FREE = 10;
// 何か国目に買うかで値段が上がる
function priceAt(n) { return n <= 15 ? 100 : n <= 30 ? 150 : n <= 50 ? 250 : n <= 100 ? 400 : 500; }
const nextPrice = () => priceAt(ownedIds().filter(id => !M().owned[id].o).length + 1); // まいごの お話で もらった 国（o）は 数えない（もらって 高く ならない ように）
function fresh() {
  const m = () => ({ owned: {}, prog: {}, unlocked: 0, sel: 0, free: FREE });
  return { v: 1, coins: 0, mode: 'name', sound: true, modes: { name: m(), cap: m(), flag: m() }, seenHelp: false };
}
let S;
try { S = kawari(JSON.parse(localStorage.getItem(KEY))) || fresh(); } catch (e) { S = fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const M = () => S.modes[S.mode];
const dstr = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const today = () => dstr(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dstr(d); };
const DAILY = 50;
// 連続日数（今日か昨日に遊んでいれば続いている）
const streakNow = () => { const st = S.streak; return st && (st.last === today() || st.last === yesterday()) ? st.n : 0; };
function daily() { // 問題・パズルを さいごまで あそんだ とき
  HN.asonda();
  const st = S.streak || (S.streak = { last: '', n: 0 });
  if (st.last === today()) return 0;
  st.n = st.last === yesterday() ? st.n + 1 : 1; st.last = today();
  S.coins += DAILY; return DAILY;
}
const ownedIds = (m = M()) => Object.keys(m.owned).map(Number);
const tierN = (i, m = M()) => TIERS[i] || ownedIds(m).length;
const tierLabel = i => TIERS[i] ? TIERS[i] + '問' : '全部';

// ---------- 画面要素 ----------
const $ = s => document.querySelector(s);
const stage = $('#stage'), cv = $('#globe'), cvl = $('#globelo');
const ctxHi = cv.getContext('2d'), ctxLo = cvl.getContext('2d');
let ctx = ctxHi, busy = false, busyT = 0;
let W = 0, H = 0, DPR = 1;
const proj = geoOrthographic().clipAngle(90).precision(0.6);
const path = geoPath(proj, ctx);
let rot = [-135, -30], zoom = 1;
function baseR() { return Math.min(W, H * 0.66) / 2 * 0.94; }
function setProj() { proj.scale(baseR() * zoom).translate([W / 2, H * 0.53]).rotate([rot[0], rot[1], 0]); }
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
  cvl.width = W; cvl.height = H; cvl.style.width = W + 'px'; cvl.style.height = H + 'px';
  redraw();
}

// ---------- 状態 ----------
let screen = 'shop'; // shop | quiz | result
let pick = null;     // ショップで選んだ国
let Q = null;        // クイズ状態
let anim = null, dirty = true, spin = null, samples = [];
// 回転の感度と慣性（酔わないように上限とブレーキ付き）
const SENS = () => zoom <= 1.5 ? 1.25 : zoom >= 3 ? 1 : 1.25 - (zoom - 1.5) / 1.5 * 0.25;
const SPIN_MAX = 0.15, SPIN_TAU = 180, SPIN_MIN = 0.04; // 度/ミリ秒, ブレーキの強さ(ms), 慣性が付く最低速度

const PALETTE = ['#f43f5e', '#f59e0b', '#3b82f6', '#10b981', '#a855f7', '#ec4899', '#06b6d4', '#ef4444', '#eab308', '#6366f1', '#14b8a6', '#d946ef', '#84cc16', '#fb923c', '#0ea5e9', '#8b5cf6'];
const GREENS = ['#d4eab0', '#bfe08f', '#a8d370', '#8fc455', '#76b33f', '#5c9e2c'];
const LAND_OFF = '#dcd7de', OCEAN = '#fdf6fa', WHITE = '#ffffff';

function fillOf(id) {
  if (screen === 'shop') {
    if (id == null) return LAND_OFF;
    if (pick === id) return '#2f2f35';
    const p = M().owned[id];
    if (!p) return WHITE;
    const lv = (M().prog[id] || {}).lv || 0;
    return GREENS[lv];
  }
  if (!Q) return LAND_OFF;
  if (Q.phase === 'wrong') {
    if (id === Q.order[Q.i]) return '#16a34a';
    if (id === Q.sel) return '#dc2626';
  }
  if (id != null && Q.colors[id] && !Q.done.has(id)) return Q.colors[id];
  return LAND_OFF;
}
const isCand = id => screen === 'quiz' && Q && Q.colors[id] && !Q.done.has(id);

// ---------- 描画 ----------
function redraw() { dirty = true; }
function frame(t) {
  if (anim) stepAnim(t);
  if (spin) stepSpin(t);
  if (dirty && !(PZ && PZ.isOpen()) && !(GC && GC.isOpen()) && !(RM && RM.isOpen())) { dirty = false; draw(); }
  requestAnimationFrame(frame);
}
function blobPts(id) { return ISL[id] ? ISL[id].cl.concat([[CENTER.get(id)]]) : [[CENTER.get(id)]]; }
function blobHulls(id, center) {
  const out = [];
  for (const cl of blobPts(id)) {
    const pts = cl.filter(q => geoDistance(q, center) < Math.PI / 2 - 0.02).map(q => proj(q));
    if (!pts.length) continue;
    out.push(pts.length > 2 ? (polygonHull(pts) || pts) : pts);
  }
  return out;
}
function draw() {
  setProj();
  // 動かしている間は画素を減らした下のキャンバスに描く
  ctx = busy ? ctxLo : ctxHi; path.context(ctx);
  const sc = busy ? 1 : DPR;
  ctx.setTransform(sc, 0, 0, sc, 0, 0);
  ctx.clearRect(0, 0, W, H);
  cv.style.visibility = busy ? 'hidden' : 'visible';
  cvl.style.visibility = busy ? 'visible' : 'hidden';
  // 大気のふち
  const [cx, cy] = proj.translate(), R = proj.scale();
  const g = ctx.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.08);
  g.addColorStop(0, 'rgba(160,200,255,0.35)'); g.addColorStop(1, 'rgba(160,200,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, 0, 7); ctx.fill();
  ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = OCEAN; ctx.fill();

  const vc = [-rot[0], -rot[1]], vr = Math.asin(Math.min(1, Math.hypot(W, H) / 2 / proj.scale()));
  const list = (zoom >= 4 ? FH : zoom >= 1.8 ? FM : FLW).filter(it => geoDistance(vc, it.c) < vr + it.r);
  const groups = new Map();
  for (const it of list) {
    const c = fillOf(it.id);
    if (!groups.has(c)) groups.set(c, new Path2D());
    path.context(groups.get(c)); path(it.f);
  }
  path.context(ctx);
  for (const [c, p2] of groups) { ctx.fillStyle = c; ctx.fill(p2); }
  ctx.strokeStyle = 'rgba(40,30,50,0.55)'; ctx.lineWidth = zoom > 3 ? 0.9 : 0.6;
  for (const p2 of groups.values()) ctx.stroke(p2);

  // 選択中の国のふち
  const sel = screen === 'shop' ? pick : (Q && Q.sel);
  if (sel != null && !MARK.has(sel)) {
    ctx.beginPath(); for (const it of FH) if (it.id === sel) path(it.f);
    ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // 小さい国の丸
  const center = [-rot[0], -rot[1]];
  // 小さい国・島国：島は本当の形で描き、場所の目印に輪っかを1つ付ける
  for (const [id] of MARK) {
    const cc = CENTER.get(id);
    if (geoDistance(cc, center) > Math.PI / 2 - 0.02) continue;
    const quizOn = screen === 'quiz' && (isCand(id) || (Q && Q.phase === 'wrong' && (id === Q.order[Q.i] || id === Q.sel)));
    if (screen === 'quiz' && !quizOn) continue;
    const c = fillOf(id);
    if (ISL[id]) { ctx.beginPath(); path(ISL[id].geo); ctx.fillStyle = c; ctx.fill(); ctx.lineWidth = 0.6; ctx.strokeStyle = 'rgba(40,30,50,0.6)'; ctx.stroke(); }
    const p = proj(cc); if (!p) continue;
    const r = screen === 'shop' ? 6.5 : 8;
    if (quizOn) {
      const gl = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 22);
      gl.addColorStop(0, c + '99'); gl.addColorStop(1, c + '00');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p[0], p[1], 22, 0, 7); ctx.fill();
    }
    let ring = c;
    if (screen === 'shop' && pick !== id) ring = M().owned[id] ? '#4f9a2a' : '#8d8793';
    ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7);
    ctx.lineWidth = sel === id ? 4 : 3; ctx.strokeStyle = sel === id ? '#111' : ring; ctx.stroke();
    if (sel === id) { ctx.beginPath(); ctx.arc(p[0], p[1], r + 6, 0, 7); ctx.lineWidth = 2; ctx.stroke(); }
  }
}
function startMoving(t) {
  busy = true; clearTimeout(busyT);
  if (t) busyT = setTimeout(endMoving, t);
}
function stepSpin(t) {
  const dt = Math.min(40, t - spin.t); spin.t = t;
  rot = [rot[0] + spin.vx * dt, Math.max(-90, Math.min(90, rot[1] + spin.vy * dt))];
  const f = Math.exp(-dt / SPIN_TAU); spin.vx *= f; spin.vy *= f;
  startMoving(); redraw();
  if (Math.hypot(spin.vx, spin.vy) < 0.01) { spin = null; endMoving(); }
}
function endMoving() {
  if (anim || spin || ptr.size) return;
  busy = false; redraw();
}

// ---------- アニメーション（国へ回す） ----------
function flyTo(id, minZoom) {
  const c1 = CENTER.get(id); if (!c1) return;
  const c0 = [-rot[0], -rot[1]];
  const z0 = zoom, z1 = Math.max(zoom, minZoom || 1);
  anim = { t0: performance.now(), dur: 700, ip: geoInterpolate(c0, c1), z0, z1 };
}
function stepAnim(t) {
  const k = Math.min(1, (t - anim.t0) / anim.dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const c = anim.ip(e); rot = [-c[0], Math.max(-90, Math.min(90, -c[1]))];
  zoom = anim.z0 + (anim.z1 - anim.z0) * e;
  startMoving(); redraw();
  if (k >= 1) { anim = null; endMoving(); }
}

// ---------- 操作 ----------
const ptr = new Map(); let drag = null;
stage.addEventListener('pointerdown', e => {
  stage.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); anim = null; spin = null; samples = [];
  if (ptr.size === 1) drag = { x: e.clientX, y: e.clientY, rot: rot.slice(), moved: false };
  if (ptr.size === 2) { const [a, b] = [...ptr.values()]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), z: zoom, moved: true }; }
});
stage.addEventListener('pointermove', e => {
  if (!ptr.has(e.pointerId) || !drag) return;
  ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size >= 2 && drag.pinch) {
    const [a, b] = [...ptr.values()];
    zoom = clampZ(drag.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / drag.pinch);
  } else if (ptr.size === 1 && !drag.pinch) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    drag.moved = true;
    const k = 57.3 / proj.scale() * SENS();
    rot = [drag.rot[0] + dx * k, Math.max(-90, Math.min(90, drag.rot[1] - dy * k))];
    const now = performance.now(); samples.push([now, rot[0], rot[1]]);
    while (samples.length && now - samples[0][0] > 130) samples.shift();
  } else return;
  startMoving(); redraw();
});
function up(e) {
  if (!ptr.has(e.pointerId)) return;
  ptr.delete(e.pointerId);
  if (drag && !drag.moved && ptr.size === 0) tap(e.clientX, e.clientY);
  if (drag && drag.moved && !drag.pinch && ptr.size === 0) startSpin();
  if (ptr.size === 0) { drag = null; endMoving(); }
  else if (ptr.size === 1) { const [p] = [...ptr.values()]; drag = { x: p[0], y: p[1], rot: rot.slice(), moved: true }; }
}
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
stage.addEventListener('wheel', e => { e.preventDefault(); zoom = clampZ(zoom * Math.exp(-e.deltaY * 0.0015)); startMoving(150); redraw(); }, { passive: false });
function startSpin() {
  const now = performance.now();
  const ss = samples.filter(x => now - x[0] <= 130);
  samples = [];
  // 指を止めてから離したときは慣性なし
  if (ss.length < 2 || now - ss[ss.length - 1][0] > 100) return;
  const a = ss[0], b = ss[ss.length - 1], dt = b[0] - a[0]; if (dt < 8) return;
  let vx = (b[1] - a[1]) / dt, vy = (b[2] - a[2]) / dt * 0.6;
  const v = Math.hypot(vx, vy); if (v < SPIN_MIN) return;
  if (v > SPIN_MAX) { vx *= SPIN_MAX / v; vy *= SPIN_MAX / v; }
  spin = { vx, vy, t: performance.now() };
}
const clampZ = z => Math.max(0.8, Math.min(14, z));
function zoomBy(f) { zoom = clampZ(zoom * f); redraw(); }

function hit(x, y, ok) {
  setProj();
  const center = [-rot[0], -rot[1]];
  const polyAt = (px, py) => {
    const ll = proj.invert([px, py]);
    if (!ll || geoDistance(ll, center) > Math.PI / 2) return null;
    for (const it of FH) if (it.id != null && !MARK.has(it.id) && ok(it.id) && geoContains(it.f, ll)) return it.id;
    return null;
  };
  let best = null, bd = 24;
  for (const id of MARK.keys()) {
    if (!ok(id)) continue;
    for (const cl of blobPts(id)) for (const q of cl) {
      if (geoDistance(q, center) > Math.PI / 2) continue;
      const p = proj(q); const d = Math.hypot(p[0] - x, p[1] - y);
      if (d < bd) { bd = d; best = id; }
    }
  }
  // 丸のすぐ近く（12px以内）なら小さい国、そうでなければ指の下の国を優先
  if (best != null && bd <= 12) return best;
  const direct = polyAt(x, y);
  if (direct != null) return direct;
  if (best != null) return best;
  // 指の太さぶん、少しずらした点も調べる
  for (const [ox, oy] of [[8, 0], [-8, 0], [0, 8], [0, -8], [14, 0], [-14, 0], [0, 14], [0, -14]]) {
    const id = polyAt(x + ox, y + oy); if (id != null) return id;
  }
  return null;
}
function tap(x, y) {
  if (screen === 'shop') {
    const id = hit(x, y, id => C.has(id));
    if (id == null && pick == null) {
      const ll = proj.invert([x, y]);
      if (ll && geoDistance(ll, [-rot[0], -rot[1]]) < Math.PI / 2 && FH.some(it => it.id == null && geoContains(it.f, ll))) toast('ここはクイズに出ない地域だよ');
    }
    pick = id; render(); redraw();
  } else if (screen === 'quiz' && Q.phase === 'ask') {
    const id = hit(x, y, isCand);
    if (id == null) { toast('色のついた国から えらんでね'); return; }
    Q.sel = id; sfx('tap'); render(); redraw();
  }
}

// ---------- 出題のえらび方（反復のかしこさ） ----------
function choose(m, n) {
  const now = Date.now();
  const scored = ownedIds(m).map(id => {
    const p = m.prog[id]; const bought = m.owned[id].t || now;
    let w = Math.random() * 15;
    if (!p || !p.n) w += 100;
    else {
      w += (5 - p.lv) * 12;
      if (p.miss) w += 60;
      w += Math.min((now - p.last) / 864e5, 14) * 4;
    }
    const age = (now - bought) / 864e5;
    if (age < 1) w += 40; else if (age < 3) w += 20;
    return [id, w];
  });
  scored.sort((a, b) => b[1] - a[1]);
  return scored.slice(0, n).map(x => x[0]);
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function startQuiz() {
  const m = M(), i = m.sel, n = tierN(i);
  if (ownedIds().length < n || n === 0) return;
  const ids = choose(m, n);
  const order = shuffle(ids.slice());
  const pal = shuffle(PALETTE.slice()); const colors = {};
  ids.forEach((id, k) => colors[id] = pal[k % pal.length]);
  Q = { mode: S.mode, tier: i, n, order, colors, i: 0, done: new Set(), sel: null, phase: 'ask', wrong: [], earned: 0, streak: 0 };
  screen = 'quiz'; pick = null; render(); redraw();
}
function record(id, ok) {
  const m = M(); const p = m.prog[id] || (m.prog[id] = { lv: 0, n: 0, w: 0, last: 0, up: '', miss: false });
  p.n++; p.last = Date.now();
  if (ok) { if (p.up !== today() && p.lv < 5) { p.lv++; p.up = today(); } p.miss = false; }
  else { p.lv = Math.max(0, p.lv - 2); p.miss = true; p.w++; }
}
function confirmAns() {
  if (!Q || Q.phase !== 'ask' || Q.sel == null) return;
  const q = Q.order[Q.i], ok = Q.sel === q;
  Q.done.add(q);
  if (Q.i >= Q.n) { // ふくしゅう（コイン・おぼえ度・パーフェクト判定には入らない）
    AN.kotae(ok);
    if (ok) { sfx('ok'); pop('○ ばっちり！'); next(); }
    else { Q.phase = 'wrong'; sfx('ng'); flyTo(q, MARK.has(q) ? 3 : 1); render(); redraw(); }
    return;
  }
  record(q, ok); AN.kotae(ok);
  if (ok) {
    Q.streak++; Q.earned += REWARD; S.coins += REWARD; save();
    sfx('ok'); pop(`○ せいかい ＋${REWARD}`); next();
  } else {
    Q.streak = 0; Q.wrong.push(q); save();
    Q.phase = 'wrong'; sfx('ng');
    flyTo(q, MARK.has(q) ? 3 : 1);
    render(); redraw();
  }
}
function next() {
  if (!Q) return;
  Q.i++; Q.sel = null; Q.phase = 'ask';
  if (Q.i === Q.n && Q.wrong.length && !Q.review) {
    // まちがえた国を最後にもう一回
    Q.review = true;
    const again = shuffle(Q.wrong.slice());
    again.forEach(id => Q.done.delete(id));
    Q.order = Q.order.slice(0, Q.n).concat(again);
    toast('まちがえた国を もう一回！');
  }
  if (Q.i >= Q.order.length) return finish();
  render(); redraw();
}
function finish() {
  const m = S.modes[Q.mode];
  const perfect = Q.wrong.length === 0;
  let unlocked = false;
  if (perfect) {
    S.coins += Q.earned; Q.earned *= 2;
    if (Q.tier === m.unlocked && m.unlocked < TIERS.length - 1) { m.unlocked++; m.sel = m.unlocked; unlocked = true; }
  }
  Q.perfect = perfect; Q.unlocked = unlocked; Q.daily = daily();
  if (AN.d() === 2) AN.go(3);
  save(); screen = 'result'; render(); redraw();
  if (perfect) celebrate('perfect'); else sfx('end');
}

// ---------- 購入 ----------
function buy(id) {
  const m = M(); if (m.owned[id] || !inMode(id, S.mode)) return;
  if (m.free > 0) m.free--;
  else if (S.coins >= nextPrice()) S.coins -= nextPrice();
  else return;
  m.owned[id] = { t: Date.now() }; AN.kounyuu(id);
  pick = null; save(); sfx(AN.d() === 1 ? 'get' + Math.min(9, ownedIds().length - 1) : 'buy'); flash('ゲット！', 'get'); render(); redraw();
}

// ---------- 音 ----------
let AC = null;
function sfx(kind) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ding: [[988, .1], [784, .2]], buzz: [[150, .28]], fanfare: [[523, .12], [523, .12], [523, .12], [659, .32], [587, .12], [659, .12], [784, .55]], tap: [[660, .05]], ok: [[784, .09], [1047, .14]], ng: [[220, .18], [180, .2]], buy: [[880, .07], [1320, .1]], win: [[523, .1], [659, .1], [784, .1], [1047, .25]], end: [[523, .12], [440, .2]] }[kind] || [0, 1.25, 1.5].map(k => [[523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319][+kind.slice(3)] * (k || 1), .1]); // get0〜get9 = えらぶ たびに 高く なる
    let t = AC.currentTime;
    for (const [f, d] of seq) {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = kind === 'ng' || kind === 'buzz' ? 'square' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.9;
    }
  } catch (e) {}
}

// ---------- お祝いの演出（紙吹雪と大きな文字） ----------
function celebrate(level, txt) {
  const big = level === 'perfect';
  const fx = $('#fx'), c = fx.getContext('2d');
  const w = fx.width = innerWidth, h = fx.height = innerHeight;
  const cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#f06292', '#00bcd4'];
  const ps = Array.from({ length: big ? 180 : 60 }, () => ({
    x: w / 2 + (Math.random() - 0.5) * w * 0.3, y: h * 0.42, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 15 - 5,
    r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: 6 + Math.random() * 6, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function step(t) {
    c.clearRect(0, 0, w, h);
    for (const p of ps) { p.vy += 0.42; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore(); }
    if (t - t0 < 2800) requestAnimationFrame(step); else c.clearRect(0, 0, w, h);
  })(t0);
  const b = $('#big'); b.className = big ? 'perfect' : 'clear';
  b.innerHTML = txt || (big ? 'パーフェクト！！<small>おめでとう！</small>' : 'クリア！');
  void b.offsetWidth; b.classList.add('on');
  sfx(big ? 'fanfare' : 'win');
}

// ---------- UI ----------
const APPS = { globe: ['🌏', 'ちきゅうぎ'], puzzle: ['🧩', 'パズル'], gacha: ['🎁', 'ガチャ'], house: ['🏠', 'おうち'] };
const appTabs = on => `<div class="tabs app">${Object.entries(APPS).map(([k, [i, n]]) => `<button class="tab ${k === on ? 'on' : ''}" data-act="app" data-v="${k}"><i>${i}</i>${n}</button>`).join('')}</div>`;
function openApp(v) {
  if (GC.isBusy() || v === (S.app || 'globe')) return;
  S.app = v; pick = null; save(); PZ.close(); GC.close(); RM.close();
  if (v === 'puzzle') PZ.showList(); else if (v === 'gacha') GC.show(); else if (v === 'house') RM.show(); else { render(); redraw(); }
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const flag = (id, cls = '') => `<img class="flag ${cls}" src="${FLAGS[C.get(id).a2]}" alt="">`;
const coin = n => `<span class="coin"><i>¢</i>${n.toLocaleString()}</span>`;
function stars(lv) { return '<span class="stars">' + '★'.repeat(lv) + '<em>' + '★'.repeat(5 - lv) + '</em></span>'; }

function capLine(c) {
  if (c.cap && c.modes.includes('cap')) return `<div class="ccap">${c.capL}：${esc(c.cap)}${c.note ? '（' + esc(c.note) + '）' : ''}</div>`;
  return c.note ? `<div class="ccap">${esc(c.note)}</div>` : '';
}
function terrOwned() { const n = ownedIds().filter(i => C.get(i).terr).length; return n ? `<small>＋地域${n}</small>` : ''; }
function placeQbar() { const t = $('#top').getBoundingClientRect(); $('#qbar').style.top = (t.bottom + 6) + 'px'; }
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1500); }
let popT = 0;
function pop(msg) { const f = $('#pop'); f.textContent = msg; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
function flash(msg, cls = '') { const f = $('#flash'); f.className = cls; f.textContent = msg; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

function render() {
  const top = $('#top'), bot = $('#bottom'), qb = $('#qbar'), sh = $('#sheet');
  if (screen === 'shop') {
    const an = AN.globe(pick), ad = AN.d(), m = M(), owned = ownedIds().length; // ad = はじめての 案内の だん（1〜4 の あいだは、まだ つかわない ものを かくす）
    top.innerHTML = `
      <div class="row">
        <button class="pill icon" data-act="settings">⚙</button>
        ${appTabs('globe')}
        <div class="pill">${streakNow() ? `<span class="fire">🔥${streakNow()}</span>` : ''}${coin(S.coins)}</div>
      </div>`;
    if (ad > 0 && ad < 9) qb.innerHTML = '';
    else qb.innerHTML = `<div class="qrow"><div class="tabs sm">${Object.entries(MODES).map(([k, v]) => `<button class="tab ${S.mode === k ? 'on' : ''}" data-act="mode" data-v="${k}">${v}</button>`).join('')}</div>` +
      (m.free > 0 ? `<div class="hint">🎁 無料あと<b>${m.free}</b>か国</div>` : '') + `</div>`;
    let card = '';
    if (pick != null) {
      const c = C.get(pick), own = m.owned[pick], lv = (m.prog[pick] || {}).lv || 0, pr = nextPrice();
      let btn;
      if (!inMode(pick, S.mode)) btn = `<div class="owned gray">国名モードで<br>あそべるよ</div>`;
      else if (own) btn = `<div class="owned">✓ ${stars(lv)}</div>`;
      else if (m.free > 0) btn = `<button class="buy" data-act="buy">無料でえらぶ</button>`;
      else if (S.coins >= pr) btn = `<button class="buy" data-act="buy">${coin(pr)} 買う</button>`;
      else btn = `<button class="buy" disabled>${coin(pr)} たりない</button>`;
      if (ad === 1) card = `<div class="card mini">${flag(pick, 'sm2')}<div class="cinfo"><div class="cname">${esc(AN.na(pick))}</div></div>${own ? '<div class="owned">✓</div>' : '<button class="buy" data-act="buy">えらぶ！</button>'}</div>`;
      else card = `<div class="card mini">
        ${flag(pick, 'sm2')}<div class="cinfo"><div class="cname ${c.name.length > 8 ? 'long' : ''}">${c.terr ? '<span class="tbadge">地域</span>' : ''}${esc(c.name)}</div>${capLine(c)}</div>
        ${btn}</div>`;
    }
    const n = tierN(m.sel), need = n - owned;
    const chips = TIERS.map((t, i) => {
      const lock = i > m.unlocked;
      return `<button class="chip ${i === m.sel ? 'on' : ''} ${lock ? 'lock' : ''}" data-act="tier" data-v="${i}">${lock ? '🔒' : ''}${TIERS[i] || '全部'}</button>`;
    }).join('');
    let startBtn;
    if (m.sel === TIERS.length - 1 && owned <= 100) startBtn = `<button class="big" disabled>100か国より多く買うと あそべるよ</button>`;
    else if (need > 0) startBtn = `<button class="big" disabled>あと${need}か国 えらぶと あそべるよ</button>`;
    else startBtn = ad === 2 ? '<button class="big green aosu" data-act="start">もんだいに ちょうせん！ ▶</button>' : `<button class="big green" data-act="start">ゲームスタート（${tierLabel(m.sel)}）▶</button>`;
    bot.innerHTML = `${an || HN.button()}${card}
      <div class="panel">
        <div class="prow"><span class="owncount"><b>${ownedIds().filter(i => !C.get(i).terr).length}</b>/196${ad > 0 && ad < 9 ? 'かこく' : 'か国'}${terrOwned()}</span><button class="pill sm" data-act="list">📋 ${ad > 0 && ad < 9 ? 'くに' : '国'}リスト</button><span class="zoom"><button class="pill sm" data-act="zout">－</button><button class="pill sm" data-act="zin">＋</button></span></div>
        ${ad === 2 ? startBtn : ad > 0 && ad < 9 ? '' : `<div class="chips">${chips}</div>${startBtn}`}
      </div>`;
    if (!S.seenHelp && !HN.hajimete()) showHelp();
  } else if (screen === 'quiz') {
    const q = Q.order[Q.i], c = C.get(q);
    top.innerHTML = `
      <div class="row">
        <div class="pill">${coin(Q.earned)}</div>
        ${Q.i < Q.n ? `<div class="pill prog"><span><b>${Q.i + 1}</b> / ${Q.n}</span><div class="bar"><i style="width:${Q.i / Q.n * 100}%"></i></div></div>` : `<div class="pill prog rev"><span>ふくしゅう <b>${Q.i - Q.n + 1}</b> / ${Q.order.length - Q.n}</span></div>`}
        <div class="pill ${Q.wrong.length ? 'bad' : 'good'}">${Q.wrong.length ? '✕' + Q.wrong.length : '✨パーフェクト中'}</div>
        <button class="pill icon" data-act="pause">❚❚</button>
      </div>`;
    let ask;
    if (Q.mode === 'name') ask = `${flag(q, 'md')}<b${c.name.length > 7 ? ' class="nagai"' : ''}>${esc(c.name)}</b><span>はどこ？</span>`;
    else if (Q.mode === 'cap') ask = `${c.capL}が <b>${esc(c.cap)}</b> の${c.terr ? 'ところ' : '国'}はどこ？`;
    else ask = `${flag(q, 'q')}<span>この国旗の国はどこ？</span>`;
    qb.innerHTML = `<div class="ask ${Q.mode}">${ask}</div>`;
    if (Q.phase === 'wrong') {
      bot.innerHTML = `${AN.quiz(Q)}<div class="card wrong">
        <div class="wtitle">ざんねん！ 正解はここ</div>
        ${Q.sel != null && C.has(Q.sel) ? `<div class="picked">きみが えらんだのは ${flag(Q.sel, 'sm')}<b>${esc(C.get(Q.sel).name)}</b></div>` : ''}
        <div class="cardtop">${flag(q, 'lg')}<div><div class="cname">${esc(c.name)}</div>${capLine(c)}</div></div>
        <button class="big green" data-act="next">つぎへ ▶</button></div>`;
    } else {
      bot.innerHTML = `${AN.quiz(Q)}<div class="panel slim">
        <span class="zoom"><button class="pill sm" data-act="zout">－</button><button class="pill sm" data-act="zin">＋</button></span>
        <button class="big green" data-act="ok" ${Q.sel == null || Q.phase !== 'ask' ? 'disabled' : ''}>けってい</button></div>`;
    }
  } else if (screen === 'result') {
    top.innerHTML = ''; qb.innerHTML = '';
    const ok = Q.n - Q.wrong.length;
    bot.innerHTML = `<div class="card result">
      <div class="rtitle">${Q.perfect ? '🎉 パーフェクト！' : 'おつかれさま！'}</div>
      <div class="rscore"><b>${ok}</b> / ${Q.n} 問 正解</div>
      <div class="rcoin">${coin(Q.earned)} ゲット${Q.perfect ? '　<b class="x2">コイン2倍！</b>' : ''}</div>
      ${Q.unlocked ? `<div class="unlock">🔓 <b>${tierLabel(Q.tier + 1)}</b> がひらいた！</div>` : (!Q.perfect ? `<div class="rnote">全問正解で 次の問題数がひらくよ</div>` : '')}
      ${Q.wrong.length ? `<div class="wlist">${Q.wrong.map(id => `<span>${flag(id, 'sm')}${esc(C.get(id).name)}</span>`).join('')}</div><div class="rnote">まちがえた国は 次のクイズでも出やすくなるよ</div>` : ''}
      ${Q.daily ? `<div class="daily">🔥 ${streakNow()}日れんぞく！ 今日のボーナス ${coin(Q.daily)}</div>` : ''}
      ${AN.result(Q) || `${REN.botan()}<div class="rbtns"><button class="big" data-act="home">地図にもどる</button><button class="big green" data-act="again">${Q.unlocked ? tierLabel(Q.tier + 1) + 'に挑戦' : 'もう一回'}</button></div>`}
    </div>`;
  }
  if (screen !== 'shop' && sh.dataset.kind === 'help') closeSheet();
  placeQbar();
}

// ---------- シート（リスト・設定・ヘルプ・一時停止） ----------
function openSheet(kind, html) { const sh = $('#sheet'); sh.dataset.kind = kind; sh.innerHTML = `<div class="sbox">${html}</div>`; sh.classList.add('on'); }
function closeSheet() { const sh = $('#sheet'); sh.classList.remove('on'); sh.dataset.kind = ''; sh.innerHTML = ''; }
function showList() {
  const m = M();
  const html = `<div class="shead"><b>国リスト</b><button class="x" data-act="sclose">×</button></div><div class="slist">` +
    REGIONS.map(r => `<h4>${r}</h4>` + ALLC.filter(c => c[4] === r).map(([id]) => {
      const c = C.get(id), own = m.owned[id];
      return `<button class="lrow ${own ? 'own' : ''}" data-act="goto" data-v="${id}">${flag(id, 'sm')}<span>${esc(c.name)}${c.terr ? '<i class="tbadge">地域</i>' : ''}</span>${own ? '<em>✓</em>' : ''}</button>`;
    }).join('')).join('') + `</div>`;
  openSheet('list', html);
}
function showHelp() {
  openSheet('help', `<div class="help">
    <h3>🌏 国をあつめて 世界地図をおぼえよう</h3>
    <p>① 真っ白な地球から、好きな国を<b>10か国</b>えらぼう（無料）</p>
    <p>② クイズでは、えらんだ国だけに色がつくよ。<br>「フランスはどこ？」→ 地図でさがしてタップ →「けってい」</p>
    <p>③ 正解するとコインがもらえる。コインで国をふやそう</p>
    <p>④ <b>全問正解</b>で 10→15→20→30→50→100問 と 問題数がふえるよ</p>
    <p class="small">国名・首都・国旗は べつべつに国をえらべるよ。指で地球を回して、2本指で大きくできるよ</p>
    <button class="big green" data-act="helpok">はじめる</button></div>`);
}
function showSettings() {
  openSheet('settings', `<div class="shead"><b>せってい</b><button class="x" data-act="sclose">×</button></div>
    <div class="sset">
      <button class="big" data-act="sound">音：${S.sound ? 'オン' : 'オフ'}</button>
      <button class="big" data-act="kuniquiz">ガチャの くにの クイズ：${S.kuniQuiz === false ? 'オフ' : 'オン'}</button>
      ${S.kuniQuiz === false ? '<p>オフの ときは、クイズの かけらは もらえないよ。</p>' : ''}
      <button class="big" data-act="help">あそびかた</button>
      <button class="big" data-act="export">データを書き出す（バックアップ）</button>
      <button class="big" data-act="import">データを読み込む</button>
      <textarea id="io" placeholder="ここにバックアップの文字がはいります"></textarea>
      <button class="big red" data-act="reset">さいしょからやりなおす</button>
    </div>`);
}
function showPause() {
  openSheet('pause', `<div class="help"><h3>一時停止</h3><p>${Q.n}問中 ${Q.i + 1}問目。ここまでの答えは記録されているよ</p>
    <button class="big green" data-act="resume">つづける</button><button class="big" data-act="quit">やめて地図にもどる</button></div>`);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const a = b.dataset.act, v = b.dataset.v;
  switch (a) {
    case 'app': openApp(v); break;
    case 'mode': S.mode = v; pick = null; save(); render(); redraw(); break;
    case 'buy': buy(pick); break;
    case 'close': pick = null; render(); redraw(); break;
    case 'tier': {
      const i = +v, m = M();
      if (i > m.unlocked) { toast(`${tierLabel(i - 1)}を全問正解すると ひらくよ`); break; }
      m.sel = i; save(); render(); break;
    }
    case 'start': if (AN.d() === 2) MD.open(startQuiz); else startQuiz(); break; // はじめての 問題。ひらけない ときは いつもの クイズ
    case 'ok': confirmAns(); break;
    case 'next': next(); break;
    case 'pause': showPause(); break;
    case 'resume': closeSheet(); break;
    case 'quit': closeSheet(); Q = null; screen = 'shop'; render(); redraw(); break;
    case 'home': Q = null; screen = 'shop'; render(); redraw(); break;
    case 'again': { const m = S.modes[Q.mode]; S.mode = Q.mode; if (Q.unlocked) m.sel = Q.tier + 1; else m.sel = Q.tier; screen = 'shop'; const n = tierN(m.sel); if (ownedIds().length >= n && n > 0 && !(TIERS[m.sel] === 0 && ownedIds().length <= 100)) startQuiz(); else { Q = null; render(); redraw(); } break; }
    case 'list': showList(); break;
    case 'goto': { const id = +v; closeSheet(); pick = id; flyTo(id, MARK.has(id) ? 3 : Math.min(Math.max(zoom, 1.4), 2.5)); render(); redraw(); break; }
    case 'sclose': closeSheet(); break;
    case 'settings': showSettings(); break;
    case 'help': showHelp(); break;
    case 'hanashi': if (v) { closeSheet(); HN.open(v); } else HN.osu(); break;
    case 'omoidasu': closeSheet(); OM.open(); break;
    case 'gohou': Q = null; screen = 'shop'; openApp('gacha'); break;
    case 'osusume': { const id = AN.osusume(); if (id == null) { toast('すきな くにを えらんでね'); break; } pick = id; sfx('tap'); flyTo(id, 1.4); render(); redraw(); break; }
    case 'hint': { sfx('tap'); flyTo(Q.order[Q.i], MARK.has(Q.order[Q.i]) ? 2 : 1); toast('この ちかくに あるよ'); break; }
    case 'annaiwakatta': AN.go(9); sfx('tap'); render(); break;
    case 'annaiglobe': openApp('globe'); break;
    case 'annaigacha': case 'annaiheya': Q = null; screen = 'shop'; openApp(a === 'annaigacha' ? 'gacha' : 'house'); break;
    case 'helpok': S.seenHelp = true; save(); closeSheet(); break;
    case 'kuniquiz': S.kuniQuiz = S.kuniQuiz === false; save(); showSettings(); break;
    case 'sound': S.sound = !S.sound; save(); showSettings(); break;
    case 'export': { const t = $('#io'); t.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); t.select(); try { navigator.clipboard.writeText(t.value); toast('コピーしたよ'); } catch (e) {} break; }
    case 'import': {
      try { const d = JSON.parse(decodeURIComponent(escape(atob($('#io').value.trim())))); if (!d.modes) throw 0; S = kawari(d); S.app = 'globe'; save(); closeSheet(); pick = null; render(); redraw(); toast('読み込んだよ'); }
      catch (e) { toast('読み込めなかったよ'); } break;
    }
    case 'reset': if (confirm('ぜんぶ消して さいしょからにする？')) { S = fresh(); save(); closeSheet(); pick = null; screen = 'shop'; render(); redraw(); } break;
    case 'zin': zoomBy(1.5); break;
    case 'zout': zoomBy(1 / 1.5); break;
  }
});

const AN = initAnnai({ C, sfx, save, S: () => S, app: v => openApp(v), mise: id => MD.mise(id) });
// 国の 名前 → こっき（お話・問題の ページも ここから もらう）
const HATA = window.KUNI_HATA = {};
for (const c of C.values()) for (const n of [c.name, KANA[c.a2], NAMAE[c.id], { eh: 'にしサハラ', gf: 'フランスりょう ギアナ', fk: 'フォークランドしょとう' }[c.a2]]) if (n && FLAGS[c.a2]) HATA[n] = FLAGS[c.a2];
Object.assign(HATA, { ドミニカ: FLAGS.dm, ミクロネシア: FLAGS.fm });
const PZ = initPuzzle({ flagOf: id => FLAGS[C.get(id).a2], flag, gohou: () => HN.ren() ? REN.botan() : '', celebrate, C, FH, FM, ISL, CENTER, esc, coin, sfx, toast, save, daily, today, S: () => S, tabs: appTabs });
const REN = { // お話の あとの ごほうびの 10れん
  n: () => HN.ren(), tsukau: () => HN.renTsukau(), owari: () => HN.daretaKita(),
  html: () => HN.ren() ? '<div class="annai"><img src="hanashi/1/banzai.webp" alt="くにゃん"><div class="afuki"><p>ごほうびだよ！<br><b>むりょう</b>で 10れん！</p><button type="button" class="abtn oo" data-gohou="1">10れん まわす！</button></div></div>' : '',
  botan: () => HN.ren() ? '<button class="big green gohou" data-act="gohou">🎁 ごほうびの 10れんへ ▶</button>' : '', // 問題・パズルの おわりに 出す
};
const GC = initGacha({ AN, REN, heya: () => openApp('house'), C, FLAGS, coin, sfx, save, today, S: () => S, tabs: appTabs });
const RM = initRoom({ AN, celebrate, C, FLAGS, coin, sfx, toast, save, S: () => S, tabs: appTabs });
// はじめての 問題の おわり：おぼえ度と コインを のこして、コインの 数を かえす
function mondaiOwari(k, n) {
  S.mode = 'name'; for (const [id, ok] of k) record(id, ok);
  const c = n * REWARD * (n === 10 ? 2 : 1); S.coins += c; const d = daily();
  if (AN.d() === 2) AN.go(3); save(); return c + d;
}
// くにゃんと おもいだす の おわり：国ごとの おぼえ度（世界地図の 問題だけ）と コイン
function omoidasuOwari(k, n) {
  const mo = S.mode; S.mode = 'name'; for (const [id, ok] of k) record(id, ok); S.mode = mo;
  const c = n * REWARD * (k.length === 10 && n === 10 ? 2 : 1); S.coins += c; const d = daily(); save(); return c + d;
}
const MD = initMondai({ C, CENTER, FLAGS, S: () => S, render: () => { render(); redraw(); }, owari: mondaiOwari, gacha: () => openApp('gacha') });
const OM = initOmoidasu({
  C, FLAGS, S: () => S, save, render: () => { render(); redraw(); }, ohanashi: () => HN.ohanashi(), gohou: () => HN.machi() || HN.ren() > 0, owari: omoidasuOwari, gacha: () => { Q = null; screen = 'shop'; openApp('gacha'); },
  // 無料で えらべる 国を、おもいだす ページの 中で えらぶ
  erabu: id => { const m = S.modes.name; if (!C.has(id) || m.owned[id] || !(m.free > 0)) return; m.free--; m.owned[id] = { t: Date.now() }; save(); },
  dame: () => openSheet('dame', `<div class="help hget"><img class="hnaka" src="hanashi/kao.webp" alt=""><h3>でんぱの ある ところで あそべるよ</h3><p>${HN.machi() ? 'いつもの <b>もんだいか パズル</b>を 1かい あそんでも、ごほうびの 10れんが もらえるよ！' : 'いつもの もんだいと パズルは、いまも あそべるよ！'}</p><button class="big green" data-act="sclose">わかった</button></div>`),
});
const HN = initHanashi({ app: v => openApp(v), gacha: () => openApp('gacha'), hajimeru: () => AN.start(), C, flag, sfx, toast, save, S: () => S, render: () => { render(); redraw(); }, sheet: openSheet });
addEventListener('resize', () => { resize(); placeQbar(); });
resize(); render(); requestAnimationFrame(frame);
mukeru(window, HATA, document.body, '#gQuiz,.annai,#toast');
if (S.app === 'puzzle') PZ.showList(); else if (S.app === 'gacha') GC.show(); else if (S.app === 'house') RM.show();
window.__dbg = { AN, MD, GC, RM, FM, FH, geoPath, draw, setZoom: z => { zoom = z; }, S: () => S, Q: () => Q, C, startQuiz, buy, confirmAns, setSel: id => { Q.sel = id; }, flyTo, CENTER, MARK, proj: () => proj, render, redraw };
