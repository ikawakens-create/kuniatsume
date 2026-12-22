// くにの クイズ：どの問題を 出すか、おぼえた問題を 休ませる しくみ（画面は gacha.js、問題は quiz.json ← data/quiz.tsv）
export const QUIZ = { item: .4, review: .3, rest: [3, 6, 25], tenMax: 3, tenRare: 2, reward1: 1, reward10: 3 };

export function loadQuiz(json) {
  const byC = {}, byItem = {};
  for (const [id, a2, pid, t, map, q, a, w1, w2, n] of json.list) {
    const x = { id, a2, t, map: !!map, q, a, w: [w1, w2], n };
    (pid ? byItem[pid] || (byItem[pid] = []) : byC[a2] || (byC[a2] = [])).push(x);
  }
  return { byC, byItem, maps: json.maps };
}
// st = { n: 出した かず, q: { 問題の id: [つづけて 正解した かず, いつまで 休むか] } }
export const newQuizState = () => ({ n: 0, q: {} });

// item = 出てくる 景品（a2 は 国。共通は 空）、own = 買った国の a2 の Set。出せる 問題が なければ null
export function pickQuiz(Z, st, item, own, rnd = Math.random) {
  const now = st.n + 1, any = a => a[Math.floor(rnd() * a.length)];
  const restTo = q => st.q[q.id] ? st.q[q.id][1] : 0, awake = q => restTo(q) <= now;
  const mine = Z.byC[item.a2], others = [...own].filter(c => c !== item.a2 && Z.byC[c]), its = Z.byItem[item.id] || [];
  if (!mine && !others.length) return null;
  const r = rnd();
  let list;
  if (r < QUIZ.item && its.some(awake)) list = its;
  else if (!mine || (others.length && r >= QUIZ.item && r < QUIZ.item + QUIZ.review)) list = Z.byC[any(others)]; // おさらい
  else list = mine;
  const ok = list.filter(awake);
  return ok.length ? any(ok) : list.slice().sort((a, b) => restTo(a) - restTo(b))[0];
}
// 答えを 記録する：まちがい→3問、1回 正解→6問、2回 つづけて 正解→25問 休む
export function markQuiz(st, q, right) {
  const now = ++st.n, streak = right ? (st.q[q.id] ? st.q[q.id][0] : 0) + 1 : 0;
  st.q[q.id] = [streak, now + QUIZ.rest[Math.min(2, streak)]];
}
// 10連で クイズを 出す 番号：スーパーレア以上から、レア度の 高い じゅんに 3つまで
export function tenQuiz(rars) {
  return new Set(rars.map((r, i) => [r, i]).filter(x => x[0] >= QUIZ.tenRare).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, QUIZ.tenMax).map(x => x[1]));
}
