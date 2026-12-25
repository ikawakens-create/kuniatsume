// けしきの かべがみ（くりかえさない 1まいの 絵）。左の かべと 右の かべを つづけて 480x165。まん中（x=240）が へやの 角
// パリの 町なみ：空・とおくの エッフェルとう・クリーム色の たてもの・なみ木。よるは まどと とうが 光る
export const SCENE_W = 480, SCENE_H = 165;
const TOWER = 396; // エッフェルとうの 場所（右の かべの まん中より すこし 外）
// たてもの [左, はば, かべの 高さ, やねの 高さ, かべの 色, まどの 列]
const HOUSES = [[-4, 46, 68, 15, '#f7ead2', 3], [42, 38, 78, 17, '#f1dfc1', 3], [80, 50, 64, 16, '#fbf1de', 4], [130, 40, 82, 16, '#f3e3c8', 3], [170, 42, 70, 17, '#f8ecd6', 3], [212, 28, 78, 15, '#efdcbc', 2],
  [240, 32, 72, 16, '#f6e8cf', 2], [272, 42, 82, 17, '#f1dfc1', 3], [314, 46, 62, 15, '#fbf1de', 3], [360, 30, 42, 13, '#f3e3c8', 2], [390, 34, 38, 12, '#f8ecd6', 2], [424, 28, 66, 15, '#f1dfc1', 2], [452, 34, 78, 16, '#f7ead2', 2]];
const lit = (n, r, c) => (n * 5 + r * 3 + c * 7) % 4 < 2; // よるに 明かりが つく まど
const windows = HOUSES.flatMap(([x, w, h, , , cols], n) => { const out = [], g = w / cols, top = SCENE_H - h; for (let r = 0; top + 8 + r * 16 < SCENE_H - 26; r++) for (let c = 0; c < cols; c++) out.push([x + g * (c + .5), top + 8 + r * 16, lit(n, r, c)]); return out; });
function house([x, w, h, roof, c], n) {
  const y = SCENE_H - h, d = Math.max(1, Math.round(w / 18)); let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/><path d="M${x} ${y}l3.5-${roof}h${w - 7}l3.5 ${roof}z" fill="${n % 2 ? '#8fa3b8' : '#9db0c3'}"/><rect x="${x - .5}" y="${y - 1}" width="${w + 1}" height="2.5" fill="#fff8ea"/><path d="M${x + .5} ${y}V${SCENE_H}" stroke="#dcc7a2" stroke-width=".8"/>`;
  for (let k = 0; k < d; k++) { const u = x + w * (k + .5) / d; s += `<path d="M${u - 3} ${y - 2}v-6a3 3 0 0 1 6 0v6z" fill="#fff8ea"/><path d="M${u - 1.8} ${y - 2}v-5.500a1.8 1.8 0 0 1 3.6 0v5.500z" fill="#8bb3cc"/>`; }
  return s + `<path d="M${x + w * .2} ${y - roof}v-6h5v6z" fill="#d99a7c"/><path d="M${x + w * .2 - .8} ${y - roof - 6}h6.6" stroke="#c07f62" stroke-width="1.6"/>`;
}
const pane = ([x, y]) => `<rect x="${x - 2.6}" y="${y}" width="5.2" height="9" rx="1" fill="#9cc0d4"/><path d="M${x} ${y}v9" stroke="#fff8ea" stroke-width=".8"/><path d="M${x - 4} ${y + 9.6}h8" stroke="#5f7f74" stroke-width="1.5"/>`;
const lamp = ([x, y]) => `<circle cx="${x}" cy="${y + 4.5}" r="10" fill="url(#rGl)"/><rect x="${x - 2.6}" y="${y}" width="5.2" height="9" rx="1" fill="#ffe08a"/><path d="M${x} ${y}v9" stroke="#e0a850" stroke-width=".7"/>`;
const dusk = ([x, w, h, roof]) => `M${x} ${SCENE_H}V${SCENE_H - h}l3.5-${roof}h${w - 7}l3.5 ${roof}V${SCENE_H}z`; // よるの 家の かげ
const tower = c => { const x = TOWER, b = SCENE_H - 44; return `<path d="M${x - .8} 22h1.600l1.6 26l4 24l10.6 ${b - 72}h-6.500q-10.5-22-21 0h-6.500l10.6-${b - 72}l4-24z" fill="${c}"/><path d="M${x - 4} 48h8M${x - 8.5} 72h17" stroke="${c}" stroke-width="3"/>`; };
const cloud = (x, y, k) => `<path transform="translate(${x},${y}) scale(${k})" d="M-14 5a6 6 0 0 1 1-12a10 10 0 0 1 18-3a8 8 0 0 1 9 15z"/>`;
const tree = (x, k) => `<g transform="translate(${x},${SCENE_H - 2}) scale(${k})"><rect x="-1.4" y="-12" width="2.8" height="12" fill="#a98662"/><circle cy="-20" r="10.5" fill="#8dbb8b"/><circle cx="-4" cy="-23" r="5.5" fill="#a5cd9f"/><circle class="rNight" cy="-20" r="10.5" fill="#1f2b66" opacity=".55"/></g>`;
export const paris = () => `<linearGradient id="rPs" x2="0" y2="1"><stop offset="0" stop-color="#a9d8f2"/><stop offset=".55" stop-color="#dff1f8"/><stop offset=".8" stop-color="#fdf3e0"/></linearGradient><rect width="${SCENE_W}" height="${SCENE_H}" fill="url(#rPs)"/><g class="rNight"><rect width="${SCENE_W}" height="${SCENE_H}" fill="#303d8f"/><path d="M20 22v5M17.5 24.500h5M66 40v4M64 42h4M112 18v5M109.5 20.500h5M168 34v4M166 36h4M210 16v5M207.5 18.500h5M262 24v4M260 26h4M318 18v5M315.5 20.500h5M356 44v4M354 46h4M448 40v4M446 42h4" stroke="#fff" stroke-width="1.4"/><path d="M446 12a11 11 0 1 0 11 15a10 10 0 0 1-11-15z" fill="#ffefb0"/></g>` +
  `<g class="rDay" fill="#fff" opacity=".92">${cloud(52, 34, 1.1) + cloud(142, 26, .8) + cloud(336, 32, 1) + cloud(446, 40, .85)}</g><g class="rDay">${tower('#c6a893')}</g><g class="rNight"><circle cx="${TOWER}" cy="76" r="62" fill="url(#rGl)"/>${tower('#ffd873')}</g>` +
  HOUSES.map(house).join('') + windows.map(pane).join('') + `<g class="rNight"><path d="${HOUSES.map(dusk).join('')}" fill="#26327a" opacity=".56"/>${windows.filter(w => w[2]).map(lamp).join('')}</g>` + [10, 40, 72, 104, 136, 168, 200, 232, 250, 282, 314, 346, 378, 410, 442, 472].map((x, n) => tree(x, n % 2 ? .9 : 1.05)).join('') + `<rect y="${SCENE_H - 3}" width="${SCENE_W}" height="3" fill="#cfc6b8"/>`;
