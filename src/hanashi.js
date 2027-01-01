// お話（hanashi/1/）を ゲームの 上に ひらく。お話は 別の ページなので、こわれても ゲームと 保存データに 広がらない
// 保存は S.hanashi = { 1: { ba: どこまで 見たか, ok: さいごまで 見た, kuni: 国を もらった } }。古い データには ない
const KUNI = [356, 818, 392]; // インド・エジプト・日本

export function initHanashi(D) {
  let box = null, fr = null, moratta = null;
  const T = () => { const S = D.S(), h = S.hanashi || (S.hanashi = {}); return h[1] || (h[1] = { ba: 0 }); };
  const url = f => 'hanashi/1/' + f;

  async function open() {
    if (box) return;
    box = document.createElement('div'); box.id = 'hanashi';
    box.innerHTML = '<div class="hmachi"><img src="hanashi/kao.webp" alt=""><p>おはなしを よみこみちゅう…</p><button class="big">やめる</button></div>';
    box.querySelector('button').onclick = close;
    document.body.append(box);
    const me = box;
    const ok = await fetch(url('index.html')).then(r => r.ok && r.text()).then(t => /id="hako"/.test(t || '')).catch(() => false);
    if (box !== me) return;
    if (!ok) { D.toast('でんぱの ある ところで みてね'); close(); return; }
    fr = document.createElement('iframe');
    fr.title = 'おはなし'; fr.allow = 'autoplay';
    fr.src = url('index.html') + `#ba=${T().ba || 0}&oto=${D.S().sound ? 1 : 0}`;
    box.append(fr);
  }

  // 3か国を もらう（1回だけ）。無料の 10か国が のこって いれば、そこから つかう
  function morau() {
    const t = T(), m = D.S().modes.name;
    if (t.kuni) return;
    t.kuni = true;
    moratta = KUNI.filter(id => !m.owned[id]);
    for (const id of moratta) { m.owned[id] = { t: Date.now() }; if (m.free > 0) m.free--; }
  }

  function close() {
    if (!box) return;
    box.remove(); box = fr = null;
    const S = D.S(), get = moratta; moratta = null;
    if (get && get.length) { S.mode = 'name'; S.seenHelp = true; }
    D.save(); D.render();
    if (get && get.length) {
      const nokori = S.modes.name.free;
      D.sheet('hanashiget', `<div class="help hget"><h3>おはなしの くにを ゲット！</h3>
        <div class="hkuni">${get.map(id => `<div>${D.flag(id, 'lg')}<b>${D.C.get(id).name}</b></div>`).join('')}</div>
        ${nokori ? `<p>あと <b>${nokori}か国</b> えらぶと、クイズで あそべるよ。<br>すきな くにを さわって えらんでね</p>` : '<p>クイズに でてくるよ。どこに あるか おぼえてるかな？</p>'}
        <button class="big green" data-act="sclose">つぎへ</button></div>`);
      D.sfx('buy');
    }
  }

  // オフラインでも また 見られるように、のこりの 絵と 声を しまって おく（sw.js が しまう）
  async function shimau(files) {
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    for (const f of ['index.html', ...files]) await fetch(url(f)).catch(() => {});
  }

  addEventListener('message', e => {
    if (!fr || e.source !== fr.contentWindow || e.origin !== location.origin || !e.data || !e.data.hanashi) return;
    const t = T(), d = e.data;
    if (d.t === 'ba') { t.ba = Math.max(0, Math.min(4, d.n | 0)); D.save(); }
    else if (d.t === 'owari') { t.ok = true; t.ba = 0; morau(); D.save(); if (Array.isArray(d.f)) shimau(d.f); }
    else if (d.t === 'tobasu') { morau(); D.save(); close(); }
    else if (d.t === 'tojiru') close();
  });

  return {
    open,
    isOpen: () => !!box,
    // はじめての 人だけ、ひらいたら すぐ お話を はじめる
    hajimete() {
      const S = D.S();
      if (box) return true;
      if (S.seenHelp || S.hanashi || Object.values(S.modes).some(m => Object.keys(m.owned).length)) return false;
      T(); D.hajimeru(); D.save(); open(); return true;
    },
    button() {
      const t = (D.S().hanashi || {})[1] || {};
      return `<button class="hbtn" data-act="hanashi" aria-label="おはなしを みる"><img src="hanashi/kao.webp" alt=""><span>${t.ba ? 'つづき' : 'おはなし'}</span></button>`;
    },
  };
}
