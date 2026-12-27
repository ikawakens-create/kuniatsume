// へやの 形と、どこに 何を 置けるか（画面には さわらない）
// ものの 置きかた p = { n: 番号, id, at, ... }
//   at 'f' ゆか i,j（いちばん おくの マス）, f=1 左右を 反対 ／ 'w' かべ s='L'|'R', r=段, c=列 ／ 'c' てんじょう k
//   at 's' かべの たな k ／ 'm' まどべ k ／ 't' 家具の 上 on=家具の番号, k
export const N = 6, HW = 28, HH = 14, H = 165, CX = 180, TOP = 212;
export const VIEW = [0, 14, 360, 392];
export const P = (i, j, z = 0) => [CX + (i - j) * HW, TOP + (i + j) * HH - z];
// へやと にわの ちがい。view = 見える はんい（にわは 角の 木が 切れない ように 少し 広い）、k = もの 1つの 絵の 大きさ、block = 置けない ところ [i, j, w, d]（おうち）
export const ROOM_G = { view: VIEW, N, P, k: 1, block: null };
const GW = 22, GT = 172;
export const GARDEN_G = { view: [-8, 14, 376, 392], N: 8, P: (i, j, z = 0) => [CX + (i - j) * GW, GT + (i + j) * GW / 2 - z], k: GW / HW, block: [0, 0, 3, 3] };

// はじめから ついている もの
export const SHELF = { u0: 1.65, u1: 4.35, z: 56, d: .46, at: [2.15, 3, 3.85] };  // 左の かべ
export const SILL = { u0: 2.95, u1: 5.05, z: 76, d: .46, at: [3.47, 4.53] };      // 右の かべの まど
// かべの 場所（u=よこ, z=高さ の まん中）。2x1 は となりどうしの 2つを つかう
const COL = { L: [.75, 2.25, 3.75, 5.25], R: [.75, 2.25, 5.5] };
const ROW = [128, 74];
const wallOk = (s, r, c) => c >= 0 && c < COL[s].length && !(s === 'L' && r === 1 && (c === 1 || c === 2));
const HANG = [[.15, 1.85], [1, 1], [1.85, .15]]; // i+j は どれも BEAM。だから 画面では 横 1れつに ならぶ
// 木の はりの 場所（左の かべの j、右の かべの i）と、はりの 下の 高さ。かべの 絵や まどに かからない ように、おくの 角に 近く、かべの 上の ふちより 少し 下に わたす
export const BEAM = 2, BEAM_Z = H - 9;
// 仮の絵の 家具で、上が 何pxの 高さか
export const TOPZ = { table: 27, chest: 38, shelf: 74, counter: 42, turtle: 26, icedesk: 43, dougu: 52, kirikabu: 23 };

export const has = (m, c) => m[3].includes(c);
export const isSmall = m => has(m, 's') || has(m, 'l');
// ゆかで つかう マスの かず
export function foot(m, f) { return isSmall(m) ? [1, 1] : f ? [m[2], m[1]] : [m[1], m[2]]; }
export const slotsOn = m => !has(m, 't') ? 0 : has(m, 'o') ? 1 : m[1] * m[2];

// 絵の ある 家具では surface.csv の 場所、なければ 形の 上の 面
export function surfacePoint(m, art, scale, k, f) {
  let x, y;
  const [w, d] = [m[1], m[2]];
  if (art) {
    const pts = m[5];
    if (pts) { const q = pts[Math.min(k, pts.length - 1)]; x = (q[0] - art[0] - art[2] / 2) * scale; y = (q[1] - art[1] - art[3]) * scale + (w + d) / 2 * HH - 2; }
    else { x = (k - (slotsOn(m) - 1) / 2) * 26; y = -art[3] * scale * .86 + (w + d) / 2 * HH; }
  } else {
    const i = k % w + .5 - w / 2, j = Math.floor(k / w) + .5 - d / 2;
    x = (i - j) * HW; y = (i + j) * HH - (TOPZ[m[4]] || TOPZ.table);
  }
  return [f ? -x : x, y];
}

// 足もとの 画面の 場所。surf(p, k) = 家具 p の 上の k番目（家具の 足もとから）
export function anchor(p, meta, list, surf, G = ROOM_G) {
  if (p.at === 'f') { const [w, d] = foot(meta(p.id), p.f); return G.P(p.i + w / 2, p.j + d / 2); }
  if (p.at === 's') return P(SHELF.d / 2, SHELF.at[p.k], SHELF.z);
  if (p.at === 'm') return P(SILL.at[p.k], SILL.d / 2, SILL.z);
  if (p.at === 'c') return P(...HANG[p.k], BEAM_Z);
  if (p.at === 'w') {
    const wide = meta(p.id)[1] === 2, cs = COL[p.s], u = wide ? (cs[p.c] + cs[p.c + 1]) / 2 : cs[p.c];
    return p.s === 'L' ? P(0, u, ROW[p.r]) : P(u, 0, ROW[p.r]);
  }
  const b = list.find(q => q.n === p.on), a = anchor(b, meta, list, surf), t = surf(b, p.k);
  return [a[0] + t[0], a[1] + t[1]];
}

const hit = (a, b) => a.i < b.i + b.w && b.i < a.i + a.w && a.j < b.j + b.d && b.j < a.j + a.d;
const rect = (p, m) => { const [w, d] = foot(m, p.f); return { i: p.i, j: p.j, w, d }; };
const cellsW = (p, m) => m[1] === 2 ? [p.c, p.c + 1] : [p.c];

