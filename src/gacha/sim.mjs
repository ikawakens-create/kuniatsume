// ガチャの たしかめ：npm run sim … 20万回 まわして、出現率と 演出の 割合を 書き出す
import fs from 'fs';
import { CFG, simulate, simulate10, mulberry, newState, newDay, decide, decideTen10 } from './engine.js';
import { pick, deru } from './pick.js';
import { PRICE, focusPick, canSwap } from './atsume.js';
import { THEMES } from '../room/themes.js';
import { QUIZ, loadQuiz, newQuizState, pickQuiz, markQuiz, tenQuiz } from './quiz.js';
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
const EVERY = JSON.parse(fs.readFileSync(new URL('./prizes.json', import.meta.url))).map(([id, , a2, r, kind, art]) => ({ id, c: a2 || null, r, kind, art }));
const ITEMS = deru(EVERY); // ガチャで 出る もの（本物の絵が ある 景品）
const ALL = [...new Set(EVERY.map(i => i.c).filter(Boolean))];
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

// くにの クイズ：何回に 1回 出るか、10連で 何問か、近い 10問の 中で 同じ問題が 出る 割合（正解 80% として）
const Z = loadQuiz(JSON.parse(fs.readFileSync(new URL('./quiz.json', import.meta.url)))), QC = Object.keys(Z.byC);
const P2 = ITEMS.map(i => ({ ...i, a2: i.c || '' }));
for (const [a, b] of [[0, 5], [1, 0], [2, 4], [6, 4], [6, 44]]) {
  const rnd = mulberry(9), src = { 景品: 0, おさらい: 0, 国: 0 }, near = []; let asked = 0, ten = 0, max = 0, same = 0;
  for (let t = 0; t < 200; t++) {
    const own = new Set(QC.slice().sort(() => rnd() - .5).slice(0, a).concat(ALL.filter(c => !Z.byC[c]).sort(() => rnd() - .5).slice(0, b)));
    const st = newQuizState(), gs = newState(); near.length = 0;
    for (let i = 0; i < 100; i++) {
      newDay(gs, Math.floor(i / 3));
      const it = pick(P2, decide(gs, rnd).rarity, own, rnd), q = pickQuiz(Z, st, it, own, rnd);
      if (!q) { if (a) throw new Error('クイズが 出ない'); continue; }
      if (!own.has(q.a2)) throw new Error('買っていない国の クイズ: ' + q.id);
      asked++; src[q.t === 'item' ? '景品' : q.a2 === it.a2 ? '国' : 'おさらい']++;
      if (near.includes(q.id)) same++;
      near.push(q.id); if (near.length > 10) near.shift();
      markQuiz(st, q, rnd() < .8);
      const n = tenQuiz(decideTen10(newState(), rnd).items).size; ten += n; max = Math.max(max, n);
    }
  }
  if (max > QUIZ.tenMax) throw new Error('10連の クイズが 多い');
  console.log(`クイズ 6か国のうち${a}＋ほか${b}: 1回で 出る ${asked / 200}% ／ 10連 平均${asked ? (ten / asked).toFixed(1) : 0}問 最大${max}問 ／ 10問の中で 同じ ${asked ? (100 * same / asked).toFixed(0) : 0}% ／ ${Object.entries(src).map(([k, v]) => k + (asked ? (100 * v / asked).toFixed(0) : 0) + '%').join(' ')}`);
}

// あつめたい へや：レア度の 割合が かわらないか、買って いない 国の ものが 出ないか、そろった あとも 止まらないか
if (PRICE.length !== CFG.weights.length) throw new Error('こうかんの 数が レア度の 数と ちがう');
for (const t of THEMES) for (const id of t.list) if (!ITEMS.some(i => i.id === id)) throw new Error('景品が ない: ' + id);
for (const t of THEMES) {
  const rnd = mulberry(5), all = []; let hit = 0, tries = 0; const rar = Array(7).fill(0);
  for (let k = 0; k < 60; k++) {
    const own = new Set(ALL.slice().sort(() => rnd() - .5).slice(0, 10)), got = {}, st = newState(), can = t.list.filter(id => { const i = ITEMS.find(x => x.id === id); return !i.c || own.has(i.c); }); let done = 0;
    for (let n = 1; n <= 600; n++) {
      newDay(st, Math.floor(n / 3)); const r = decide(st, rnd).rarity, f = focusPick(ITEMS, r, own, t.list, id => got[id] || 0, rnd), p = f || pick(ITEMS, r, own, rnd);
      if (!p || p.r !== r || (p.c && !own.has(p.c)) || (f && (got[f.id] || !t.list.includes(f.id)))) throw new Error('あつめたい へやの えらび方が おかしい');
      got[p.id] = (got[p.id] || 0) + 1; rar[r]++; tries++; if (f) hit++;
      if (!done && can.every(id => got[id])) done = n;
    }
    all.push(done || 9999);
  }
  all.sort((a, b) => a - b);
  console.log(`${t.name}（${t.list.length}こ、10か国、かけらなし）出る ものが そろうまで まんなか ${all[30]}回 ／ 先に 出した ${(100 * hit / tries).toFixed(1)}% ／ レア度 ${rar.map(x => (100 * x / tries).toFixed(0)).join(' ')}`);
}
{ const o = { count: 0, own: new Set([1]), kakera: 20 }, is = (a, b) => { if (a !== b) throw new Error('こうかんの 決まりが おかしい'); };
  is(canSwap({ r: 2, c: null }, o), 'ok'); is(canSwap({ r: 3, c: null }, o), 'short'); is(canSwap({ r: 0, c: 2 }, o), 'kuni'); is(canSwap({ r: 0, c: 1 }, { ...o, count: 1 }), 'have'); }
