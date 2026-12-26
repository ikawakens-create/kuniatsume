// 「サバンナの サファリ」の 仮の絵：けしき（wall_50）・ゆか（floor_29）・草と 土の ふち・アカシアの はり・景品（KARI）
// 本物の絵（items/）が 入ると、けしき・ゆか・KARI の 絵は つかわれなく なる。ぜんぶ そろったら その 部分は 消して よい（ふち・草・はり・鼻の 水は のこす）
import { P, HW, HH, H, N } from './geo.js';
import { puff } from './mori.js';
const O = '#5a3722', f = v => Math.round(v * 10) / 10;
const st = (w = 1.5, c = O) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const pa = (d, fill, x = st()) => `<path d="${d}" fill="${fill}" ${x}/>`;
const el = (x, y, rx, ry, fill, s = st()) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${s}/>`;
const g = (x, y, s, k = 1, r = 0) => `<g transform="translate(${f(x)},${f(y)}) rotate(${f(r)}) scale(${k})">${s}</g>`;
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const glow = (x, y, r, c = 'rGl') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${c})" style="mix-blend-mode:screen"/>`;
const shadow = (rx, ry = rx * .48, x = 3, y = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${f(ry)}" fill="url(#rSh)"/>`;
// ゆかの 上の 点（u = 右てまえ、v = 左てまえ、h = 高さ）と、そこに 立つ 箱
const fan = (u, v, h = 0) => [(u - v) * HW, (u + v) * HH - h];
const poly = (ps, fill, x = st(1.4)) => pa('M' + ps.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'z', fill, x);
const box = (u0, u1, v0, v1, h0, h1, [top, l, r]) => poly([fan(u0, v1, h0), fan(u1, v1, h0), fan(u1, v1, h1), fan(u0, v1, h1)], l) + poly([fan(u1, v0, h0), fan(u1, v1, h0), fan(u1, v1, h1), fan(u1, v0, h1)], r) + poly([fan(u0, v0, h1), fan(u1, v0, h1), fan(u1, v1, h1), fan(u0, v1, h1)], top);
const eye = (x, y, k = 1) => el(x, y, 2.2 * k, 2.9 * k, '#3a2116', '') + el(x - .6 * k, y - k, .8 * k, k, '#fff', '');
const cheek = (x, y, k = 1) => el(x, y, 3.4 * k, 2.2 * k, '#f2907a', 'opacity=".75"');
const cry = (x, y, k, r = 0) => g(x, y, `<path d="M-6 2L-7-12L0-24L7-12L6 2z" fill="#9fe3f6" ${st(1.3, '#4a8fb0')}/><path d="M-7-12L-1-10L0-24zM-1-10L-1 2H-6L-7-12z" fill="#e6fbff" opacity=".85"/>`, k, r);
const GND = `matrix(${HW / 40},${HH / 40},${-HW / 40},${HH / 40},0,0)`;
const tuft = (x, y, k = 1, c = '#c9a03f') => g(x, y, `<path d="M-7 2q0-9-5-12q8 0 8 9q0-13 3-18q4 7 2 18q2-10 8-11q-4 5-4 14z" fill="${c}" ${st(.9, '#8a6426')}/>`, k);

// 鼻から とびだす 水（さわった ときだけ、部屋と べつの まい #rAir に 描く。部屋を 描き直さないので 軽い）。x, y = 鼻の 先、k = 大きさ。HANA = 鼻の 先の 場所 [左から, 上から]（みずべの 絵を 1と して）。本物の絵が 来たら 合わせる
export const HANA = [.295, .02];
export const mizuSvg = (x, y, k = 1) => `<g class="rMizu" fill="none" stroke-linecap="round">${[-3, -2, -1, 0, 1, 2, 3].map((i, n) => {
  const a = i * 7.5 * k, up = (46 - Math.abs(i) * 5) * k, d = `M${f(x)} ${f(y)}C${f(x + a * .4)} ${f(y - up)} ${f(x + a * 1.1)} ${f(y - up)} ${f(x + a * 1.7)} ${f(y + (8 + Math.abs(i) * 5) * k)}`;
  return ['#5cc3e6', 4.6, '#eafaff', 2.4].map((c, j, l) => j % 2 ? '' : `<path pathLength="1" style="animation-delay:${(n * 3 % 7) * .045}s" d="${d}" stroke="${c}" stroke-width="${f(l[j + 1] * k)}"/>`).join('');
}).join('')}</g>`;
// ゾウ（左むき）。up = はなを あげる
function eleph(k,up,c=['#a9b4c4','#8f9bb0','#f2b8b4']){
  let s=pa('M12-8V0H22V-14zM-12-8V0H-2V-14z',c[1]);
  s+=pa('M-22-20Q-22-46 4-46Q32-46 32-20L30 2H19V-9Q8-6 0-9V4H-13V-9Q-22-12-22-20z',c[0]);
  s+=`<path d="M31-30Q38-24 35-14" fill="none" ${st(1.6)}/><path d="M34-15q-3 5 1 7q3-3 1-7z" fill="#5a3722"/><path d="M-11 3v-2.500M-7 3.500v-2.500M-3 3v-2.500M21 1v-2.500M25 1v-2.500" ${st(1.1,'#6a7488')}/>`;
  const tr=up?'M-37-38Q-52-34-53-52Q-53-62-46-64L-43-57Q-47-55-45-49Q-42-43-32-48z':'M-37-38Q-48-30-46-14Q-45-7-38-8L-38-14Q-41-16-39-22Q-37-28-28-30z';
  s+=pa(tr,c[0])+pa('M-40-48Q-38-64-20-64Q-2-63-3-44Q-4-28-20-28Q-38-29-40-48z',c[0]);
  s+=pa('M-14-60Q4-70 12-54Q16-36 2-27Q-10-28-13-40z',c[1])+`<path d="M-9-56Q3-62 7-52Q9-39 1-33Q-6-36-8-44z" fill="${c[2]}"/>`;
  s+=eye(-29,-47,1.05)+cheek(-24,-40);
  if(k>.8)s+=pa('M-31-35Q-38-30-43-34Q-40-26-29-30z','#fffaf0',st(1.2));
  return `<g transform="scale(${k})">${s}</g>`;}
// すいしょうの みずべと ゾウの親子（3x2）。[絵, よるに 光る ところ]
function water() {
  let s = `<g transform="${GND}"><path d="${puff(0, 0, 60, 41, 11, 1.07)}" fill="#e3bf7c" ${st(1.6, '#a9803f')}/><path d="${puff(0, 0, 54, 35, 10, 1.06)}" fill="#6cc9e6" ${st(1.4, '#3d8aa8')}/><path d="${puff(3, 2, 40, 24, 9, 1.05)}" fill="#a5e6f2" opacity=".6"/></g>`;
  s += [[-30, 6, 11], [6, 22, 14], [36, 10, 9]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r * .32)}" fill="none" stroke="#fff" stroke-width="1.3" opacity=".75"/>`).join('');
  const C = [[-74, -4, .85, -14], [-64, -10, 1.1, -4], [78, 8, .95, 10], [69, 15, .75, -6], [-30, 37, .6, -8], [-20, 41, .8, 8]];
  s += C.slice(0, 2).map(a => cry(...a)).join('') + '<ellipse cx="-4" cy="-8" rx="38" ry="9" fill="#2f7fa6" opacity=".35"/>' + g(-6, -11, eleph(1.14, 1));
  s += '<ellipse cx="46" cy="1" rx="19" ry="5" fill="#2a1438" opacity=".2"/>' + g(46, 0, eleph(.6, 0)) + C.slice(2).map(a => cry(...a)).join('') + tuft(-44, 29, .7) + tuft(56, 26, .7);
  return [s, '<ellipse cx="2" cy="17" rx="17" ry="7" fill="#fff6cf" opacity=".95"/><path d="M-12 26h28M-6 31h17" stroke="#fff6cf" stroke-width="1.6" opacity=".7" stroke-linecap="round"/>' + C.map(a => cry(...a)).join('')];
}
// キリン
function giraffe(){
  const Y='#f7c868',B='#b06a35';let s=shadow(28);
  s+=pa('M-13-36L-14 0H-7L-5-34zM14-36L15-3H21L22-40z','#e5b153');
  s+=pa('M-18-46Q-20-64-24-92L-9-98Q-4-72 6-62Q24-62 26-46L24 0H16L14-30Q4-26-4-30L-3 4H-11L-13-32Q-17-38-18-46z',Y);
  s+=`<path d="M27-52Q34-44 31-32" ${st(1.6)} fill="none"/><path d="M31-33q-4 6 0 9q4-4 0-9z" fill="${B}"/>`;
  s+=[[-14,-82,4,5],[-9,-70,4.5,4],[-13,-58,4,5],[-3,-55,5,4.500],[8,-52,5.500,5],[19,-50,4.500,5],[-8,-43,5,4.500],[3,-39,5,4],[14,-39,5,4],[20,-28,2.500,4],[-8,-24,2.500,4.500]].map(([x,y,a,b])=>`<path d="${puff(x,y,a,b,5,1.15)}" fill="${B}"/>`).join('');
  s+=pa('M-8-97Q0-84 7-64L12-63Q6-86-3-100z','#a65f30',st(1));
  s+=`<path d="M-21-116L-23-127M-11-117L-9-128" ${st(2.6)}/>`+el(-23,-128,2.800,2.800,B,st(1))+el(-9,-129,2.800,2.800,B,st(1));
  s+=pa('M-8-110Q4-119 7-111Q4-104-7-104z',Y,st(1.3));
  s+=pa('M-28-106Q-29-119-16-119Q-4-118-5-104Q-7-93-16-91Q-20-84-31-85Q-40-87-39-95Q-37-102-28-106z',Y)+pa('M-28-100Q-39-103-40-94Q-39-85-30-85Q-20-85-20-92Q-21-99-28-100z','#fdebc4',st(1));
  s+=el(-34,-94,1.200,1.500,'#7a4a2a','')+`<path d="M-36-89q5 3 10 0" fill="none" ${st(1.2)}/>`+eye(-19,-108)+cheek(-13,-100);
  return [s];}
// ライオン
function lion(){
  const Y='#f3bd63',M='#b9632c';let s=shadow(34,18,4,0);
  s+=`<path d="M24-6Q42-4 38-20" fill="none" ${st(5.500)}/><path d="M24-6Q42-4 38-20" fill="none" ${st(3,Y)}/>`+el(38,-23,4.500,5.500,M);
  s+=pa('M-10-4Q-10-38 8-38Q28-34 28-8Q28 2 16 3H-6z',Y)+el(18,0,10,5.500,Y);
  s+=pa('M-18-26L-19 1Q-14 6-8 2L-6-20zM-4-24L-4 3Q2 8 8 3L6-24z',Y)+`<path d="M-15 3v-3M-11.500 3.500v-3M0 5.500v-3M4 5.500v-3" ${st(1.1)}/>`;
  s+=pa(puff(-7,-46,27,26,13,1.18),M,st(1.700))+`<path d="${puff(-7,-46,22,21,11,1.12)}" fill="#cf7a3a"/>`;
  s+=el(-24,-62,5.500,5.500,Y)+el(9,-62,5.500,5.500,Y);
  s+=pa('M-25-46Q-25-64-8-64T9-46Q8-31-8-30T-25-46z',Y)+el(-10,-37.500,9,6.500,'#fdebc4','')+pa('M-14-44H-6L-10-39z','#7a3a22',st(1))+`<path d="M-10-39V-36M-15-36Q-12-32-10-36Q-7-32-4-36" fill="none" ${st(1.3)}/>`+eye(-18,-49)+eye(0,-49)+cheek(-21,-41)+cheek(3,-41);
  return [s];}
// カンムリヅル
function crane(){
  let s=shadow(17)+`<path d="M-3-26V0M5-26V-2M-3 0h-6M-3 0l-4 3M5-2h-6M5-2l-3 3" ${st(2.200,'#4d4a55')}/>`;
  s+=pa('M-12-40Q-10-52 6-48Q24-42 30-26Q20-24 14-25Q0-20-8-28Q-13-33-12-40z','#8f9bb0')+pa('M0-42Q18-42 28-26Q14-22 5-28Q-2-34 0-42z','#fffaf0',st(1.2))+pa('M14-32Q24-32 31-24Q22-20 15-24z','#8e3b2e',st(1.1))+`<path d="M8-32q8 0 12 5" ${st(1.4,'#e8b43c')} fill="none"/>`;
  s+=pa('M-12-36Q-22-52-16-66L-8-64Q-10-52 0-46z','#c3ccda');
  s+=[-60,-42,-25,-8,10,28,46].map(a=>{const r=(a-10)*Math.PI/180;return`<path d="M-11-74L${f(-9+Math.sin(r)*18)} ${f(-76-Math.cos(r)*18)}" ${st(2.200,'#e8a92c')}/>`+el(-9+Math.sin(r)*18,-76-Math.cos(r)*18,1.700,1.700,'#ffd95e',st(.7,'#a9741a'));}).join('');
  s+=el(-13,-69,8.500,7.500,'#3b3a48')+el(-11,-67.500,5,4.300,'#fffaf0','')+pa('M-20-71L-32-66L-20-65z','#5d5a66',st(1.1))+eye(-15,-70,.8)+el(-15.500,-59.500,2.300,3.300,'#e0433e',st(.9));
  return [s];}
// 口を あけた カバ
function hippo(){
  const C='#a690b0',D='#8b7598',L='#f0b9bd';let s=shadow(36,18,3,0);
  s+=pa('M16-6V3H26V-8z',D)+pa('M-14-22Q-10-38 10-37Q34-34 33-14L31 3H20V-3H2V5H-10z',C);
  s+=`<path d="M33-22q5 1 5 7" fill="none" ${st(2)}/>`;
  s+=el(-19,-46,4.500,5,C)+el(0,-47,4.500,5,C)+el(-19,-45.500,2,2.500,L,'')+el(0,-46.500,2,2.500,L,'');
  // 口を あける
  s+=pa('M-34-14Q-36 0-20 1Q-4 2-3-12z',C)+pa('M-32-17Q-32-5-20-4.500Q-7-4-6-16z','#c9566b',st(1))+el(-19,-8,8,3,'#f08c98','');
  s+=`<path d="M-29-12v-5M-10-11v-5" ${st(3.600,'#5a3722')}/><path d="M-29-12v-5M-10-11v-5" ${st(2.200,'#fffaf0')}/>`;
  s+=pa('M-37-21Q-38-32-27-34Q-25-44-10-44Q4-43 3-28Q2-17-6-15Q-20-12-32-15Q-37-17-37-21z',C)+el(-31,-26,1.500,2,D,'')+el(-23,-28,1.500,2,D,'')+eye(-18,-37,.95)+eye(-3,-37,.95)+cheek(1,-28)+`<path d="M-26-15v3M-12-15v3" ${st(3,'#fffaf0')}/>`;
  s+=`<path d="M12-28q6-2 10 2" fill="none" stroke="#c7b4cf" stroke-width="3" stroke-linecap="round"/>`;
  return [s];}
// つみかさなった いわと にじいろトカゲ。トカゲが 主役（上の 平らな いわで ひなたぼっこ）
function rocks() {
  const A = '#d2a27a', D = '#a97650', L = '#ecc79e', rock = (d, dark, light) => pa(d, A, st(1.7)) + `<path d="${dark}" fill="${D}" opacity=".55"/><path d="${light}" fill="none" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`;
  let s = shadow(33, 16) + rock('M-30-3Q-32-24-18-29Q2-34 20-27Q32-18 28-2Q16 8 0 8T-30-3z', 'M28-2Q16 8 0 8Q-8 8-16 5Q12 4 22-24Q31-16 28-2z', 'M-22-18Q-14-25-4-25') +
    rock('M-17-30Q-24-44-12-50Q4-55 17-48Q24-38 16-30Q0-25-17-30z', 'M16-30Q6-27-4-27Q10-32 14-49Q25-40 16-30z', 'M-12-43Q-6-47 1-47') + rock('M-34-54Q-34-65-20-67Q8-71 32-64Q38-57 30-51Q0-44-34-54z', 'M30-51Q0-44-34-54Q4-52 34-61Q36-56 30-51z', 'M-24-61Q-10-65 6-64');
  // しっぽから 頭へ：あか・きいろ・みどり・みずいろ・あお
  const seg = [['M34-60Q38-71 28-76Q20-78 19-71', 4.6, '#f0574a'], ['M19-71Q18-65 11-66', 6.6, '#ff9a3c'], ['M12-66Q5-67 1-69', 8.8, '#ffd34d'], ['M2-69Q-4-71-8-70', 9.6, '#5cc06a'], ['M-7-70Q-12-69-16-71', 9, '#45b8e8']];
  s += `<path d="M12-65l5 7M8-68l7-6M-9-66l-5 8M-6-73l3-7" ${st(4.4)}/><path d="M12-65l5 7M8-68l7-6" ${st(2.4, '#ff9a3c')}/><path d="M-9-66l-5 8M-6-73l3-7" ${st(2.4, '#45b8e8')}/>`;
  s += seg.map(([d, w]) => `<path d="${d}" fill="none" ${st(w + 2.6)}/>`).join('') + seg.map(([d, w, c]) => `<path d="${d}" fill="none" ${st(w, c)}/>`).join('');
  s += pa('M-14-78Q-16-87-26-87Q-37-86-38-76Q-37-68-26-67Q-15-67-14-78z', '#4f8fe8') + eye(-32, -78, 1.1) + eye(-21, -78, 1.1) + cheek(-35, -72, .7) + cheek(-18, -72, .7) + `<path d="M-30-72q3 3 6 0" fill="none" ${st(1.2)}/>`;
  return [s + tuft(-28, 6, .7) + tuft(27, 6, .6)];
}
// ミーアキャットの かぞく
function meer(){
  const one=(x,y,k,lk)=>g(x,y,pa('M-8 0Q-11-22-6-31H6Q11-22 8 0Q0 3-8 0z','#e2b57c')+`<path d="M-4-2Q-6-16-3-26H3Q6-16 4-2z" fill="#fae6c6"/>`+`<path d="M8-2Q15-1 17-8" fill="none" ${st(3)}/><path d="M8-2Q15-1 17-8" fill="none" ${st(1.600,'#c99459')}/>`+el(-4.500,1,4,2.300,'#e2b57c',st(1.1))+el(4.500,1,4,2.300,'#e2b57c',st(1.1))+`<path d="M-7-24Q-6-16-1-16M7-24Q6-16 1-16" fill="none" ${st(3.800)}/><path d="M-7-24Q-6-16-1-16M7-24Q6-16 1-16" fill="none" ${st(2.200,'#d3a067')}/>`+el(-8.500,-42,2.800,2.800,'#7a5236',st(1))+el(8.500,-42,2.800,2.800,'#7a5236',st(1))+pa('M-10-39Q-10-50 0-50T10-39Q8-30 0-29T-10-39z','#e9c08a')+`<g transform="translate(${lk},0)">`+el(-4.200,-40,3.200,3.800,'#6b4630','')+el(4.200,-40,3.200,3.800,'#6b4630','')+eye(-3.900,-40,.75)+eye(4.200,-40,.75)+pa('M-3-35Q0-37 3-35Q2-31 0-31T-3-35z','#fdf1da',st(.8))+el(0,-35,1.500,1.200,'#3a2116','')+`</g>`,k);
  return [shadow(27,13,1,2)+pa('M-28 4Q-22-6 0-6T27 3Q14 11 0 11T-28 4z','#dba567',st(1.300,'#a9743c'))+one(11,-4,.92,1.5)+one(-12,0,1.05,-1.5)+one(4,7,.72,-1)];}
// しまもようの サファリカー（2x1）。ここでは 左てまえ むきに 描き、KARI で 左右を 反対に する
function car(){
  const G=['#e9dcae','#c9b277','#b39a5e'],Z=['#fffaf0','#e8dcc4','#d3c5a8'],gl=['#cdeaf2','#a9d3e0','#8fbfd0'];
  const wheel=(u,v)=>{const[x,y]=fan(u,v,0);return g(x,y-7,`<ellipse rx="7" ry="10.500" transform="rotate(-8)" fill="#4a3a35" ${st(1.4)}/><ellipse rx="3.400" ry="5.600" transform="rotate(-8)" fill="#e8dcc4" ${st(1)}/>`);};
  let s=`<g transform="${GND}"><rect x="-16" y="-40" width="40" height="78" rx="8" fill="#2a1438" opacity=".25"/></g>`;
  s+=box(-.4,.4,-.95,.95,9,24,G);
  // うしろの せき・まど
  s+=box(-.38,.38,-.9,.28,24,30,Z);
  // せもたれ
  for(const v of[-.6,-.1])s+=box(-.3,.3,v-.06,v+.06,30,40,['#c9744a','#b3603a','#9d5030']);
  const post=(u,v)=>{const[a,b]=[fan(u,v,24),fan(u,v,56)];return`<path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" ${st(4)}/><path d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}" ${st(1.800,'#e9dcae')}/>`;};
  s+=post(-.36,-.86)+post(.36,-.86)+post(-.36,.3)+post(.36,.3);
  s+=poly([fan(-.34,.32,26),fan(.34,.32,26),fan(.34,.32,42),fan(-.34,.32,42)],'#d6f1f8',st(1.300)).replace('/>',' fill-opacity=".8"/>');
  // やね（しまうま もよう）
  s+=box(-.46,.46,-1,.44,56,61,Z);let zb='';for(let i=0;i<6;i++){const v=-.86+i*.23,a=fan(-.4,v,61),b=fan(-.05,v+.07,61),c=fan(.05,v-.03,61),d=fan(.4,v+.05,61);zb+=`<path d="M${a.map(f)}L${b.map(f)}M${c.map(f)}L${d.map(f)}" ${st(2.800,'#4a3a35')}/>`;}s+=zb;
  // かお
  const face=(u,h)=>fan(u,.95,h),L1=face(-.26,17),L2=face(.26,17);
  s+=[L1,L2].map(([x,y])=>el(x,y,4,4.600,'#fff6d8',st(1.3))).join('');{const a=face(-.12,19),b=face(.12,19),c=face(.12,13),d=face(-.12,13);s+=poly([a,b,c,d],'#6b5a4a',st(1));}
  s+=box(-.44,.44,.95,1.04,8,12,['#8a7a66','#74654f','#5f523f']);
  // まるい はこ・よびタイヤ
  s+=wheel(.42,-.55)+wheel(.42,.62);{const[x,y]=fan(-.36,.98,0);s+=`<ellipse cx="${f(x+1)}" cy="${f(y-5)}" rx="4.500" ry="6" fill="#4a3a35" ${st(1.2)}/>`;}
  return [s,[L1,L2].map(([x,y])=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="4" ry="4.600" fill="#fff6c8"/>`+glow(x+2,y+2,15)).join('')];}
// ビーズの つりランプ（天井。いちばん 上が 0）
function lamp(){
  const col=['#e0433e','#fffaf0','#3f7fd0','#ffb23c','#4fae6a'];let s='';
  const ring=(y,rx,ry,n,off)=>{let a='',b='';for(let i=0;i<n;i++){const q=i/n*Math.PI*2,x=Math.cos(q)*rx,yy=y+Math.sin(q)*ry,c=el(x,yy,3.300,3.300,col[(i+off)%5],st(.9));if(Math.sin(q)<0)a+=c;else b+=c;}return[a,b];};
  const R=[ring(14,14,5,15,0),ring(24,24,8.500,25,1),ring(35,33,12,35,2)];
  s+=`<path d="M0-8V8M0 6L-14 14M0 6L14 14M-14 14L-24 24M14 14L24 24M-24 24L-33 35M24 24L33 35" ${st(1.400)}/>`+R.map(r=>r[0]).join('')+el(0,30,8.500,9.500,'#fff0c0',st(1.2))+R.map(r=>r[1]).join('');
  s+=[-24,-12,0,12,24].map((x,i)=>{const y=35+Math.sqrt(1-(x/33)**2)*12+3;return`<path d="M${x} ${f(y)}v9" ${st(1.200)}/>`+pa(`M${x-3.500} ${f(y+16)}L${x} ${f(y+7)}L${x+3.500} ${f(y+16)}z`,'#e6e9ee',st(.9));}).join('');
  return [s,`<ellipse cx="0" cy="30" rx="7.500" ry="8.500" fill="#fff6cf"/>`+R[2][1]+R[1][1]];}
// 景品の 仮の絵。形の 名前（data/assets_catalog.py の SHAPES）→ { s = 絵, hikari = よるも 明るい ところ, bx = はんい }。大きさは 動物どうしの せの高さに あわせる
const kari = ([s, hikari = ''], k, bx, flip) => { const w = x => x && `<g transform="scale(${flip ? -k : k},${k})">${x}</g>`; return { s: w(s), hikari: w(hikari), bx }; };
export const KARI = {
  mizube: kari(water(), 1, [-84, -92, 88, 46]), safaricar: kari(car(), .94, [-44, -72, 44, 28], true), beadlamp: kari(lamp(), .8, [-29, -6, 29, 54]),
  lion: kari(lion(), .68, [-24, -52, 31, 9]), kirin: kari(giraffe(), 1, [-41, -133, 35, 14]), tsuru: kari(crane(), .78, [-26, -75, 25, 8]), kaba: kari(hippo(), .92, [-36, -49, 38, 17]),
  iwa: kari(rocks(), .92, [-37, -81, 36, 15]), meerkat: kari(meer(), .68, [-22, -38, 21, 11]),
};
// ---- かべ（480x165）----
function acacia(x,y,k,c){return `<g transform="translate(${x},${y}) scale(${k})" fill="${c}"><path d="M-2 0Q-1-18-3-26L-18-40l3-1L-1-30L1-42h2.500L4-29L20-42l2 1.500L6-24Q4-14 5 0z"/><path d="${puff(-14,-42,17,5,8,1.2)}"/><path d="${puff(14,-45,20,6,8,1.2)}"/><path d="${puff(1,-52,20,6,8,1.2)}"/></g>`;}
function savanna(nt, room){
  const c=nt?['#101d4f','#2b3b7c','#5b4d86','#3a4a86','#2c3a6c','#3b3f62','#e9f0ff','#4a5c98']:['#8fd0e6','#ffe3a6','#ffbe7a','#9db3cf','#c99a62','#dfb35c','#ffffff','#7f97bb'];
  let s=`<linearGradient id="rSa${nt?1:0}" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset=".85" stop-color="${c[2]}"/></linearGradient><rect width="480" height="165" fill="url(#rSa${nt?1:0})"/>`;
  if(nt){const r=rnd(9);for(let i=0;i<90;i++){const x=r()*480;s+=`<circle cx="${f(x)}" cy="${f(r()*100)}" r="${f(.5+r()*.9)}" fill="#fff" opacity="${f(.4+r()*.6)}"/>`;}s+=`<path d="M200-10Q300 40 480 60V20Q340 10 260-10z" fill="#b9c4ff" opacity=".14"/><g transform="translate(392,44)${room?' matrix(1.4286,-.5,0,1,0,0)':''}"><circle r="30" fill="#fff6cf" opacity=".18"/><circle r="17" fill="#fff3c4"/><circle cx="-5" cy="-4" r="3" fill="#ecdca0"/><circle cx="5" cy="5" r="2.300" fill="#ecdca0"/></g>`;}
  else{s+=`<g transform="translate(372,62)${room?' matrix(1.4286,-.5,0,1,0,0)':''}"><circle r="36" fill="#fff3c0" opacity=".5"/><circle r="22" fill="#fff6d2"/></g><g fill="#fff" opacity=".8"><path d="${puff(196,34,24,7,8,1.25)}"/><path d="${puff(300,28,26,7,8,1.25)}"/><path d="${puff(20,40,20,6,8,1.25)}"/></g><path d="M112 34q5-6 9 0q5-6 9 0M94 22q4-5 7 0q4-5 7 0" fill="none" stroke="#6b4a3a" stroke-width="1.800" stroke-linecap="round"/>`;}
  // キリマンジャロ
  s+=`<path d="M-40 128Q30 104 62 64Q70 52 84 51Q98 55 110 51Q124 52 132 64Q166 106 236 128z" fill="${c[3]}"/><path d="M110 51Q124 52 132 64Q166 106 236 128H120Q112 90 110 51z" fill="${c[7]}" opacity=".55"/><path d="M62 64Q70 52 84 51Q98 55 110 51Q124 52 132 64L142 77L132 74L126 84L117 72L108 86L98 73L88 84L80 72L70 82L64 73L52 76z" fill="${c[6]}"/><path d="M110 51Q124 52 132 64L142 77L132 74L126 84L117 72L112 79z" fill="${nt?'#b9c6ef':'#dbe7f4'}"/>`;
  s+=`<path d="M0 128Q70 116 150 124T300 118T480 126V165H0z" fill="${c[4]}"/><path d="M0 140Q90 130 190 138T360 133T480 141V165H0z" fill="${c[5]}"/>`;
  const a=nt?'#1d2850':'#8a6a3c';s+=acacia(212,136,.95,a)+acacia(300,132,.8,a)+acacia(446,140,1.150,a)+acacia(24,136,.7,a);
  // とおくの シマウマ・ヌーの かげ
  s+=[[262,132],[274,134],[346,133]].map(([x,y])=>`<path d="M${x} ${y}v-5q0-3 4-3h6l3-4l3 2l-2 3v7h-1.500v-4h-7v4z" fill="${a}"/>`).join('');
  return s;}
export const savannaScene = room => `<g class="rDay">${savanna(false, room)}</g><g class="rNight">${savanna(true, room)}</g>`;
// ---- ゆか（240 = 6マス）。小道と あしあと ----
export function savannaFloor(){
  const r=rnd(31);let s=`<rect width="240" height="240" fill="#e8c26e"/>`;
  for(let i=0;i<30;i++)s+=`<path d="${puff(r()*240,r()*240,14+r()*14,10+r()*10,8,1.2)}" fill="${['#f0cf83','#dfb45c','#d3bd62'][i%3]}" opacity=".7"/>`;
  s+=`<path d="M246 232Q206 214 186 176M-6 206Q44 214 70 176Q84 150 60 120" fill="none" stroke="#cf8d52" stroke-width="30" stroke-linecap="round" opacity=".55"/><path d="M246 232Q206 214 186 176M-6 206Q44 214 70 176Q84 150 60 120" fill="none" stroke="#dda066" stroke-width="21" stroke-linecap="round" opacity=".7"/>`;
  const paw=(x,y,a)=>`<g transform="translate(${x},${y}) rotate(${a}) scale(1.050)" fill="#a9683a" opacity=".75"><ellipse cy="3" rx="5" ry="4"/><circle cx="-5.500" cy="-2.500" r="2"/><circle cx="-2" cy="-5" r="2"/><circle cx="2" cy="-5" r="2"/><circle cx="5.500" cy="-2.500" r="2"/></g>`;
  s+=paw(222,216,-60)+paw(204,206,-50)+paw(196,188,-30);
  const gr=(x,y,k)=>`<path transform="translate(${x},${y}) scale(${k})" d="M-6 3L-9-4M-2 3L-2-6M2 3L4-6M5 3L9-3" stroke="#a98a30" stroke-width="2" stroke-linecap="round"/>`;
  s+=[[20,30],[222,60],[228,130],[150,226],[100,222],[30,232],[14,120],[206,24]].map(([x,y],i)=>gr(x,y,1+i%3*.15)).join('');
  return s;}
// 草と 赤い土の ふち
export function savannaEdge(a, b, mat, shade) {
  const L = N * 40, face = (o, y, k) => { let d = `M0 0H${L}V6`; for (let i = 0; i < 20; i++) d += `q-3 ${2 + i % 3 * 1.5}-6 ${i % 2 ? 1 : 0}t-6 ${i % 2 ? -1 : 0}`;
    return `<g transform="${mat(o, [HW / 40, y], [0, 1])}"><rect width="${L}" height="18" fill="${shade('#cf7d45', k)}"/><path d="M0 11q30-3 60 0t60 0t60 0t60 0V18H0z" fill="${shade('#a95c34', k)}"/><path d="${d}z" fill="${shade('#dcb254', k)}"/>${[[40, 13], [110, 14], [180, 12]].map(([x, q]) => `<ellipse cx="${x}" cy="${q}" rx="5" ry="2.6" fill="${shade('#e8b48a', k)}"/>`).join('')}</g>`; };
  return face(a, HH / 40, 1) + face(b, -HH / 40, .86);
}
// かべの 下の 草
const grass = c => Array.from({ length: 13 }, (_, i) => [P(0, .25 + i * .46), P(.25 + i * .46, 0)].map(([x, y], k) => tuft(x, y + 2, .62 + (i + k) % 3 * .1, c[(i + k) % 2])).join('')).join('');
export const savannaGrass = () => `<g class="rDay">${grass(['#c99c3c', '#d9b04c'])}</g><g class="rNight">${grass(['#77693f', '#857448'])}</g>`;
// アカシアの えだの はり
export const acaciaBeam = (a, b, y) => { const m = (a + b) / 2; return pa(`M${a - 2} ${y - 5}Q${a + 26} ${y - 10} ${m} ${y - 8}T${b + 2} ${y - 6}L${b + 1} ${y}Q${m + 40} ${y - 1.5} ${m} ${y - 1}T${a - 1} ${y + 1}z`, '#9a6a40') + [[a + 8, y - 8, 22, 6.5], [b - 8, y - 9, 24, 6.5]].map(([x, v, rx, ry]) => pa(puff(x, v, rx, ry, 9, 1.2), '#8fb04a', st(1.3)) + `<path d="${puff(x - 2, v - 2, rx * .7, ry * .5, 8, 1.2)}" fill="#aeca62"/>`).join(''); };
