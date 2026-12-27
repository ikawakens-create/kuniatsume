// なにを 出すか：レア度と 演出が 決まった あとに、景品を 1つ えらぶ（だから レア度の 割合は 変わらない）
// 70% は 買った国の 置物、30% は おうちの景品（家具・壁紙・床・外装）
export const PICK = { home: .3, kinds: { furn: 60, wall: 20, floor: 10, house: 10 }, own: .5 };

// ガチャで 出すのは、本物の絵が ある 景品だけ（仮の絵の ものは、絵が できたら しぜんに 出る ように なる）
export const deru = items => items.filter(i => i.art);

// items: { r, kind, c }（c = 国の id、共通は null）。own: 買った国の Set
export function pick(items, r, own, rnd = Math.random) {
  const at = a => a[Math.floor(rnd() * a.length)];
  const of = (k, mine) => items.filter(i => i.r === r && i.kind === k && (mine ? i.c != null && own.has(i.c) : i.c == null));
  if (rnd() >= PICK.home) { const a = of('item', true); if (a.length) return at(a); }
  // その レア度が ある 種類の なかから えらぶ（なければ ほかの 種類に なる。レア度は 下げない）
  const ks = Object.keys(PICK.kinds).map(k => ({ w: PICK.kinds[k], mine: of(k, true), all: of(k, false) })).filter(k => k.mine.length || k.all.length);
  let t = rnd() * ks.reduce((s, k) => s + k.w, 0);
  const k = ks.find(k => (t -= k.w) < 0) || ks[ks.length - 1];
  return at(!k.all.length || (k.mine.length && rnd() < PICK.own) ? k.mine : k.all);
}