// p を そこに 置いて いいか（p 自身は 数えない）
export function canPut(p, meta, list, G = ROOM_G) {
  const m = meta(p.id); if (!m) return false;
  const others = list.filter(q => q.n !== p.n);
  const int = v => Number.isInteger(v) && v >= 0;
  switch (p.at) {
    case 'f': {
      if (!(m[0] === 'f' || has(m, 'l')) || !int(p.i) || !int(p.j)) return false;
      const r = rect(p, m); if (r.i + r.w > G.N || r.j + r.d > G.N) return false;
      if (G.block && hit(r, { i: G.block[0], j: G.block[1], w: G.block[2], d: G.block[3] })) return false;
      // しくものは しくものどうし だけ 重ならなければ いい
      return !others.some(q => q.at === 'f' && has(meta(q.id), 'r') === has(m, 'r') && hit(r, rect(q, meta(q.id))));
    }
    case 'w': {
      if (m[0] !== 'w' || !COL[p.s] || (p.r !== 0 && p.r !== 1) || (p.s === 'L' && has(m, 'n'))) return false;
      const cs = cellsW(p, m); if (!cs.every(c => int(c) && wallOk(p.s, p.r, c))) return false;
      if (p.s === 'R' && cs.length === 2 && p.c !== 0) return false; // まどを またがない
      return !others.some(q => q.at === 'w' && q.s === p.s && q.r === p.r && cellsW(q, meta(q.id)).some(c => cs.includes(c)));
    }
    case 'c': return m[0] === 'c' && int(p.k) && p.k < HANG.length && !others.some(q => q.at === 'c' && q.k === p.k);
    case 's': case 'm': return isSmall(m) && int(p.k) && p.k < (p.at === 's' ? SHELF : SILL).at.length && !others.some(q => q.at === p.at && q.k === p.k);
    case 't': {
      const b = others.find(q => q.n === p.on);
      return isSmall(m) && !!b && b.at === 'f' && int(p.k) && p.k < slotsOn(meta(b.id)) && !others.some(q => q.at === 't' && q.on === p.on && q.k === p.k);
    }
  }
  return false;
}

// 置ける 場所を ぜんぶ
export function spots(id, n, f, meta, list, G = ROOM_G) {
  const out = [], m = meta(id), add = o => { const p = { n, id, ...o }; if (canPut(p, meta, list, G)) out.push(p); };
  if (m[0] === 'f' || has(m, 'l')) for (let i = 0; i < G.N; i++) for (let j = 0; j < G.N; j++) add({ at: 'f', i, j, f });
  if (m[0] === 'w') for (const s of ['L', 'R']) for (const r of [0, 1]) for (let c = 0; c < 4; c++) add({ at: 'w', s, r, c });
  if (m[0] === 'c') for (let k = 0; k < HANG.length; k++) add({ at: 'c', k });
  if (isSmall(m)) {
    for (let k = 0; k < SHELF.at.length; k++) add({ at: 's', k, f });
    for (let k = 0; k < SILL.at.length; k++) add({ at: 'm', k, f });
    for (const b of list) for (let k = 0; k < slotsOn(meta(b.id) || [0, 0, 0, '']); k++) add({ at: 't', on: b.n, k, f });
  }
  return out;
}

// おくの ものから 順に ならべる（ゆかの もの だけ。しくものが いちばん 先）
// どちらが 手前でも よい ならび（ななめ どうし）の ときは、いつも 手前に 描く もの。くまの ぼうしに、うしろの 木の 葉が かぶらない ように
const FRONT = ['furn_123'];
export function order(list, meta) {
  const fl = list.filter(p => p.at === 'f'), rug = fl.filter(p => has(meta(p.id), 'r')), rest = fl.filter(p => !has(meta(p.id), 'r'));
  const R = new Map(rest.map(p => [p, rect(p, meta(p.id))]));
  const behind = (a, b) => { const x = R.get(a), y = R.get(b); return x.i + x.w <= y.i || x.j + x.d <= y.j ? !(y.i + y.w <= x.i || y.j + y.d <= x.j) || (FRONT.includes(b.id) !== FRONT.includes(a.id) ? FRONT.includes(b.id) : x.i + x.j + (x.w + x.d) / 2 < y.i + y.j + (y.w + y.d) / 2) : false; };
  const out = [], left = rest.slice();
  while (left.length) {
    let k = left.findIndex(a => !left.some(b => b !== a && behind(b, a)));
    if (k < 0) k = 0;
    out.push(left.splice(k, 1)[0]);
  }
  return [...rug, ...out];
}

// 保存データを たしかめる：もっている かずより 多い もの、置けない ものを とりのぞく
export function clean(list, meta, count, G = ROOM_G) {
  const src = (Array.isArray(list) ? list : []).filter(p => p && typeof p === 'object' && Number.isInteger(p.n) && meta(p.id)), out = [], used = {}, seen = new Set();
  for (const p of [...src.filter(p => p.at !== 't'), ...src.filter(p => p.at === 't')]) {
    if (seen.has(p.n) || (used[p.id] || 0) >= count(p.id) || !canPut(p, meta, out, G)) continue;
    seen.add(p.n); used[p.id] = (used[p.id] || 0) + 1; out.push(p);
  }
  return out;
}
