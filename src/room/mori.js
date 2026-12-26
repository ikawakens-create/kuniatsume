// 「もりの パンやさん」の けしき（wall_49）・ゆか（floor_28）・かべの 上の 葉・えだの はり・土の ふち・ホタル
import { P, N, HW, HH, H } from './geo.js';
const O = '#5a3722', f = v => Math.round(v * 10) / 10;
const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const pa = (d, fill, x = `stroke="${O}" stroke-width="1.500" stroke-linejoin="round"`) => `<path d="${d}" fill="${fill}" ${x}/>`;
// ふわふわの 葉の かたまり
export const puff=(cx,cy,rx,ry,n,amp=1.25)=>{let d='',p=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2-.3;p.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]);}
  d=`M${f(p[0][0])} ${f(p[0][1])}`;for(let i=0;i<n;i++){const q=p[(i+1)%n],a=(i+.5)/n*Math.PI*2-.3;d+=`Q${f(cx+Math.cos(a)*rx*amp)} ${f(cy+Math.sin(a)*ry*amp)} ${f(q[0])} ${f(q[1])}`;}return d+'z';};
// もりの おく。ひるは 木もれ日、よるは 月。どうぶつの 目は かべの 夜の うごき（mori）で 出す
function woods(nt,room){
  const c=nt?{a:'#22356b',b:'#2f5a78',c:'#3f7a78',f:'#2f5576',m:'#294768',n:'#22395a',g:'#2c5a5a',g2:'#244c50'}:{a:'#cfeecb',b:'#e9f7c9',c:'#fff6cf',f:'#c3dcae',m:'#a3c190',n:'#86a878',g:'#8fc278',g2:'#74ae67'};
  let s=`<linearGradient id="rMw${nt?1:0}" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset=".55" stop-color="${c.b}"/><stop offset="1" stop-color="${c.c}"/></linearGradient><rect width="480" height="165" fill="url(#rMw${nt?1:0})"/>`;
  const tr=(x,w,col,br)=>`<path d="M${x-w} 165Q${x-w*.62} 130 ${x-w*.6} 90V0H${x+w*.6}V90Q${x+w*.62} 130 ${x+w} 165z" fill="${col}"/>`+(br?`<path d="M${x} 52Q${x+18} 42 ${x+24} 20M${x} 70Q${x-16} 60 ${x-22} 44" fill="none" stroke="${col}" stroke-width="${w*.5}" stroke-linecap="round"/>`:'');
  s+=`<circle cx="${nt?62:150}" cy="${nt?46:78}" r="${nt?46:58}" fill="${nt?'#7fb0c8':'#fffbe2'}" opacity="${nt?.22:.75}"/>`;
  s+=[18,52,88,122,176,205,262,296,330,372,404,452].map((x,i)=>tr(x,7+i%3*1.500,c.f)).join('');
  s+=`<path d="M0 128Q40 116 80 126T160 124T240 122T320 126T400 120T480 126V165H0z" fill="${c.f}"/>`;
  s+=[36,104,196,284,352,430].map((x,i)=>tr(x,12+i%2*3,c.m,i%2)).join('');
  if(nt)s+=`<g transform="translate(62,44) ${room?'matrix(1.4286,.5,0,1,0,0)':''}"><circle r="12" fill="#fff3bf"/><circle cx="-3" cy="-3" r="2.200" fill="#f0dc98"/><circle cx="4" cy="3" r="1.600" fill="#f0dc98"/></g>`;
  s+=[240,4,476].map(x=>tr(x,19,c.n)).join('');
  s+=`<path d="${[14,44,72,102,132,166,198,230,262,292,322,356,388,420,450,476].map((x,i)=>puff(x,158,24,15+i%3*4,9,1.2)).join('')}" fill="${c.g}"/><path d="${[0,30,60,90,118,150,182,214,246,278,308,340,372,404,436,466].map((x,i)=>puff(x,166,22,12+i%2*4,9,1.2)).join('')}" fill="${c.g2}"/>`;
  if(!nt)s+=`<g fill="#fffbd8" opacity=".38"><path d="M96 0h26L70 165H22zM160 0h18L136 165h-34zM330 0h22L306 165h-36zM420 0h18L398 165h-28z"/></g>`;
  return s;}
