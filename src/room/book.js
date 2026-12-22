// ずかん（くに）：国ごとの 枠が 最初から あり、ガチャで 当てると うまる
const RC = ['#b9c2cc', '#3b86e0', '#9b51f0', '#f0434f', 'rainbow', '#e9a400', '#25c3cf'];
const RN = ['ノーマル', 'レア', 'スーパーレア', 'げきレア', 'にじいろ', 'ちょう×3レア', 'ダイヤモンド']; // ガチャと 同じ
// [しぼりこみの なまえ, 画面の 文字]。countries.js の 地域の 順
const CHIPS = [['all', 'ぜんぶ'], ['have', 'あつめた'], ['アジア', 'アジア'], ['中東', 'ちゅうとう'], ['ヨーロッパ', 'ヨーロッパ'], ['アフリカ', 'アフリカ'], ['北・中央アメリカ', 'きた・ちゅうおう アメリカ'], ['南アメリカ', 'みなみアメリカ'], ['オセアニア', 'オセアニア'], ['any', 'どこでも']];

// D: { C 国, FLAGS }、items: 景品の Map、count: 持っている数、pic(id, 名前): 絵の SVG
export function initBook(D, box, { items, count, pic }) {
  // 国ごとの 枠。景品の ない 国・地域は 出さない。共通の 景品は「どこでも つかえる」
  const by = new Map();
  for (const i of items.values()) { const k = i.a2 || ''; if (!by.has(k)) by.set(k, []); by.get(k).push(i); }
  const pages = [];
  for (const c of D.C.values()) if (by.has(c.a2)) pages.push({ key: c.a2, name: c.name, reg: c.reg, terr: c.terr, list: by.get(c.a2) });
  if (by.has('')) pages.push({ key: '', name: 'どこでも つかえる', reg: 'any', list: by.get('') });
  const got = p => p.list.reduce((n, i) => n + (count(i.id) > 0), 0);
  let chip = 'all', io = null;

  const rar = i => RC[i.r] === 'rainbow' ? ['rb', ''] : ['', ` style="border-color:${RC[i.r]}"`];
  function cell(i) {
    const n = count(i.id);
    if (!n) return '<div class="bc no"><b>?</b><span>？？？</span></div>';
    const [cls, st] = rar(i);
    return `<button type="button" class="bc ${cls}" data-zk="${i.id}"${st}><span class="ri" data-pic="${i.id}"></span><span class="rn">${i.name}</span>${n > 1 ? `<em>×${n}</em>` : ''}</button>`;
  }
  function page(p) {
    const n = got(p), all = p.list.length;
    return `<section class="bp"><h3>${p.key ? `<img src="${D.FLAGS[p.key]}" alt="">` : '<i>🏠</i>'}<span>${p.name}${p.terr ? '<small class="tbadge">地域</small>' : ''}</span><em class="${n === all ? 'full' : ''}">${n === all ? '👑 ' : ''}${n} / ${all}</em></h3><div class="bg">${p.list.map(cell).join('')}</div></section>`;
  }
  // 絵は、画面に 近づいた 枠だけ 入れる（数が 多いので）
  const fill = s => s.querySelectorAll('[data-pic]:empty').forEach(e => { e.innerHTML = pic(e.dataset.pic, 'bk'); });
  function list() {
    let ps = pages.filter(p => chip === 'all' || (chip === 'have' ? got(p) > 0 : p.reg === chip));
    // あつめた 国を 上に（同じなら 国の 順の まま）
    ps = [...ps.filter(p => got(p) > 0), ...ps.filter(p => !got(p))];
    const el = box.querySelector('.blist');
    el.innerHTML = ps.map(page).join('') || '<div class="rnone">まだ ないよ。ガチャで あててね</div>';
    el.scrollTop = 0;
    if (io) io.disconnect();
    io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { fill(e.target); io.unobserve(e.target); } }, { root: el, rootMargin: '400px 0px' });
    el.querySelectorAll('.bp').forEach(s => io.observe(s));
  }
  function show() {
    chip = 'all';
    const n = [...items.keys()].filter(id => count(id) > 0).length;
    box.innerHTML = `<div class="bchips">${CHIPS.map(([k, t]) => `<button type="button" data-chip="${k}" class="${k === chip ? 'on' : ''}">${t}</button>`).join('')}</div><div class="bsum"><span>あつめた けいひん</span><b>${n} / ${items.size}</b></div><div class="blist"></div>`;
    list();
  }
  function setChip(k) { chip = k; box.querySelectorAll('[data-chip]').forEach(b => b.classList.toggle('on', b.dataset.chip === k)); list(); }
  function open(id) {
    const i = items.get(id), p = pages.find(q => q.key === (i.a2 || '')), [cls, st] = rar(i), d = document.createElement('div');
    d.className = 'bpop'; d.dataset.do = 'bclose';
    d.innerHTML = `<div class="bcard ${cls}"${st}><div class="bpic" data-pic="${id}">${pic(id, 'bb')}</div><h3>${i.name}</h3><p>${p.key ? `<img src="${D.FLAGS[p.key]}" alt="">` : ''}${p.name}</p><p class="brar">${RN[i.r]}・${count(id)}こ もってる</p><span class="rgo">とじる</span></div>`;
    box.append(d);
  }
  const shut = () => { const d = box.querySelector('.bpop'); if (d) d.remove(); };
  // 絵が 読みこめなかった ときに 仮の絵へ かえる
  const redraw = id => box.querySelectorAll(`[data-pic="${id}"]`).forEach(e => { if (e.firstChild) e.innerHTML = pic(id, e.className === 'bpic' ? 'bb' : 'bk'); });
  return { show, setChip, open, shut, redraw, clear() { if (io) io.disconnect(); box.innerHTML = ''; } };
}
