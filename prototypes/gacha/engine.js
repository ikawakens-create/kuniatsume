// くにあつめ ガチャ：結果と演出を決めるエンジン（画面とは別。数字は CFG だけ直せばよい）
const CFG = {
  // レア度の重み（合計100）：ノーマル, レア, スーパーレア, げきレア, にじいろ, ちょう×3レア, ダイヤモンド
  weights: [41, 25, 15, 10, 5, 3, 1],
  tenjo: 30,                // この回数で げきレア以上 確定
  // 演出：rate=全体で出る割合, rel=出たとき thr 以上が出る割合, flashy=はずれたら「ガセ」あつかい
  pre:    { rate: 0.12, rel: 0.70, thr: 2 },
  hibi:   { 2: { rate: 0.20, rel: 0.60, thr: 2 }, 3: { rate: 0.06, rel: 0.85, thr: 3, flashy: true } },
  cutin:  { chance: { rate: 0.10, rel: 0.60, thr: 2 }, dai: { rate: 0.04, rel: 0.85, thr: 3, flashy: true }, geki: { rate: 0.02, rel: 0.97, thr: 3, flashy: true } },
  cat2:   { rate: 0.03, rel: 0.85, thr: 3, flashy: true },
  kakutei: { rate: 0.03, thr: 3 },
  reverse: { rate: 0.02, thr: 3 },
  maxStackLow: 2,           // げきレア未満のとき、重ねる演出は2つまで
  gasePerDay: 1,            // 1日のガセの上限
  pullsPerDay: 30,          // シミュレーションで「1日」とみなす回数
  downgrade: [0.5, 0.3, 0.15, 0.05], // カプセルの色を 0/1/2段/しろ まで下げて見せる確率
};

const KAKUTEI_TYPES = [
  { id: 'star', name: 'ながれぼし', min: 3, txt: 'げきレア いじょう' },
  { id: 'globe', name: 'ちきゅうぎ マシン', min: 3, txt: 'げきレア いじょう' },
  { id: 'festival', name: 'くにの おまつり', min: 3, txt: 'げきレア いじょう' },
  { id: 'cat3', name: 'ねこ 3びき', min: 3, txt: 'げきレア いじょう' },
  { id: 'sunglass', name: 'サングラスねこ', min: 4, txt: 'にじいろ いじょう' },
  { id: 'fireworks', name: 'よるの はなび', min: 5, txt: 'ちょう×3レア いじょう' },
  { id: 'goldmachine', name: 'きんの マシン', min: 5, txt: 'ちょう×3レア いじょう' },
  { id: 'diamond', name: 'ダイヤの カプセル', min: 6, txt: 'ダイヤモンド' },
  { id: 'crack', name: 'がめんが われる', min: 6, txt: 'ダイヤモンド' },
];
const PRE_TYPES = [
  { id: 'flicker', name: 'でんきが チカチカ' }, { id: 'catwake', name: 'ねこが おきる' }, { id: 'rainbow', name: 'まどに にじ' },
  { id: 'silence', name: 'おとが とまる' }, { id: 'wink', name: 'マシンが ウインク' }, { id: 'longpress', name: 'ボタンが おもい' },
];
const REVERSE_TYPES = [
  { id: 'catpoke', name: 'ねこが つつく' }, { id: 'nested', name: 'カプセルの なかに カプセル' }, { id: 'smoke', name: 'マシンが こしょう？' },
];

function sum(a) { return a.reduce((x, y) => x + y, 0); }
function pAtLeast(thr) { return sum(CFG.weights.slice(thr)) / 100; }
function cond(e, r) { const pg = pAtLeast(e.thr); return r >= e.thr ? e.rate * e.rel / pg : e.rate * (1 - e.rel) / (1 - pg); }
function pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; }

function drawRarity(rnd, forceUltra) {
  const w = CFG.weights.map((x, i) => (forceUltra && i < 3 ? 0 : x));
  let t = rnd() * sum(w);
  for (let i = 0; i < w.length; i++) { if ((t -= w[i]) < 0) return i; }
  return w.length - 1;
}

function categorical(probs, rnd) { // probs: [[key,p],...] -> key or null
  let t = rnd();
  for (const [k, p] of probs) { if ((t -= p) < 0) return k; }
  return null;
}

