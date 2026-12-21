import fs from 'fs';
import {feature} from 'topojson-client';
import {geoArea, geoCentroid, geoDistance} from 'd3-geo';
import {COUNTRIES, TERR} from './countries.js';
const t50=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const t10=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json'));
const f50=feature(t50,t50.objects.countries).features, f10=feature(t10,t10.objects.countries).features;
const r=x=>Math.round(x*10000)/10000;
const round=c=>typeof c[0]==='number'?[r(c[0]),r(c[1])]:c.map(round);
const out={};
for (const [id] of [...COUNTRIES, ...TERR]){
  if (id<0) continue;
  const a=f50.filter(f=>+f.id===id).reduce((s,f)=>s+geoArea(f),0);
  if (a>=0.0003) continue;
  const fs10=f10.filter(f=>+f.id===id); if(!fs10.length){console.log('none',id);continue}
  const polys=[];
  for(const f of fs10){const g=f.geometry; (g.type==='Polygon'?[g.coordinates]:g.coordinates).forEach(p=>polys.push(p));}
  // 島ごとの中心と、近い島どうしのまとまり（4度以内）
  const cents=polys.map(p=>geoCentroid({type:'Polygon',coordinates:p}));
  const grp=cents.map((_,i)=>i);
  const find=i=>grp[i]===i?i:(grp[i]=find(grp[i]));
  for(let i=0;i<cents.length;i++)for(let j=i+1;j<cents.length;j++) if(geoDistance(cents[i],cents[j])<4*Math.PI/180) grp[find(i)]=find(j);
  const clusters={}; cents.forEach((c,i)=>{(clusters[find(i)]||(clusters[find(i)]=[])).push(c.map(r))});
  // 丸めで向きが逆になった島は直す（逆だと地球全体を覆う形になる）
  const fixed=round(polys).map(p=>geoArea({type:'Polygon',coordinates:p})>2*Math.PI?p.map(ring=>ring.slice().reverse()):p);
  const bad=fixed.filter(p=>geoArea({type:'Polygon',coordinates:p})>2*Math.PI).length; if(bad) console.log('still bad',id,bad);
  out[id]={geo:{type:'MultiPolygon',coordinates:fixed},cl:Object.values(clusters)};
}
fs.writeFileSync('islands.json',JSON.stringify(out));
console.log(Object.keys(out).length, fs.statSync('islands.json').size);
for (const id of [296,583,184,798,585]) console.log(id,out[id].cl.length,out[id].cl.map(c=>c.length));
