// 問題の ページで つかう 地図の 道具だけを まとめる
import { geoArea, geoAzimuthalEqualArea, geoBounds, geoCentroid, geoCircle, geoContains, geoDistance, geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
window.d3 = { geoArea, geoAzimuthalEqualArea, geoBounds, geoCentroid, geoCircle, geoContains, geoDistance, geoInterpolate, geoOrthographic, geoPath };
window.topojson = { feature };
