// お話の ページで つかう 地図の 道具だけを まとめる（d3 と topojson の 一部）
import { geoBounds, geoCentroid, geoContains, geoDistance, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { range, shuffle } from 'd3-array';
import { feature } from 'topojson-client';
window.d3 = { geoBounds, geoCentroid, geoContains, geoDistance, geoInterpolate, geoOrthographic, geoPath, range, shuffle };
window.topojson = { feature };