export const moriScene = room => `<g class="rDay">${woods(false, room)}</g><g class="rNight">${woods(true, room)}</g>`;
// 草の ゆかと、きりかぶの こみち（240 = 6マス）
export function moriFloor(){
  const r=rnd(77);let s=`<rect width="240" height="240" fill="#a9d57c"/>`;
  for(let i=0;i<26;i++)s+=`<path d="${puff(r()*240,r()*240,14+r()*12,12+r()*10,8,1.2)}" fill="${i%2?'#b7de8a':'#9ccb70'}" opacity=".8"/>`;
  // みち（丸太の わぎり）。手前の 角から くまの 前へ、右の かまどと 左の きのこへ
  s+=`<path d="M236 236Q176 196 140 150T84 112" fill="none" stroke="#d9bd87" stroke-width="42" stroke-linecap="round"/><path d="M150 160Q170 120 146 92M120 148Q92 176 84 196" fill="none" stroke="#d9bd87" stroke-width="30" stroke-linecap="round"/><path d="M236 236Q176 196 140 150T84 112" fill="none" stroke="#e8d09c" stroke-width="32" stroke-linecap="round"/><path d="M150 160Q170 120 146 92M120 148Q92 176 84 196" fill="none" stroke="#e8d09c" stroke-width="21" stroke-linecap="round"/>`;
  s+=[[218,220,14],[191,203,12],[166,180,14],[143,153,13],[118,132,12],[92,114,14],[158,124,10],[110,163,10],[90,186,11]].map(([x,y,q])=>`<circle cx="${x+1}" cy="${y+1.500}" r="${q}" fill="#a8763f"/><circle cx="${x}" cy="${y}" r="${q}" fill="#dcae72" stroke="#8a5a33" stroke-width="1.300"/><circle cx="${x}" cy="${y}" r="${q*.68}" fill="none" stroke="#b98549" stroke-width="1.200"/><circle cx="${x}" cy="${y}" r="${q*.34}" fill="none" stroke="#b98549" stroke-width="1.200"/>`).join('');
  const fl=(x,y,c)=>`<g transform="translate(${x},${y})">${[0,72,144,216,288].map(a=>`<circle cx="0" cy="-3" r="2.300" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="1.700" fill="#ffd34d"/></g>`;
  s+=[[30,150],[60,226],[150,226],[226,170],[205,150],[226,96],[14,90],[128,206],[186,232]].map(([x,y],i)=>fl(x,y,['#fff','#ffd0dc','#fff'][i%3])).join('');
  return s;}
// かべの 上の 葉（よるの 絵は 夜の うごきで かさねる。部屋の 暗さが 外まで とどかない ため）
// 葉の ふさ。パンがまの 木の 絵から 切りぬいた 2しゅるい（items/wall_49_ha.webp、よこに 2つ。data/add_art.py の ha が 作る）
let haNo = 0;
const fusa = (x, y, w, n, turn = 0) => { const h = w * .72, id = 'rHa' + haNo++; return `<g transform="translate(${f(x)},${f(y)}) rotate(${turn}) scale(${n & 2 ? -1 : 1},1)"><clipPath id="${id}"><rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${f(w)}" height="${f(h)}"/></clipPath><g clip-path="url(#${id})"><image href="items/wall_49_ha.webp?v=1" x="${f(-w / 2 - n % 2 * w)}" y="${f(-h / 2)}" width="${f(w * 2)}" height="${f(h)}" preserveAspectRatio="none"/></g></g>`; };
export function leafEdge(night) {
  const A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H);
  const l = [[A, B], [B, C]].flatMap(([p, q], s) => Array.from({ length: 8 }, (_, i) => { const u = (i + .5) / 8; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, i + s * 8, s ? 14 : -14]; }));
  l.push([B[0], B[1] + 3, 17, 0]); // てっぺんの すきまを うめる
  return `<g${night ? ' filter="url(#rNk)"' : ''}>${l.map(([x, y, i, t]) => fusa(x, y + 2, 37 + i * 5 % 3 * 3, i, t)).join('')}</g>`;
}
export const branch = (x0, x1, y) => { const m = (x0 + x1) / 2; return `<path d="M${x0 - 2} ${y - 7}Q${x0 + 24} ${y - 11} ${m} ${y - 9.5}T${x1 + 2} ${y - 7}L${x1 + 2} ${y - 1}Q${m + 20} ${y + .6} ${m} ${y - 1.2}T${x0 - 2} ${y}z" fill="#7c5737" stroke="#4a2f1c" stroke-width=".8"/><path d="M${x0 + 8} ${y - 7.4}Q${m} ${y - 9.6} ${x1 - 12} ${y - 7}" fill="none" stroke="#a88055" stroke-width="1.6" stroke-linecap="round"/><path d="M${x0 + 14} ${y - 4.6}q20-2 38-.6M${m - 6} ${y - 3}q20 1.400 44-.8M${m + 14} ${y - 5.8}q12-1 22 .4M${x0 + 22} ${y - 2.200}h16" fill="none" stroke="#523621" stroke-width=".6" stroke-linecap="round"/>` + fusa(x0 - 2, y - 4, 24, 1) + fusa(x1 + 2, y - 4, 24, 2); };
// 草と 土の ふち（items/floor_28_tsuchi.webp。data/add_art.py の tsuchi が 作る）
export function soil(a, b, mat) {
  const L = N * 40, face = (o, y, x, k) => `<g transform="${mat(o, [HW / 40, y], [0, 1])}"><image href="items/floor_28_tsuchi.webp?v=1" x="${x}" width="${L}" height="18" preserveAspectRatio="none"${x ? ' transform="scale(-1,1)"' : ''}/>${k ? `<rect width="${L}" height="18" fill="#2a1438" opacity="${k}"/>` : ''}</g>`;
  return face(a, HH / 40, 0, 0) + face(b, -HH / 40, -L, .14);
}
// 左右の かべの はし：木の 皮
export const kawa = q => { const [[x0, y0], [x1, y1], [, y2], [, y3]] = q, w = x1 - x0, at = (u, v) => `${f(x0 + w * u)} ${f(y0 + (y1 - y0) * u + (y3 - y0 + (y2 - y1 - y3 + y0) * u) * v)}`;
  return [[.3, 0, .22, .3], [.62, .05, .7, .42], [.35, .36, .28, .7], [.7, .5, .58, .86], [.3, .76, .4, 1]].map(([a, b, c, d]) => `<path d="M${at(a, b)}Q${at((a + c) / 2 + .16, (b + d) / 2)} ${at(c, d)}" fill="none" stroke="#4a3222" stroke-width=".7" stroke-linecap="round" opacity=".7"/>`).join('') + `<path d="M${at(.16, .02)}Q${at(.1, .5)} ${at(.18, .98)}" fill="none" stroke="#c39a6c" stroke-width="1" opacity=".5"/>`; };
