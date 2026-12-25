// からくりとびら（furn_104）を さわった ときの、くるっと 回る 動き。絵の 部品は data/add_pair.py が 作る
// ひみつの へや（naka）→ とびらの おくの 半分 → わく（waku）→ とびらの 手前の 半分 の じゅんに かさねる
export const SHUT = 8, OPEN = 52; // とびらの かくど（ひる、よる）
const PW = 1.09, PH = 96, AX = -.4, TH = .045, TW = 320, TT = 480; // 板の はばの 半分・高さ・じくの 場所・あつさの 半分、板の 絵の 大きさ
const HOLE = 'M-14.6-111.6L38.6-85.5V25H-14.6z'; // わくの 中（add_pair.py の HOLE と 同じ 場所）
const f2 = v => Math.round(v * 100) / 100;
// かくど t の ときの 形。u = 板の 上の 場所、v = 前（+）と うしろ（-）、z = 高さ
export function leafAt(t) {
  const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), gold = s > c;
  const q = (u, v, z) => { const i = u * c - v * s, j = AX + u * s + v * c; return [f2((i - j) * 28), f2((i + j) * 14 - z)]; }, d = l => 'M' + l.map(p => q(...p).join(' ')).join('L') + 'z';
  const v = gold ? -TH : TH, e = c + s > 0 ? PW : -PW, side = (z0, z1) => [[e, -TH, z0], [e, TH, z0], [e, TH, z1], [e, -TH, z1]];
  // 絵は いつも 画面の 左から 右へ はる（うらが 見える ときも、もようが うら返らない）
  const l = q(-PW, v, 0)[0] < q(PW, v, 0)[0] ? -PW : PW, o = q(l, v, PH), r = q(-l, v, PH), b = q(l, v, 0), m = [(r[0] - o[0]) / TW, (r[1] - o[1]) / TW, (b[0] - o[0]) / TT, (b[1] - o[1]) / TT, ...o].map(x => +x.toFixed(4));
  const near = .17 / Math.max(Math.abs(s), .001), a = Math.sign(s) * near, w = Math.sign(s) * (PW + .02), k = TH + .02;
  return {
    gold, img: `matrix(${m})`, face: d([[-PW, v, 0], [PW, v, 0], [PW, v, PH], [-PW, v, PH]]), top: d([[-PW, -TH, PH], [PW, -TH, PH], [PW, TH, PH], [-PW, TH, PH]]), edge: d(side(0, PH)), brass: d(side(0, 13)) + d(side(PH - 13, PH)),
    shade: f2(.26 * (1 - Math.abs(c - s) / Math.SQRT2)), // ななめから 見る ほど 少し 暗く
    front: near >= PW ? 'M0 0' : [[[a, k, -1], [w, k, -1], [w, k, PH + 1], [a, k, PH + 1]], [[a, -k, -1], [w, -k, -1], [w, -k, PH + 1], [a, -k, PH + 1]], [[w, -k, -1], [w, k, -1], [w, k, PH + 1], [w, -k, PH + 1]], [[a, -k, PH + 1], [w, -k, PH + 1], [w, k, PH + 1], [a, k, PH + 1]]].map(d).join(''),
  };
}
const src = (it, k) => `items/${it.id}_${k}.webp?v=${it.art[6]}`;
export const PARTS = ['naka', 'waku', 'omote', 'ura'];
export const hasParts = it => !!(it.art && it.art[6]);
// 回る まえに 絵を 読みこんで おく
export const loadParts = it => Promise.all(PARTS.map(k => { const i = new Image(); i.src = src(it, k); return i.decode(); }));
const leaf = it => '<path data-k="top" fill="#a8703f" stroke="#4a2414" stroke-width=".7" stroke-linejoin="round"/>' + ['omote', 'ura'].map(k => `<image data-k="${k}" href="${src(it, k)}" width="${TW}" height="${TT}" preserveAspectRatio="none"/>`).join('') +
  '<path data-k="shade" fill="#2a1008"/><path data-k="face" fill="none" stroke="#4a2414" stroke-width=".7" stroke-linejoin="round"/><path data-k="edge" fill="#6b3d25" stroke="#4a2414" stroke-width=".7" stroke-linejoin="round"/><path data-k="brass" fill="#dcae58" stroke="#4a2414" stroke-width=".6" stroke-linejoin="round"/>';
let n = 0; // 切りぬきの 名前が 重ならない ように する 番号
export function spinSvg(it, box) {
  const id = 'rTb' + n++ % 50, im = k => `<image href="${src(it, k)}" ${box}/>`;
  return `<clipPath id="${id}h"><path d="${HOLE}"/></clipPath><clipPath id="${id}f"><path data-k="front"/></clipPath>${im('naka')}<g clip-path="url(#${id}h)">${leaf(it)}</g>${im('waku')}<g clip-path="url(#${id}f)">${leaf(it)}</g>`;
}
// g の 中の とびらを、かくど t に する（絵は 作り直さず、場所だけ かえる。ちらつかない ように）
export function turnTo(g, t) {
  const a = leafAt(t);
  for (const e of g.querySelectorAll('[data-k]')) {
    const k = e.dataset.k;
    if (k === 'omote' || k === 'ura') { e.setAttribute('transform', a.img); e.style.display = (k === 'ura') === a.gold ? '' : 'none'; }
    else { e.setAttribute('d', k === 'shade' ? a.face : a[k]); if (k === 'shade') e.setAttribute('opacity', a.shade); }
  }
}
