// あつめたい へや と かけら こうかん の 決まり（画面は gacha.js と room/book.js）
export const FOCUS = .25;                             // ガチャの この 割合で、えらんだ へやの まだ ない ものを 先に 出す
export const PRICE = [10, 15, 20, 35, 50, 75, 100];   // こうかんに いる かけら（レア度の じゅん）
export const DAY_KAKERA = 3;                          // その日 さいしょの せいかいで 足す かけら

// 国名・首都・国旗の どれか1つで 買った国（国の id の Set）
export function ownedCountries(S) { const s = new Set(); for (const m of Object.values(S.modes)) for (const id in m.owned) s.add(+id); return s; }

// 当たった レア度 r の 中から、えらんだ へや（list = 景品の id）の まだ ない ものを 1つ。なければ null（いつもの えらび方に なる）
// レア度は もう 決まって いるので、レア度の 割合は かわらない。買って いない 国の ものは 出さない
export function focusPick(items, r, own, list, count, rnd = Math.random) {
  if (rnd() >= FOCUS) return null;
  const a = items.filter(i => i.r === r && list.includes(i.id) && !count(i.id) && (i.c == null || own.has(i.c)));
  return a.length ? a[Math.floor(rnd() * a.length)] : null;
}

// こうかん できるか。ok = できる、have = もう ある、kuni = 国を まだ 買って いない、short = かけらが 足りない
export const canSwap = ({ r, c }, { count, own, kakera }) => count > 0 ? 'have' : c != null && !own.has(c) ? 'kuni' : kakera < PRICE[r] ? 'short' : 'ok';
