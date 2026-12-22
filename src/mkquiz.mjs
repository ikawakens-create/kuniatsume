// クイズの 問題を つくる：data/quiz.tsv（問題）＋ data/quiz_maps.json（地図の はんい）→ src/gacha/quiz.json
// npm run build の とき、景品の 一覧の あとに うごく。まちがいが あれば ここで 止まる
import fs from 'fs';
import * as esbuild from 'esbuild';
import { geoContains } from 'd3-geo';
import { COUNTRIES } from './countries.js';

const TYPES = ['flag', 'cap', 'fam', 'food', 'word', 'place', 'fact', 'map', 'gov', 'item'];
export async function makeQuiz() {
  const prize = new Map(JSON.parse(fs.readFileSync('src/gacha/prizes.json', 'utf8')).map(r => [r[0], r[2]]));
  const boxes = JSON.parse(fs.readFileSync('data/quiz_maps.json', 'utf8'));
  const ids = new Set(), list = [];
  for (const line of fs.readFileSync('data/quiz.tsv', 'utf8').trim().split('\n').slice(1)) {
    const [id, a2, pid, t, map, q, a, w1, w2, n] = line.split('\t');
    const bad = m => { throw new Error(`クイズ ${id}: ${m}`); };
    if (ids.has(id)) bad('id が 2つ ある'); ids.add(id);
    if (!TYPES.includes(t)) bad('種類が ちがう');
    if (!q || !n || new Set([a, w1, w2].filter(Boolean)).size !== 3) bad('問題・ひとこと・3つの 答えを たしかめて');
    if (pid && prize.get(pid) !== a2) bad('景品の id か 国が ちがう');
    if ((t === 'item') !== !!pid) bad('景品の 問題には 景品の id を 書く');
    if (map && !boxes[a2]) bad('data/quiz_maps.json に 地図の はんいが ない');
    list.push([id, a2, pid, t, map ? 1 : 0, q, a, w1, w2, n]);
  }
  fs.writeFileSync('src/gacha/quiz.json', JSON.stringify({ list, maps: await corners(boxes) }).replace(/\],\[/g, '],\n[') + '\n');
  console.log(`クイズ ${list.length}問（${new Set(list.map(r => r[1])).size}か国）`);
}
// 小さな 地球儀を、国に いちばん かからない 角に おく（同じなら 陸が すくない角）
async function corners(boxes) {
  const r = await esbuild.build({ entryPoints: ['src/gacha/quizmap.js'], bundle: true, format: 'esm', write: false, loader: { '.json': 'json' } });
  const { geo, mapProj, MW, MH, GLOBE: S, GAP: m } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  const g = geo(), out = {};
  for (const [a2, box] of Object.entries(boxes)) {
    const id = COUNTRIES.find(c => c[1] === a2)[0], me = g.mid.find(f => +f.id === id), pr = mapProj(box);
    let best = null;
    for (const [cx, cy] of [[MW - S - m, MH - S - m], [m, MH - S - m], [MW - S - m, m], [m, m]]) {
      let score = 0;
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
        const x = (i + .5) * S / 10, y = (j + .5) * S / 10;
        if (Math.hypot(x - S / 2, y - S / 2) > S / 2 + 4) continue;
        const ll = pr.invert([cx + x, cy + y]);
        score += geoContains(me, ll) ? 10 : geoContains(g.landMid, ll) ? 1 : 0;
      }
      if (!best || score < best.score) best = { score, at: [cx, cy] };
    }
    out[a2] = [id, box, best.at];
  }
  return out;
}
