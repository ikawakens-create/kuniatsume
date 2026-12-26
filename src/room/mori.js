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
export function leafEdge(night) {
  const A = P(0, N, H), B = P(0, 0, H), C = P(N, 0, H), c = night ? ['#35706a', '#3b7a6c', '#4d8f78', '#33253f'] : ['#5fae58', '#6db95c', '#8fd06b', O];
  const l = [[A, B], [B, C]].flatMap(([p, q]) => Array.from({ length: 9 }, (_, i) => { const u = (i + .5) / 9; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, i]; }));
  l.push([B[0], B[1] + 1, 2]); // てっぺんの すきまを うめる
  return l.map(([x, y, i]) => pa(puff(x, y + 3, 13.500, 9 + i % 3 * 2.500, 9), c[i % 2], `stroke="${c[3]}" stroke-width="1.500" stroke-linejoin="round"`)).join('') + l.map(([x, y, i]) => `<path d="${puff(x - 1, y, 9, 5 + i % 3, 8, 1.2)}" fill="${c[2]}"/>`).join('');
}
export const branch = (x0, x1, y) => pa(`M${x0 - 2} ${y - 7}Q${(x0 + x1) / 2} ${y - 13} ${x1 + 2} ${y - 7}L${x1 + 2} ${y - 1}Q${(x0 + x1) / 2} ${y - 1} ${x0 - 2} ${y}z`, '#a87346') + `<path d="M${x0 + 12} ${y - 6}Q${(x0 + x1) / 2} ${y - 10} ${x1 - 20} ${y - 6}" fill="none" stroke="#c99566" stroke-width="1.300" stroke-linecap="round"/>` + [[x0 - 1, 9], [x1 + 1, 9]].map(([x, r]) => ['rDay', 'rNight'].map((k, n) => `<g class="${k}">${pa(puff(x, y - 4, r, r * .7, 8), n ? '#6fbf74' : '#7fc563', `stroke="${O}" stroke-width="1.200"`)}</g>`).join('')).join('');
// 草と 土の ふち（どんぐり・ミミズ・小石）
export function soil(a, b, mat, shade) {
  const L = N * 40, face = (o, y, k) => { let d = `M0 0H${L}V7`; for (let i = 0; i < 20; i++) d += `q-3 ${3 + i % 3 * 2}-6 ${i % 2 ? 1 : 0}t-6 ${i % 2 ? -1 : 0}`; const c = h => shade(h, k);
    return `<g transform="${mat(o, [HW / 40, y], [0, 1])}"><rect width="${L}" height="18" fill="${c('#a8744a')}"/><path d="M0 12q30-3 60 0t60 0t60 0t60 0V18H0z" fill="${c('#8a5a38')}"/><path d="${d}z" fill="${c('#7fbf5c')}"/><path d="M95 14q5-4 9 0t9-1" fill="none" stroke="${c('#e2bd8c')}" stroke-width="1.800" stroke-linecap="round"/><circle cx="214" cy="14" r="2.600" fill="${c('#cbb9a4')}"/>${[40, 168].map(x => `<g transform="translate(${x},13.500) rotate(24)"><ellipse rx="4.500" ry="3" fill="${c('#e0a050')}"/><path d="M-5-3.200q-3 3.200 0 6.400l2.500-.4v-5.600z" fill="${c('#6b4329')}"/></g>`).join('')}</g>`; };
  return face(a, HH / 40, 1) + face(b, -HH / 40, .86);
}
// よる：葉の ふちと、もりの おくで ときどき まばたき する 目 [左から（まん中が 角）, 高さ, 大きさ]
const EYES = [[158, 107, .9], [112, 66, .75], [466, 112, .9]];
export function moriNight() {
  const eye = ([x, y, k], n) => { const L = x < 240, o = L ? P(0, N, H) : P(0, 0, H); return `<g transform="matrix(${HW / 40},${(L ? -1 : 1) * HH / 40},0,1,${o[0]},${o[1]}) translate(${L ? x : x - 240},${y}) scale(${k})"><g class="rMe" style="animation-delay:${-n * 1.700}s" fill="#ffe27a"><ellipse cx="-5" rx="3.800" ry="4"/><ellipse cx="5" rx="3.800" ry="4"/><g fill="#22395a"><ellipse cx="-4.600" rx="1.600" ry="2.500"/><ellipse cx="5.400" rx="1.600" ry="2.500"/></g></g></g>`; };
  const e = [P(0, 0), P(N, 0), P(N, 0, -18), P(N, N, -18), P(0, N, -18), P(0, N)];
  return `<path d="M${e.map(p => p.join(' ')).join('L')}z" fill="#0d2a5c" opacity=".34"/>` + EYES.map(eye).join('') + leafEdge(true);
}
// ホタル。5ひきずつ いっしょに うごかす（1ぴきずつ だと スマホで 重い）
export const hotaru = () => `<radialGradient id="rHo"><stop offset="0" stop-color="#f6ffb0"/><stop offset=".25" stop-color="#d8f56a" stop-opacity=".6"/><stop offset="1" stop-color="#b8e84a" stop-opacity="0"/></radialGradient><g clip-path="url(#rNr)">${[[[42, 158], [150, 176], [196, 338], [306, 250], [205, 352]], [[74, 330], [128, 146], [188, 262], [280, 318], [330, 196]], [[165, 350], [30, 236], [214, 300], [104, 152], [236, 330]]].map((l, n) => `<g class="rHt" style="animation-delay:${-n * 2.300}s">${l.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.500" fill="url(#rHo)"/><circle cx="${x}" cy="${y}" r="1.400" fill="#fbffd0"/>`).join('')}</g>`).join('')}</g>`;
