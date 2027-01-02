// くにあつめ ガチャ：画面と 演出（レア度と 演出は engine.js、景品の えらび方は pick.js。景品の一覧は prizes.json ← npm run build が作る）
import { CFG, KAKUTEI_TYPES, newState, newDay, decide, decideTen10 } from './engine.js';
import { pick } from './pick.js';
import { DAY_KAKERA, ownedCountries, focusPick } from './atsume.js';
import { KANA } from './kana.js';
import { QUIZ, loadQuiz, newQuizState, pickQuiz, markQuiz, tenQuiz } from './quiz.js';
import { drawMap } from './quizmap.js';
import { catSVG } from './cat.js';
import PRIZES from './prizes.json';
import QUIZ_DATA from './quiz.json';
import MACHINE from './machine.svg';
import CSS from './style.css';
import { placeholder } from './placeholder.js';
import { hasOver } from '../room/pattern.js';
import { cardArt, cardTrain } from '../room/draw.js';
import ROOM from '../room/room.json';
import { THEMES, gotOf } from '../room/themes.js';
import { PRESENT } from '../annai.js';
import { hajimete10 } from './hajimete10.js';

const COST1 = 110, COST10 = 1000, GASE_KAKERA = 3;
const RN = ['ノーマル', 'レア', 'スーパーレア', 'げきレア', 'にじいろ', 'ちょう×3レア', 'ダイヤモンド'];
const RC = ['#b9c2cc', '#3b86e0', '#9b51f0', '#f0434f', 'rainbow', '#e9a400', '#25c3cf'];
const RAINBOW = 'linear-gradient(90deg,#ff5a5f,#ffb13d,#ffe14d,#45d07a,#4aa8ff,#9b6bff)', RAINBOW_SOLID = '#9b6bff';
const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="rbw" x1="0" x2="1"><stop offset="0" stop-color="#ff5a5f"/><stop offset=".25" stop-color="#ffb13d"/><stop offset=".5" stop-color="#ffe14d"/><stop offset=".75" stop-color="#45d07a"/><stop offset="1" stop-color="#9b6bff"/></linearGradient><linearGradient id="dia" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9feff"/><stop offset=".5" stop-color="#7fe9ef"/><stop offset="1" stop-color="#25c3cf"/></linearGradient></defs></svg>';