function newState() { return { pulls: 0, sinceUltra: 0, gaseToday: 0, dayPulls: 0, lastGase: false, needHonest: false, lastPre: null, seen: {} }; }

// 1回ぶんを決める
function decide(st, rnd, opt = {}) {
  st.pulls++; st.dayPulls++;
  if (st.dayPulls > CFG.pullsPerDay) { st.dayPulls = 1; st.gaseToday = 0; }
  const forced = st.sinceUltra + 1 >= CFG.tenjo || !!opt.forceUltra;
  let r = opt.forceRarity != null ? opt.forceRarity : drawRarity(rnd, forced);
  if (opt.minRarity != null && r < opt.minRarity) r = opt.minRarity;
  const plan = { rarity: r, tenjo: forced && st.sinceUltra + 1 >= CFG.tenjo, pre: null, hibi: 1, cutin: null, cats: 0, kakutei: null, reverse: null, gase: false };

  // 確定演出（げきレア以上だけ）
  if (r >= 3 && rnd() < CFG.kakutei.rate / pAtLeast(3)) {
    const ok = KAKUTEI_TYPES.filter(k => k.min <= r);
    plan.kakutei = pick(ok, rnd).id;
  }
  if (!plan.kakutei) {
    if (rnd() < cond(CFG.pre, r)) {
      const choices = PRE_TYPES.filter(p => p.id !== st.lastPre);
      plan.pre = pick(choices, rnd).id;
    }
    const h = categorical([[3, cond(CFG.hibi[3], r)], [2, cond(CFG.hibi[2], r)]], rnd);
    plan.hibi = h || 1;
    plan.cutin = categorical(Object.entries(CFG.cutin).map(([k, e]) => [k, cond(e, r)]), rnd);
    if (rnd() < cond(CFG.cat2, r)) plan.cats = 2;
    // 重ねすぎない（げきレア未満）
    if (r < 3) {
      const list = [];
      if (plan.pre) list.push('pre');
      if (plan.hibi > 1) list.push('hibi');
      if (plan.cutin) list.push('cutin');
      if (plan.cats) list.push('cats');
      while (list.length > CFG.maxStackLow) {
        const k = list.splice(Math.floor(rnd() * list.length), 1)[0];
        if (k === 'pre') plan.pre = null; if (k === 'hibi') plan.hibi = 1; if (k === 'cutin') plan.cutin = null; if (k === 'cats') plan.cats = 0;
      }
      // ガセのしばり
      const flashy = plan.hibi === 3 || plan.cutin === 'dai' || plan.cutin === 'geki' || plan.cats === 2;
      if (flashy) {
        if (st.gaseToday >= CFG.gasePerDay || st.lastGase || st.needHonest) {
          if (plan.hibi === 3) plan.hibi = 2;
          if (plan.cutin === 'dai' || plan.cutin === 'geki') plan.cutin = 'chance';
          plan.cats = 0;
        } else {
          plan.gase = true;
        }
      }
    }
    const quiet = !plan.pre && plan.hibi === 1 && !plan.cutin && !plan.cats;
    if (quiet && r >= 3 && rnd() < CFG.reverse.rate / (pAtLeast(3) * 0.115)) plan.reverse = pick(REVERSE_TYPES, rnd).id;
  }
  // 状態の更新
  if (plan.gase) { st.gaseToday++; st.lastGase = true; st.needHonest = true; }
  else {
    st.lastGase = false;
    const flashyHonest = r >= 3 && (plan.hibi === 3 || plan.cutin === 'dai' || plan.cutin === 'geki' || plan.cats === 2);
    if (flashyHonest) st.needHonest = false;
  }
  st.lastPre = plan.pre || st.lastPre;
  st.sinceUltra = r >= 3 ? 0 : st.sinceUltra + 1;
  // 見せるカプセルの色（下げて見せて、タップで上げる）
  let down = categorical(CFG.downgrade.map((p, i) => [i, p]), rnd) || 0;
  if (plan.reverse) down = r; // 逆転は しろ から
  plan.showColor = down === 3 ? 0 : Math.max(0, r - down);
  if (plan.kakutei) plan.showColor = r;
  return plan;
}