// よる：葉の ふちと、左の 木の えだに とまって ときどき まばたき する フクロウ（月は けしきの 絵の 中）
const fukuro = () => { const o = P(0, N, H), x = 33.5, st = 'stroke="#13213f" stroke-width=".7" stroke-linejoin="round"';
  return `<g transform="translate(${f(o[0] + x * HW / 40)},${f(o[1] + 38 - x * HH / 40)})"><path d="M18-2.400Q10 1.200-2 1Q-9 .8-15-1.500L-15.400-.7Q-9 2.600-2 3.400Q8 4.200 15 7z" fill="#22385f"/><path d="M17-2Q10 1.200-2 1Q-9 .8-15-1.500L-15.400-.7Q-9 2.600-2 3.400Q8 4.200 13 6.200" fill="none" ${st} stroke-linecap="round"/><path d="M-7 1.300Q-11 4-13.500 4.500M9 1Q12 .8 17-.5" fill="none" stroke="#13213f" stroke-width=".8" stroke-linecap="round"/><path d="M-15-1.200q-4-2.600-6.500 0q3 2.400 6.500 0zM-13.500 4.500q-3.500-.6-5 1.800q3.400 1.200 5-1.800zM-11.500-.3q-1.500-3.600-4.500-3.600q.6 3.200 4.500 3.600z" fill="#3f6a63" ${st}/><path d="M-3.4-.6v2.200M-1.800-.6v2.200M1.800-.6v2.200M3.400-.6v2.200" stroke="#c9a15a" stroke-width="1.100" stroke-linecap="round"/><path d="M-6.200-13.500Q-7.600-17.500-6.600-19Q-4-17.200 0-17.200Q4-17.200 6.600-19Q7.600-17.500 6.200-13.500Q8.200-6 5.200-1.500Q3 .8 0 .8Q-3 .8-5.200-1.500Q-8.200-6-6.200-13.500z" fill="#4d6289" ${st}/><path d="M0-9.500Q4.400-8 3.800-3.200Q2.600 0 0 0Q-2.600 0-3.800-3.200Q-4.400-8 0-9.500z" fill="#879bb8"/><path d="M-1.800-6.500q.8 1 1.600 0M.6-6.500q.8 1 1.600 0M-.8-4.300q.8 1 1.600 0M-2.400-2.600q.8 1 1.600 0M1-2.600q.8 1 1.600 0" fill="none" stroke="#4d6289" stroke-width=".6"/><path d="M-6.500-10.500Q-8.300-5-5-1.800Q-3.900-5.500-4.900-9zM6.500-10.500Q8.300-5 5-1.800Q3.900-5.500 4.900-9z" fill="#374a70" ${st}/><circle cx="-2.900" cy="-12.600" r="3.300" fill="#9fb1ca"/><circle cx="2.900" cy="-12.600" r="3.300" fill="#9fb1ca"/><g class="rMe"><circle cx="-2.900" cy="-12.600" r="2.300" fill="#ffd768"/><circle cx="2.900" cy="-12.600" r="2.300" fill="#ffd768"/><circle cx="-2.700" cy="-12.500" r="1.350" fill="#1b1f3a"/><circle cx="2.700" cy="-12.500" r="1.350" fill="#1b1f3a"/><circle cx="-3.200" cy="-13.100" r=".45" fill="#fff"/><circle cx="2.200" cy="-13.100" r=".45" fill="#fff"/></g><path d="M-1-11.300H1L0-9.200z" fill="#d99a3c" stroke="#13213f" stroke-width=".4"/></g>`; };
export function moriNight() {
  const e = [P(0, 0), P(N, 0), P(N, 0, -18), P(N, N, -18), P(0, N, -18), P(0, N)];
  return `<path d="M${e.map(p => p.join(' ')).join('L')}z" fill="#0d2a5c" opacity=".34"/>` + fukuro() + leafEdge(true);
}
// ホタル。5ひきずつ いっしょに うごかす（1ぴきずつ だと スマホで 重い）
export const hotaru = () => `<radialGradient id="rHo"><stop offset="0" stop-color="#f6ffb0"/><stop offset=".25" stop-color="#d8f56a" stop-opacity=".6"/><stop offset="1" stop-color="#b8e84a" stop-opacity="0"/></radialGradient><g clip-path="url(#rNr)">${[[[42, 158], [150, 176], [196, 338], [306, 250], [205, 352]], [[74, 330], [128, 146], [188, 262], [280, 318], [330, 196]], [[165, 350], [30, 236], [214, 300], [104, 152], [236, 330]]].map((l, n) => `<g class="rHt" style="animation-delay:${-n * 2.300}s">${l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.500" fill="url(#rHo)"/><circle cx="${x}" cy="${y}" r="1.400" fill="#fbffd0"/>`).join('')}</g>`).join('')}</g>`;
