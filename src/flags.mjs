import sharp from 'sharp'; import fs from 'fs';
import {COUNTRIES, TERR} from './countries.js';
const out={};
for (const c of [...COUNTRIES, ...TERR]){
  const b=await sharp('node_modules/flag-icons/flags/4x3/'+c[1]+'.svg',{density:300}).resize(240,180).webp({quality:82}).toBuffer();
  out[c[1]]='data:image/webp;base64,'+b.toString('base64');
}
fs.writeFileSync('flags.json',JSON.stringify(out));
console.log(fs.statSync('flags.json').size);
