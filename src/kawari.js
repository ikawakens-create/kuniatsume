// 入れかえた 景品（data/assets_catalog.py の KAWARI）：保存データの 中の 前の id を、新しい id に かえる。
// 持っている 数・へやと にわに 置いた もの・前の かざりの 控えも、ぜんぶ いっしょに かわる（へらない）
import KAWARI from './gacha/kawari.json';
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export function kawari(v, map = KAWARI) {
  if (typeof v === 'string') return own(map, v) ? map[v] : v;
  if (Array.isArray(v)) { v.forEach((x, i) => { v[i] = kawari(x, map); }); return v; }
  if (!v || typeof v !== 'object') return v;
  for (const k of Object.keys(v)) {
    const x = kawari(v[k], map);
    if (!own(map, k)) { v[k] = x; continue; }
    const n = map[k]; delete v[k];
    if (!own(v, n)) v[n] = x; else if (typeof v[n] === 'number' && typeof x === 'number') v[n] += x; // 両方 持って いたら 数を 足す
  }
  return v;
}
