// ちいきパズル：地域の地図の空欄に、国名の札を入れていくモード
import { geoMercator, geoConicConformal, geoPath, geoDistance, geoCentroid, geoArea, geoBounds } from 'd3-geo';
import { polygonHull, polygonCentroid } from 'd3-polygon';

// 地域：c=国（国旗コード）、box=描く範囲[西経度,南緯度,東経度,北緯度]、proj=図法（conic=北の地域用）
// style：ring=小さい国を〇で囲んで線でつなぐ／zone=島のまとまりを点線のなわばりで囲む
export const REGIONS = [
  { id: 'eac', cont: 'アジア', name: '東アジア・中央アジア', c: 'jp cn kr kp tw mn kz uz tm kg tj', box: [48, 17, 148, 55] },
  { id: 'sea', cont: 'アジア', name: '東南アジア', c: 'ph vn la kh th mm my sg bn id tl', rot: -114 },
  { id: 'sas', cont: 'アジア', name: '南アジア', c: 'in pk bd lk np bt mv af', box: [58, -2, 98, 39] },
  { id: 'was', cont: '中東', name: '西アジア', c: 'tr cy sy lb il ps jo iq ir ge am az', box: [24, 28.5, 64, 44.5] },
  { id: 'ara', cont: '中東', name: 'アラビア半島', c: 'sa ye om ae qa bh kw', box: [34, 11.5, 61, 32.5] },
  { id: 'neu', cont: 'ヨーロッパ', name: '北ヨーロッパ', c: 'is no se fi dk ee lv lt', box: [-25, 53.5, 33, 71.5], proj: 'conic' },
  { id: 'weu', cont: 'ヨーロッパ', name: '西ヨーロッパ', c: 'gb ie fr be nl lu mc es pt ad', box: [-11, 35.5, 9.5, 59], proj: 'conic' },
  { id: 'ceu', cont: 'ヨーロッパ', name: '中央ヨーロッパ', c: 'de pl cz sk hu at ch li si', box: [5.5, 45.3, 24.5, 55], proj: 'conic' },
  { id: 'seu', cont: 'ヨーロッパ', name: '南ヨーロッパ', c: 'it sm va mt gr hr ba rs me xk mk al', box: [6.5, 35, 28.5, 47], proj: 'conic' },
  { id: 'eeu', cont: 'ヨーロッパ', name: '東ヨーロッパ', c: 'ru ua by md ro bg', box: [20, 41, 58, 62], proj: 'conic', anchor: { ru: [42, 56] } },
  { id: 'naf', cont: 'アフリカ', name: '北アフリカ', c: 'eg ly tn dz ma eh sd td ne ml mr', box: [-18, 9, 39, 37.5] },
  { id: 'waf', cont: 'アフリカ', name: '西アフリカ', c: 'sn gm gw gn sl lr ci gh tg bj bf cv', box: [-26, 4, 4, 17.5] },
  { id: 'caf', cont: 'アフリカ', name: '中部アフリカ', c: 'ng cm cf gq ga cg cd st ao', box: [2, -18.5, 32, 14] },
  { id: 'eaf', cont: 'アフリカ', name: '東アフリカ', c: 'et er dj so ke ug rw bi tz ss zm mw', box: [21, -18, 52, 18.5] },
  { id: 'saf', cont: 'アフリカ', name: '南部アフリカと島国', c: 'zw bw na za ls sz mz mg mu sc km', box: [11, -35, 60, -3.5] },
  { id: 'nam', cont: 'アメリカ', name: '北アメリカ', c: 'ca us gl mx cu bs jm ht do', box: [-125, 15, -20, 74], proj: 'conic' },
  { id: 'cam', cont: 'アメリカ', name: '中央アメリカ', c: 'gt bz sv hn ni cr pa', box: [-92.5, 7, -77, 18] },
  { id: 'car', cont: 'アメリカ', name: 'カリブ海の島国', c: 'pr kn ag dm lc vc bb gd tt', box: [-67.5, 10, -59, 18.7], style: 'zone' },
  { id: 'sam', cont: 'アメリカ', name: '南アメリカ', c: 'br ar cl pe co ve ec bo py uy gy sr gf fk', box: [-82, -56, -34, 13] },
  { id: 'oce', cont: 'オセアニア', name: 'オセアニア', c: 'au nz pg sb vu fj nc', box: [112, -48, 181, -3] },
  { id: 'pac', cont: 'オセアニア', name: '太平洋の島国', c: 'pw fm mh nr ki tv ws to ck nu', rot: -178, style: 'zone' },
];
// 子どもでも見分けやすい12色（似た色を入れない）
const PALETTE = ['#e53935', '#fb8c00', '#fdd835', '#9ccc65', '#2e7d32', '#4fc3f7', '#1e40af', '#8e24aa', '#f06292', '#a1887f', '#78909c', '#4e342e', '#00897b', '#ffab91'];
const PER = 10; // 1か国あたりのコイン
// 〇と線を付けない国（見えるので不要と判断したもの）
const NORING = 'tw cy il qa kw me xk rw dj sz gf'.split(' ');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// 同じ系統の色（緑どうし・青どうし・茶どうし）はとなりに置かない
const FAMILY = { '#e53935': 'r', '#fb8c00': 'o', '#fdd835': 'y', '#9ccc65': 'g', '#2e7d32': 'g', '#4fc3f7': 'b', '#1e40af': 'b', '#8e24aa': 'p', '#f06292': 'k', '#a1887f': 'n', '#78909c': 's', '#4e342e': 'n', '#00897b': 't', '#ffab91': 'c' };
const cdist = (a, b) => { if (FAMILY[a] === FAMILY[b]) return 0; const p = hex(a), q = hex(b); return Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.3, p[2] - q[2]); };

