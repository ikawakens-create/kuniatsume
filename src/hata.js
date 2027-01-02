// 国の 名前を 出す ところに、かならず こっきを つける（本人の きまり、2027-01-02）
// mukeru(win, MAP, ne) = その 下の 文字に 国の 名前が 出たら、前に こっきを 入れる。MAP = { 名前: こっきの 絵 }
// つけたく ない ところ（こっきの クイズの こたえなど）は data-nohata を つける
const ATO = '(?![ァ-ヴー])', MAE = /([ァ-ヴー]|みなみ ?|きた|ちゅうおう|なか|ラテン)$/; // 「みなみアメリカ」「タイヤ」などには つけない（古い Safari の ために、うしろ読みの 書き方は つかわない）
export function mukeru(win, MAP, ne, dake, ato) { // dake = この 中だけ（なければ ぜんぶ）
  const doc = win.document, KU = Object.keys(MAP).sort((a, b) => b.length - a.length), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const RE = new RegExp(`(?:${KU.map(k => esc(k) + (k === 'にほん' ? '(?!ご|かい)' : '')).join('|')})${ATO}`, 'g');
  if (!doc.getElementById('hataS')) { const s = doc.createElement('style'); s.id = 'hataS'; s.textContent = '.hn{white-space:nowrap}.hn.nagai{white-space:inherit}hata-k{display:inline-block;position:static;background:#fff center/cover no-repeat;width:1.13em;height:.85em;margin:0 .18em 0 0;padding:0;border:0;border-radius:.12em;box-shadow:0 0 0 1px #0003;vertical-align:-.08em;transform:none;animation:none;filter:none;pointer-events:none}'; doc.head.append(s); }
  const e = n => { const i = doc.createElement('hata-k'); i.style.backgroundImage = `url("${MAP[n]}")`; return i; }; // img に しない（お話の ページが querySelector('img') で 絵を かえる ため）
  win.hataK = n => (MAP[n] ? e(n) : '');
  const naosu = t => {
    const p = t.parentElement, s = t.data;
    if (!p || s.length < 2 || dake && !p.closest(dake) || p.closest('.hn,[data-nohata],script,style,svg,title')) return;
    for (const k of [t.previousSibling, t.nextSibling]) if (k && k.nodeName === 'WBR') return;
    if (t.previousSibling && t.previousSibling.nodeName === 'HATA-K') return;
    // 1字ずつ 出る せりふは、ぜんぶの 文で 名前を さがす（「インドネシア」の とちゅうで インドの こっきを 出さない）
    const z = p._zen && p._zen.startsWith(s) ? p._zen : s, M = [...z.matchAll(RE)].filter(m => m.index < s.length && !MAE.test(z.slice(0, m.index))); if (!M.length) return;
    const f = doc.createDocumentFragment(); let k = 0;
    for (const m of M) {
      let a = m.index, o = Math.min(s.length, a + m[0].length); // 「 や 、 が 行の はしに のこらない ように いっしょに つつむ
      if (a > k && s[a - 1] === '「') a--; o += /^(?:だよ|だね|だ|[はがのをにへもと])?[、。！？!?」]*/.exec(s.slice(o))[0].length;
      if (a > k) f.append(s.slice(k, a));
      if (s[a] === '「' && a > 0) f.append(doc.createElement('wbr')); // 「 の まえでは 行を かえて よい
      const h = doc.createElement('span'); h.className = 'hn' + (m[0].length > 8 ? ' nagai' : ''); h.append(...(a < m.index ? ['「'] : []), e(m[0]), s.slice(m.index, k = o)); f.append(h);
    }
    if (k < s.length) f.append(s.slice(k));
    if (f.childNodes.length > 1 && /flex|grid/.test(win.getComputedStyle(p).display)) { const w = doc.createElement('span'); w.append(f); t.replaceWith(w); } else t.replaceWith(f);
  };
  const miru = n => { if (n.nodeType === 3) return naosu(n); if (n.nodeType !== 1) return; const w = doc.createTreeWalker(n, 4), a = []; while (w.nextNode()) a.push(w.currentNode); a.forEach(naosu); };
  win.hataMiru = miru;
  new win.MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(n => n.isConnected && miru(n)); else if (m.target.isConnected) naosu(m.target); ato && ato(l); }).observe(ne, { childList: true, subtree: true, characterData: true });
  miru(ne);
}
// 地図（canvas）に 書く 国の 名前。名前だけの 文字なら、左に こっきを かく
export function mukeruE(win, MAP) {
  const C = win.CanvasRenderingContext2D.prototype, E = {};
  for (const k of ['strokeText', 'fillText']) {
    const moto = C[k];
    C[k] = function (t, x, y, ...o) {
      if (!Object.prototype.hasOwnProperty.call(MAP, t)) return moto.call(this, t, x, y, ...o);
      const px = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 16])[1]), h = px * .85, w = h * 4 / 3, g = px * .22, tw = this.measureText(t).width, c = this.textAlign === 'center';
      const x0 = c ? x - (tw + w + g) / 2 : x; moto.call(this, t, c ? x + (w + g) / 2 : x + w + g, y, ...o);
      if (k === 'strokeText') return;
      const i = E[t] || (E[t] = Object.assign(new win.Image(), { src: MAP[t] })); if (!i.complete || !i.naturalWidth) return;
      const yy = y - px * .78; this.save(); this.shadowColor = 'transparent'; this.fillStyle = '#fff'; this.fillRect(x0 - 2, yy - 2, w + 4, h + 4); this.drawImage(i, x0, yy, w, h); this.restore();
    };
  }
}