export function initGacha(D) {
  const { C, FLAGS } = D;
  const el = document.getElementById('gacha');
  const $ = s => el.querySelector(s);
  document.head.appendChild(document.createElement('style')).textContent = CSS;
  const BYA2 = {}; for (const c of C.values()) BYA2[c.a2] = c.id;
  // c = 国の id（共通の景品は null）
  const ITEMS = PRIZES.map(([id, name, a2, r, kind, art]) => ({ id, name, c: a2 ? BYA2[a2] : null, a2, r, kind, art }));
  const Z = loadQuiz(QUIZ_DATA);
  const QT = { flag: 'こっき', cap: 'しゅと', fam: 'ゆうめいな もの', food: 'たべもの・しぜん', word: 'ことば', place: 'ばしょ', fact: 'まめちしき', map: 'ちず', gov: 'くにの しくみ', item: 'けいひん' };
  let fast = false, busy = false;

  // ---- 保存データ（S.gacha）。古い データや 読みこんだ バックアップに なければ ここで 足す ----
  function G() {
    const S = D.S(), g = S.gacha || (S.gacha = {});
    if (!g.items) g.items = {};          // 景品の id → もっている かず
    if (!g.kakera) g.kakera = 0;
    g.st = Object.assign(newState(), g.st);
    if (!g.quiz) g.quiz = newQuizState(); // くにの クイズの 記録
    return g;
  }
  // 国名・首都・国旗の どれか1つで 買った国は ぜんぶ 対象
  const ownedSet = () => ownedCountries(D.S());
  const anyCountry = () => { const a = [...ownedSet()]; return a[Math.floor(Math.random() * a.length)]; };
  const count = id => G().items[id] || 0;
  // あつめたい へや（保存は S.gacha.room。知らない しるしの ときは えらんで いない ことに する）
  const focus = () => THEMES.find(t => t.id === G().room);
  // レア度 r の 景品を えらぶ（あつめたい へやの ものは atsume.js、いつもの えらび方は pick.js）
  const pickPrize = r => { const t = focus(), own = ownedSet(); return (t && focusPick(ITEMS, r, own, t.list, count)) || pick(ITEMS, r, own); };
  // もらった 景品を かぞえる。はじめて なら true
  function gain(item) { const it = G().items; it[item.id] = (it[item.id] || 0) + 1; return it[item.id] === 1; }
  const countNote = (item, isNew) => isNew ? '<b class="gnew">はじめて！</b>' + (focus() && focus().list.includes(item.id) ? '<b class="gnew gforroom">あつめたい へやの もの！</b>' : '') : `<b class="gcnt">×${G().items[item.id]}</b>`;

  // ---- 絵 ----
  const flagImg = (id, w) => `<img class="gflag" src="${FLAGS[C.get(id).a2]}" width="${w}" height="${Math.round(w * .75)}" alt="">`;
  const countryName = i => i.c == null ? 'どこでも つかえる' : (KANA[i.a2] || C.get(i.c).name);
  // 本物の絵が あれば それを、なければ（読みこめない ときも）仮の絵を 出す
  function prizeSVG(i) {
    const ph = placeholder(i, i.a2 ? FLAGS[i.a2] : null);
    if (!i.art) return ph;
    if (hasOver(i.id)) return placeholder(i, null, i.art).replace('<svg', `<svg class="gart" data-id="${i.id}"`); // 地球を かさねた けしき
    const [x, y, w, h] = i.art;
    return `<svg class="gart" viewBox="${x} ${y} ${w} ${h}" data-id="${i.id}"><image href="${cardArt(i)}" width="512" height="512"/>${cardTrain(i, ROOM[i.id])}</svg>`;
  }
  el.addEventListener('error', e => {
    const s = e.target.closest && e.target.closest('.gart'); if (!s) return;
    const i = ITEMS.find(x => x.id === s.dataset.id); s.outerHTML = placeholder(i, i.a2 ? FLAGS[i.a2] : null);
  }, true);
  function showCard(item, r, note, noteStyle, extra = '') {
    const c = $('#gCard'), col = RC[r];
    c.style.border = r === 4 ? '5px solid transparent' : '5px solid ' + col;
    c.style.background = r === 4 ? 'linear-gradient(#fff,#fff) padding-box,' + RAINBOW + ' border-box' : '#fff';
    c.innerHTML = `<span class="rk" style="background:${r === 4 ? RAINBOW : r === 0 ? '#6f7b88' : col}">${RN[r]}</span><div class="it">${prizeSVG(item)}</div>` +
      `<div class="nm">${item.name}</div><div class="ct">${item.c == null ? '' : flagImg(item.c, 24)}${countryName(item)}</div>` +
      (note || extra ? `<div class="notes">${extra}${note ? `<span class="note" style="${noteStyle}">${note}</span>` : ''}</div>` : '');
    c.classList.add('on');
  }
  const sfxFor = r => D.sfx(r >= 5 ? 'fanfare' : r >= 3 ? 'win' : 'ok');
  // さいごの 画面：スキップは ここで 終わり（結果は かならず 見せる）
  function lastStep() { fast = false; $('#gSkip').style.display = 'none'; }

  // ---- 部品（試作 prototypes/gacha/tpl.html から） ----
  function capSVG(c, crack = 0, open = 0) {
    const top = c === 'rainbow' ? 'url(#rbw)' : (c === 'diamond' ? 'url(#dia)' : c);
    const cr = ['', 'M-6 -38l8 14l-6 8l10 10', 'M-6 -38l8 14l-6 8l10 10M20 -30l-6 12l8 6l-10 10', 'M-6 -38l8 14l-6 8l10 10M20 -30l-6 12l8 6l-10 10M-30 -14l12 6l-4 8l12 2'][crack] || '';
    return '<svg viewBox="-50 -50 100 100">' +
      '<g transform="translate(0,' + (open * 0.6) + ') rotate(' + (open * 0.5) + ')"><path d="M-42 0a42 42 0 0 0 84 0z" fill="#fff" stroke="#e2dbe9" stroke-width="2"/></g>' +
      '<g transform="translate(0,' + (-open * 1.3) + ') rotate(' + (-open * 0.8) + ')"><path d="M-42 0a42 42 0 0 1 84 0z" fill="' + top + '"/><path d="M-42 0h84" stroke="rgba(0,0,0,.18)" stroke-width="3"/><ellipse cx="-16" cy="-24" rx="10" ry="6" fill="#fff" opacity=".55"/>' +
      (cr ? '<path d="' + cr + '" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="' + cr + '" stroke="rgba(0,0,0,.35)" stroke-width="1" fill="none"/>' : '') + '</g>' +
      (c === 'diamond' ? '<path d="M-28 -18l12-14M28 -20l-10-12M0 -42v18" stroke="#fff" stroke-width="2" opacity=".8"/>' : '') + '</svg>';
  }
  const colorOf = r => r === 4 ? 'rainbow' : RC[r];
  // 待ち時間。スキップされたら すぐ 終わる
  const pend = new Set();
  function hold(setup) { return new Promise(res => { let clean; const done = () => { if (!pend.delete(done)) return; if (clean) clean(); res(); }; pend.add(done); clean = setup(done); }); }
  const sleep = ms => fast ? Promise.resolve() : hold(done => { const t = setTimeout(done, ms); return () => clearTimeout(t); });
  function waitTap() { if (fast) return Promise.resolve(); return hold(done => { const el = $('#gStage'); el.addEventListener('click', done); return () => el.removeEventListener('click', done); }); }
  function setCat(mode, show = true) { $('#gCat').innerHTML = catSVG(mode); $('#gCat').style.transform = show ? 'scale(1)' : 'scale(0)'; }
  function big(t, color) { const b = $('#gBig'); b.textContent = t; b.style.fontSize = t.length > 12 ? '21px' : t.length > 9 ? '25px' : ''; b.style.color = color || '#fff'; b.classList.add('on'); }
  function bigOff() { $('#gBig').classList.remove('on'); }
  function rays(r) {
    const cols = r === 4 ? ['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff'] : [RC[r] === '#b9c2cc' ? '#ffffff' : RC[r], '#ffffff'];
    let s = ''; for (let k = 0; k < 24; k++) { const a0 = k / 24 * 6.283, a1 = (k + .5) / 24 * 6.283; s += '<polygon points="0,0 ' + 140 * Math.cos(a0) + ',' + 140 * Math.sin(a0) + ' ' + 140 * Math.cos(a1) + ',' + 140 * Math.sin(a1) + '" fill="' + cols[k % cols.length] + '" opacity=".55"/>'; }
    $('#gRays').innerHTML = s; $('#gRays').classList.add('on');
  }
  function confetti(n, cols) { const fx = $('#gFx'); for (let i = 0; i < n; i++) { const d = document.createElement('i'); d.className = 'conf'; d.style.left = Math.random() * 100 + '%'; d.style.background = cols[i % cols.length]; d.style.animationDelay = Math.random() * .5 + 's'; fx.appendChild(d); setTimeout(() => d.remove(), 2400); } }
  function boom(x, y, c, size = 140) { const d = document.createElement('i'); d.className = 'boom'; Object.assign(d.style, { left: (x - size / 2) + 'px', top: (y - size / 2) + 'px', width: size + 'px', height: size + 'px', boxShadow: '0 0 0 6px ' + c + ', 0 0 30px 10px ' + c }); $('#gFx').appendChild(d); setTimeout(() => d.remove(), 1200); }
  async function cutin(text, bg) { const c = $('#gCutin'); c.textContent = text; c.style.background = bg; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); D.sfx('ding'); await sleep(1000); }
  function stageSize() { const r = $('#gStage').getBoundingClientRect(); return [r.width, r.height]; }
  function reset() {
    ['#gRays'].forEach(s => $(s).classList.remove('on'));
    $('#gCard').classList.remove('on'); $('#gTen').classList.remove('on');
    $('#gCap').className = ''; $('#gCap').innerHTML = ''; $('#gTapme').style.display = 'none'; bigOff();
    $('#gMachine').className = ''; $('#gMachine').style.display = ''; $('#gGlobe').style.display = 'none';
    $('#gDark').style.opacity = 0; $('#gDark').style.animation = ''; $('#gCrack').style.opacity = 0; $('#gRain').classList.remove('on');
    $('#gCats').innerHTML = ''; setCat('sleep'); $('#gFx').innerHTML = ''; $('#gMachine2').style.display = 'none'; $('#gTen').className = ''; $('#gSkip').textContent = 'スキップ ▶▶';
  }
  // ---- 前ぶれ ----
  async function doPre(id) {
    if (id === 'flicker') { $('#gDark').style.animation = 'g_flick 1.2s'; await sleep(1300); $('#gDark').style.animation = ''; }
    if (id === 'catwake') { setCat('awake'); $('#gCat').style.transform = 'scale(1.25) translateY(-10px)'; big('！', '#ffb13d'); await sleep(1000); bigOff(); $('#gCat').style.transform = 'scale(1)'; }
    if (id === 'rainbow') { $('#gRain').classList.add('on'); await sleep(1100); }
    if (id === 'silence') { $('#gDark').style.opacity = .35; big('… しーん …'); await sleep(1300); bigOff(); $('#gDark').style.opacity = 0; }
    if (id === 'wink') { $('#gMachine').classList.add('winking'); await sleep(1100); $('#gMachine').classList.remove('winking'); }
    if (id === 'longpress') {
      if (fast) return;
      const t = $('#gTapme'); t.textContent = 'おもい！ ながおし してね'; t.style.display = 'block';
      await hold(done => {
        const el = $('#gStage'); let tm;
        const down = () => { clearTimeout(tm); tm = setTimeout(done, 700); }, up = () => clearTimeout(tm);
        const evs = [['pointerdown', down], ['pointerup', up], ['pointerleave', up], ['pointercancel', up]];
        evs.forEach(([k, f]) => el.addEventListener(k, f));
        return () => { clearTimeout(tm); evs.forEach(([k, f]) => el.removeEventListener(k, f)); };
      });
      t.style.display = 'none'; t.textContent = 'タップ！';
    }
  }
  // ---- 確定演出 ----
  async function doKakutei(id, item) {
    const K = KAKUTEI_TYPES.find(k => k.id === id);
    const [W, H] = stageSize();
    if (id === 'star') { $('#gDark').style.opacity = .7; await sleep(300); const s = document.createElement('i'); s.className = 'star'; s.style.left = (W * .85) + 'px'; s.style.top = '0px'; $('#gFx').appendChild(s); await sleep(900); boom(W / 2, H * .35, '#fff4b0', 200); $('#gDark').style.opacity = 0; }
    if (id === 'globe') { $('#gMachine').style.display = 'none'; $('#gGlobe').style.display = 'block'; await sleep(1400); }
    if (id === 'festival') { const fx = $('#gFx'); for (let i = 0; i < 8; i++) { const d = document.createElement('div'); d.innerHTML = flagImg(item.c || anyCountry(), 54); Object.assign(d.style, { position: 'absolute', left: (i * 13) + '%', top: (8 + (i % 2) * 8) + '%', transform: 'rotate(' + (i % 2 ? 8 : -8) + 'deg)' }); fx.appendChild(d); } confetti(40, ['#ff5a5f', '#ffd34d', '#45d07a', '#4aa8ff']); await sleep(1500); }
    if (id === 'cat3') { for (let i = 0; i < 3; i++) { const d = document.createElement('div'); d.className = 'cat'; d.innerHTML = catSVG('awake'); Object.assign(d.style, { left: (18 + i * 24) + '%', bottom: '4%', transform: 'scale(0)' }); $('#gCats').appendChild(d); await sleep(60); d.style.transform = 'scale(1)'; big((i + 1) + 'ひき！'); await sleep(550); } }
    if (id === 'sunglass') { setCat('cool'); $('#gCat').style.transform = 'scale(1.7) translate(40px,-30px)'; big('キラーン', '#ffe14d'); await sleep(1400); $('#gCat').style.transform = 'scale(1)'; }
    if (id === 'fireworks') { $('#gDark').style.opacity = .8; for (let i = 0; i < 6; i++) { boom(W * (.2 + Math.random() * .6), H * (.15 + Math.random() * .35), ['#ff5a5f', '#ffe14d', '#45d07a', '#4aa8ff', '#ff8fd8'][i % 5], 110); await sleep(260); } await sleep(400); $('#gDark').style.opacity = 0; }
    if (id === 'goldmachine') { $('#gMachine').classList.add('gold'); boom(W / 2, H * .35, '#ffe08a', 240); await sleep(1400); }
    if (id === 'diamond') { $('#gFx').insertAdjacentHTML('beforeend', '<div style="position:absolute;inset:0;background:radial-gradient(circle,#e9feff,transparent 70%)"></div>'); await sleep(900); }
    if (id === 'crack') { $('#gMachine').classList.add('shake'); await sleep(500); $('#gCrack').style.opacity = 1; boom(W / 2, H / 2, '#7fe9ef', 300); await sleep(1100); }
    big('かくてい！', '#ffe14d'); await sleep(200);
    const b = $('#gBig'); b.innerHTML = 'かくてい！<div style="font-size:16px;margin-top:4px">' + K.txt + '</div>'; await sleep(1100); bigOff();
  }
  // ---- 逆転 ----
  async function doReverse(id) {
    const [W, H] = stageSize();
    if (id === 'catpoke') { setCat('awake'); $('#gCat').style.transform = 'translate(' + (W * .3) + 'px,-' + (H * .25) + 'px) scale(1.3)'; await sleep(600); big('つんつん'); await sleep(700); bigOff(); $('#gCat').style.transform = 'scale(1)'; }
    if (id === 'nested') { big('あれ？ なかに…'); await sleep(900); bigOff(); }
    if (id === 'smoke') { $('#gMachine').classList.add('shake'); $('#gFx').insertAdjacentHTML('beforeend', '<div style="position:absolute;left:30%;top:20%;width:40%;height:30%;border-radius:50%;background:#d8d2e0;filter:blur(12px);opacity:.9"></div>'); big('ガガガ…？'); await sleep(1200); bigOff(); }
    boom(W / 2, H / 2, '#ffe14d', 280); big('ぎゃくてん！！', '#ffe14d'); await sleep(1000); bigOff();
  }

  // ---- くにの クイズ（せっていで オフに できる。スキップしても クイズは 止まる） ----
  function fitMap() {
    // 地図を、のこりの たかさに 入る いちばん 大きい サイズに する
    const q = $('#gQuiz'), m = q.querySelector('.qmap'); if (!m) return;
    const used = [...q.children].reduce((a, e) => a + (e === m || !e.offsetHeight ? 0 : e.offsetHeight + 8), 0);
    m.style.width = Math.max(90, Math.min(q.clientWidth * (q.classList.contains('done') ? .6 : .74), (q.clientHeight - used - 32) * 1.5)) + 'px';
  }
  async function quiz(item, reward) {
    if (D.S().kuniQuiz === false) return;
    const own = new Set([...ownedSet()].map(id => C.get(id).a2)), Q = pickQuiz(Z, G().quiz, item, own);
    if (Q) await ask(Q, reward);
  }
  async function ask(Q, reward) {
    const q = $('#gQuiz'), skip = $('#gSkip'), skipWas = skip.style.display, first = G().quizDay !== D.today(); // first = きょう まだ せいかいして いない
    skip.style.display = 'none';
    const ch = [Q.a, ...Q.w].map(c => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const pic = Q.t === 'flag' ? `<img class="qflag" src="${FLAGS[Q.a2]}" alt="">` : Q.map ? `<div class="qmap">${drawMap(Z.maps[Q.a2])}</div>` : '';
    /こっき|国旗/.test(Q.q) ? q.dataset.nohata = 1 : delete q.dataset.nohata; // こっきの 問題では、こたえるまで 名前に こっきを つけない
    q.innerHTML = `<div class="qk">${QT[Q.t]} クイズ　せいかいで かけら +${reward}${first ? `<br>きょう はじめての せいかいは もっと +${DAY_KAKERA}` : ''}</div><div class="q">${Q.q}</div>${pic}${ch.map(c => `<button type="button">${c}</button>`).join('')}`;
    q.style.top = $('.tenjo').getBoundingClientRect().bottom - el.getBoundingClientRect().top + 10 + 'px';
    q.className = 'on'; fitMap(); addEventListener('resize', fitMap);
    const t0 = performance.now();
    await hold(done => {
      const bs = [...q.querySelectorAll('button')];
      let answered = false;
      for (const b of bs) b.onclick = () => {
        // カプセルを つづけて タップした 指で、まちがって 答えないように
        if (answered || performance.now() - t0 < 400) return;
        answered = true; delete q.dataset.nohata;
        const right = b.textContent === Q.a, g = G();
        markQuiz(g.quiz, Q, right); if (right) { g.kakera += reward + (first ? DAY_KAKERA : 0); g.quizDay = D.today(); }
        D.save(); D.sfx(right ? 'ok' : 'ng');
        $('#gKakera').textContent = 'かけら ' + g.kakera;
        for (const x of bs) { if (x.textContent === Q.a) x.className = 'ok'; else if (x === b) x.className = 'ng'; else x.remove(); }
        q.querySelector('.q').textContent = right ? `せいかい！ かけら +${reward + (first ? DAY_KAKERA : 0)}` : `ざんねん！ こたえは 「${Q.a}」`;
        q.insertAdjacentHTML('beforeend', `<div class="qn">${Q.n}</div><button class="next" type="button">つぎへ ▶</button>`);
        q.querySelector('.next').onclick = done;
        q.classList.add('done'); fitMap();
      };
    });
    removeEventListener('resize', fitMap);
    q.className = ''; q.innerHTML = '';
    skip.style.display = skipWas;
  }

  async function runOne(plan, item, isNew) {
    if (plan.pre) await doPre(plan.pre);
    let color = plan.showColor;
    const cap = $('#gCap');
    if (plan.kakutei) { await doKakutei(plan.kakutei, item); color = plan.rarity; }
    else { $('#gMachine').classList.add('shake'); await sleep(800); $('#gMachine').classList.remove('shake'); }
    const cc = () => plan.kakutei === 'diamond' ? 'diamond' : colorOf(color);
    cap.innerHTML = capSVG(cc()); cap.classList.add('on');
    await sleep(350);
    // タップで ひび（と いろが あがる）
    let ups = plan.reverse ? 0 : plan.rarity - color;
    const keep = ups > 0 && Math.random() < .35 ? 1 : 0; // さいごの パカッ まで とっておく
    let usable = ups - keep;
    for (let i = 1; i <= plan.hibi; i++) {
      cap.classList.add('tapme'); $('#gTapme').style.display = 'block';
      await waitTap();
      $('#gTapme').style.display = 'none'; cap.classList.remove('tapme'); cap.classList.remove('hit'); void cap.offsetWidth; cap.classList.add('hit');
      let up = 0;
      if (usable > 0) { up = i === plan.hibi ? usable : (Math.random() < .5 ? 1 : 0); usable -= up; }
      color += up; D.sfx(up ? 'ding' : 'tap');
      cap.innerHTML = capSVG(cc(), Math.min(3, i));
      if (up) { const [W, H] = stageSize(); boom(W / 2, H / 2, colorOf(color) === 'rainbow' ? '#ffe14d' : colorOf(color), 160); big('いろが かわった！', '#ffe14d'); await sleep(650); bigOff(); }
      await sleep(200);
    }
    if (plan.cutin) {
      const seq = { chance: ['チャンス！'], dai: ['チャンス！', 'だいチャンス！'], geki: ['チャンス！', 'だいチャンス！', 'げきアツ！！'] }[plan.cutin];
      const bgs = ['#3b86e0', '#9b51f0', '#f0434f'];
      for (let i = 0; i < seq.length; i++) await cutin(seq[i], bgs[i]);
    }
    if (plan.cats) {
      for (let i = 0; i < plan.cats; i++) { const d = document.createElement('div'); d.className = 'cat'; d.innerHTML = catSVG('awake'); Object.assign(d.style, { left: (58 + i * 18) + '%', bottom: '3%', transform: 'scale(0)' }); $('#gCats').appendChild(d); await sleep(60); d.style.transform = 'scale(1)'; big('ねこ ' + (i + 1) + 'ひき！'); await sleep(700); }
      bigOff();
    }
    await quiz(item, QUIZ.reward1);
    // パカッ
    cap.classList.add('tapme'); $('#gTapme').textContent = 'パカッと あける！'; $('#gTapme').style.display = 'block';
    await waitTap();
    $('#gTapme').style.display = 'none'; $('#gTapme').textContent = 'タップ！'; cap.classList.remove('tapme');
    for (let o = 0; o <= 30; o += 6) { cap.innerHTML = capSVG(cc(), Math.min(3, plan.hibi), o); await sleep(30); }
    if (plan.reverse) {
      const fake = pickPrize(0);
      rays(0); showCard(fake, 0, 'ざんねん…', 'background:#eee;color:#6b5d7b');
      await sleep(1300); $('#gCard').classList.remove('on');
      await doReverse(plan.reverse);
    }
    rays(plan.rarity); cap.classList.remove('on');
    if (plan.rarity >= 3) confetti(plan.rarity >= 5 ? 70 : 40, plan.rarity === 4 ? ['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff'] : [RC[plan.rarity], '#ffe14d', '#fff']);
    sfxFor(plan.rarity);
    const count = countNote(item, isNew);
    if (plan.gase) showCard(item, plan.rarity, 'おしい！ かけら +3', 'background:#fff1d6;color:#8a5a00', count);
    else showCard(item, plan.rarity, plan.tenjo ? 'てんじょう！ げきレア いじょう' : (plan.reverse ? 'ぎゃくてん！' : ''), 'background:#ffe9e9;color:#c42a36', count);
    lastStep(); await waitTap();
  }
  const tenCell = i => $('#gTen').children[i];
  function tenDraw(i, color, extra) { tenCell(i).innerHTML = capSVG(color) + (extra || ''); }
  async function runTen(plan, items, news) {
    const [W, H] = stageSize();
    if (plan.pre) await doPre(plan.pre);
    // まわす
    if (plan.slowspin) {
      big('あれ？'); await sleep(900); big('…まわらない？'); await sleep(900); bigOff();
      $('#gMachine').classList.add('spin'); big('ぐるぐるぐる！！', '#ffe14d'); await sleep(1300); $('#gMachine').classList.remove('spin'); bigOff();
    } else { $('#gMachine').classList.add('shake'); await sleep(800); $('#gMachine').classList.remove('shake'); }
    if (plan.twin) {
      $('#gMachine').classList.add('twinL'); $('#gMachine2').style.display = 'block';
      big('ふたごマシン！', '#ffe14d'); await sleep(900); $('#gBig').innerHTML = 'かくてい！<div style="font-size:15px;margin-top:4px">げきレア いじょう 2こ いじょう</div>'; await sleep(1300); bigOff();
    }
    // カプセルが ころがって くる（まだ なかみの いろは わからない）
    const t = $('#gTen'); t.innerHTML = plan.items.map(() => '<div class="c" style="visibility:hidden"></div>').join(''); t.classList.add('on');
    for (let i = 0; i < 10; i++) {
      if (plan.late && i === 9) { big('…1こ たりない？'); await sleep(1300); bigOff(); }
      tenDraw(i, '#d9d0e6'); tenCell(i).style.visibility = 'visible'; tenCell(i).classList.add('in');
      await sleep(plan.late && i === 9 ? 500 : 90);
    }
    if (plan.late) { tenCell(9).classList.add('glow'); big('おくれて きた！', '#ffe14d'); await sleep(1000); bigOff(); }
    if (plan.shake.length) { plan.shake.forEach(i => tenCell(i).classList.add('shk')); big('カタカタ…？'); await sleep(1300); bigOff(); }
    if (plan.hug >= 0) {
      const cat = document.createElement('div'); cat.className = 'hugcat'; cat.innerHTML = catSVG('hug', RAINBOW_SOLID);
      $('#gFx').appendChild(cat); await sleep(50); cat.classList.add('on');
      big('ねこが だっこ！'); await sleep(1000); $('#gBig').innerHTML = 'かくてい！<div style="font-size:15px;margin-top:4px">にじいろ いじょう</div>'; await sleep(1200); bigOff();
      cat.classList.remove('on'); await sleep(300); cat.remove();
      tenCell(plan.hug).insertAdjacentHTML('beforeend', '<span class="paw">にゃ</span>');
    }
    if (plan.blackout) {
      $('#gDark').style.opacity = .88; big('ていでん！？'); await sleep(900); bigOff();
      plan.items.forEach((r, i) => { if (r >= 3) tenCell(i).classList.add('glow'); });
      t.classList.add('lightsout'); await sleep(400);
      big('ひかってるのは ' + plan.n3 + 'こ！', '#ffe14d'); await sleep(1400); bigOff();
      $('#gDark').style.opacity = 0; t.classList.remove('lightsout');
      plan.items.forEach((r, i) => tenCell(i).classList.remove('glow'));
    }
    if (plan.morelight) {
      const idx = plan.items.map((r, i) => r >= 4 ? i : -1).filter(i => i >= 0);
      for (let k = 0; k < idx.length; k++) { tenCell(idx[k]).classList.add('glow'); big(k === 0 ? '1こ ひかった！' : 'もう1こ！！', '#ffe14d'); await sleep(900); }
      bigOff();
    }
    if (plan.cutin) {
      const seq = { chance: ['チャンス！'], dai: ['チャンス！', 'だいチャンス！'], geki: ['チャンス！', 'だいチャンス！', 'げきアツ！！'] }[plan.cutin];
      const bgs = ['#3b86e0', '#9b51f0', '#f0434f'];
      for (let i = 0; i < seq.length; i++) await cutin(seq[i], bgs[i]);
    }
    // レアどを いっきに
    $('#gTapme').textContent = 'いっきに あける！'; $('#gTapme').style.display = 'block';
    await waitTap();
    $('#gTapme').style.display = 'none'; $('#gTapme').textContent = 'タップ！';
    plan.items.forEach((r, i) => { tenCell(i).classList.remove('shk'); tenDraw(i, colorOf(r), tenCell(i).querySelector('.paw') ? '<span class="paw">にゃ</span>' : ''); if (r >= 3) tenCell(i).classList.add('glow'); });
    const best = Math.max(...plan.items);
    rays(best);
    plan.items.forEach((r, i) => { if (r >= 3) { const b = tenCell(i).getBoundingClientRect(), s = $('#gStage').getBoundingClientRect(); boom(b.left - s.left + b.width / 2, b.top - s.top + b.height / 2, colorOf(r) === 'rainbow' ? '#ffe14d' : RC[r], 90); } });
    if (best >= 3) confetti(best >= 5 ? 60 : 36, ['#ffe14d', '#ff5a5f', '#4aa8ff', '#45d07a']);
    sfxFor(best); big(best >= 4 ? RN[best] + ' はいってる！' : (best >= 3 ? 'げきレア はいってる！' : 'でたよ！'), '#ffe14d');
    await sleep(600); await waitTap(); bigOff();
    // 1つずつ（クイズは スキップしても 出す）
    const asks = tenQuiz(plan.items);
    $('#gSkip').textContent = 'まとめて みる ▶▶';
    for (let i = 0; i < 10; i++) {
      const r = plan.items[i];
      if (fast && !asks.has(i)) continue;
      t.classList.remove('on'); $('#gRays').classList.remove('on'); $('#gFx').innerHTML = '';
      if (asks.has(i)) await quiz(items[i], QUIZ.reward10);
      if (fast) continue;
      if (r >= 2) { rays(r); if (r >= 3) confetti(r >= 5 ? 60 : 36, r === 4 ? ['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff'] : [RC[r], '#ffe14d', '#fff']); }
      sfxFor(r);
      showCard(items[i], r, (i + 1) + ' / 10', r >= 3 ? 'background:#ffe9e9;color:#c42a36' : 'background:#f3ecf8;color:#6b5d7b', countNote(items[i], news[i]));
      if (r >= 2) await waitTap();
      else await Promise.race([sleep(750), waitTap()]);
      $('#gCard').classList.remove('on');
    }
    $('#gSkip').textContent = 'スキップ ▶▶';
    $('#gCard').classList.remove('on');
    $('#gFx').innerHTML = '';
    t.innerHTML = plan.items.map((r, i) => '<div class="c last" style="background:' + (r === 4 ? 'linear-gradient(#fff,#fff) padding-box,' + RAINBOW + ' border-box;border:3px solid transparent' : '#fff;border:3px solid ' + (r === 0 ? '#c9cfd6' : RC[r])) + '">' + prizeSVG(items[i]) + (news[i] ? '<span class="new">はじめて</span>' : '') + '<span class="lab' + (RN[r].length > 6 ? ' long' : '') + '">' + RN[r] + '</span></div>').join('');
    t.classList.add('on'); rays(best);
    lastStep(); await waitTap();
  }

  // ---- まわす ----
  // gohou = お話の あとの ごほうび（むりょうの 10れん）。中身の きまりと 演出は、いつもの 10れんと 同じ
  async function go(ten, gohou) {
    if (gohou && !D.REN.n()) return;
    const cost = gohou ? 0 : ten ? COST10 : COST1, S = D.S(), g = G();
    if (busy || S.coins < cost || !ownedSet().size) return;
    busy = true; fast = false;
    const first = g.st.pulls === 0; // いちばん さいしょの 1回は スキップなし
    newDay(g.st, D.today());
    // 結果は 演出の前に ぜんぶ 保存する（とちゅうで 閉じても 景品は のこる）
    S.coins -= cost; if (gohou) D.REN.tsukau();
    const plan = ten ? decideTen10(g.st, Math.random) : decide(g.st, Math.random);
    // 1つ えらぶ たびに かぞえる（10連で、あつめたい へやの 同じ ものを 2回 先に 出さない ように）
    const items = [], news = [];
    for (const r of ten ? plan.items : [plan.rarity]) { const i = pickPrize(r); items.push(i); news.push(gain(i)); }
    if (plan.gase && !ten) g.kakera += GASE_KAKERA;
    D.save();
    reset(); update();
    $('#gSkip').style.display = first ? 'none' : 'block';
    try {
      if (ten) await runTen(plan, items, news); else await runOne(plan, items[0], news[0]);
    } finally {
      busy = false; fast = false; reset(); update(); $('#gSkip').style.display = 'none';
    }
    if (gohou && el.classList.contains('on')) D.REN.owari();
  }

  // はじめての 人への プレゼント：中身の きまった 10連（1回だけ。コインも 天井の かぞえも かわらない）
  async function present() {
    if (busy || D.AN.d() !== 3) return;
    busy = true; fast = false;
    const items = PRESENT.map(id => ITEMS.find(i => i.id === id));
    items.forEach(gain); D.AN.go(4); // 景品と いっしょに 保存する（とちゅうで 閉じても 2回は もらえない・なくならない）
    reset(); update(); $('#gSkip').style.display = 'none';
    let ok = false;
    try { await hajimete10(el, { items, prizeSVG, sound: D.S().sound }); ok = true; } catch (e) { console.warn(e); }
    finally { busy = false; fast = false; reset(); update(); }
    if (ok && el.classList.contains('on')) D.heya();
  }

  // ---- あつめたい へや ----
  const mark = t => FLAGS[t.mark] ? `<img src="${FLAGS[t.mark]}" alt="">` : `<i>${t.mark}</i>`;
  // その へやの まだ ない もののうち、国を 買わないと 出ない ものの 国
  function needs(t) { const own = ownedSet(); return [...new Set(ITEMS.filter(i => i.c != null && t.list.includes(i.id) && !count(i.id) && !own.has(i.c)).map(i => i.c))]; }
  function needText(t) { const a = needs(t); if (!a.length) return ''; const i = ITEMS.find(x => x.c === a[0]); return a.length === 1 ? `${countryName(i)}を かうと そろうよ` : `あと ${a.length}かこく かうと そろうよ`; }
  const stuck = t => { const own = ownedSet(); return !ITEMS.some(i => t.list.includes(i.id) && !count(i.id) && (i.c == null || own.has(i.c))); }; // いま ガチャで 出る ものが ない
  function roomRow(t, top, hint, btn, cls = '') {
    const n = gotOf(t, count), all = t.list.length;
    return `<button type="button" class="groom ${cls}" data-room="${t.id}">${mark(t)}<span class="gm">${top ? `<small>${top}</small>` : ''}<b>${t.name}</b><span class="gbar"><u style="width:${100 * n / all}%"></u></span>${hint ? `<small class="ghint">${hint}</small>` : ''}</span><em>${n === all ? '👑 ' : ''}${n} / ${all}</em><span class="go">${btn}</span></button>`;
  }
  function roomCard() {
    const t = focus(), full = t && gotOf(t, count) === t.list.length;
    $('#gRoom').innerHTML = t ? roomRow(t, full ? 'ぜんぶ そろったよ！' : t.garden ? 'あつめたい にわ' : 'あつめたい へや', !full && stuck(t) ? needText(t) : '', full ? 'つぎへ' : 'かえる')
      : '<button type="button" class="groom"><i>🏠</i><span class="gm"><b>あつめたい へや</b><small>えらぶと、でやすく なるよ</small></span><span class="go">えらぶ</span></button>';
  }
  function roomSheet() {
    const now = focus(), full = t => gotOf(t, count) === t.list.length, row = t => roomRow(t, '', full(t) ? '' : needText(t), t === now ? 'えらんだ' : full(t) ? 'そろった' : 'えらぶ', t === now ? 'on' : full(t) ? 'full' : '');
    const s = $('#gSheet');
    s.innerHTML = `<div class="gsh"><div class="gshh"><h3>あつめたい へやを えらぼう</h3><button type="button" class="gx" aria-label="とじる">✕</button></div><p>えらんだ へやの ものが、でやすく なるよ。<br>いつでも かえられるよ。</p><div class="gshl">${[...THEMES.filter(t => t === now), ...THEMES.filter(t => t !== now && !full(t)), ...THEMES.filter(t => t !== now && full(t))].map(row).join('')}</div></div>`;
    s.classList.add('on'); D.sfx('tap');
  }
  const sheetOff = () => { $('#gSheet').classList.remove('on'); $('#gSheet').innerHTML = ''; };
  function sheetTap(e) {
    const b = e.target.closest('[data-room]');
    if (b) { const t = THEMES.find(x => x.id === b.dataset.room); if (!t || gotOf(t, count) === t.list.length) return; G().room = t.id; D.save(); D.sfx('ok'); sheetOff(); update(); }
    else if (e.target === e.currentTarget || e.target.closest('.gx')) { D.sfx('tap'); sheetOff(); }
  }

  // ---- 画面 ----
  function update() {
    const S = D.S(), g = G(), n = ownedSet().size, left = CFG.tenjo - g.st.sinceUltra;
    el.classList.toggle('busy', busy);
    $('#gHead').innerHTML = D.tabs('gacha') + `<div class="pill">${D.coin(S.coins)}</div>`;
    $('#gTenjoTxt').innerHTML = `あと <b>${left}</b>かいで げきレア いじょう かくてい`;
    $('#gTenjoBar').style.width = 100 * g.st.sinceUltra / CFG.tenjo + '%';
    $('#gKakera').textContent = 'かけら ' + g.kakera;
    const an = D.AN.gacha(busy) || (!busy && n ? D.REN.html() : ''); $('#gAnnai').innerHTML = an; el.classList.toggle('annaichu', !!an);
    if (!busy) roomCard(); // まわして いる あいだは かえない（あけるまえに 数が ふえると、中身が わかって しまう）
    $('#gInfo').innerHTML = n ? `かった <b>${n}</b>かこくと、おうちの けいひんが でるよ` : 'さきに ちきゅうぎで くにを えらんでね';
    for (const [id, cost] of [['#gB1', COST1], ['#gB10', COST10]]) {
      const b = $(id), short = cost - S.coins;
      b.disabled = busy || !n || short > 0;
      b.querySelector('.cost').textContent = n && short > 0 && !busy ? `あと ${short.toLocaleString()}コイン` : `コイン ${cost}`;
    }
  }
  function show() {
    if (!el.firstChild) build();
    sheetOff(); el.classList.add('on'); reset(); update();
  }
  function close() { el.classList.remove('on'); }
  function build() {
    el.innerHTML = DEFS + `<div class="phead" id="gHead"></div><div class="gbody">
      <div class="tenjo"><div class="tl"><span id="gTenjoTxt"></span><span id="gKakera"></span></div><div class="bar"><i id="gTenjoBar"></i></div></div>
      <div id="gRoom"></div>
      <div id="gStage">
        <div class="win"><div class="rain" id="gRain"><svg viewBox="0 0 100 60" width="100%" height="100%"><g fill="none" stroke-width="5"><path d="M10 60a40 40 0 0 1 80 0" stroke="#ff5a5f"/><path d="M16 60a34 34 0 0 1 68 0" stroke="#ffb13d"/><path d="M22 60a28 28 0 0 1 56 0" stroke="#ffe14d"/><path d="M28 60a22 22 0 0 1 44 0" stroke="#45d07a"/><path d="M34 60a16 16 0 0 1 32 0" stroke="#4aa8ff"/></g></svg></div></div>
        <div id="gMachine"><div class="face"><i></i><i class="w"></i></div>${MACHINE}</div>
        <div id="gMachine2" style="display:none">${MACHINE.replace(/gdome/g, 'gdome2')}</div>
        <div id="gGlobe"><div class="land"></div></div>
        <div class="cat" id="gCat"></div><div id="gCats"></div><div id="gDark"></div>
        <svg id="gRays" viewBox="-100 -100 200 200"></svg>
        <div id="gCap"></div><div id="gTen"></div><div id="gTapme">タップ！</div><div id="gCutin"></div><div id="gBig"></div>
        <svg id="gCrack" viewBox="0 0 390 470" preserveAspectRatio="none"><g stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"><path d="M195 235L120 150L90 60M195 235L280 170L360 120M195 235L230 330L210 460M195 235L90 280L10 300M120 150L60 170M280 170L300 60"/></g></svg>
        <div id="gFx"></div><div id="gCard"></div>
        <button id="gSkip" type="button">スキップ ▶▶</button>
      </div>
      <div id="gAnnai"></div><div class="row"><button class="btn" id="gB1" type="button">1かい まわす<small class="cost"></small></button><button class="btn main" id="gB10" type="button">10れん まわす<small class="cost"></small><small class="sr">スーパーレア↑1こ かくてい</small><span class="otoku">1かいぶん おとく！</span></button></div>
      <div id="gInfo"></div></div><div id="gQuiz"></div><div id="gSheet"></div>`;
    $('#gRoom').onclick = () => { if (!busy) roomSheet(); };
    $('#gSheet').onclick = sheetTap;
    $('#gAnnai').onclick = e => { if (e.target.closest('[data-present]')) present(); else if (e.target.closest('[data-gohou]')) go(true, true); };
    $('#gB1').onclick = () => go(false);
    $('#gB10').onclick = () => go(true);
    $('#gSkip').onclick = e => { e.stopPropagation(); fast = true; $('#gTapme').style.display = 'none'; $('#gCutin').classList.remove('go'); [...pend].forEach(f => f()); };
  }
  return { show, close, isOpen: () => el.classList.contains('on'), isBusy: () => busy, ITEMS, pickPrize, Z, ask, run: (ten, plan, items, news) => { busy = true; reset(); update(); return (ten ? runTen(plan, items, news) : runOne(plan, items[0], news[0])).finally(() => { busy = false; fast = false; reset(); update(); }); } };
}