export function initPuzzle(D) {
  const { C, FH, FM, ISL, CENTER, esc, coin, sfx, toast, save, daily, today, celebrate } = D;
  const el = document.getElementById('puz');
  const BYA2 = {}; for (const c of C.values()) BYA2[c.a2] = c.id;
  for (const r of REGIONS) {
    r.ids = r.c.split(' ').map(a => BYA2[a]); r.style = r.style || 'ring';
    if (r.ids.some(x => x == null)) console.error('region code', r.id);
    r.anc = {}; for (const a in r.anchor || {}) r.anc[BYA2[a]] = r.anchor[a];
  }
  let R = null, P = null; // R: いま遊んでいる地域, P: 遊び中の状態
  let dragS = null, selCid = null;

  const S = () => D.S();
  const rec = id => (S().puz || (S().puz = {}))[id] || (S().puz[id] = {});

  function header(inner) {
    return `<div class="phead">${inner}<div class="pill">${coin(S().coins)}</div></div>`;
  }

  const countTxt = r => { const t = r.ids.filter(i => C.get(i).terr).length; return `${r.ids.length - t}か国${t ? `＋${t}地域` : ''}`; };
  // ---------- 地域えらび ----------
  let listScroll = 0; // 地域選びのスクロール位置（戻ったときに復元）
  function showList() {
    R = null; P = null; el.classList.add('on');
    const cards = REGIONS.map(r => {
      const x = rec(r.id), paid = x.paid === today();
      return `<button class="rcard" data-pz="open" data-v="${r.id}">
        <div class="rname">${esc(r.name)}</div>
        <div class="rcount">${countTxt(r)}</div>
        <div class="rbadge">${x.perfect ? '👑 パーフェクト' : x.clear ? '⭐ クリア' : 'まだ'}</div>
        <div class="rpaid">${paid ? '今日のコインはもらったよ' : `${coin(r.ids.length * PER)}〜 もらえる`}</div>
      </button>`;
    });
    const conts = [...new Set(REGIONS.map(r => r.cont))];
    const byCont = conts.map(ct => `<h3 class="ctitle">${ct}</h3><div class="rgrid">${REGIONS.map((r, i) => r.cont === ct ? cards[i] : '').join('')}</div>`).join('');
    const done = REGIONS.filter(r => rec(r.id).clear).length, perf = REGIONS.filter(r => rec(r.id).perfect).length;
    el.innerHTML = header(D.tabs('puzzle')) + `<div class="plist">
      <p class="pnote">地図の空欄に、国名の札を入れて「答えあわせ」。<br>わからない国は、空のまま答えあわせすると答えが見えるよ</p>
      <p class="pprog">⭐ ${done} / ${REGIONS.length}　👑 ${perf} / ${REGIONS.length}</p>
      ${byCont}</div>`;
    const pl = el.querySelector('.plist'); if (pl) pl.scrollTop = listScroll;
  }

  // ---------- 地図づくり ----------
  function geomOf(id) {
    if (ISL[id]) return { type: 'Feature', geometry: ISL[id].geo };
    const fs = FH.filter(it => it.id === id).map(it => it.f);
    return { type: 'Feature', geometry: { type: 'GeometryCollection', geometries: fs.map(f => f.geometry) } };
  }
  const polysOf = geo => geo.type === 'Polygon' ? [geo.coordinates] : geo.coordinates;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function open(rid) {
    R = REGIONS.find(r => r.id === rid);
    const n = R.ids.length;
    const W = Math.min(innerWidth, 560), Hh = innerHeight;
    const tcols = n > 12 ? 4 : 3, headH = 52, rows = Math.ceil(n / tcols), trayH = rows * 44 + 14;
    const mapH = Math.max(260, Hh - headH - trayH - 10);
    // 札は地図の上と下に3列で並べる
    const COLS = n > 12 ? 4 : 3, LH = 26, GAP = 5, LW = Math.floor((W - 16 - (COLS - 1) * 6) / COLS);
    const topN = Math.ceil(n / 2), tr = Math.ceil(topN / COLS), br = Math.ceil((n - topN) / COLS);
    const top0 = tr * (LH + GAP) + 12, bot0 = mapH - br * (LH + GAP) - 12;
    const feats = R.ids.map(geomOf);
    let proj, fitObj;
    if (R.box) {
      const [x0, y0, x1, y1] = R.box, lc = (x0 + x1) / 2, pts = [];
      for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) pts.push([x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * j / 8]);
      fitObj = { type: 'MultiPoint', coordinates: pts };
      proj = R.proj === 'conic' ? geoConicConformal().rotate([-lc, 0]).parallels([y0 + (y1 - y0) / 4, y1 - (y1 - y0) / 4]) : geoMercator().rotate([-lc, 0]);
    } else { fitObj = { type: 'FeatureCollection', features: feats }; proj = geoMercator().rotate([R.rot, 0]); }
    proj.fitExtent([[10, top0], [W - 10, bot0]], fitObj);
    // いちばん大きい陸地の範囲（フランス領ギアナなど遠くの領土を除く）
    const mainBounds = f => {
      const geos = f.geometry.type === 'GeometryCollection' ? f.geometry.geometries : [f.geometry];
      let best = null, ba = -1;
      for (const g of geos) for (const pc of (g.type === 'Polygon' ? [g.coordinates] : g.coordinates)) { const pg = { type: 'Polygon', coordinates: pc }, a = geoArea(pg); if (a > ba) { ba = a; best = pg; } }
      return path.bounds(best || f);
    };
    const path = geoPath(proj);
    const center = proj.invert([W / 2, mapH / 2]);

    // 国ごとの形・中心・画面上の範囲
    // zone：海に島が散らばった地域（島のまとまりを点線の「なわばり」で囲む）
    // ring：ふつうの地域（本当に小さい国だけ〇で囲んで線でつなぐ）
    const zone = R.style === 'zone';
    const G = {};
    for (const [k, id] of R.ids.entries()) {
      // 小さい国：島国、または実際に小さくて地図でも小さく見える国、または地図でとても小さく見える国
      const mb = ISL[id] ? path.bounds(feats[k]) : mainBounds(feats[k]), side = Math.max(mb[1][0] - mb[0][0], mb[1][1] - mb[0][1]);
      // 見た目の大きさ（面積の平方根）。〇と線を付けるかは、拡大率もふくめて ov() で決める
      const vis = Math.sqrt(Math.max(0, path.area(feats[k])));
      const tiny = !!ISL[id] || geoArea(feats[k]) < 0.0006; // 島国・実際にとても小さい国
      const small = tiny ? vis < 22 : vis < 8;
      const g = G[id] = { d: path(feats[k]), hulls: null, small, vis, tiny };
      if (!(zone && ISL[id])) {
        const ll = R.anc[id] || (small && ISL[id] ? geoCentroid(feats[k]) : CENTER.get(id));
        g.anchor = proj(ll);
        g.box = mb;
        continue;
      }
      const cl = ISL[id].cl, groups = cl.map(() => []);
      for (const poly of polysOf(ISL[id].geo)) {
        const c = geoCentroid({ type: 'Polygon', coordinates: poly });
        let bi = 0, bd = 9;
        cl.forEach((gr, i) => gr.forEach(q => { const d = geoDistance(q, c); if (d < bd) { bd = d; bi = i; } }));
        for (const ring of poly) for (const q of ring) { const p = proj(q); if (p) groups[bi].push(p); }
      }
      g.hulls = groups.filter(x => x.length).map(x => x.length > 2 ? (polygonHull(x) || x) : x);
      const big = g.hulls.slice().sort((a, b) => b.length - a.length)[0];
      g.anchor = big.length > 2 ? polygonCentroid(big) : big[0];
    }
    // なわばりの太さ：となりの国と重ならないように縮める
    const isl = R.ids.filter(id => G[id].hulls);
    isl.forEach(id => G[id].pad = 16);
    for (let i = 0; i < isl.length; i++) for (let j = i + 1; j < isl.length; j++) {
      let d = 1e9;
      for (const a of G[isl[i]].hulls) for (const b of G[isl[j]].hulls) for (const p of a) for (const q of b) d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1]));
      const m = Math.max(6, d / 2 - 3);
      G[isl[i]].pad = Math.min(G[isl[i]].pad, m); G[isl[j]].pad = Math.min(G[isl[j]].pad, m);
    }
    for (const id of isl) {
      // まとまりを pad だけふくらませた形（角が丸い外わく）
      const p = G[id].pad;
      G[id].zones = G[id].hulls.map(h => {
        const pts = [];
        for (const q of h) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; pts.push([q[0] + Math.cos(a) * p, q[1] + Math.sin(a) * p]); }
        return polygonHull(pts);
      });
      const all = G[id].zones.flat();
      G[id].box = [[Math.min(...all.map(q => q[0])), Math.min(...all.map(q => q[1]))], [Math.max(...all.map(q => q[0])), Math.max(...all.map(q => q[1]))]];
    }
    // 色：となりの国ほど違う色に（全部ちがう色）
    const near = (a, b) => { const A = G[a].box, B = G[b].box, m = 8; return A[0][0] - m < B[1][0] && B[0][0] - m < A[1][0] && A[0][1] - m < B[1][1] && B[0][1] - m < A[1][1]; };
    const nb = {}; R.ids.forEach(a => nb[a] = R.ids.filter(b => b !== a && near(a, b)));
    const colors = {}, left = shuffle(PALETTE.slice(0, 12)).concat(n > 12 ? PALETTE.slice(12) : []);
    for (const id of R.ids.slice().sort((a, b) => nb[b].length - nb[a].length)) {
      let best = 0, bs = -1;
      left.forEach((c, i) => { const s = Math.min(999, ...nb[id].filter(x => colors[x]).map(x => cdist(c, colors[x]))); if (s > bs) { bs = s; best = i; } });
      colors[id] = left.splice(best, 1)[0];
    }

    // まわりの国（灰色）
    const ctxPaths = FM.filter(it => !R.ids.includes(it.id) && geoDistance(it.c, center) < 1.2 + it.r)
      .map(it => path(it.f)).filter(Boolean).join('');
    let shapes = '', blobs = '';
    for (const id of R.ids) {
      const g = G[id];
      if (g.zones) for (const z of g.zones) {
        blobs += `<path class="blob zone" data-cid="${id}" d="M${z.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('L')}Z" fill="${colors[id]}" stroke="${colors[id]}"/>`;
      }
      // 小さい国は同じ色のふちで少し太らせて、色の点が見えるようにする
      shapes += `<path class="cty ${g.small ? 'isl' : ''}" data-cid="${id}" d="${g.d}" fill="${colors[id]}" ${g.small ? `stroke="${colors[id]}"` : ''}/>`;
    }
    // 空欄：地図の上半分の国は上、下半分の国は下へ。横の並びは国の位置の順
    const A = id => G[id].anchor;
    const byY = R.ids.slice().sort((a, b) => A(a)[1] - A(b)[1]);
    const slots = {};
    const layout = (grp, rows, rowY, upper) => {
      grp.sort((a, b) => A(a)[0] - A(b)[0]);
      const cols = Array.from({ length: COLS }, () => []);
      grp.forEach((id, i) => cols[Math.min(COLS - 1, Math.floor(i * COLS / grp.length))].push(id));
      cols.forEach((col, c) => {
        col.sort((a, b) => upper ? A(a)[1] - A(b)[1] : A(b)[1] - A(a)[1]);
        col.forEach((id, r) => slots[id] = { x: 8 + c * (LW + 6), y: rowY(upper ? rows - col.length + r : r) });
      });
    };
    layout(byY.slice(0, topN), tr, r => 6 + r * (LH + GAP), true);
    layout(byY.slice(topN), br, r => mapH - (r + 1) * (LH + GAP) - 2, false);

    let slotSvg = '';
    for (const id of R.ids) {
      const s = slots[id];
      slotSvg += `<g class="slot" data-cid="${id}" transform="translate(${s.x},${s.y})"><rect width="${LW}" height="${LH}" rx="6" fill="${colors[id]}"/><text x="${LW / 2}" y="${LH / 2 + 5}"></text><g class="sf"></g><g class="mark" transform="translate(3,3)"></g></g>`;
    }
    const tiles = shuffle(R.ids.slice()).map(id => `<button class="tile ${C.get(id).name.length > 7 ? 'vlong' : C.get(id).name.length > 5 ? 'long' : ''}" data-cid="${id}">${D.flag(id, 'tl')}<span>${esc(C.get(id).name)}</span></button>`).join('');
    const anch = {}; R.ids.forEach(id => anch[id] = A(id));
    P = { n, at: {}, lock: new Set(), hint: new Set(), checks: 0, miss: 0, perfect: false, slots, LW, LH, W, mapH, top0, bot0, anch, busy: false, study: false, rev: [], ri: 0, z: { k: 1, x: 0, y: 0 }, G, colors, zone };
    el.classList.remove('study');
    selCid = null;
    el.innerHTML = `<div class="phead"><button class="pill icon" data-pz="back">←</button><div class="ptitle ${R.name.length > 7 ? 'long' : ''}">${esc(R.name)}</div><button class="check" data-pz="check">答えあわせ</button></div>
      <svg class="pmap" width="${W}" height="${mapH}" viewBox="0 0 ${W} ${mapH}">
        <g class="mapz"><path class="ctx" d="${ctxPaths}"/>${blobs}${shapes}</g><g class="lines"></g>${slotSvg}<g class="marks"></g><g class="alabels"></g>
      </svg>
      <div class="pzoom" style="top:${52 + top0 + 4}px"><button data-pz="zin">＋</button><button data-pz="zout">－</button><button data-pz="zreset">⟲</button></div>
      <div class="tray" style="grid-template-columns:repeat(${tcols},minmax(0,1fr))">${tiles}</div>`;
    el.classList.add('on');
    ov();
  }
  // ---------- 拡大・移動 ----------
  const scr = id => { const a = P.anch[id], z = P.z; return [a[0] * z.k + z.x, a[1] * z.k + z.y]; };
  function setZoom(k, cx, cy) {
    const z = P.z, nk = Math.max(1, Math.min(6, k));
    z.x = cx - (cx - z.x) * nk / z.k; z.y = cy - (cy - z.y) * nk / z.k; z.k = nk; clampZ();
  }
  function clampZ() {
    const z = P.z;
    z.x = Math.min(0, Math.max(P.W - P.W * z.k, z.x)); z.y = Math.min(0, Math.max(P.mapH - P.mapH * z.k, z.y));
    if (z.k === 1) { z.x = 0; z.y = 0; }
  }
  // 地図の拡大を反映し、小さく見える国だけ〇と線を引きなおす
  function ov() {
    if (!P) return;
    const z = P.z;
    el.querySelector('.mapz').setAttribute('transform', `translate(${z.x.toFixed(1)},${z.y.toFixed(1)}) scale(${z.k})`);
    el.querySelector('.pmap').style.setProperty('--k', z.k);
    let h = '';
    if (!P.zone) for (const id of R.ids) {
      const g = P.G[id], v = g.vis * z.k;
      if (!(g.tiny ? v < 22 : v < 8) || NORING.includes(C.get(id).a2)) continue;
      const s = P.slots[id], a = scr(id), c = P.colors[id];
      if (a[0] < -12 || a[0] > P.W + 12 || a[1] < -12 || a[1] > P.mapH + 12) continue;
      const sx = s.x + P.LW / 2, sy = s.y + (s.y < a[1] ? P.LH : 0);
      h += `<line x1="${sx}" y1="${sy}" x2="${a[0].toFixed(1)}" y2="${a[1].toFixed(1)}" stroke="${c}"/><circle class="ring" data-cid="${id}" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="12" fill="#fff0" stroke="${c}" stroke-width="3"/>`;
    }
    el.querySelector('.lines').innerHTML = h;
    if (P.study && P.rev.length) revLabel();
  }

  // ---------- 札を入れる ----------
  const slotEl = id => el.querySelector(`.slot[data-cid="${id}"]`);
  const tileEl = id => el.querySelector(`.tile[data-cid="${id}"]`);
  function slotNear(x, y) {
    const svg = el.querySelector('.pmap'); if (!svg) return null;
    const b = svg.getBoundingClientRect();
    let best = null, bd = 24;
    for (const id in P.slots) {
      const s = P.slots[id];
      const dx = Math.max(s.x - (x - b.left), 0, (x - b.left) - (s.x + P.LW)), dy = Math.max(s.y - (y - b.top), 0, (y - b.top) - (s.y + P.LH));
      const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = +id; }
    }
    return best;
  }
  function targetAt(x, y) {
    const e = document.elementFromPoint(x, y);
    const g = e && e.closest && e.closest('.pmap [data-cid]');
    const t = g ? +g.dataset.cid : slotNear(x, y);
    return t != null && !P.lock.has(t) ? t : null;
  }
  function showSlot(id) {
    const g = slotEl(id), t = g.querySelector('text'), c = P.at[id];
    g.classList.toggle('filled', c != null);
    const cur = P.study && P.rev[P.ri] === id;
    g.classList.toggle('cur', cur);
    const no = c != null ? c : cur ? id : null, f = g.querySelector('.sf'); // 名前と いっしょに こっき
    f.innerHTML = no == null ? '' : `<rect class="sfw" x="3" y="${P.LH / 2 - 5.75}" width="15" height="11.5" rx="1.5"/><image href="${D.flagOf(no)}" x="3.5" y="${P.LH / 2 - 5.25}" width="14" height="10.5" preserveAspectRatio="xMidYMid slice"/>`;
    setName(t, no != null ? C.get(no).name : '');
  }
  // 空欄の中の国名。長い名前は2行にして、それでも長ければ幅に収める
  function setName(t, name) {
    const mid = name ? (P.LW + 16) / 2 : P.LW / 2, max = P.LW - 22; t.setAttribute('x', mid);
    t.removeAttribute('textLength'); t.removeAttribute('lengthAdjust'); t.style.fontSize = '';
    t.textContent = name; t.setAttribute('y', P.LH / 2 + 5);
    for (const z of ['', '12px', '11px', '10.5px']) { t.style.fontSize = z; if (!name || t.getComputedTextLength() <= max) return; } // すこし 小さく すれば 1行に 入るか
    let cut = name.indexOf('・'); const two = cut > 0 ? [name.slice(0, cut + 1), name.slice(cut + 1)] : [name.slice(0, Math.ceil(name.length / 2)), name.slice(Math.ceil(name.length / 2))];
    t.textContent = ''; t.style.fontSize = '10.5px'; t.setAttribute('y', P.LH / 2 - 1.5);
    two.forEach((line, i) => {
      const ts = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      ts.setAttribute('x', mid); if (i) ts.setAttribute('dy', '11'); ts.textContent = line; t.appendChild(ts);
      if (ts.getComputedTextLength() > max) { ts.setAttribute('textLength', max); ts.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    });
  }
  // 答えを1か国ずつ見せる：その国だけ光らせて、名前を1つだけ出す
  function showRev() {
    const id = P.rev[P.ri], last = P.ri === P.rev.length - 1;
    R.ids.forEach(x => { if (!P.lock.has(x)) showSlot(x); });
    setDim(x => x !== id);
    revLabel();
    el.querySelectorAll('.pmap .cty,.pmap .blob').forEach(e => e.classList.toggle('cur', +e.dataset.cid === id));
    const old = el.querySelector('.psum'); if (old) old.remove();
    const tray = el.querySelector('.tray'), name = C.get(id).name;
    el.insertAdjacentHTML('beforeend', `<div class="psum" style="top:${tray.offsetTop + 6}px">
      <div class="rsum">${P.sum}</div>
      <div class="rnow">こたえ ${P.ri + 1}/${P.rev.length}</div>
      <div class="rname2${name.length > 8 ? ' nagai' : ''}">${D.flag(id, 'md')}${esc(name)}</div>
      <div class="rbtn2"><button class="big" data-pz="prev" ${P.ri ? '' : 'disabled'}>◀ まえ</button>${last ? '<button class="big green" data-pz="memo">おぼえた！再挑戦 ▶</button>' : '<button class="big green" data-pz="next">つぎ ▶</button>'}</div></div>`);
  }
  function revLabel() {
    const id = P.rev[P.ri];
    const L = el.querySelector('.alabels'), a = scr(id), name = C.get(id).name, w = name.length * 13 + 40, H = 24;
    let x = Math.max(4, Math.min(P.W - w - 4, a[0] - w / 2)), y = a[1] - 22 - H;
    if (y < P.top0 - 6) y = a[1] + 22; // 上に入らないときは下に
    L.innerHTML = `<circle class="pulse" cx="${a[0]}" cy="${a[1]}" r="16"/>
      <g class="alab"><line x1="${a[0]}" y1="${a[1] + (y > a[1] ? 16 : -16)}" x2="${a[0]}" y2="${y > a[1] ? y : y + H}"/><rect x="${x}" y="${y}" width="${w}" height="${H}" rx="7"/><image href="${D.flagOf(id)}" x="${x + 6}" y="${y + 5}" width="19" height="14" preserveAspectRatio="xMidYMid slice"/><text x="${x + w / 2 + 11}" y="${y + 17}">${esc(name)}</text></g>`;
  }
  // 「おぼえた！再挑戦」：〇はそのまま、ほかの空欄を空にもどす
  function memorized() {
    if (!P || !P.study) return;
    P.study = false; el.classList.remove('study'); P.rev = [];
    for (const id of R.ids) {
      if (P.lock.has(id)) continue;
      showSlot(id); slotMark(id, null); slotEl(id).classList.remove('bad');
    }
    el.querySelector('.alabels').innerHTML = '';
    el.querySelectorAll('.pmap .cur').forEach(e => e.classList.remove('cur'));
    setDim(() => false);
    const sum = el.querySelector('.psum'); if (sum) sum.remove();
  }
  function setDim(f) { el.querySelectorAll('.pmap .cty,.pmap .blob').forEach(x => x.classList.toggle('dim', f(+x.dataset.cid))); }
  function backToTray(cid) { const t = tileEl(cid); t.classList.remove('used', 'sel'); }
  function put(cid, target) {
    if (target == null || P.busy || P.study) return;
    let from = null;
    for (const s in P.at) if (P.at[s] === cid) { from = +s; delete P.at[s]; }
    if (from === target) { P.at[target] = cid; showSlot(target); return; }
    const old = P.at[target];
    if (old != null) {
      if (from != null) P.at[from] = old;   // 空欄どうしで入れかえ
      else backToTray(old);                // 置き場から来た札なら、もとの札は置き場へ
    }
    if (from != null) showSlot(from);
    P.at[target] = cid; tileEl(cid).classList.add('used'); tileEl(cid).classList.remove('sel');
    selCid = null; sfx('tap'); showSlot(target);
    const g = slotEl(target); g.querySelector('.mark').innerHTML = ''; g.classList.remove('bad');
  }
  function takeBack(slot) {
    const c = P.at[slot]; if (c == null || P.lock.has(slot) || P.busy || P.study) return;
    slotEl(slot).classList.remove('bad'); slotMark(slot, null);
    delete P.at[slot]; backToTray(c); showSlot(slot);
  }
  // 正解の赤い〇（手で描いたような丸）。hana=true で花丸
  function maruPath(cx, cy, rx, ry, hana) {
    const pts = [], turns = 1.03, steps = 56, a0 = -2.0;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = a0 + t * turns * Math.PI * 2;
      const k = 1 + (t - 0.5) * 0.025;
      pts.push((cx + Math.cos(a) * rx * k).toFixed(1) + ',' + (cy + Math.sin(a) * ry * k).toFixed(1));
    }
    return 'M' + pts.join('L');
  }
  function drawMaru(id, hana) {
    const g = slotEl(id); g.querySelectorAll('.maru').forEach(x => x.remove());
    g.querySelector('.mark').innerHTML = '';
    g.insertAdjacentHTML('beforeend', `<path class="maru ${hana ? 'hana' : ''}" d="${maruPath(P.LW / 2, P.LH / 2, P.LW / 2 + 3, P.LH / 2 + 5, hana)}"/>`);
    const m = g.lastElementChild, L = m.getTotalLength();
    m.style.strokeDasharray = L; m.style.strokeDashoffset = L;
    void m.getBBox(); m.style.transition = `stroke-dashoffset ${hana ? 0.6 : 0.3}s ease-out`; m.style.strokeDashoffset = 0;
    g.classList.remove('okpop'); void g.getBBox(); g.classList.add('okpop');
  }
  function slotMark(id, kind) {
    const m = slotEl(id).querySelector('.mark');
    m.innerHTML = kind === 'o' ? '<g class="mk pop"><circle r="8" fill="#fff" stroke="#16a34a" stroke-width="3"/></g>'
      : kind === 'x' ? '<g class="mk pop"><circle r="8" fill="#fff"/><path d="M-4-4L4 4M4-4L-4 4" stroke="#dc2626" stroke-width="3" stroke-linecap="round"/></g>' : '';
  }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function check() {
    if (!P || P.busy || P.study) return;
    P.busy = true; P.checks++;
    const sum = el.querySelector('.psum'); if (sum) sum.remove();
    let ok = 0, wrong = 0, empty = 0, filled = 0;
    const order = R.ids.filter(id => !P.lock.has(id)).sort((a, b) => P.slots[a].y - P.slots[b].y || P.slots[a].x - P.slots[b].x);
    const back = [];
    for (const id of order) {
      const g = slotEl(id), c = P.at[id];
      if (c != null) filled++;
      if (c === id) {
        ok++; P.lock.add(id); P.hint.delete(id); g.classList.remove('bad'); g.classList.add('ok');
        drawMaru(id, false); sfx('ding');
        el.querySelectorAll(`.pmap .cty[data-cid="${id}"],.pmap .blob[data-cid="${id}"]`).forEach(x => { x.classList.remove('flash'); void x.getBBox(); x.classList.add('flash'); });
      } else if (c != null) {
        wrong++; g.classList.add('bad'); slotMark(id, 'x'); sfx('buzz');
        // 入れた名前に取り消し線
        const t = g.querySelector('text'), w = t.getComputedTextLength();
        g.insertAdjacentHTML('beforeend', `<line class="strike" x1="${P.LW / 2 - w / 2 - 3}" x2="${P.LW / 2 + w / 2 + 3}" y1="${P.LH / 2}" y2="${P.LH / 2}"/>`);
        back.push(id);
      } else { empty++; }
      await sleep(170);
    }
    // ✕の札を下に戻して、正しい名前をうすく出す
    await sleep(back.length ? 900 : 100);
    for (const id of back) {
      const c = P.at[id]; delete P.at[id]; backToTray(c);
      slotEl(id).querySelectorAll('.strike').forEach(x => x.remove());
      showSlot(id);
    }
    P.miss += wrong;
    if (P.checks === 1) P.perfect = filled === R.ids.length && wrong === 0;
    P.busy = false;
    if (P.lock.size === R.ids.length) { finish(); return; }
    // 答えを1か国ずつ見る時間（札は入れられない）
    P.study = true; el.classList.add('study');
    P.rev = R.ids.filter(id => !P.lock.has(id)).sort((a, b) => P.slots[a].y - P.slots[b].y || P.slots[a].x - P.slots[b].x);
    P.ri = 0; P.sum = `<span class="so">〇${P.lock.size}</span>　<span class="sx">✕${wrong}</span>　<span class="sq">？${empty}</span>`;
    showRev();
  }
  async function finish() {
    const perfect = P.perfect, x = rec(R.id);
    const pay = x.paid === today() ? 0 : R.ids.length * PER * (perfect ? 2 : 1);
    S().coins += pay; x.clear = true; if (perfect) x.perfect = true; if (pay) x.paid = today();
    const bonus = daily(); save();
    celebrate(perfect ? 'perfect' : 'clear');
    // 地図の国をひとつずつ光らせる
    R.ids.forEach((id, i) => setTimeout(() => el.querySelectorAll(`.pmap .cty[data-cid="${id}"],.pmap .blob[data-cid="${id}"]`).forEach(x => { x.classList.remove('flash'); void x.getBBox(); x.classList.add('flash'); }), 120 * i));
    await sleep(perfect ? 2300 : 1300);
    if (!P) return;
    const ov = document.createElement('div'); ov.className = 'pres';
    ov.innerHTML = `<div class="card result">
      <div class="rtitle">${perfect ? '🎉 パーフェクト！' : '⭐ クリア！'}</div>
      <div class="rscore">答えあわせ <b>${P.checks}</b>回</div>
      ${pay ? `<div class="rcoin">${coin(pay)} ゲット${perfect ? '　<b class="x2">コイン2倍！</b>' : ''}</div>` : `<div class="rnote">この地域のコインは 今日はもうもらったよ</div>`}
      ${!perfect ? `<div class="rnote">全部うめて1回の答えあわせで全部〇なら パーフェクト！</div>` : ''}
      ${bonus ? `<div class="daily">🔥 今日のボーナス ${coin(bonus)}</div>` : ''}
      ${D.gohou()}<div class="rbtns"><button class="big" data-pz="list">地域えらび</button><button class="big green" data-pz="open" data-v="${R.id}">もう一回</button></div></div>`;
    el.appendChild(ov);
  }
  // ドラッグ中、入りそうな空欄と国を光らせる
  let hot = null;
  function setHot(id) {
    if (hot === id) return;
    el.querySelectorAll('.hot').forEach(x => x.classList.remove('hot'));
    hot = id;
    if (id != null) el.querySelectorAll(`.pmap [data-cid="${id}"]`).forEach(x => x.classList.add('hot'));
  }

  // ---------- 操作 ----------
  let noClick = false; // ドラッグの直後に出るクリックだけを無視する
  // 地図：1本指で移動、2本指で拡大
  const zp = new Map(); let zs = null;
  const rel = (x, y) => { const b = el.querySelector('.pmap').getBoundingClientRect(); return [x - b.left, y - b.top]; };
  function zStart() {
    const ps = [...zp.values()];
    if (ps.length >= 2) { const m = rel((ps[0][0] + ps[1][0]) / 2, (ps[0][1] + ps[1][1]) / 2); zs = { pinch: Math.hypot(ps[0][0] - ps[1][0], ps[0][1] - ps[1][1]), k: P.z.k, m, moved: true }; }
    else if (ps.length === 1) zs = { x: ps[0][0], y: ps[0][1], ox: P.z.x, oy: P.z.y, moved: zs ? zs.moved : false };
  }
  el.addEventListener('pointerdown', e => {
    noClick = false;
    if (!P) return;
    if (e.target.closest('.pmap') && !e.target.closest('.slot')) {
      zp.set(e.pointerId, [e.clientX, e.clientY]); e.target.closest('.pmap').setPointerCapture(e.pointerId); zStart(); return;
    }
    if (P.study || P.busy) return;
    // 空欄に入っている札（〇で固定される前）もつかんで動かせる
    const sg = e.target.closest('.slot');
    if (sg) {
      const sid = +sg.dataset.cid;
      if (P.at[sid] == null || P.lock.has(sid)) return;
      dragS = { slot: sid, t: sg, cid: P.at[sid], x: e.clientX, y: e.clientY, moved: false, ghost: null };
      sg.setPointerCapture(e.pointerId); return;
    }
    const t = e.target.closest('.tile');
    if (!t || t.classList.contains('used')) return;
    dragS = { t, cid: +t.dataset.cid, x: e.clientX, y: e.clientY, moved: false, ghost: null };
    t.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (zp.has(e.pointerId) && P) {
      zp.set(e.pointerId, [e.clientX, e.clientY]);
      const ps = [...zp.values()];
      if (ps.length >= 2 && zs && zs.pinch) {
        const z = P.z, k = zs.k * Math.hypot(ps[0][0] - ps[1][0], ps[0][1] - ps[1][1]) / zs.pinch;
        z.x = zs.m[0] - (zs.m[0] - z.x) * Math.max(1, Math.min(6, k)) / z.k; z.y = zs.m[1] - (zs.m[1] - z.y) * Math.max(1, Math.min(6, k)) / z.k; z.k = Math.max(1, Math.min(6, k)); clampZ(); ov();
      } else if (ps.length === 1 && zs && zs.x != null) {
        const dx = e.clientX - zs.x, dy = e.clientY - zs.y;
        if (!zs.moved && Math.hypot(dx, dy) < 8) return;
        zs.moved = true; P.z.x = zs.ox + dx; P.z.y = zs.oy + dy; clampZ(); ov();
      }
      return;
    }
    if (!dragS) return;
    if (!dragS.moved && Math.hypot(e.clientX - dragS.x, e.clientY - dragS.y) < 8) return;
    if (!dragS.moved) {
      dragS.moved = true;
      const g = document.createElement('div'); g.className = 'tile ghost'; g.innerHTML = `${D.flag(dragS.cid, 'tl')}<span>${esc(C.get(dragS.cid).name)}</span>`; document.body.appendChild(g); dragS.ghost = g;
      dragS.t.classList.add('lift');
    }
    dragS.ghost.style.left = e.clientX + 'px'; dragS.ghost.style.top = (e.clientY - 28) + 'px';
    setHot(targetAt(e.clientX, e.clientY - 28));
  });
  const zEnd = e => {
    if (!zp.has(e.pointerId)) return false;
    zp.delete(e.pointerId);
    if (zs && zs.moved) noClick = true;
    if (zp.size === 0) zs = null; else zStart();
    return true;
  };
  el.addEventListener('pointerup', e => {
    if (zEnd(e)) return;
    if (!dragS) return;
    const d = dragS; dragS = null; setHot(null);
    d.t.classList.remove('lift');
    if (d.ghost) d.ghost.remove();
    if (d.slot != null) {
      if (!d.moved) return; // タップは click で処理（下にもどす）
      noClick = true;
      const tg = targetAt(e.clientX, e.clientY - 28);
      if (tg != null) put(d.cid, tg); else takeBack(d.slot); // 空欄の外に落としたら置き場へ
      return;
    }
    if (!d.moved) { // タップで札をえらぶ
      el.querySelectorAll('.tile.sel').forEach(x => x.classList.remove('sel'));
      if (selCid === d.cid) selCid = null; else { selCid = d.cid; d.t.classList.add('sel'); }
      return;
    }
    put(d.cid, targetAt(e.clientX, e.clientY - 28));
  });
  el.addEventListener('pointercancel', e => { zEnd(e); });
  el.addEventListener('wheel', e => {
    if (!P || !e.target.closest('.pmap')) return; e.preventDefault();
    const m = rel(e.clientX, e.clientY); setZoom(P.z.k * Math.exp(-e.deltaY * 0.002), m[0], m[1]); ov();
  }, { passive: false });
  el.addEventListener('pointercancel', () => { if (dragS) { dragS.t.classList.remove('lift'); if (dragS.ghost) dragS.ghost.remove(); dragS = null; setHot(null); } });
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-pz]');
    if (b) {
      const a = b.dataset.pz;
      if (a === 'open') { const pl = el.querySelector('.plist'); if (pl) listScroll = pl.scrollTop; open(b.dataset.v); }
      else if (a === 'back' || a === 'list') showList();
      else if (a === 'check') check();
      else if ((a === 'zin' || a === 'zout') && P) { setZoom(P.z.k * (a === 'zin' ? 1.6 : 1 / 1.6), P.W / 2, P.mapH / 2); ov(); }
      else if (a === 'zreset' && P) { P.z = { k: 1, x: 0, y: 0 }; ov(); }
      else if (a === 'memo') memorized();
      else if (a === 'next' && P && P.study && P.ri < P.rev.length - 1) { P.ri++; showRev(); }
      else if (a === 'prev' && P && P.study && P.ri > 0) { P.ri--; showRev(); }
      return;
    }
    if (noClick) { noClick = false; return; }
    if (!P || P.study || !e.target.closest('.pmap')) return;
    const t = targetAt(e.clientX, e.clientY);
    if (t == null) return;
    if (selCid != null) put(selCid, t);             // 札をえらんでから空欄・国をタップ
    else if (e.target.closest('.slot')) takeBack(t); // 入っている札をタップすると下にもどる
  });
  function close() { el.classList.remove('on'); el.innerHTML = ''; R = null; P = null; }
  return { showList, close, isOpen: () => el.classList.contains('on') };
}
