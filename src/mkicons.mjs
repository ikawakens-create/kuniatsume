// アプリの アイコンを つくる：夜空に うかぶ ちきゅうぎ、あつめた くにが カラフルに ぬられている
import fs from 'fs';
import sharp from 'sharp';
import { feature, mesh } from 'topojson-client';
import { geoOrthographic, geoPath, geoGraticule10 } from 'd3-geo';

const topo = JSON.parse(fs.readFileSync(new URL('./mid.json', import.meta.url)));
const land = feature(topo, topo.objects.land);
const cs = feature(topo, topo.objects.countries).features;
const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
// あつめた くに（日本・中国・インド・オーストラリア・インドネシア・モンゴル・タイ・フィリピン）
const got = { 392: '#ff6f4f', 156: '#ffc93c', 356: '#4fd18b', 36: '#b6e35a', 360: '#c77dff', 496: '#ff8fb1', 764: '#3fd6d0', 608: '#ffa24c' };

function svg(S, pad) {
  const R = S / 2 - pad;
  const pr = geoOrthographic().rotate([-115, -12]).translate([S / 2, S / 2 + S * 0.01]).scale(R).clipAngle(90);
  const p = geoPath(pr);
  const r1 = d => d ? d.replace(/(\d+\.\d)\d+/g, '$1') : '';
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><defs>
<radialGradient id="bg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#26306e"/><stop offset="1" stop-color="#0b1026"/></radialGradient>
<radialGradient id="sea" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".6" stop-color="#5fb0ea"/><stop offset="1" stop-color="#2f74c0"/></radialGradient>
<radialGradient id="shade" cx="35%" cy="28%" r="78%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0b1a44" stop-opacity=".45"/></radialGradient>
<radialGradient id="hl" cx="32%" cy="24%" r="30%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset=".7" stop-color="#7fc4ff" stop-opacity=".35"/><stop offset="1" stop-color="#7fc4ff" stop-opacity="0"/></radialGradient>
</defs><rect width="${S}" height="${S}" fill="url(#bg)"/>`;
  const stars = [[.12, .14, 1.4], [.86, .12, 1.1], [.9, .82, 1.3], [.1, .86, 1], [.2, .5, .7], [.8, .45, .8], [.5, .06, .7], [.62, .93, .8]];
  for (const [x, y, k] of stars) s += `<circle cx="${x * S}" cy="${y * S}" r="${k * S / 200}" fill="#fff" opacity=".8"/>`;
  s += `<circle cx="${S / 2}" cy="${S / 2 + S * 0.01}" r="${R * 1.1}" fill="url(#glow)"/>`;
  s += `<path d="${r1(p({ type: 'Sphere' }))}" fill="url(#sea)"/>`;
  s += `<path d="${r1(p(geoGraticule10()))}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="${S / 400}"/>`;
  s += `<path d="${r1(p(land))}" fill="#f6ecd9"/>`;
  for (const f of cs) if (got[+f.id]) s += `<path d="${r1(p(f))}" fill="${got[+f.id]}"/>`;
  s += `<path d="${r1(p(borders))}" fill="none" stroke="#b9a98d" stroke-width="${S / 500}"/>`;
  s += `<path d="${r1(p({ type: 'Sphere' }))}" fill="url(#shade)"/><path d="${r1(p({ type: 'Sphere' }))}" fill="url(#hl)"/>`;
  s += `<path d="${r1(p({ type: 'Sphere' }))}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="${S / 110}"/>`;
  return s + '</svg>';
}
const out = new URL('../icons/', import.meta.url);
const make = async (name, S, pad) => sharp(Buffer.from(svg(S, pad))).png().toFile(new URL(name, out).pathname);
await make('icon-512.png', 512, 70);
await make('icon-192.png', 192, 26);
await make('apple-touch-icon.png', 180, 24);
await make('icon-maskable-512.png', 512, 112);
console.log('icons ok');
