// ガチャの たしかめ：npm run sim … 20万回 まわして、出現率と 演出の 割合を 書き出す
import { CFG, simulate, simulate10, mulberry } from './engine.js';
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
