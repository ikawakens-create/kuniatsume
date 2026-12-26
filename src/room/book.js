// ずかん：国ごと・テーマごとの 枠が 最初から あり、ガチャで 当てると うまる
import { THEMES, CAN_SET, taken, gotOf, reached, ready } from './themes.js';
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
  let chip = 'all', io = null, tab = 'kuni', niwa = false; // niwa = テーマの「にわ」を 見て いる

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
  // ---- テーマ ----
  const gift = g => THEMES.some(t => (g === undefined || t.garden === g) && ready(D.S(), t, count).length > 0); // もらえる ごほうびが あるか（g = にわ だけ／へや だけ）
  const mine = () => THEMES.filter(t => t.garden === niwa);
  function theme(t) {
    const n = gotOf(t, count), all = t.list.length, done = taken(D.S(), t.id);
    const pr = t.prizes.map(([k, c]) => done.includes(k) ? `<span class="tg done"><b>${k}こ</b>✔ もらった</span>` : reached(t, k, count) ? `<button type="button" class="tg on" data-prize="${t.id}:${k}"><b>${k}こ</b>🎁 ${c.toLocaleString()} もらう</button>` : `<span class="tg"><b>${k}こ</b>${D.coin(c)}</span>`).join('');
    return `<section class="bp" data-theme="${t.id}"><h3>${D.FLAGS[t.mark] ? `<img src="${D.FLAGS[t.mark]}" alt="">` : `<i>${t.mark}</i>`}<span>${t.name}</span><em class="${n === all ? 'full' : ''}">${n === all ? '👑 ' : ''}${n} / ${all}</em></h3><div class="tgs${t.prizes.length > 3 ? ' four' : ''}">${pr}</div><div class="bg">${t.list.map(id => cell(items.get(id))).join('')}</div>${n >= CAN_SET ? `<button type="button" class="tset" data-set="${t.id}">このセットで かざる</button>` : `<p class="tnote">あと ${CAN_SET - n}こで「このセットで かざる」が つかえるよ</p>`}</section>`;
  }
  function list() {
    if (tab === 'theme') {
      // もらえる ものが ある テーマを 上に
      const el = box.querySelector('.blist'), g = t => ready(D.S(), t, count).length > 0;
      el.innerHTML = [...mine().filter(g), ...mine().filter(t => !g(t))].map(theme).join(''); el.scrollTop = 0; fill(el);
      return;
    }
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
  function show(keep) {
    chip = 'all'; if (!keep) tab = 'kuni';
    if (io) io.disconnect();
    const n = [...items.keys()].filter(id => count(id) > 0).length, full = mine().filter(t => gotOf(t, count) === t.list.length).length;
    box.innerHTML = `<div class="btabs">${[['kuni', 'くに'], ['theme', 'テーマ']].map(([k, t]) => `<button type="button" data-btab="${k}" class="${k === tab ? 'on' : ''}">${t}${k === 'theme' && gift() ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>` +
      (tab === 'kuni' ? `<div class="bchips">${CHIPS.map(([k, t]) => `<button type="button" data-chip="${k}" class="${k === chip ? 'on' : ''}">${t}</button>`).join('')}</div><div class="bsum"><span>あつめた けいひん</span><b>${n} / ${items.size}</b></div>` : `<div class="bchips two">${[['t-room', 'へや', false], ['t-garden', 'にわ', true]].map(([k, t, g]) => `<button type="button" data-chip="${k}" class="${g === niwa ? 'on' : ''}">${t}${gift(g) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div><div class="bsum"><span>ぜんぶ そろった テーマ</span><b>${full} / ${mine().length}</b></div>`) + '<div class="blist"></div>';
    list();
  }
  function setTab(k) { if (k !== tab) { tab = k; show(true); } }
  // ごほうびを もらった あと、その テーマだけ 描きなおす（ならびは うごかさない）
  function refresh(id) {
    const e = box.querySelector(`[data-theme="${id}"]`), d = document.createElement('div'); d.innerHTML = theme(THEMES.find(t => t.id === id)); fill(d); e.replaceWith(d.firstChild);
    for (const [s, g] of [['.btabs'], ['[data-chip=t-room]', false], ['[data-chip=t-garden]', true]]) { const dot = box.querySelector(s + ' .dot'); if (dot && !gift(g)) dot.remove(); }
  }
  function askSet(id) {
    const t = THEMES.find(x => x.id === id), d = document.createElement('div'); d.className = 'bpop';
    d.innerHTML = `<div class="bcard" style="border-color:#12764f"><h3>「${t.name}」で かざる？</h3><p class="bask">いまの ${t.garden ? 'にわ' : 'へや'}は しまっておくよ。<br>もっている ものだけ ならべるよ。<br>あとで もとに もどせるよ。</p><div class="byn"><button type="button" data-do="bclose">やめる</button><button type="button" class="ok" data-goset="${id}">かざる</button></div></div>`;
    box.append(d);
  }
  function setChip(k) {
    if (k.startsWith('t-')) { niwa = k === 't-garden'; return show(true); }
    chip = k; box.querySelectorAll('[data-chip]').forEach(b => b.classList.toggle('on', b.dataset.chip === k)); list(); }
  function open(id) {
    const i = items.get(id), p = pages.find(q => q.key === (i.a2 || '')), [cls, st] = rar(i), d = document.createElement('div');
    d.className = 'bpop'; d.dataset.do = 'bclose';
    d.innerHTML = `<div class="bcard ${cls}"${st}><div class="bpic" data-pic="${id}">${pic(id, 'bb')}</div><h3>${i.name}</h3><p>${p.key ? `<img src="${D.FLAGS[p.key]}" alt="">` : ''}${p.name}</p><p class="brar">${RN[i.r]}・${count(id)}こ もってる</p><span class="rgo">とじる</span></div>`;
    box.append(d);
  }
  const shut = () => { const d = box.querySelector('.bpop'); if (d) d.remove(); };
  // 絵が 読みこめなかった ときに 仮の絵へ かえる
  const redraw = id => box.querySelectorAll(`[data-pic="${id}"]`).forEach(e => { if (e.firstChild) e.innerHTML = pic(id, e.className === 'bpic' ? 'bb' : 'bk'); });
  return { show, setTab, refresh, askSet, gift, setChip, open, shut, redraw, clear() { if (io) io.disconnect(); box.innerHTML = ''; } };
}
