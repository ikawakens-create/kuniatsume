// くにゃんと おもいだす（hanashi/omoidasu/）を ゲームの 上に ひらく。お話の あとの ふくしゅう: 世界地図の 問題 10もんか、あつめた 国の パズル
// お話と おなじで 別の ページなので、こわれても 保存データに 広がらない。記ろくは S.hanashi.omo = { kai: あそんだ 回数, hame: { 地域: はめた 国 }, nigate: まちがえた 国, mae: さっき 出た 国, hira: パズルが できる 地域 }
const URL_ = 'hanashi/omoidasu/index.html';

export function initOmoidasu(D) {
  let box = null, fr = null, owatta = false;
  const own = () => D.S().modes.name.owned;
  const H = () => { const S = D.S(); return S.hanashi || (S.hanashi = {}); };
  function data() {
    const S = D.S(), ids = Object.keys(own()).map(Number), hata = {};
    for (const id of ids) hata[id] = D.FLAGS[D.C.get(id).a2];
    return { oto: S.sound ? 1 : 0, kuni: ids, hata, free: S.modes.name.free, o: D.ohanashi(), gohou: D.gohou(), omo: (S.hanashi || {}).omo };
  }
  // 記ろくは、形を たしかめてから しまう
  const kazu = a => (Array.isArray(a) ? a : []).filter(i => D.C.has(i) && own()[i]).slice(0, 250);
  function shimau(o) {
    if (!o) return;
    H().omo = { kai: Math.max(0, o.kai | 0), hame: Object.fromEntries(Object.entries(o.hame || {}).filter(([k]) => /^[a-z]{3}$/.test(k)).map(([k, a]) => [k, kazu(a)])), nigate: kazu(o.nigate), mae: kazu(o.mae), hira: (Array.isArray(o.hira) ? o.hira : []).filter(k => /^[a-z]{3}$/.test(k)) };
    D.save();
  }
  async function open() {
    if (box) return;
    owatta = false;
    box = document.createElement('div'); box.id = 'omoidasu';
    box.innerHTML = '<div class="hmachi"><img src="hanashi/kao.webp" alt=""><p>くにゃんを よんでるよ…</p><button class="big">やめる</button></div>';
    box.querySelector('button').onclick = close;
    document.body.append(box);
    const me = box, ok = await fetch(URL_).then(r => r.ok && r.text()).then(t => /id="yame"/.test(t || '')).catch(() => false);
    if (box !== me) return;
    if (!ok) { close(); D.dame(); return; }
    fr = document.createElement('iframe'); fr.title = 'くにゃんと おもいだす'; fr.allow = 'autoplay'; fr.src = URL_;
    box.append(fr);
  }
  function close() { if (!box) return; box.remove(); box = fr = null; D.render(); }
  addEventListener('message', e => {
    if (!fr || e.source !== fr.contentWindow || e.origin !== location.origin || !e.data || !e.data.omoidasu) return;
    const d = e.data;
    if (d.t === 'yoi') fr.contentWindow.postMessage({ omoidasu: 1, ...data() }, location.origin);
    else if (d.t === 'erabu') D.erabu(d.id);
    else if (d.t === 'oboe') shimau(d.omo);
    else if (d.t === 'owari' && !owatta) {
      owatta = true; shimau(d.omo);
      const k = Object.entries(d.kekka || {}).filter(([id]) => own()[id]).map(([id, ok]) => [+id, !!ok]);
      const coin = D.owari(d.shu === 's' ? k : [], Math.max(0, Math.min(10, d.n | 0)));
      fr.contentWindow.postMessage({ omoidasu: 1, coin }, location.origin);
    } else if (d.t === 'dame') { close(); D.dame(); }
    else if (d.t === 'yameru') close();
    else if (d.t === 'gacha') { close(); D.gacha(); }
  });
  return { open, close, isOpen: () => !!box, data };
}