function decideTen(st, rnd) {
  const out = [];
  for (let i = 0; i < 10; i++) out.push(decide(st, rnd));
  if (!out.some(p => p.rarity >= 2)) {
    const p = out[9]; p.rarity = 2; p.showColor = Math.min(p.showColor, 1); p.guarantee = true;
  }
  return out;
}

function simulate(n, rnd) {
  const st = newState();
  const S = { n, rar: [0, 0, 0, 0, 0, 0, 0], quiet: 0, gase: 0, kakutei: 0, reverse: 0, tenjo: 0, eff: {} };
  const add = (k, ok) => { const e = S.eff[k] || (S.eff[k] = { c: 0, ok: 0 }); e.c++; if (ok) e.ok++; };
  for (let i = 0; i < n; i++) {
    const p = decide(st, rnd);
    S.rar[p.rarity]++;
    if (p.tenjo) S.tenjo++;
    if (p.kakutei) { S.kakutei++; add('kakutei', p.rarity >= 3); continue; }
    if (p.reverse) { S.reverse++; add('reverse', p.rarity >= 3); }
    if (p.pre) add('pre', p.rarity >= 2);
    if (p.hibi === 2) add('hibi2', p.rarity >= 2);
    if (p.hibi === 3) add('hibi3', p.rarity >= 3);
    if (p.cutin) add(p.cutin, p.rarity >= (p.cutin === 'chance' ? 2 : 3));
    if (p.cats) add('cat2', p.rarity >= 3);
    if (p.gase) S.gase++;
    if (!p.pre && p.hibi === 1 && !p.cutin && !p.cats && !p.reverse) S.quiet++;
  }
  return S;
}

function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

if (typeof module !== 'undefined') module.exports = { CFG, decide, decideTen, simulate, newState, mulberry, KAKUTEI_TYPES, PRE_TYPES, REVERSE_TYPES };

// ===== 10連（まとめて1回の演出。基準は「10こ の なかに にじいろ いじょう が あるか」） =====
const CFG10 = {
  thr: 4,                 // にじいろ以上
  pre:      { rate: 0.30, rel: 0.75 },
  slowspin: { rate: 0.15, rel: 0.85, flashy: true },  // まわらない→こうそく回転
  cutin:    { chance: { rate: 0.18, rel: 0.70 }, dai: { rate: 0.08, rel: 0.85, flashy: true }, geki: { rate: 0.04, rel: 0.97, flashy: true } },
  shakeP: 0.42,           // にじいろ以上が あるとき、そのカプセルが ふるえる
  shakeGase: 0.015,        // ない とき（ガセ）
  blackoutP: 0.26,        // げきレア以上が 2こ いじょう の とき 停電（ひかった かず＝げきレア以上の かず）
  morelightP: 0.36,        // にじいろ以上が あるとき「もう1こ ひかった！」（かず＝にじいろ以上の かず）
  lateP: 0.22, lateGase: 0.01, // にじいろ以上を さいごに まわして おくれて ころがす
  twinP: 0.12,            // げきレア以上 2こ いじょう で ふたごマシン（かくてい）
  hugP: 0.12,             // にじいろ以上 で ねこが だっこ（かくてい）
  maxStack: 3,
};

