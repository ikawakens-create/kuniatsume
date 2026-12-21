import {presimplify, simplify, quantile} from 'topojson-simplify';
import fs from 'fs';
import {quantize} from 'topojson-client';
const t=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const out=process.argv[2], q=+process.argv[3];
const p=presimplify(t); const s=simplify(p, quantile(p,q));
for (const a of s.arcs) for (const pt of a) pt.length=2;
// drop zero-length arcs points already removed; write
fs.writeFileSync(out,JSON.stringify(quantize(s,1e5)));
console.log(fs.statSync('mid.json').size);
