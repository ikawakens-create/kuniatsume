// 「もりの パンやさん」の 仮の絵。足もとの まん中が 0,0。本物の 絵が ぜんぶ 入ったら、この ファイルは けす
// 大きさの めやす: くま 88、ハリネズミ 46、かまどの 口 はば48・高さ45、売り場の 台 30、きりかぶの テーブル 23
import { puff } from './mori.js';
const O='#5a3722', f=v=>Math.round(v*10)/10;
const st=(w=1.5,c=O)=>`stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const pa=(d,fill,x=st())=>`<path d="${d}" fill="${fill}" ${x}/>`;
const el=(x,y,rx,ry,fill,s=st())=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${s}/>`;
const g=(x,y,s,k=1,r=0)=>`<g transform="translate(${f(x)},${f(y)}) rotate(${f(r)}) scale(${k})">${s}</g>`;
const shadow = (rx, ry = rx * .48, x = 3, y = 0) => bare ? '' : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#rSh)"/>`;
let bare = false, no = 0;
// 色の うつりかわり。名前は 絵 1つごとに かえる（§ が 番号に なる）
const GR = { bark: ['1 0', '#c08a58', '#a87346', '#855633'], wood: ['1 0', '#d9a264', '#c98f52', '#a87040'], cap: ['.7 1', '#ffc0c4', '#f598a6', '#d9708a'], pan: ['0 1', '#f1c06c', '#e0a050', '#cd7f36'], oven: ['0 1', '#4a2016', '#7a2e18', '#e0752e'], oven2: ['0 1', '#b9481c', '#e87a2a', '#ffc04a'] };
const defs = s => Object.entries(GR).filter(([k]) => s.includes(`url(#${k}§)`)).map(([k, [d, ...c]]) => `<linearGradient id="${k}§" x2="${d.split(' ')[0]}" y2="${d.split(' ')[1]}">${c.map((q, i) => `<stop offset="${i / 2}" stop-color="${q}"/>`).join('')}</linearGradient>`).join('');
// ---- パン ----
const maru=(k=1)=>`<g transform="scale(${k})">${pa('M-10 0Q-11-11 0-11.500Q11-11 10 0Q6 3 0 3T-10 0z','url(#pan)',st(1.3/k))}<path d="M-5-7l5 5M0-9l5 5" stroke="#fbe3b0" stroke-width="2" stroke-linecap="round"/></g>`;
const croi=(k=1)=>`<g transform="scale(${k})">${pa('M-13 2Q-13-8-5-10Q0-12 5-10Q13-8 13 2Q9 3 7-1Q4-3 0-3T-7-1Q-9 3-13 2z','url(#pan)',st(1.3/k))}<path d="M-8-8.500Q-7-4-8.500 0M-3-10.500Q-3-6-3.500-3M3-10.500Q3-6 3.500-3M8-8.500Q7-4 8.500 0" fill="none" stroke="#a8622a" stroke-width="1.2"/></g>`;
const bag=(k=1)=>`<g transform="scale(${k})">${pa('M-4 0V-26Q-4-31 0-31T4-26V0z','url(#pan)',st(1.3/k))}<path d="M-2-24l4-3M-2-17l4-3M-2-10l4-3" stroke="#fbe3b0" stroke-width="1.8" stroke-linecap="round"/></g>`;
const shoku=(k=1)=>`<g transform="scale(${k})">${pa('M-9 2V-8Q-12-13-6-15Q0-17 6-15Q12-13 9-8V2z','#c97c34',st(1.3/k))}<path d="M-6.500 0V-8.500Q-9-11.500-5-12.500Q0-14 5-12.500Q9-11.500 6.500-8.500V0z" fill="#fdeecb"/></g>`;
const cookieP=(k=1)=>`<g transform="scale(${k})">${pa('M-9 0Q-10-10 0-10T9 0Q5 2.500 0 2.500T-9 0z','#f2cf6d',st(1.3/k))}<path d="M-6-6L3 1M-1-9L7-2M6-6L-3 1M1-9L-7-2" stroke="#d49a35" stroke-width="1"/></g>`;
const jam=(c,k=1)=>`<g transform="scale(${k})">${pa('M-11 0Q-12-10 0-10.500T11 0Q6 3.500 0 3.500T-11 0z','url(#pan)',st(1.3/k))}${pa('M-6.500-4Q-6-8 0-8T6.500-4Q5-1.500 0-1.500T-6.500-4z',c,st(.9/k))}<path d="M-3.500-5.500Q-2-6.800 0-6.600" fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round" opacity=".8"/></g>`; // ジャムの パン
const ichigo='#ee5468', berry='#6f6fd0';
// ---- おおきな きの パンがま（3x2） ----
function kamado(lit){
  const sk=`translate(-16,-26) skewY(10)`;
  const leaf=['#5fae58','#7fc563','#a6da74'];
  let s=shadow(100,40,4,4);
  // 根と みき
  s+=pa('M-42-60Q-46-26-66-8Q-80 0-86 8Q-70 12-52 6Q-48 16-34 22Q-26 14-16 18Q-4 28 10 28Q14 18 24 16Q40 20 54 14Q52 6 60 4Q76 8 90 0Q72-6 62-18Q46-36 44-66L46-104H-46z','url(#bark)',st(1.8));
  s+=`<path d="M-34-62Q-40-30-54-8M-30 6Q-34 12-34 18M34-90Q32-52 40-28Q46-12 56-2M22 6Q20 12 22 14M24-84Q20-60 26-40M46-10Q54-4 70-2" fill="none" stroke="#7a4d2c" stroke-width="1.600" stroke-linecap="round" opacity=".75"/>`;
  // こけ・きのこ
  s+=pa('M-82 6Q-72-4-62-8Q-56-2-60 4Q-70 10-82 6z','#8cbf5a',st(1))+pa('M62 2Q70-6 80 0Q76 4 62 2z','#8cbf5a',st(1));
  // 石の アーチ
  let arch='';const n=11;
  for(let i=0;i<n;i++){const a=Math.PI*(1-i/(n-1)),x=Math.cos(a)*29,y=-14-Math.sin(a)*29;arch+=`<g transform="translate(${f(x)},${f(y)}) rotate(${f(90-a*180/Math.PI)})"><rect x="-4.600" y="-6" width="9.200" height="12" rx="2.600" fill="${['#d8cfc4','#c5bab0','#e4dcd0'][i%3]}" ${st(1.2)}/></g>`;}
  for(const x of[-29,29])for(const y of[-7,3])arch+=`<rect x="${x-6}" y="${y-5}" width="12" height="9.500" rx="2.500" fill="${y<0?'#e4dcd0':'#c5bab0'}" ${st(1.2)}/>`;
    s+=`<g transform="${sk}"><path d="M-24 8V-14A24 24 0 0 1 24-14V8z" fill="#3b2018"/><path d="M-24 8V-14A24 24 0 0 1 24-14V8z" fill="url(#oven)"/>`+
    `<g transform="translate(2,3) scale(1,1)"><path d="M-18 0Q-20-12-12-18Q-12-10-7-11Q-8-24 1-30Q0-19 6-17Q8-22 13-22Q11-14 17-10Q19-4 16 0z" fill="#ff8a2e"/><path d="M-11 0Q-12-7-7-10Q-6-6-3-7Q-3-15 2-19Q2-11 6-9Q10-10 10-4L9 0z" fill="#ffd54d"/></g>`+
    `<rect x="-20" y="1" width="40" height="4" rx="2" fill="#7a4a2a"/>`+arch+`</g>`;
  // 石の だい
  s+=`<g transform="${sk}">${pa('M-38 8H38L42 15H-46z','#eee6da')}${pa('M-46 15H42V26H-46z','#cfc4b6')}<path d="M-24 15V26M0 15V26M22 15V26" stroke="${O}" stroke-width="1.100"/></g>`;
  const breads=[[-43,-14,maru(.8)],[-23,-10,jam(ichigo,.8)],[-3,-7,croi(.8)]].map(([x,y,b],i)=>g(x,y,`<g class="rPan" style="animation-delay:${i*.13}s">${b}</g>`)).join('');
  // 葉
  const cr=[[-46,-112,34,26],[50,-108,32,28],[-6,-118,42,28],[-28,-142,36,26],[34,-140,34,26],[2,-160,34,22]];
  s+=cr.map(([x,y,a,b])=>pa(puff(x,y,a,b,11,1.22),leaf[0],st(1.7))).join('');
  s+=[[-46,-116,27,18],[48,-113,25,19],[-4,-122,34,19],[-28,-147,28,18],[32,-145,27,18],[0,-164,26,14]].map(([x,y,a,b])=>`<path d="${puff(x-2,y,a,b,10,1.2)}" fill="${leaf[1]}"/>`).join('');
  s+=[[-54,-124,11,6],[38,-122,10,6],[-14,-131,13,6],[-38,-155,11,6],[22,-154,11,6],[-8,-170,11,5]].map(([x,y,a,b])=>`<path d="${puff(x,y,a,b,7,1.2)}" fill="${leaf[2]}"/>`).join('');
  // えんとつ
  
  // 水晶の どんぐり
  const ac=(x,y,k)=>g(x,y,`<path d="M0-13V-8" ${st(1.5)}/>${pa('M-6.500-3L-5 4L0 12L5 4L6.500-3z','#aeeaf8',st(1.2,'#4a8fb0'))}<path d="M-6.500-3L-1.500 0L0 12L-5 4zM6.500-3L1.500 0L5 4z" fill="#e4fbff" opacity=".85"/>${pa('M-8-3Q-8-9 0-9.500T8-3Q0 0-8-3z','#b9844c',st(1.2))}`,k);
  const A=[[-58,-92,1],[-22,-98,.9],[18,-94,1.05],[58,-88,.95],[-38,-132,.8],[34,-128,.85],[2,-146,.8]];
  s+=A.map(a=>ac(...a)).join('');
  // パンの かんばん（えだから）
  s+=`<path d="M30-86V-68M52-84V-68" ${st(1.4)} fill="none"/>`+g(41,-57,pa('M-17-10Q0-13 17-10Q19 0 17 10Q0 13-17 10Q-19 0-17-10z','#e8c084',st(1.5))+g(0,5,croi(.95)));
  if(lit)return `<g transform="${sk}"><path d="M-24 8V-14A24 24 0 0 1 24-14V8z" fill="url(#oven2)"/><g transform="translate(2,3)"><g class="rHi"><path d="M-18 0Q-20-12-12-18Q-12-10-7-11Q-8-24 1-30Q0-19 6-17Q8-22 13-22Q11-14 17-10Q19-4 16 0z" fill="#ff8a2e"/><path d="M-11 0Q-12-7-7-10Q-6-6-3-7Q-3-15 2-19Q2-11 6-9Q10-10 10-4L9 0z" fill="#ffe27a"/></g></g><rect x="-20" y="1" width="40" height="4" rx="2" fill="#7a4a2a"/></g>`+breads+A.map(([x,y,k])=>g(x,y,`<path d="M-6.500-3L-5 4L0 12L5 4L6.500-3z" fill="#bff3ff"/><path d="M-1.500 0L0 12L-5 4L-6-2z" fill="#fff"/>`,k)).join('');
  return s+breads;
}
// ---- きのこの パンやさん（2x2） ----
function kinoko(lit){
  let s=shadow(66,34,4,4);
  // だい（まるい 木の カウンター）
  s+=pa('M-50-26V-2Q-46 22 0 24T50-2V-26z','url(#wood)')+`<path d="M-38-6V13M-24-2V19M-8 0V23M8 0V23M24-2V19M38-6V13" stroke="#8a5a33" stroke-width="1.200"/><path d="M-50-14Q-44 10 0 12T50-14" fill="none" stroke="#8a5a33" stroke-width="2.200"/>`;
  s+=el(0,-28,52,25,'#f0cf9b')+el(0,-29,45,20,'#fae3bb',st(.9,'#c79a62'));
  // くき
  s+=pa('M-17-34Q-20-60-24-78H24Q20-60 17-34Q0-24-17-34z','#fdf3e0')+`<path d="M-8-36Q-10-56-12-70M9-36Q10-54 13-70" fill="none" stroke="#e4cfae" stroke-width="2"/>`;
  // うらの ひだ
  s+=el(0,-76,57,19,'#f4dfc0')+`<path d="${Array.from({length:19},(_,i)=>{const a=Math.PI*(i/18),x=Math.cos(a)*55,y=Math.sin(a)*17;return`M${f(x*.42)} ${f(-76+y*.5)}L${f(x)} ${f(-76+y)}`;}).join('')}" stroke="#d5b48a" stroke-width="1.200"/>`;
  s+=pa('M-60-78Q-60-100-38-117Q-18-131 0-131T38-117Q60-100 60-78Q54-68 40-64Q20-74 0-74T-40-64Q-54-68-60-78z','url(#cap)',st(1.8));
  // いちごの メロンパンの ような かさ（白い 水玉は 毒きのこに 見えるので つけない）
  s+=`<path d="M-54-88Q-20-74 6-66M-44-108Q-4-92 36-68M-24-124Q18-106 54-84M54-88Q20-74-6-66M44-108Q4-92-36-68M24-124Q-18-106-54-84" fill="none" stroke="#d9708a" stroke-width="1.700" stroke-linecap="round" opacity=".55"/><path d="M-46-99Q-37-114-22-121" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".65"/>`;
  // パン
  const bk=(x,y,w,c)=>pa(`M${x-w} ${y}Q${x} ${y+5} ${x+w} ${y}L${x+w-3} ${y+11}Q${x} ${y+16} ${x-w+3} ${y+11}z`,c,st(1.3))+`<path d="M${x-w+2} ${y+5}Q${x} ${y+10} ${x+w-2} ${y+5}" fill="none" stroke="#8a5a33" stroke-width="1"/>`;
  s+=g(-41,-24,bag(.8),1,-14)+g(-34,-22,bag(.88),1,-3)+g(-27,-22,bag(.8),1,9)+bk(-34,-26,12,'#d9a868');
  s+=g(-10,-15,jam(ichigo,.72))+g(9,-15,jam(berry,.72))+g(-1,-8,jam(ichigo,.76));
  s+=g(27,-20,croi(.72))+g(41,-23,cookieP(.75))+g(35,-13,croi(.74));
  // 豆電球
  const L=[[-52,-66],[-36,-58],[-18,-62],[0,-64],[18,-62],[36,-58],[52,-66]];
  s+=`<path d="M-57-74Q-46-56-36-61Q-26-56-18-65Q-8-60 0-67Q8-60 18-65Q26-56 36-61Q46-56 57-74" fill="none" ${st(1.1)}/>`+L.map(([x,y])=>el(x,y,2.800,3.300,'#ffe9a0',st(.9))).join('');
  if(lit)return L.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="url(#rGh)" opacity=".7"/><ellipse cx="${x}" cy="${y}" rx="2.900" ry="3.400" fill="#fff6c8"/>`).join('');
  return s;
}
// ---- くまの パンやさん（1x1） ----
function kuma(){
  const F='#b87a4b',D='#9a6038',L='#f0d3a8';
  let s=shadow(30);
  s+=el(-10,-1,10,6,F)+el(11,1,10,6,F);
  s+=pa('M-24-6Q-28-34-16-44H16Q28-34 24-6Q14 2 0 2T-24-6z',F);
  s+=pa('M-17-40Q-20-20-19-3Q-8 1 1 1T19-3Q20-20 17-40z','#fffaf0',st(1.3))+`<path d="M-9-13H10V-6Q0-2-9-6z" fill="#f3e2c4" ${st(1)}/>`;
  s+=el(-19,-65,7.500,7.500,F)+el(19,-65,7.500,7.500,F)+el(-19,-65,3.800,3.800,L,'')+el(19,-65,3.800,3.800,L,'');
  s+=pa('M-25-50Q-26-71 0-72T25-50Q24-35 0-34T-25-50z',F);
  s+=el(-3,-45,11,8,L,'')+el(-3,-49,4,3,'#4a2c1c','')+`<path d="M-3-46V-43M-8-43Q-5-39-3-43Q0-39 2-43" fill="none" ${st(1.4)}/>`+el(-13,-53,2.300,3,'#3a2116','')+el(8,-53,2.300,3,'#3a2116','')+el(-13.600,-54,.8,1,'#fff','')+el(7.400,-54,.8,1,'#fff','')+el(-18,-46,3.600,2.400,'#f09a80','')+el(14,-46,3.600,2.400,'#f09a80','');
  s+=pa('M-13-66Q-23-74-15-82Q-10-90 0-87Q11-91 15-82Q23-74 13-66Q0-62-13-66z','#fff',st(1.5))+`<path d="M-13-69Q0-65 13-69M-5-83V-75M5-83V-75" fill="none" stroke="#d8ccba" stroke-width="1.300"/>`;
  s+=pa('M-14-36Q0-30 14-36L11-29Q0-25-11-29z','#4f9a5a',st(1.2));
  // おぼん
  s+=pa('M-34-21L2-15L-2-9L-36-14z','#e2b273')+g(-27,-20,jam(ichigo,.68))+g(-11,-17,croi(.76))+g(-19,-15,jam(berry,.68));
  s+=el(-32,-14,6.500,5.500,F)+pa('M22-32Q28-20 12-11Q4-8 1-12Q0-17 6-18Q12-22 12-32z',F);
  return s;
}
// ---- おつかいの ハリネズミ（1x1）。さわると 丸く なって ころがる ----
function hari(){
  const d=Array.from({length:36},(_,i)=>{const a=i/36*Math.PI*2,q=i%2?16.500:21;return`${f(Math.cos(a)*q)} ${f(Math.sin(a)*q)}`;}).join('L');
  // 丸く なった すがた（さわった ときだけ 見せる）
  const ball=bare?'':`<g class="hB">${shadow(20,10,2,0)}<g transform="translate(0,-19)"><g class="hK"><circle r="21" fill="none"/>${pa('M'+d+'z','#8a5d3f')}<path d="M-8-8l4 2M2-11l1 4M9-3l-4 1M-11 3l4 0M-2 1l3 3M6 8l-3-3M-6 10l2-3" ${st(1.300,'#5f3c26')} fill="none"/>${pa('M-4 6Q0-2 7 2Q9 9 2 11Q-4 11-4 6z','#f6dcb6',st(1))}</g></g></g>`;
  let s=shadow(24);
  const sp=Array.from({length:27},(_,i)=>{const a=-Math.PI*.98+i/26*Math.PI*1.36,q=i%2?20:25;return`${f(6+Math.cos(a)*q)} ${f(-18+Math.sin(a)*q*.98)}`;});
  s+=pa('M-6 0L'+sp.join('L')+'L8 2z','#8a5d3f')+`<path d="M4-36l2 4M13-34l0 4M21-27l-3 3M24-17l-4 1M22-8l-4-2M12-26l1 4M17-18l-3 2M14-8l-3-2" ${st(1.300,'#5f3c26')} fill="none"/>`;
  s+=el(-8,0,5.500,3.400,'#e2b78a')+el(5,1,5.500,3.400,'#e2b78a');
  s+=pa('M-14-6Q-13-14-12-15H7Q10-8 8-3Q3 1-3 1Q-12 1-14-6z','#f6dcb6');
  s+=el(6,-31,4.200,4.600,'#e2b78a')+el(6.300,-30.500,2,2.400,'#f3b49c','');
  s+=pa('M-14-14Q-25-15-24-20Q-23-22-18-23Q-14-33-3-33Q8-32 9-21Q9-13-1-12Q-8-12-14-14z','#fae6c6')+el(-24,-20.500,2.800,2.500,'#3a2116','')+el(-10,-24,2.200,2.900,'#3a2116','')+el(-10.700,-25.200,.8,1,'#fff','')+el(-4,-18,3.200,2.200,'#f5a58c','')+`<path d="M-20-16.500Q-17-15-15-17" fill="none" ${st(1.200)}/>`;
  s+=pa('M-13-13Q-3-9 8-13L8.500-9Q-3-5-13-9z','#e0584f',st(1.1));
  s+=g(-17,-1,g(-4,-4,bag(.64),1,-16)+g(4,-4,bag(.56),1,14)+pa('M-9-7Q0-4 9-7L7 3Q0 6-7 3z','#d9a868',st(1.2))+`<path d="M-8-3Q0 0 8-3" fill="none" stroke="#8a5a33" stroke-width="1"/>`)+el(-9,-9,3.500,3,'#f6dcb6',st(1.200));
  return `<g class="hN">${s}</g>`+ball;
}
// ---- きりかぶの テーブル（1x1） ----
function kirikabu(){
  let s=shadow(30)+pa('M-22-22Q-21-6-29 3Q-20 6-15 5Q-9 13 0 9Q10 13 14 6Q22 6 29 1Q21-6 22-22z','url(#bark)')+el(0,-23,24,11.500,'#f3d7a5')+`<g fill="none" stroke="#cf9f64" stroke-width="1.200"><ellipse cy="-23" rx="17" ry="8"/><ellipse cx="-1" cy="-23" rx="10" ry="4.600"/></g>`;
  s+=pa('M-29 3Q-24-4-20-3Q-16 2-20 5z','#8cbf5a',st(1));
  return s;}
// ---- やきたて パンの かご（小物） ----
const pankago = () => `<g transform="scale(1.1)">${g(-7,-10,bag(.7),1,-24)+g(7,-10,bag(.7),1,16)+g(0,-12,shoku(.75))+g(-7,-8,jam(ichigo,.62))+g(8,-8,jam(berry,.62))+pa('M-16-10Q0-4 16-10L12 3Q0 8-12 3z','#d9a868')+`<path d="M-14-5Q0 1 14-5M-13-1Q0 5 13-1M-6-6L-5 5M6-6L5 5" fill="none" stroke="#8a5a33" stroke-width="1.100"/>`+pa('M-16-10Q0-4 16-10L14-5L9-3L6-5L1-3L-4-5L-9-4L-14-5z','#f2756a',st(1))}</g>`;
// ---- こむぎこの ふくろ（1x1） ----
function komugiko(){
  const wheat=(k)=>`<g transform="scale(${k})"><path d="M0 9V-8" stroke="#c98f2e" stroke-width="1.500"/>${[-7,-3,1].map(y=>`<ellipse cx="-3" cy="${y}" rx="1.900" ry="3.200" transform="rotate(-30 -3 ${y})" fill="#e9b13e"/><ellipse cx="3" cy="${y}" rx="1.900" ry="3.200" transform="rotate(30 3 ${y})" fill="#e9b13e"/>`).join('')}<ellipse cy="-10" rx="1.900" ry="3.300" fill="#e9b13e"/></g>`;
  const sack=(k)=>`<g transform="scale(${k})">${pa('M-17 0Q-21-18-13-32Q0-28 13-32Q21-18 17 0Q0 8-17 0z','#fbf0d9')}${pa('M-13-32Q-17-41-9-43Q0-39 9-43Q17-41 13-32Q0-28-13-32z','#fbf0d9')}<path d="M-13-32Q0-27 13-32" fill="none" stroke="#c2574b" stroke-width="2.600"/><path d="M-12-6Q-14-14-11-22" fill="none" stroke="#e0cca6" stroke-width="1.600"/>${g(1,-12,wheat(1.05))}</g>`;
  return shadow(27)+g(9,-5,sack(.86))+g(-7,3,sack(.92));}
// ---- みつばちの おうちの ランプ（天井） ----
function hachi(lit){
  const ys=[[0,10,0],[9,17,1],[19,22,2],[30,22,3],[40,17,4],[49,9,5]];
  let s=`<path d="M0-1V8" ${st(1.600,'#8a6f5c')}/>`;
  s+=ys.map(([y,r,i])=>pa(`M${-r} ${y+5}Q${-r-3} ${y+10} ${-r+2} ${y+13}Q0 ${y+18} ${r-2} ${y+13}Q${r+3} ${y+10} ${r} ${y+5}Q0 ${y} ${-r} ${y+5}z`,i%2?'#f0b03c':'#f7c65a')).join('');
  s+=el(-6,38,7,7.500,'#5a3318')+`<path d="M12 56q1 8-1 10" stroke="#f7b52c" stroke-width="4" stroke-linecap="round"/>`;
  const bee=(x,y,k)=>g(x,y,el(-1,-5,3.200,4.200,'#eafaff',st(.8))+el(3,-5,3.200,4.200,'#eafaff',st(.8))+el(0,0,6,4.500,'#ffd34d',st(1.1))+`<path d="M-1-4V4M2.500-3.500V3.500" stroke="#4a2c1c" stroke-width="1.700"/><circle cx="-3.700" cy="-.8" r=".9" fill="#3a2116"/>`,k);
  s+=bee(-31,24,.95)+bee(28,50,.85);
  if(lit)return '<ellipse cx="-6" cy="38" rx="7" ry="7.500" fill="#ffe27a"/>';
  return s;}

// [絵, 左, 上, 右, 下, 右へ ずらす 大きさ]（だいたいの はんい）
export const PANYA = { kamado: [kamado, -86, -186, 88, 28], kinoko: [kinoko, -62, -132, 62, 26], kuma: [kuma, -39, -89, 29, 6, 7], hachi: [hachi, -38, -4, 35, 68], hari: [hari, -28, -45, 32, 5], kirikabu: [kirikabu, -30, -36, 30, 12], pankago: [pankago, -18, -36, 18, 7], komugiko: [komugiko, -25, -44, 27, 10] };
export function panya(k, card, lit) { bare = !!card; const s = PANYA[k][0](lit).replace(/url\(#(bark|wood|cap|pan|oven2?)\)/g, 'url(#$1§)'); bare = false; return `${defs(s) && `<defs>${defs(s)}</defs>`}${s}`.replace(/§/g, 'P' + no++); }
