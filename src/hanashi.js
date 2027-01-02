// お話と まいご たんけんたい（hanashi/◯/）を ゲームの 上に ひらく。どれも 別の ページなので、こわれても ゲームと 保存データに 広がらない
// 保存は S.hanashi = { 1: {…}, m1: {…}, …, asobi }。1つずつは { ba: どこまで 見たか, ok: さいごまで 見た, kuni: 国を もらった }。古い データには ない
// asobi = 0 の ときだけ、つぎの お話は まだ 来ない（くにゃんと おもいだす・問題・パズルの どれかを 1回 あそぶと 1 に なる）。前からの データには ないので、すぐ 来る
// ren = まだ まわして いない ごほうびの 10れんの 数（お話を はじめて 見て、1回 あそぶと 1つ もらえる）、omo = おもいだすの 記ろく（omoidasu.js）
// omo: nk = くにゃんが「なんだっけ…」と きく ときの 言い方、te = 国ごとの 絵と ことば
const OHA = [
  { id: '1', n: 'はじめての しょうぶ', kao: 'hanashi/kao.webp', kuni: [356, 818, 392], max: 4, omo: { nk: 'おはなしで いった くに' } }, // インド・エジプト・日本
  { id: 'm1', n: 'まいごの リャマ', kao: 'hanashi/m1/ry_niko.webp', kuni: [604], max: 8, naka: 'リャマが なかまに なったよ！', omo: { nk: 'リャマの くに', te: { 604: ['m1/ry_niko', 'リャマの おうち…'] } } },
  { id: 'm2', n: 'ねむたい コアラ', kao: 'hanashi/m2/ko_niko.webp', kuni: [36], max: 8, naka: 'コアラが なかまに なったよ！', omo: { nk: 'コアラの くに', te: { 36: ['m2/ko_niko', 'コアラの おうち…'] } } },
  { id: 'm3', n: 'しましま しっぽの まいご', kao: 'hanashi/m3/w_niko.webp', kage: 'hanashi/m3/shippo.webp', kuni: [450], max: 8, naka: 'わんぽが なかまに なったよ！', omo: { nk: 'しましま しっぽの くに', te: { 450: ['m3/kz_tatsu', 'しましま しっぽの おうち…'] } } },
  { id: 'm4', n: 'トントン ポロロンの まいご', kao: 'hanashi/m4/uy.webp', kuni: [858, 600], max: 8, naka: 'カピバラと カエルが<br>なかまに なったよ！', omo: { nk: 'カピバラと カエルの くに', te: { 858: ['m4/uy', 'たいこの カピバラの くに…'], 600: ['m4/py', 'ハープの カエルの くに…'] } } },
  { id: '2', n: 'まいごの くもと ながーい かべ', kao: 'hanashi/2/moku_warau.webp', kuni: [764, 360, 156], max: 10, naka: 'モクと なかよしに なったよ！', omo: { nk: 'モクと いった くに' } },
];

