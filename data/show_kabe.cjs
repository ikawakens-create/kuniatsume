// 「せかいの ファッションショー」の かべがみ（wall_52）：もとの 絵の まくを 少し 大きく して、ぬのの 世界地図を ぬいつける。よるの 絵と、国を 光らせる 形（src/room/show_kuni.js）も つくる
// つかいかた: node data/show_kabe.cjs もとの絵（共有フォルダの ishou/show/moto/wall.jpg） → /tmp/w/hiru.png・yoru.png → python3 data/show_art.py もとの絵のフォルダ
const fs = require('fs'), path = require('path'), vm = require('vm'), { chromium } = require('playwright'), R = path.join(__dirname, '..');
const cx = vm.createContext({}); for (const m of ['d3-array', 'd3-geo']) vm.runInContext(fs.readFileSync(`${R}/node_modules/${m}/dist/${m}.js`, 'utf8'), cx);
const { geoMercator, geoPath } = cx.d3, { feature } = require(R + '/node_modules/topojson-client'), W = JSON.parse(fs.readFileSync(R + '/node_modules/world-atlas/countries-110m.json')), FS = feature(W, W.objects.countries).features.filter(x => x.id !== '010');
// へやの 中の 長さ（右の かべ = 168x165）で 描いて、よこを 240 に のばす
const K = 240 / 168, T = [5, 36, 160, 125], M = [T[0] + T[2] * .135, T[1] + T[3] * .09, T[0] + T[2] * .955, T[1] + T[3] * .79];
const proj = geoMercator().rotate([-154, 0]).fitExtent([[M[0], M[1]], [M[2], M[3]]], { type: 'MultiPoint', coordinates: [[-25.5, 0], [-26.5, 0], [0, -54], [0, 74]] }).clipExtent([[M[0] - 2, M[1] - 2], [M[2] + 2, M[3] + 3]]), gp = geoPath(proj);
const PT = [['#e8737f', '#ffd9cf', 'dot'], ['#f0b24c', '#fff0c2', 'stripe'], ['#6bb58a', '#d9f2d8', 'check'], ['#8d7cc9', '#e0d8fa', 'dot'], ['#e98a4f', '#ffe2bd', 'zig'], ['#d9699f', '#ffd6ea', 'stripe'], ['#5aa0d6', '#d8efff', 'zig']];
const pats = PT.map(([a, b, k], n) => `<pattern id="p${n}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="${a}"/>${{ dot: `<circle cx="1.5" cy="1.5" r=".95" fill="${b}"/><circle cx="4.5" cy="4.5" r=".95" fill="${b}"/>`, stripe: `<path d="M0 1.5h6M0 4.5h6" stroke="${b}" stroke-width="1"/>`, check: `<path d="M0 0h3v3H0zM3 3h3v3H3z" fill="${b}" opacity=".7"/>`, zig: `<path d="M0 3l1.5-2L3 3l1.5-2L6 3M0 6l1.5-2L3 6l1.5-2L6 6" stroke="${b}" fill="none" stroke-width=".9"/>` }[k]}</pattern>`).join('');
const IRO = { 643: 6, 840: 0, 156: 1, '036': 4, 124: 3, 304: 6, '012': 5, 398: 2, 356: 4, 360: 5 };
const map = nt => FS.map((x, n) => { const d = gp(x); return d ? `<path d="${d}" fill="url(#p${IRO[x.id] ?? (+x.id * 5 + n * 3) % 7})" stroke="${nt ? '#ffe9a8' : '#fff8e6'}" stroke-width=".55"${x.id === '304' ? ' clip-path="url(#migi)"' : ''}${nt ? ' opacity=".85"' : ''}/>` : ''; }).join('');
// いしょうの 国を 光らせる 形 [まん中の x, y, 道]（480x165 の かべがみの 場所）
const KUNI = { jp: '392', cn: '156', mn: '496', br: '076', de: '276', fr: '250', mx: '484', es: '724', gb: '826', ph: '608', sa: '682', is: '352', gt: '320', pa: '591', na: '516', bo: '068', gh: '288', vn: '704', om: '512', no: '578', kr: '410' };
const out = {}; for (const [a, id] of Object.entries(KUNI)) { let x = FS.find(f => f.id === id); if (a === 'fr' || a === 'no') { const big = x.geometry.coordinates.filter(p => { const [lo, la] = p[0][0]; return la > 40 && la < 72 && lo < 35; }); x = { type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: big } }; }
  const d = gp(x).replace(/-?\d+\.?\d*,-?\d+\.?\d*/g, p => { const [u, v] = p.split(',').map(Number); return (240 + u * K).toFixed(1) + ' ' + v.toFixed(1); }), c = gp.centroid(x); out[a] = [+(240 + c[0] * K).toFixed(1), +c[1].toFixed(1), d]; }
fs.writeFileSync(R + '/src/room/show_kuni.js', '// data/show_kabe.cjs が つくる（手で 直さない）\nexport default ' + JSON.stringify(out) + ';\n');
(async () => {
  const src = 'data:image/jpeg;base64,' + fs.readFileSync(process.argv[2]).toString('base64'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 480, height: 165 }, deviceScaleFactor: 3 });
  const WW = 480, HH = WW / K * 640 / 1493 * 1.16, WY = 165 - HH, c = [825, 170, 582, 447]; // c = まくの 場所（1493x640 の 絵の 中）
  for (const nt of [0, 1]) {
    await p.setContent(`<body style="margin:0"><svg width="480" height="165" viewBox="0 0 480 165" style="display:block"><defs>${pats}<clipPath id="migi"><rect x="84" width="90" height="165"/></clipPath><clipPath id="maku"><path d="M832 176Q1115 212 1403 176L1401 568L1408 617H825L835 568z"/></clipPath></defs><image href="${src}" y="${WY}" width="${WW}" height="${HH}" preserveAspectRatio="none"/><g transform="translate(240,0) scale(${K},1)"><svg x="${T[0]}" y="${T[1]}" width="${T[2]}" height="${T[3]}" viewBox="${c.join(' ')}" preserveAspectRatio="none"><image href="${src}" width="1493" height="640" clip-path="url(#maku)"/></svg></g>${nt ? '<rect width="480" height="165" fill="#1b2a6b" opacity=".64" style="mix-blend-mode:multiply"/>' : '<rect width="240" height="165" fill="#123" opacity=".08"/>'}<g transform="translate(240,0) scale(${K},1)">${map(nt)}</g></svg>`);
    await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/w/${nt ? 'yoru' : 'hiru'}.png` });
  }
  await b.close();
})();
