// ずかん：国ごと・テーマごとの 枠が 最初から あり、ガチャで 当てると うまる
import { PRICE, canSwap, ownedCountries } from '../gacha/atsume.js';
import { KANA } from '../gacha/kana.js';
import { sotoNiwa } from './carnival.js';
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
  // 仮の絵の ものは ガチャで 出ないので、もっている とき だけ 見せる（とれない 空きを のこさない）
  const mieru = i => i.art || count(i.id) > 0;
  const got = p => p.list.reduce((n, i) => n + (count(i.id) > 0), 0);
  let chip = 'all', io = null, tab = 'kuni', niwa = false; // niwa = テーマの「にわ」を 見て いる

  const rar = i => RC[i.r] === 'rainbow' ? ['rb', ''] : ['', ` style="border-color:${RC[i.r]}"`];
  function cell(i) {
    const n = count(i.id);
    if (!n) return '<div class="bc no"><b>?</b><span>？？？</span></div>';
    const [cls, st] = rar(i);
    return `<button type="button" class="bc ${cls}" data-zk="${i.id}"${st}><span class="ri" data-pic="${i.id}"></span><span class="rn">${i.name}</span>${n > 1 ? `<em>×${n}</em>` : ''}</button>`;
  }
  // ---- かけら こうかん（テーマの まだ ない もの。影の 形を 見せる） ----
  const wallet = () => (D.S().gacha && D.S().gacha.kakera) || 0;
  const idOf = {}; for (const c of D.C.values()) idOf[c.a2] = c.id;
  const swapOf = i => canSwap({ r: i.r, c: i.a2 ? idOf[i.a2] : null }, { count: count(i.id), own: ownedCountries(D.S()), kakera: wallet() });
  const kuni = i => KANA[i.a2] || D.C.get(idOf[i.a2]).name;
  function shade(i) {
    if (count(i.id)) return cell(i);
    const s = swapOf(i), flat = i.kind === 'wall' || i.kind === 'floor';
    return `<button type="button" class="bc sil" data-kou="${i.id}"><span class="ri" data-pic="${i.id}"></span>${flat ? '<b class="q">?</b>' : ''}<span class="kk ${s}">${s === 'kuni' ? `<img src="${D.FLAGS[i.a2]}" alt="">かうと でる` : s === 'short' ? `あと ${PRICE[i.r] - wallet()}こ` : `かけら ${PRICE[i.r]}`}</span></button>`;
  }
  const kinfo = () => `<span>かけらで こうかん できるよ</span><b>かけら ${wallet().toLocaleString()}</b>`;
  const where = id => { const j = sotoNiwa(id); return j ? `<p class="bask">「${j.name}」に でるよ。</p>` : ''; }; // 庭の 外の 景品
  let openAt = 0;
  function koukan(id) {
    const i = items.get(id), s = swapOf(i), [cls, st] = rar(i), d = document.createElement('div'); if (s === 'have') return;
    d.className = 'bpop';
    d.innerHTML = `<div class="bcard ${cls}"${st}><div class="bpic" data-pic="${id}">${pic(id, 'bb')}</div><h3>${i.name}</h3><p class="brar">${RN[i.r]}</p>${where(id)}` +
      (s === 'kuni' ? `<p class="kmsg"><span>${kuni(i)}を かうと、<br>ガチャで でるよ。<br>かけらでも こうかん できるよ。</span></p>` : s === 'short' ? `<div class="kx"><span>かけら ${wallet()}</span><span>あと ${PRICE[i.r] - wallet()}こ</span></div><p class="kmsg"><span>ガチャの クイズに せいかいすると、<br>かけらが もらえるよ。</span></p>` : `<div class="kx"><span>かけら ${wallet()}</span><span>→</span><span>のこり ${wallet() - PRICE[i.r]}</span></div>`) +
      (s === 'ok' ? `<div class="byn"><button type="button" data-do="bclose">やめる</button><button type="button" class="ok kou" data-swap="${id}">こうかんする</button></div>` : '<button type="button" class="rgo" data-do="bclose">とじる</button>') + '</div>';
    box.append(d); openAt = Date.now();
  }
  const settled = () => Date.now() - openAt > 450; // つづけて タップした 指で、すぐ こうかん しない ように
  // こうかんした あと。その ものが 入って いる テーマと、足りる・足りないが かわる ほかの テーマも 描きなおす（ならびは うごかさない）
  function swapped(id) {
    shut(); const el = box.querySelector('.blist'), top = el.scrollTop;
    for (const e of [...box.querySelectorAll('[data-theme]')]) refresh(e.dataset.theme);
    el.scrollTop = top; box.querySelector('.kinfo').innerHTML = kinfo(); box.querySelector('.bsum b').textContent = fullText();
    open(id); box.querySelector('.bcard').insertAdjacentHTML('afterbegin', '<p class="kgot">こうかん したよ！</p>');
  }
  function page(p) {
    const list = p.list.filter(mieru), n = got(p), all = list.length;
    return `<section class="bp"><h3>${p.key ? `<img src="${D.FLAGS[p.key]}" alt="">` : '<i>🏠</i>'}<span>${p.name}${p.terr ? '<small class="tbadge">地域</small>' : ''}</span><em class="${n === all ? 'full' : ''}">${n === all ? '👑 ' : ''}${n} / ${all}</em></h3><div class="bg">${list.map(cell).join('')}</div></section>`;
  }
  // 絵は、画面に 近づいた 枠だけ 入れる（数が 多いので）
  const fill = s => s.querySelectorAll('[data-pic]:empty').forEach(e => { e.innerHTML = pic(e.dataset.pic, 'bk'); });
  // ---- テーマ ----
  const gift = g => THEMES.some(t => (g === undefined || t.garden === g) && ready(D.S(), t, count).length > 0); // もらえる ごほうびが あるか（g = にわ だけ／へや だけ）
  const mine = () => THEMES.filter(t => t.garden === niwa);
  const focusId = () => D.S().gacha && D.S().gacha.room;
  const fullText = () => `${mine().filter(t => gotOf(t, count) === t.list.length).length} / ${mine().length}`;
  function theme(t) {
    const n = gotOf(t, count), all = t.list.length, done = taken(D.S(), t.id);
    const pr = t.prizes.map(([k, c]) => done.includes(k) ? `<span class="tg done"><b>${k}こ</b>✔ もらった</span>` : reached(t, k, count) ? `<button type="button" class="tg on" data-prize="${t.id}:${k}"><b>${k}こ</b>🎁 ${c.toLocaleString()} もらう</button>` : `<span class="tg"><b>${k}こ</b>${D.coin(c)}</span>`).join('');
    return `<section class="bp" data-theme="${t.id}"><h3>${D.FLAGS[t.mark] ? `<img src="${D.FLAGS[t.mark]}" alt="">` : `<i>${t.mark}</i>`}<span>${t.name}</span>${t.id === focusId() ? `<small class="kfoc">あつめたい ${t.garden ? 'にわ' : 'へや'}</small>` : ''}<em class="${n === all ? 'full' : ''}">${n === all ? '👑 ' : ''}${n} / ${all}</em></h3><div class="tgs${t.prizes.length > 3 ? ' four' : ''}">${pr}</div><div class="bg">${t.list.map(id => shade(items.get(id))).join('')}</div>${n >= CAN_SET ? `<button type="button" class="tset" data-set="${t.id}">このセットで かざる</button>` : `<p class="tnote">あと ${CAN_SET - n}こで「このセットで かざる」が つかえるよ</p>`}</section>`;
  }
  function list() {
    if (tab === 'theme') {
      // もらえる ものが ある テーマを 上に。つぎに あつめたい へや
      const el = box.querySelector('.blist'), g = t => ready(D.S(), t, count).length > 0;
      el.innerHTML = mine().sort((a, b) => g(b) - g(a) || (b.id === focusId()) - (a.id === focusId())).map(theme).join(''); el.scrollTop = 0; fill(el);
      return;
    }
    let ps = pages.filter(p => p.list.some(mieru) && (chip === 'all' || (chip === 'have' ? got(p) > 0 : p.reg === chip)));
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
    const n = [...items.keys()].filter(id => count(id) > 0).length;
    box.innerHTML = `<div class="btabs">${[['kuni', 'くに'], ['theme', 'テーマ']].map(([k, t]) => `<button type="button" data-btab="${k}" class="${k === tab ? 'on' : ''}">${t}${k === 'theme' && gift() ? '<i class="dot"></i>' : ''}</button>`).join('')}</div>` +
      (tab === 'kuni' ? `<div class="bchips">${CHIPS.map(([k, t]) => `<button type="button" data-chip="${k}" class="${k === chip ? 'on' : ''}">${t}</button>`).join('')}</div><div class="bsum"><span>あつめた けいひん</span><b>${n} / ${[...items.values()].filter(mieru).length}</b></div>` : `<div class="bchips two">${[['t-room', 'へや', false], ['t-garden', 'にわ', true]].map(([k, t, g]) => `<button type="button" data-chip="${k}" class="${g === niwa ? 'on' : ''}">${t}${gift(g) ? '<i class="dot"></i>' : ''}</button>`).join('')}</div><div class="bsum"><span>ぜんぶ そろった テーマ</span><b>${fullText()}</b></div><div class="kinfo">${kinfo()}</div>`) + '<div class="blist"></div>';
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
    d.innerHTML = `<div class="bcard ${cls}"${st}><div class="bpic" data-pic="${id}">${pic(id, 'bb')}</div><h3>${i.name}</h3><p>${p.key ? `<img src="${D.FLAGS[p.key]}" alt="">` : ''}${p.name}</p><p class="brar">${RN[i.r]}・${count(id)}こ もってる</p>${where(id)}<span class="rgo">とじる</span></div>`;
    box.append(d);
  }
  const shut = () => { const d = box.querySelector('.bpop'); if (d) d.remove(); };
  // 絵が 読みこめなかった ときに 仮の絵へ かえる
  const redraw = id => box.querySelectorAll(`[data-pic="${id}"]`).forEach(e => { if (e.firstChild) e.innerHTML = pic(id, e.className === 'bpic' ? 'bb' : 'bk'); });
  return { show, koukan, swapped, settled, setTab, refresh, askSet, gift, setChip, open, shut, redraw, clear() { if (io) io.disconnect(); box.innerHTML = ''; } };
}
