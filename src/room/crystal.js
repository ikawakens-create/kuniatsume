// くにあつめの 雪の 結晶（まるい しずくと 葉っぱの 形）。まどの かざり・ゆか・シャンデリアで おなじ 形を 使う
const p1 = v => Math.round(v * 10) / 10;
// r = 大きさ、c = 線の 色、w = 線の 太さ、f = 中を ぬる 色
export function crystal(r, c, w = 2, f = 'none') {
  const q = k => p1(r * k), leaf = `M0 ${-q(.2)}Q${q(.17)} ${-q(.38)} 0 ${-q(.6)}Q${-q(.17)} ${-q(.38)} 0 ${-q(.2)}z`;
  const arm = `<path d="${leaf}" fill="${f}"/><path d="M0 ${-q(.6)}V${-q(.82)}M0 ${-q(.66)}Q${q(.13)} ${-q(.68)} ${q(.2)} ${-q(.82)}M0 ${-q(.66)}Q${-q(.13)} ${-q(.68)} ${-q(.2)} ${-q(.82)}"/><circle cy="${-q(.89)}" r="${q(.07)}" fill="${f}"/><circle cx="${q(.21)}" cy="${-q(.86)}" r="${q(.035)}" fill="${c}"/><circle cx="${-q(.21)}" cy="${-q(.86)}" r="${q(.035)}" fill="${c}"/>`;
  return `<g fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${arm}</g><path transform="rotate(${a + 30})" d="M0 ${-q(.13)}V${-q(.36)}"/><circle transform="rotate(${a + 30})" cy="${-q(.42)}" r="${q(.05)}" fill="${f}"/>`).join('')}<circle r="${q(.13)}" fill="${f}"/></g>`;
}