export function initHanashi(D) {
  let box = null, fr = null, moratta = null, kita = null, ima = OHA[0];
  const H = () => { const S = D.S(); return S.hanashi || (S.hanashi = {}); };
  const T = (o = ima) => { const h = H(); return h[o.id] || (h[o.id] = { ba: 0 }); };
  const mi = o => (D.S().hanashi || {})[o.id] || {}; // 見るだけ（保存データを ふやさない）
  const owatta = o => !!(mi(o).ok || mi(o).kuni);
  const tsugi = () => OHA.find(o => !owatta(o)) || null;
  const matteru = () => { const t = tsugi(); return !!t && t !== OHA[0] && !mi(t).ba && (D.S().hanashi || {}).asobi === 0; }; // 問題か パズルを 1回 あそんでから
  const annaichu = () => { const a = D.S().annai; return !!a && a.d < 6; }; // はじめての 案内の とちゅう（おもいだす は まだ 出さない）
  const machi = () => (D.S().hanashi || {}).asobi === 0 && !annaichu(); // お話を 見た あと、まだ あそんで いない
  const ren = () => annaichu() ? 0 : Math.max(0, (D.S().hanashi || {}).ren | 0);
  const url = f => `hanashi/${ima.id}/` + f;

  async function open(id) {
    if (box) return;
    ima = OHA.find(o => o.id === id) || OHA[0];
    const o = ima, t = mi(o), mo = o.id !== '1' && owatta(o);
    box = document.createElement('div'); box.id = 'hanashi';
    box.innerHTML = '<div class="hmachi"><img src="hanashi/kao.webp" alt=""><p>おはなしを よみこみちゅう…</p><button class="big">やめる</button></div>';
    box.querySelector('button').onclick = close;
    document.body.append(box);
    const me = box;
    const ok = await fetch(url('index.html')).then(r => r.ok && r.text()).then(t => /id="hako"/.test(t || '')).catch(() => false);
    if (box !== me) return;
    if (!ok) { D.toast('でんぱの ある ところで みてね'); close(); return; }
    fr = document.createElement('iframe');
    fr.title = 'おはなし'; fr.allow = 'autoplay; accelerometer; gyroscope; magnetometer'; // スマホを かたむける・ふる 遊びが ある
    fr.src = url('index.html') + `#ba=${mo ? 0 : t.ba || 0}&oto=${D.S().sound ? 1 : 0}${mo ? '&mo=1' : ''}`;
    box.append(fr);
  }

  // お話の 国を もらう（1回だけ）。はじめの お話は、無料の 10か国が のこって いれば そこから つかう
  function morau() {
    const t = T(), m = D.S().modes.name;
    if (t.kuni) return;
    t.kuni = true; H().asobi = 0;
    moratta = { o: ima, get: ima.kuni.filter(id => !m.owned[id]) };
    for (const id of moratta.get) { m.owned[id] = ima.id === '1' ? { t: Date.now() } : { t: Date.now(), o: 1 }; if (ima.id === '1' && m.free > 0) m.free--; }
  }

  function close() {
    if (!box) return;
    box.remove(); box = fr = null;
    const S = D.S(), g = moratta; moratta = null;
    if (g && g.get.length) { S.mode = 'name'; S.seenHelp = true; }
    D.save(); D.render();
    if (!g || (g.o.id === '1' && !g.get.length)) return;
    const kuni = (g.get.length ? g.get : g.o.kuni).map(id => `<div>${D.flag(id, 'lg')}<b>${D.C.get(id).name}</b></div>`).join('');
    if (g.o.id === '1') {
      const nokori = S.modes.name.free;
      D.sheet('hanashiget', `<div class="help hget"><h3>おはなしの くにを ゲット！</h3><div class="hkuni">${kuni}</div>
        ${nokori ? `<p>あと <b>${nokori}か国</b> えらぶと、クイズで あそべるよ。<br>すきな くにを さわって えらんでね</p>` : '<p>クイズに でてくるよ。どこに あるか おぼえてるかな？</p>'}
        <button class="big green" data-act="${annaichu() ? 'sclose' : 'omoidasu'}">つぎへ ▶</button></div>`);
    } else {
      D.sheet('hanashiget', `<div class="help hget"><img class="hnaka" src="${g.o.kao}" alt=""><h3>${g.o.naka}</h3><div class="hkuni">${kuni}</div>
        <p>${g.get.length ? 'くにを ゲット！' : 'この くには、もう もって いるね！'}</p>
        <button class="big green" data-act="omoidasu">つぎへ ▶</button></div>`);
    }
    D.sfx('buy');
  }

  // お話の 一覧。つぎの お話（いつも いちばん 上）・見た お話（なんどでも 見られる）・まだの お話
  function ichiran() {
    const t = tsugi(), m = matteru();
    const gyou = o => {
      const ok = owatta(o), tg = o === t, b = mi(o).ba;
      if (!ok && !(tg && !m)) return `<div class="hgyou mada"><img src="${o.kage || o.kao}" alt=""><span>？？？</span></div>`;
      return `<button class="hgyou ${tg ? 'ima' : ''}" data-act="hanashi" data-v="${o.id}"><img src="${!ok && o.kage || o.kao}" alt="" class="${tg && !b ? 'kage' : ''}"><span>${o.n}<small>${tg ? (b ? 'つづきから みる ▶' : 'はじめる ▶') : 'もういちど みる'}</small></span></button>`;
    };
    const omoGyou = i => `<button class="hgyou ${i ? 'ima' : ''}" data-act="omoidasu"><img src="hanashi/1/kangaeru.webp" alt=""><span>くにゃんと おもいだす<small>${i ? 'ごほうびは 10れん ガチャ！ ▶' : 'せかいちずの もんだいか、パズル'}</small></span></button>`;
    D.sheet('hanashi', `<div class="shead"><b>くにゃんの おはなし</b><button class="x" data-act="sclose" aria-label="とじる">×</button></div>
      ${m ? `<p class="hmatsu">${t.id === '2' ? 'つぎの おはなしは' : 'つぎの まいごは'}、くにゃんと<br><b>くにを おもいだすと</b> くるよ！</p>` : ''}<div class="hlist">${machi() ? omoGyou(1) : ''}${[...OHA.filter(o => o === t && !m), ...OHA.filter(o => o !== t || m)].map(gyou).join('')}${!machi() && OHA.some(owatta) ? omoGyou(0) : ''}</div>`);
  }

  // オフラインでも また 見られるように、のこりの 絵と 声を しまって おく（sw.js が しまう）
  async function shimau(files) {
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return;
    const u = url('');
    for (const f of ['index.html', ...files]) await fetch(u + f).catch(() => {});
  }

  addEventListener('message', e => {
    if (!fr || e.source !== fr.contentWindow || e.origin !== location.origin || !e.data || !e.data.hanashi) return;
    const t = T(), d = e.data;
    if (d.t === 'ba') { t.ba = Math.max(0, Math.min(ima.max, d.n | 0)); D.save(); }
    else if (d.t === 'owari') { t.ok = true; t.ba = 0; morau(); D.save(); if (Array.isArray(d.f)) shimau(d.f); }
    else if (d.t === 'tobasu') { t.ba = 0; morau(); D.save(); close(); }
    else if (d.t === 'tojiru') close();
  });

  return {
    open, ichiran,
    // 左下の くにゃんの ボタン：はじめの お話が まだなら すぐ ひらく。そのあとは 一覧
    osu() { if (tsugi() === OHA[0] || annaichu()) open('1'); else if (ren()) D.gacha(); else ichiran(); },
    // おもいだす・問題・パズルの どれかを さいごまで あそんだ → つぎの お話が 来る。ごほうびの 10れんも 1つ（はじめての 案内の ときは、べつの プレゼントが ある）
    asonda() { const h = D.S().hanashi; if (!h || h.asobi !== 0) return; h.asobi = 1; if (!annaichu()) h.ren = (h.ren | 0) + 1; },
    machi, ren,
    renTsukau() { H().ren = Math.max(0, ren() - 1); },
    // おもいだす ページに わたす お話（いま 見おわった もの）。お話の あとで ない ときは なし
    ohanashi() { const o = machi() && OHA.filter(owatta).pop(); return o ? { id: o.id, kuni: o.kuni, ...o.omo } : null; },
    // 10れんの あと：つぎの お話の かげ
    daretaKita() {
      const t = tsugi(); if (kita || ren() || !t || matteru()) return;
      kita = document.createElement('div'); kita.id = 'kita';
      kita.innerHTML = `<img class="kage" src="${t.kage || t.kao}" alt=""><h2>だれか きた！</h2><p>…あれ？ だれも いない。</p><button class="big green" data-v="hanashi">つぎの おはなしへ ▶</button><button class="big" data-v="heya">さきに おへやを かざる</button>`;
      document.body.append(kita);
      if (D.S().sound) new Audio('hanashi/m1/koe/v1_1.mp3').play().catch(() => {});
      kita.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; kita.remove(); kita = null; D.sfx('ok'); D.app(b.dataset.v === 'heya' ? 'house' : 'globe'); if (b.dataset.v === 'hanashi') open(t.id); };
    },
    isOpen: () => !!box,
    // はじめての 人だけ、ひらいたら すぐ お話を はじめる
    hajimete() {
      const S = D.S();
      if (box) return true;
      if (S.seenHelp || S.hanashi || Object.values(S.modes).some(m => Object.keys(m.owned).length)) return false;
      ima = OHA[0]; T(); D.hajimeru(); D.save(); open('1'); return true;
    },
    button() {
      const t = tsugi(), b = t && mi(t).ba, kita = t && t !== OHA[0] && !matteru() && !b;
      if (t !== OHA[0] && (ren() || machi())) return `<button class="hbtn kita" data-act="hanashi" aria-label="${ren() ? 'ごほうびの ガチャへ' : 'くにゃんと おもいだす'}"><img src="hanashi/kao.webp" alt=""><span>${ren() ? 'ごほうびの 10れん！' : 'きみ、おぼえてる？'}</span></button>`;
      return `<button class="hbtn ${kita ? 'kita' : ''}" data-act="hanashi" aria-label="おはなしを みる"><img src="hanashi/kao.webp" alt=""><span>${b ? 'つづき' : kita ? (t.id === '2' ? 'あたらしい おはなし！' : 'まいごが きた！') : 'おはなし'}</span></button>`;
    },
  };
}