function decideTen10(st, rnd) {
  const items = [];
  for (let i = 0; i < 10; i++) items.push(decide(st, rnd).rarity);
  if (!items.some(r => r >= 2)) items[9] = 2;
  const n3 = items.filter(r => r >= 3).length, n4 = items.filter(r => r >= 4).length;
  const good = n4 >= 1;
  const pg = 1 - Math.pow(1 - pAtLeast(4), 10);
  const c = e => good ? e.rate * e.rel / pg : e.rate * (1 - e.rel) / (1 - pg);
  const plan = { items, n3, n4, good, pre: null, slowspin: false, cutin: null, shake: [], blackout: false, morelight: 0, late: false, twin: false, hug: -1, gase: false, kakutei: null };
  // かくてい
  if (n3 >= 2 && rnd() < CFG10.twinP) plan.twin = true;
  if (good && rnd() < CFG10.hugP) plan.hug = items.findIndex(r => r >= 4);
  if (rnd() < c(CFG10.pre)) plan.pre = pick(PRE_TYPES.filter(p => p.id !== st.lastPre), rnd).id;
  if (rnd() < c(CFG10.slowspin)) plan.slowspin = true;
  plan.cutin = categorical(Object.entries(CFG10.cutin).map(([k, e]) => [k, c(e)]), rnd);
  if (good && rnd() < CFG10.shakeP) plan.shake = items.map((r, i) => r >= 4 ? i : -1).filter(i => i >= 0).slice(0, 2);
  else if (!good && rnd() < CFG10.shakeGase) plan.shake = [items.indexOf(Math.max(...items))];
  if (n3 >= 2 && rnd() < CFG10.blackoutP) plan.blackout = true;
  if (good && rnd() < CFG10.morelightP) plan.morelight = n4;
  if ((good && rnd() < CFG10.lateP) || (!good && rnd() < CFG10.lateGase)) {
    plan.late = true;
    const bi = items.indexOf(Math.max(...items));
    [items[bi], items[9]] = [items[9], items[bi]];
    plan.shake = plan.shake.map(i => i === bi ? 9 : (i === 9 ? bi : i));
    if (plan.hug === bi) plan.hug = 9; else if (plan.hug === 9) plan.hug = bi;
  }
  // かさねすぎない（にじいろ以上が ないとき）／ガセの しばり
  if (!good) {
    plan.twin = plan.twin; // げきレア2こ以上は にじいろ なしでも ありうる（うそではない）
    const keys = ['pre', 'slowspin', 'cutin', 'shake', 'late'].filter(k => k === 'shake' ? plan.shake.length : plan[k]);
    while (keys.length > CFG10.maxStack) {
      const k = keys.splice(Math.floor(rnd() * keys.length), 1)[0];
      if (k === 'shake') plan.shake = []; else plan[k] = k === 'cutin' ? null : (k === 'pre' ? null : false);
    }
    const flashy = plan.slowspin || plan.cutin === 'dai' || plan.cutin === 'geki' || plan.shake.length || plan.late;
    if (flashy) {
      if (st.gaseToday >= CFG.gasePerDay || st.lastGase || st.needHonest) {
        plan.slowspin = false; plan.shake = []; plan.late = false;
        if (plan.cutin === 'dai' || plan.cutin === 'geki') plan.cutin = 'chance';
      } else plan.gase = true;
    }
  }
  if (plan.gase) { st.gaseToday++; st.lastGase = true; st.needHonest = true; }
  else { st.lastGase = false; if (good && (plan.slowspin || plan.cutin === 'dai' || plan.cutin === 'geki' || plan.shake.length || plan.late)) st.needHonest = false; }
  if (plan.pre) st.lastPre = plan.pre;
  plan.quiet = !plan.pre && !plan.slowspin && !plan.cutin && !plan.shake.length && !plan.blackout && !plan.morelight && !plan.late && !plan.twin && plan.hug < 0;
  return plan;
}

function simulate10(n, rnd) {
  const st = newState();
  const S = { n, good: 0, quiet: 0, gase: 0, eff: {} };
  const add = (k, ok) => { const e = S.eff[k] || (S.eff[k] = { c: 0, ok: 0 }); e.c++; if (ok) e.ok++; };
  for (let i = 0; i < n; i++) {
    st.dayPulls = 0; // 10れんは 1日 3かい くらい と みなす
    if (i % 3 === 0) st.gaseToday = 0;
    const p = decideTen10(st, rnd);
    if (p.good) S.good++;
    if (p.quiet) S.quiet++;
    if (p.gase) S.gase++;
    if (p.pre) add('pre', p.good); if (p.slowspin) add('slowspin', p.good); if (p.cutin) add(p.cutin, p.good);
    if (p.shake.length) add('shake', p.shake.every(k => p.items[k] >= 4)); if (p.blackout) add('blackout', true);
    if (p.morelight) add('morelight', true); if (p.late) add('late', p.items[9] >= 4); if (p.twin) add('twin', p.n3 >= 2); if (p.hug >= 0) add('hug', p.items[p.hug] >= 4);
  }
  return S;
}
if (typeof module !== 'undefined') Object.assign(module.exports, { CFG10, decideTen10, simulate10 });
