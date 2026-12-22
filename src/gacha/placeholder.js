// 仮の絵：本物の絵（items/）が まだない 景品に つかう。種類の マーク ＋ 国旗
const MARK = {
  item: '<path d="M18 44h64v40a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#ffd9a8"/><rect x="13" y="32" width="74" height="15" rx="5" fill="#ffc27a"/><path d="M50 32c-8-16-26-16-23-5 2 6 14 6 23 5zm0 0c8-16 26-16 23-5-2 6-14 6-23 5z" fill="#ff8a7a"/><path d="M45 32h10v58H45z" fill="#ff8a7a"/>',
  furn: '<path d="M24 14h40a5 5 0 0 1 5 5v36H19V19a5 5 0 0 1 5-5z" fill="#9fdcc8"/><rect x="13" y="52" width="66" height="15" rx="6" fill="#6cc4aa"/><path d="M19 67h8v22h-8zM65 67h8v22h-8z" fill="#b98455"/>',
  wall: '<rect x="14" y="12" width="66" height="76" rx="4" fill="#ffe3ec"/><path d="M25 12h11v76H25zM47 12h11v76H47zM69 12h11v76H69z" fill="#ffb3c7"/><rect x="9" y="9" width="76" height="10" rx="5" fill="#e78aa5"/>',
  floor: '<path d="M50 22l42 24-42 24L8 46z" fill="#f0cf9c"/><path d="M29 34l42 24M50 22L8 46M71 34L29 58" stroke="#c9995c" stroke-width="3"/><path d="M8 46l42 24 42-24v9L50 79 8 55z" fill="#c9995c"/>',
  house: '<path d="M20 44h60v42a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" fill="#fff0cf"/><path d="M50 10l42 36H8z" fill="#ff8a7a"/><rect x="42" y="60" width="17" height="30" rx="3" fill="#b98455"/><rect x="26" y="54" width="11" height="11" rx="2" fill="#8fd0f5"/><rect x="64" y="54" width="11" height="11" rx="2" fill="#8fd0f5"/>',
};
export function placeholder(item, flag) {
  const kind = item.id.split('_')[0];
  return `<svg viewBox="0 0 100 100"><g stroke="#6b4a35" stroke-width="2.4" stroke-linejoin="round">${MARK[kind] || MARK.item}</g>` +
    (flag ? `<rect x="28" y="51" width="44" height="33" rx="3" fill="#fff" stroke="#6b4a35" stroke-width="2"/><image href="${flag}" x="30" y="53" width="40" height="29" preserveAspectRatio="xMidYMid slice"/>` : '') + '</svg>';
}
