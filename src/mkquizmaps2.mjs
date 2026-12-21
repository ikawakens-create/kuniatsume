// クイズの地図の 見なおし案：A=地球儀、B=くわしい地図＋場所がわかる小さな地球儀
import fs from 'fs';
import { feature, mesh, merge } from 'topojson-client';
import { geoOrthographic, geoEquirectangular, geoPath, geoCentroid, geoGraticule10, geoContains } from 'd3-geo';

const low = JSON.parse(fs.readFileSync(new URL('./low.json', import.meta.url)));
const mid = JSON.parse(fs.readFileSync(new URL('./mid.json', import.meta.url)));
const cLow = feature(low, low.objects.countries), cMid = feature(mid, mid.objects.countries);
const landLow = feature(low, low.objects.land), landMid = feature(mid, mid.objects.land);
const bordersMid = mesh(mid, mid.objects.countries, (a, b) => a !== b);
const bordersLow = mesh(low, low.objects.countries, (a, b) => a !== b);
const r1 = d => d ? d.replace(/(\d+)\.(\d)\d*/g, '$1.$2') : '';
const r0 = d => d ? d.replace(/\.\d+/g, '') : '';

const T = { jp: [392, [118, 22, 152, 48]], fr: [250, [-12, 36, 22, 56]], ru: [643, [26, 36, 200, 80]], br: [76, [-85, -40, -28, 12]], mx: [484, [-122, 8, -80, 36]], eg: [818, [16, 14, 44, 36]] };
const OCEAN = '#9fd3f5', LAND = '#f6ecd9', LINE = '#d8c6a8', HI = '#ff6f4f', HIL = '#b5361b';

function globe(id, size, small = false) {
  const me = cMid.features.find(f => +f.id === id);
  const c = geoCentroid(me);
  const pr = geoOrthographic().rotate([-c[0], -c[1] + (small ? 0 : 8)]).fitExtent([[4, 4], [size - 4, size - 4]], { type: 'Sphere' }).clipAngle(90);
  const p = geoPath(pr);
  const R = size / 2 - 4;
  let s = '<defs><radialGradient id="sea' + size + '" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#cfeaff"/><stop offset="1" stop-color="#5fa8e0"/></radialGradient>' +
    '<radialGradient id="shade' + size + '" cx="35%" cy="30%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1d3a66" stop-opacity=".35"/></radialGradient></defs>';
  s += '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + (R + 3) + '" fill="#ffffff" opacity=".6"/>';
  s += '<path d="' + r1(p({ type: 'Sphere' })) + '" fill="url(#sea' + size + ')"/>';
  if (!small) s += '<path d="' + r1(p(geoGraticule10())) + '" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width=".6"/>';
  s += '<path d="' + r1(p(small ? landLow : landMid)) + '" fill="' + LAND + '"/>';
  if (!small) s += '<path d="' + r1(p(bordersMid)) + '" fill="none" stroke="' + LINE + '" stroke-width=".7"/>';
  s += '<path d="' + r1(p(small ? cLow.features.find(f => +f.id === id) : me)) + '" fill="' + HI + '" stroke="' + HIL + '" stroke-width="' + (small ? 1 : 1.6) + '" stroke-linejoin="round"/>';
  s += '<path d="' + r1(p({ type: 'Sphere' })) + '" fill="url(#shade' + size + ')" stroke="#2f6fa8" stroke-opacity=".5" stroke-width="1.5"/>';
  return s;
}

function region(id, box, W, H) {
  const me = cMid.features.find(f => +f.id === id);
  const [x0, y0, x1, y1] = box;
  const pr = geoEquirectangular().rotate([-(x0 + x1) / 2, 0]).fitExtent([[0, 0], [W, H]], { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]]] } });
  pr.clipExtent([[-6, -6], [W + 6, H + 6]]);
  const p = geoPath(pr);
  let s = '<defs><clipPath id="rc"><rect width="' + W + '" height="' + H + '" rx="14"/></clipPath><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#7a2a14" flood-opacity=".45"/></filter></defs><g clip-path="url(#rc)">';
  s += '<rect width="' + W + '" height="' + H + '" fill="' + OCEAN + '"/>';
  s += '<path d="' + r1(p(landMid)) + '" fill="' + LAND + '" stroke="#c9b28c" stroke-width=".8"/>';
  s += '<path d="' + r1(p(bordersMid)) + '" fill="none" stroke="' + LINE + '" stroke-width=".7"/>';
  s += '<path d="' + r1(p(me)) + '" fill="' + HI + '" stroke="#ffffff" stroke-width="4" stroke-linejoin="round" filter="url(#glow)"/>';
  s += '<path d="' + r1(p(me)) + '" fill="' + HI + '" stroke="' + HIL + '" stroke-width="1.4" stroke-linejoin="round"/>';
  s += '</g>';
  // 場所がわかる小さな地球儀（右下）
  // 国に いちばん かからない 角を えらぶ（同じなら 陸が すくない角）
  const g = 70, m = 6;
  const corners = [[W - g - m, H - g - m], [m, H - g - m], [W - g - m, m], [m, m]];
  let best = null;
  for (const [cx, cy] of corners) {
    let hit = 0, land = 0;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
      const x = cx + (i + .5) * g / 10, y = cy + (j + .5) * g / 10;
      if (Math.hypot(x - cx - g / 2, y - cy - g / 2) > g / 2 + 4) continue;
      const ll = pr.invert([x, y]);
      if (geoContains(me, ll)) hit++;
      else if (geoContains(landMid, ll)) land++;
    }
    const score = hit * 10 + land;
    if (!best || score < best.score) best = { score, cx, cy };
  }
  s += '<g transform="translate(' + best.cx + ',' + best.cy + ')">' + globe(id, g, true) + '</g>';
  console.log(id, best);
  return s;
}

const out = { A: {}, B: {} };
for (const [cc, [id, box]] of Object.entries(T)) {
  out.A[cc] = '<svg viewBox="0 0 220 220" width="100%" height="100%">' + globe(id, 220) + '</svg>';
  out.B[cc] = '<svg viewBox="0 0 300 200" width="100%" height="100%">' + region(id, box, 300, 200) + '</svg>';
}
fs.writeFileSync(new URL('../prototypes/gacha/quizmapsB.json', import.meta.url), JSON.stringify(out.B));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Object.values(v).map(x => Math.round(x.length / 1024) + 'K').join(' ')])));
