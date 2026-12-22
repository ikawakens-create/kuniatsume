// ガチャの たしかめ：npm run sim … 20万回 まわして、出現率と 演出の 割合を 書き出す
import fs from 'fs';
import { CFG, simulate, simulate10, mulberry, newState, newDay, decide } from './engine.js';
import { pick } from './pick.js';
const N = 200000, pc = x => (100 * x / N).toFixed(1) + '%';
const eff = S => Object.entries(S.eff).map(([k, e]) => `  ${k.padEnd(10)}出る ${pc(e.c).padStart(6)}  あたり ${(100 * e.ok / e.c).toFixed(0)}%`).join('\n');
const flashy = S => { let c = 0, ok = 0; for (const k of ['hibi3', 'dai', 'geki', 'cat2']) { const e = S.eff[k]; if (e) { c += e.c; ok += e.ok; } } return (100 * ok / c).toFixed(0) + '%'; };
for (const d of [3, 30]) {
  const S = simulate(N, mulberry(1), d);
  console.log(`1回（1日${d}回）静か ${pc(S.quiet)} ガセ ${pc(S.gase)} 確定演出 ${pc(S.kakutei)} 派手な演出のあたり ${flashy(S)}`);
  console.log('  レア度 ' + S.rar.map((x, i) => pc(x) + '（めやす' + CFG.weights[i] + '%）').join(' '));
  if (d === 3) console.log(eff(S));
}
const T = simulate10(N, mulberry(1));
console.log(`10連（1日3回）静か ${pc(T.quiet)} ガセ ${pc(T.gase)} にじいろ以上が入る ${pc(T.good)}\n${eff(T)}`);

// 中身の 種類：ランダムな n か国を 買った ときに 100回で 何回 出るか
const ITEMS = JSON.parse(fs.readFileSync(new URL('./prizes.json', import.meta.url))).map(([id, , a2, r, kind]) => ({ id, c: a2 || null, r, kind }));
const ALL = [...new Set(ITEMS.map(i => i.c).filter(Boolean))];
for (let r = 0; r < 7; r++) if (!ITEMS.some(i => i.r === r && i.c == null && i.kind !== 'item')) throw new Error('共通の景品が ない レア度: ' + r);
for (const n of [1, 10, 50]) {
  const rnd = mulberry(7), c = { item: 0, furn: 0, wall: 0, floor: 0, house: 0 }, rar = Array(7).fill(0); let mine = 0;
  for (let t = 0; t < N / 100; t++) {
    const own = new Set(); while (own.size < n) own.add(ALL[Math.floor(rnd() * ALL.length)]);
    const st = newState();
    for (let i = 0; i < 100; i++) { newDay(st, Math.floor(i / 3)); const r = decide(st, rnd).rarity, p = pick(ITEMS, r, own, rnd); if (p.r !== r || (p.c && !own.has(p.c))) throw new Error('えらび方が おかしい'); c[p.kind]++; rar[r]++; if (p.c) mine++; }
  }
  console.log(`${n}か国 100回で 置物${pc(c.item)} 家具${pc(c.furn)} 壁紙${pc(c.wall)} 床${pc(c.floor)} 外装${pc(c.house)} ／ 買った国の景品 ${pc(mine)} ／ レア度 ${rar.map(pc).join(' ')}`);
}
