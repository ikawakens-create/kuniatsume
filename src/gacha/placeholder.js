import { pattern } from '../room/pattern.js';
import { houseIcon } from '../room/house.js';
// 仮の絵：本物の絵（items/）が まだない 景品に つかう。置物と 家具は 種類の マーク ＋ 国旗、壁紙・床・おうちは へやと にわで 出る 絵と 同じ
const MARK = {
  item: '<path d="M18 44h64v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#ffd9a8"/><rect x="13" y="32" width="74" height="15" rx="5" fill="#ffc27a"/><path d="M50 32c-8-16-26-16-23-5 2 6 14 6 23 5zm0 0c8-16 26-16 23-5-2 6-14 6-23 5z" fill="#ff8a7a"/><path d="M45 32h10v58H45z" fill="#ff8a7a"/>',
  furn: '<path d="M24 14h40a5 5 0 0 1 5 5v36H19V19a5 5 0 0 1 5-5z" fill="#9fdcc8"/><rect x="13" y="52" width="66" height="15" rx="6" fill="#6cc4aa"/><path d="M19 67h8v22h-8zM65 67h8v22h-8z" fill="#b98455"/>',
};
let n = 0;
export function placeholder(item, flag, art) {
  if (item.kind === 'house') return houseIcon(item.id);
  if (item.kind === 'wall' || item.kind === 'floor') { const p = 'gp' + n++; return `<svg viewBox="0 0 100 100"><defs>${pattern(p, item.id, art)}</defs><rect x="4" y="4" width="92" height="92" rx="9" fill="url(#${p})" stroke="#6b4a35" stroke-width="2"/>${flag ? `<rect x="64" y="69" width="28" height="21.5" rx="2" fill="#fff"/><image href="${flag}" x="65.5" y="70.5" width="25" height="18.5" preserveAspectRatio="xMidYMid slice"/>` : ''}</svg>`; }
  return `<svg viewBox="0 0 100 100"><g stroke="#6b4a35" stroke-width="2.4" stroke-linejoin="round">${MARK[item.kind]}</g>` +
    (flag ? `<rect x="28" y="51" width="44" height="33" rx="3" fill="#fff" stroke="#6b4a35" stroke-width="2"/><image href="${flag}" x="30" y="53" width="40" height="29" preserveAspectRatio="xMidYMid slice"/>` : '') + '</svg>';
}
