// クイズの 地図（B案）：くわしい地図で 国を 赤く ぬり、あいている角に 小さな 地球儀を おく。ゲームの 地図データで その場で かく
import { feature, mesh } from 'topojson-client';
import { geoOrthographic, geoEquirectangular, geoPath, geoCentroid } from 'd3-geo';
import low from '../low.json';
import mid from '../mid.json';

export const MW = 300, MH = 200, GLOBE = 70, GAP = 6;
const OCEAN = '#9fd3f5', LAND = '#f6ecd9', LINE = '#d8c6a8', HI = '#ff6f4f', HIL = '#b5361b';
const r1 = d => d ? d.replace(/(\d+)\.(\d)\d*/g, '$1.$2') : '';
let G = null; // はじめて 地図を 出す ときに 1回だけ つくる
export const geo = () => G || (G = {
  low: feature(low, low.objects.countries).features, mid: feature(mid, mid.objects.countries).features,
  landLow: feature(low, low.objects.land), landMid: feature(mid, mid.objects.land),
  borders: mesh(mid, mid.objects.countries, (a, b) => a !== b),
});
// box = [西, 南, 東, 北]（度）
export function mapProj([x0, y0, x1, y1]) {
  return geoEquirectangular().rotate([-(x0 + x1) / 2, 0])
    .fitExtent([[0, 0], [MW, MH]], { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[x0, y0], [x0, y1], [x1, y1], [x1, y0], [x0, y0]]] } })
    .clipExtent([[-6, -6], [MW + 6, MH + 6]]);
}
function globe(id) {
  const g = geo(), me = g.low.find(f => +f.id === id), c = geoCentroid(me), h = GLOBE / 2;
  const p = geoPath(geoOrthographic().rotate([-c[0], -c[1]]).fitExtent([[4, 4], [GLOBE - 4, GLOBE - 4]], { type: 'Sphere' }).clipAngle(90));
  const ball = r1(p({ type: 'Sphere' }));
  return `<defs><radialGradient id="qmSea" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#cfeaff"/><stop offset="1" stop-color="#5fa8e0"/></radialGradient>` +
    `<radialGradient id="qmShade" cx="35%" cy="30%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1d3a66" stop-opacity=".35"/></radialGradient></defs>` +
    `<circle cx="${h}" cy="${h}" r="${h - 1}" fill="#fff" opacity=".6"/><path d="${ball}" fill="url(#qmSea)"/><path d="${r1(p(g.landLow))}" fill="${LAND}"/>` +
    `<path d="${r1(p(me))}" fill="${HI}" stroke="${HIL}" stroke-linejoin="round"/><path d="${ball}" fill="url(#qmShade)" stroke="#2f6fa8" stroke-opacity=".5" stroke-width="1.5"/>`;
}
// m = [国の番号, box, 地球儀の 左上]（src/mkquiz.mjs が 作る）
export function drawMap([id, box, at]) {
  const g = geo(), p = geoPath(mapProj(box)), me = r1(p(g.mid.find(f => +f.id === id)));
  return `<svg viewBox="0 0 ${MW} ${MH}"><defs><filter id="qmGlow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#7a2a14" flood-opacity=".45"/></filter></defs>` +
    `<rect width="${MW}" height="${MH}" fill="${OCEAN}"/><path d="${r1(p(g.landMid))}" fill="${LAND}" stroke="#c9b28c" stroke-width=".8"/><path d="${r1(p(g.borders))}" fill="none" stroke="${LINE}" stroke-width=".7"/>` +
    `<path d="${me}" fill="${HI}" stroke="#fff" stroke-width="4" stroke-linejoin="round" filter="url(#qmGlow)"/><path d="${me}" fill="${HI}" stroke="${HIL}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<g transform="translate(${at})">${globe(id)}</g></svg>`;
}
