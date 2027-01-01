// はじめての プレゼントの 10連（新しい 人に 1回だけ）。いつもの 10連は gacha.js の runTen
// ハンドルを まわす → カプセルを すきな じゅんに あける（おへやの 8こが うまって いく）→ わんぽが もって いた さいごの 1こ
// 景品は はじまる 前に 保存ずみ。ここは 見せる だけ なので、とちゅうで 閉じても なくならない
const E = 'hanashi/1/', TAU = Math.PI * 2;
const JUN = ['furn_03', 'furn_06', 'wall_03', 'furn_02', 'furn_07', 'floor_01', 'furn_05', 'furn_01']; // あける じゅん（どの カプセルを さわっても この じゅん）
const IRO = ['#ff6b6b', '#ffb02e', '#3fbf6b', '#3b8fe8', '#a06bf0', '#ff85b3', '#22b8b0', '#ff8a3d', '#6c7bf2'];
const RN = ['ノーマル', 'レア', 'スーパーレア', 'げきレア', 'にじいろ', 'ちょう×3レア', 'ダイヤモンド'];
const RC = ['#b9c2cc', '#3b86e0', '#9b51f0', '#f0434f', 'url(#hjN)', '#f5b400', 'url(#hjD)'], RS = ['#ffffff', '#6db1ff', '#c08bff', '#ff7a7a', '#ffe14d', '#ffd34d', '#9ff6ff'];
const NIJI = ['#ff5a5f', '#ffb13d', '#ffe14d', '#45d07a', '#4aa8ff', '#9b6bff'];

export async function hajimete10(root, { items, prizeSVG, sound }) {
  const box = document.createElement('div'); box.id = 'hj'; root.appendChild(box);
  const $ = s => box.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms)), R = Math.random;
  const last = items.reduce((a, b) => b.r > a.r ? b : a), toku = items.filter(i => i !== last && i.r >= 3);
  const heya = items.filter(i => i !== last && !toku.includes(i)).sort((a, b) => JUN.indexOf(a.id) - JUN.indexOf(b.id));
  const jun = [...heya.slice(0, 4), ...toku, ...heya.slice(4)];

  // ---- 音 ----
  let ac = null, mg, kyoku = null, kt = 0;
  const koeB = {};
  const yomu = f => fetch(E + f).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b));
  if (sound) try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); mg = ac.createGain(); mg.gain.value = .2; mg.connect(ac.destination);
    yomu('uta_tabi.mp3').then(b => { const L = 64 * 60 / 114; let t = ac.currentTime + .05; (function f() { if (ac.state === 'closed') return; kyoku = ac.createBufferSource(); kyoku.buffer = b; kyoku.connect(mg); kyoku.start(t); t += L; kt = setTimeout(f, (t - ac.currentTime - 1.5) * 1000); })(); }).catch(() => {});
    for (const k of ['k3_4', 'w5_1', 'w1_4']) yomu(`koe/${k}.mp3`).then(b => { koeB[k] = b; }).catch(() => {});
  } catch (e) { ac = null; }
  const uta = (v, s = .3) => ac && mg.gain.setTargetAtTime(v, ac.currentTime, s);
  const koe = k => { if (!ac || !koeB[k]) return; const s = ac.createBufferSource(); s.buffer = koeB[k]; s.connect(ac.destination); uta(.06, .08); s.onended = () => uta(.2); s.start(); };
  function ne(f, d = .15, { at = 0, v = .13, to = 0, type = 'triangle' } = {}) {
    if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .03);
  }
  const DO = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568];
  const oto = {
    kachi: n => ne(300 + n * 28, .05, { type: 'square', v: .05 }), pon: () => ne(260, .16, { to: 760, v: .16 }), poko: i => ne(180 + i * 22, .1, { to: 110, v: .14 }),
    aku: i => { const f = DO[Math.min(11, i)]; [1, 1.25, 1.5].forEach((k, j) => ne(f * k, .22, { at: j * .06 })); ne(f * 2, .5, { at: .2, v: .07 }); },
    don: () => ne(130, .5, { to: 42, v: .4, type: 'sine' }), kira: () => [1568, 1976, 2349, 3136].forEach((f, i) => ne(f, .3, { at: i * .05, v: .05, type: 'sine' })),
    fan: () => [[523, 0, .12], [523, .13, .12], [523, .26, .12], [698, .39, .5], [880, .39, .5], [784, .9, .18], [1047, 1.08, .9], [1319, 1.08, .9], [1568, 1.08, .9]].forEach(([f, at, d]) => ne(f, d, { at, v: .12 })),
    dodo: s => { for (let i = 0; i < s * 14; i++) ne(70 + R() * 18, .12, { at: i / 14, v: .1 + .14 * i / (s * 14), type: 'sine' }); }, niga: () => [900, 760, 620].forEach((f, i) => ne(f, .09, { at: i * .08, to: f * 1.4 }))
  };
  const buru = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

  // ---- 絵 ----
  const wareme = ['', 'M-8 -44l9 14-7 9 10 12', 'M-8 -44l9 14-7 9 10 12M24 -34l-7 13 9 8-8 12', 'M-8 -44l9 14-7 9 10 12M24 -34l-7 13 9 8-8 12M-36 -20l14 7-5 9 10 3', 'M-8 -44l9 14-7 9 10 12 -6 14 12 12M24 -34l-7 13 9 8-8 12 12 10M-36 -20l14 7-5 9 10 3-10 16'];
  const cap = (c, ware = 0) => `<svg viewBox="-54 -54 108 108" aria-hidden="true"><g class="sita"><path d="M-46 0a46 46 0 0 0 92 0z" fill="#fffaf0"/><path d="M-46 0a46 46 0 0 0 92 0z" fill="url(#hjK)"/><path d="M-46 0a46 46 0 0 0 92 0z" fill="none" stroke="#6b4420" stroke-width="3" stroke-linejoin="round"/></g><g class="ue"><path d="M-46 0a46 46 0 0 1 92 0z" fill="${c}"/><path d="M-46 0a46 46 0 0 1 92 0z" fill="url(#hjK2)"/><path d="M0 -33l4.6 9.6 10.4 1.4-7.6 7.3 1.9 10.4L0 -9.4l-9.3 5.1 1.9-10.4-7.6-7.3 10.4-1.4z" fill="#fff" opacity="${ware ? 0 : .9}"/><path d="M-32 -18q7-15 22-19" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/><path d="M-46 0a46 46 0 0 1 92 0z" fill="none" stroke="#6b4420" stroke-width="3" stroke-linejoin="round"/></g><rect class="obi" x="-50" y="-5" width="100" height="10" rx="5" fill="#ffd257" stroke="#6b4420" stroke-width="3"/>${ware ? `<path d="${wareme[Math.min(4, ware)]}" stroke="#fff" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${wareme[Math.min(4, ware)]}" stroke="#5a3413" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` : ''}</svg>`;
  const naka = [[-52, 46, 0], [-18, 62, 1], [20, 60, 2], [54, 44, 3], [-66, 14, 4], [-34, 24, 5], [2, 28, 6], [38, 20, 7], [68, 10, 8], [-50, -14, 3], [-14, -8, 0], [22, -12, 5], [54, -18, 1]].map(([x, y, c], i) => `<g class="tama" style="--x:${x}px;--y:${y}px;--d:${-i * .13}s;--a:${i * 47}deg"><circle r="18" fill="#fffaf0"/><path d="M-18 0a18 18 0 0 1 36 0z" fill="${IRO[c]}"/><circle r="18" fill="url(#hjK)"/><circle r="18" fill="none" stroke="#6b4420" stroke-width="2"/><path d="M-18 0h36" stroke="#6b4420" stroke-width="2"/></g>`).join('');
  const kikai = `<svg viewBox="0 0 300 352" aria-hidden="true"><defs><clipPath id="hjC"><circle cx="150" cy="118" r="97"/></clipPath><linearGradient id="hjA" x1="0" x2="1"><stop offset="0" stop-color="#ff7c66"/><stop offset=".45" stop-color="#ee4b3c"/><stop offset="1" stop-color="#b92c2c"/></linearGradient><linearGradient id="hjG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f7c33c"/><stop offset="1" stop-color="#cf8a15"/></linearGradient><radialGradient id="hjE" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f4fdff"/><stop offset=".7" stop-color="#b9e4fb"/><stop offset="1" stop-color="#7fb9e6"/></radialGradient></defs>
<ellipse cx="150" cy="340" rx="118" ry="11" fill="#0005"/><circle cx="150" cy="118" r="100" fill="url(#hjE)"/><g clip-path="url(#hjC)"><g transform="translate(150,118)" class="nakami">${naka}</g></g><circle cx="150" cy="118" r="100" fill="none" stroke="#6b4420" stroke-width="5"/><path d="M78 82q17-39 56-48" stroke="#fff" stroke-width="13" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="71" cy="104" r="6.5" fill="#fff" opacity=".85"/>
<g class="futa"><path d="M104 26q46-26 92 0l-7 13q-39-18-78 0z" fill="url(#hjA)" stroke="#6b4420" stroke-width="5" stroke-linejoin="round"/><circle cx="150" cy="9" r="8" fill="url(#hjG)" stroke="#6b4420" stroke-width="4"/></g>
<path d="M62 196h176l19 130q1 12-12 12H55q-13 0-12-12z" fill="url(#hjA)" stroke="#6b4420" stroke-width="5" stroke-linejoin="round"/><rect x="49" y="186" width="202" height="23" rx="11" fill="url(#hjG)" stroke="#6b4420" stroke-width="5"/><path d="M75 221l-10 82" stroke="#ffb4a4" stroke-width="8" stroke-linecap="round" opacity=".8"/>
<circle cx="150" cy="270" r="50" fill="#fff3d6" stroke="#6b4420" stroke-width="5"/><g class="denkyu">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<circle cx="${150 + 41 * Math.cos(i / 8 * TAU - Math.PI / 2)}" cy="${270 + 41 * Math.sin(i / 8 * TAU - Math.PI / 2)}" r="5"/>`).join('')}</g>
<g class="hando"><circle cx="150" cy="270" r="31" fill="url(#hjG)" stroke="#6b4420" stroke-width="4"/><rect x="113" y="259" width="74" height="22" rx="11" fill="url(#hjG)" stroke="#6b4420" stroke-width="4"/><circle cx="150" cy="270" r="6" fill="#a8660b"/></g></svg>`;
  const hikari = (cs, op = .5) => { let s = ''; for (let k = 0; k < 20; k++) { const a = k / 20 * TAU, b = (k + .5) / 20 * TAU; s += `<polygon points="0,0 ${100 * Math.cos(a)},${100 * Math.sin(a)} ${100 * Math.cos(b)},${100 * Math.sin(b)}" fill="${cs[k % cs.length]}" opacity="${op}"/>`; } return s; };
  const waku = (i, c = '') => `<div class="hjs ${c}" data-id="${i.id}">${prizeSVG(i)}</div>`;
  box.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="hjK" cx=".35" cy=".2" r="1"><stop offset=".45" stop-color="#7a4a20" stop-opacity="0"/><stop offset="1" stop-color="#7a4a20" stop-opacity=".42"/></radialGradient><linearGradient id="hjK2" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a1a40" stop-opacity=".28"/></linearGradient><linearGradient id="hjN" x1="0" x2="1">${NIJI.map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="hjD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2ffff"/><stop offset=".5" stop-color="#7fe9ef"/><stop offset="1" stop-color="#1fb0c4"/></linearGradient></defs></svg>
<svg class="hjray" viewBox="-100 -100 200 200" aria-hidden="true">${hikari(['#fff'], .07)}</svg><div class="hjyuka"></div>
<div class="hjw"><div class="hjtana"><div class="hjh"><b>おへやセット <span><i id="hjN1">0</i> / ${heya.length}</span></b><div class="hjg">${heya.map(i => waku(i)).join('')}</div></div><div class="hjt"><b>たから</b><div class="hjg">${[...toku, last].map(i => waku(i, 'nazo')).join('')}</div></div></div>
<div class="hjkikai">${kikai}</div><div class="hjcaps"></div><div class="hjkurai"></div><svg class="hjray2" viewBox="-100 -100 200 200" aria-hidden="true"></svg><div class="hjwan"></div><div class="hjdai"></div><canvas class="hjfx"></canvas><div class="hjji"></div><div class="hjte"><img src="${E}../kao.webp" alt="" hidden><svg viewBox="0 0 60 70"><path d="M22 6a6 6 0 0 1 12 0v22l16 4q7 2 6 10l-3 16q-2 8-10 8H28q-6 0-9-5L7 43q-3-5 1-8t9 1l5 5z" fill="#fff" stroke="#4a2f18" stroke-width="4" stroke-linejoin="round"/></svg></div><div class="hjhana"></div><button type="button" class="hjskip">まとめて あける ▶▶</button></div><div class="hjpika"></div>`;
  const w = $('.hjw'), dai = $('.hjdai'), capsE = $('.hjcaps'), mac = $('.hjkikai'), cv = $('.hjfx'), cx = cv.getContext('2d'), ji = $('.hjji'), te = $('.hjte');
  const W = w.clientWidth, H = w.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cx.scale(dpr, dpr);
  const top = $('.hjtana').offsetTop + $('.hjtana').offsetHeight, shita = H - 118, CX = W / 2, CY = (top + shita) / 2 + 4;
  const zyu = new Set(['te', 'ouen', 'banzai', 'kangaeru', 'oishii', 'w_karada', 'w_tobi', 'w_niko', 'w_wan', 'w_shon']); for (const z of zyu) new Image().src = `${E}${z}.webp`;

  // ---- 紙ふぶき・きらきら ----
  let ps = [], ugoki = 0, owari = false;
  function maku(x, y, n, cs, { v = 7, g = .22, up = 2, l = 60, s = 7, kata = '' } = {}) {
    if (calm) n = Math.ceil(n / 4);
    for (let i = 0; i < n; i++) { const a = R() * TAU, p = v * (.35 + R() * .8); ps.push({ x, y, vx: Math.cos(a) * p, vy: Math.sin(a) * p - up, g, l, m: l, s: s * (.5 + R()), c: cs[i % cs.length], r: R() * 6, k: kata || (i % 3 ? 'kami' : 'hoshi') }); }
    if (ps.length > 420) ps.splice(0, ps.length - 420);
    if (!ugoki) { ugoki = performance.now(); requestAnimationFrame(egaku); }
  }
  function egaku(t) {
    const d = Math.min(3, (t - ugoki) / 16.7); ugoki = t; cx.clearRect(0, 0, W, H);
    ps = ps.filter(p => (p.l -= d) > 0 && p.y < H + 30);
    for (const p of ps) {
      p.vy += p.g * d; p.vx *= .985; p.x += p.vx * d; p.y += p.vy * d; p.r += .12 * d; cx.globalAlpha = Math.min(1, p.l / p.m * 2.2); cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
      if (p.k === 'kami') cx.fillRect(-p.s / 2, -p.s / 2 * Math.abs(Math.cos(p.r * 2)), p.s, p.s * Math.abs(Math.cos(p.r * 2)) + 1);
      else if (p.k === 'suna') { cx.beginPath(); cx.arc(0, 0, p.s / 2, 0, 7); cx.fill(); }
      else { cx.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? p.s * .32 : p.s; cx.lineTo(Math.cos(i * TAU / 8) * q, Math.sin(i * TAU / 8) * q); } cx.fill(); }
      cx.restore();
    }
    cx.globalAlpha = 1; if (ps.length && !owari) requestAnimationFrame(egaku); else { ugoki = 0; cx.clearRect(0, 0, W, H); }
  }
  const ugo = (e, k, o) => e.animate(k, { duration: 400, easing: 'ease-out', ...o });
  const pika = (c = '#fff', o = .55, ms = 420) => ugo($('.hjpika'), [{ opacity: calm ? .2 : o, background: c }, { opacity: 0, background: c }], { duration: ms });
  const yure = (px = 7, ms = 380) => { if (!calm) ugo(w, [0, 1, -1, .8, -.6, .3, 0].map(k => ({ transform: `translate(${k * px}px,${-Math.abs(k) * px * .5}px)` })), { duration: ms }); };
  const wa = (x, y, c, s = 200) => { const d = document.createElement('i'); d.className = 'hjwa'; d.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-color:${c}`; w.appendChild(d); ugo(d, [{ transform: 'translate(-50%,-50%) scale(.1)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.3)', opacity: 0 }], { duration: 560 }).onfinish = () => d.remove(); };
  let jt = 0;
  const moji = (t, { y = .36, ms = 900, cls = '' } = {}) => { clearTimeout(jt); ji.className = 'hjji ' + cls; ji.innerHTML = t; ji.style.top = (y < 1 ? H * y : y) + 'px'; ji.style.opacity = 1; ugo(ji, [{ transform: 'translateY(-50%) scale(.3)', opacity: 0 }, { transform: 'translateY(-50%) scale(1.15)', opacity: 1, offset: .6 }, { transform: 'translateY(-50%) scale(1)', opacity: 1 }], { duration: 340 }); if (ms) jt = setTimeout(() => { ji.style.opacity = 0; }, ms); };
  const hanasu = (img, t, { wan = false, btn = '' } = {}) => { $('.hjhana').innerHTML = `<div class="annai ${wan ? 'hjw2' : ''}">${wan ? '' : `<img src="${E}${img}.webp" alt="くにゃん">`}<div class="afuki">${wan ? '<small>わんぽ</small>' : ''}<p>${t}</p>${btn}</div></div>`; };
  const yubi = (x, y) => { te.style.left = x - 8 + 'px'; te.style.top = y + 6 + 'px'; te.classList.add('on'); }, yubiOff = () => te.classList.remove('on', 'mawaru');
  const at = e => { const r = e.getBoundingClientRect(), a = w.getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2]; };
  const osu = (e, f) => e.addEventListener('pointerdown', ev => { ev.preventDefault(); f(ev); });
  const key = (e, f) => e.addEventListener('click', ev => { if (ev.detail === 0) f(ev); }); // キーボードや 読み上げの そうさ

  // ms まつ。すこし たったら、どこを さわっても さきへ すすめる
  const okuri = (ms, min = 450) => new Promise(r => { const t0 = performance.now(), f = () => { if (performance.now() - t0 < min) return; clearTimeout(t); box.removeEventListener('pointerdown', f); r(); }, t = setTimeout(() => { box.removeEventListener('pointerdown', f); r(); }, ms); box.addEventListener('pointerdown', f); });

  try {
    // ---- 1 ハンドルを まわす ----
    const MH = Math.min(shita - 24, H * .74, W * 1.02), ms = { h: MH, w: MH * 300 / 352 }; $('.hjtana').classList.add('mada');
    mac.style.cssText = `width:${ms.w}px;height:${ms.h}px;left:${CX - ms.w / 2}px;top:${Math.max(10, (shita - ms.h) / 2)}px`;
    const han = mac.querySelector('.hando'), tama = mac.querySelector('.nakami'), hx = CX, hy = parseFloat(mac.style.top) + ms.h * 270 / 352;
    ugo(mac, [{ transform: 'translateY(-110%)' }, { transform: 'translateY(0) scale(1.06,.92)', offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.4,0,.6,1)' }); setTimeout(() => { oto.don(); yure(5); }, 430);
    hanasu('ouen', 'ハンドルを <b>ぐるぐる</b> まわして！'); await wait(700);
    yubi(hx + 20, hy + 10); te.classList.add('mawaru');
    await new Promise(done => {
      let kaku = 0, miru = 0, dan = 0, mae = null, fin = false; const GOAL = 720, lamps = [...mac.querySelectorAll('.denkyu circle')];
      const susumu = d => {
        if (fin) return; kaku = Math.max(0, kaku + d); yubiOff(); han.style.transform = `rotate(${kaku}deg)`;
        const n = Math.floor(kaku / 45); if (n > dan) { dan = n; oto.kachi(n); buru(8); lamps.forEach((l, i) => l.classList.toggle('on', i < n / 2)); mac.style.setProperty('--p', Math.min(1, kaku / GOAL)); if (n === 8) { moji('その ちょうし！', { y: .1, ms: 800 }); hanasu('ouen', 'もっと もっと〜！'); } if (!(n % 4)) { ugo(tama, [{ transform: 'translate(150px,118px)' }, { transform: 'translate(150px,92px) rotate(9deg)' }, { transform: 'translate(150px,118px)' }], { duration: 300 }); maku(hx, hy, 8, ['#ffe14d', '#fff'], { v: 5, l: 30 }); } }
        if (kaku >= GOAL) { fin = true; lamps.forEach(l => l.classList.add('on')); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); done(); }
      };
      const kakudo = e => { const r = w.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - hy, e.clientX - r.left - hx) * 180 / Math.PI; };
      let ugoita = 0;
      const move = e => { if (mae == null) return; const a = kakudo(e); let d = a - mae; if (d > 180) d -= 360; if (d < -180) d += 360; mae = a; ugoita += Math.abs(d); susumu(Math.abs(d)); }; // どちら まわりでも よい
      const up = () => { if (mae != null && ugoita < 12) { han.style.transition = 'transform .2s'; susumu(120); } mae = null; }; // まわさないで タップでも すすむ
      mac.style.touchAction = 'none'; osu(mac, e => { mae = kakudo(e); ugoita = 0; han.style.transition = ''; }); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      mac.tabIndex = 0; mac.setAttribute('role', 'button'); mac.setAttribute('aria-label', 'ハンドルを まわす'); mac.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); susumu(120); } }); key(mac, () => susumu(120));
    });
    // ---- 2 カプセルが とびだす ----
    yubiOff(); hanasu('banzai', 'わあ、でて くるよ！'); mac.classList.add('dekiru'); oto.dodo(.7); await wait(720);
    const nx = [.2, .5, .8], ch = Math.min(W * .25, (shita - top - 8) / 3.1), C = jun.map((_, i) => ({ x: W * nx[i % 3] + (i * 37 % 13 - 6), y: top + 8 + ch * (.52 + Math.floor(i / 3) * 1.03) + (i * 29 % 9 - 4) }));
    pika(); yure(9); oto.don(); oto.pon(); moji('ポーン！', { y: .12, ms: 700 }); mac.classList.add('aita'); maku(CX, parseFloat(mac.style.top) + 20, 70, IRO, { v: 11, up: 5, l: 85 });
    const tx = CX, ty = parseFloat(mac.style.top) + ms.h * .1;
    C.forEach((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hjc'; b.setAttribute('aria-label', 'カプセルを あける'); b.innerHTML = cap(IRO[i]); b.style.cssText = `left:${c.x - ch / 2}px;top:${c.y - ch / 2}px;width:${ch}px;height:${ch}px;--d:${-i * .31}s`; c.e = b; capsE.appendChild(b);
      const dx = tx - c.x, dy = ty - c.y; ugo(b, [{ transform: `translate(${dx}px,${dy}px) scale(.3) rotate(0)`, easing: 'cubic-bezier(.2,.6,.4,1)' }, { transform: `translate(${dx * .45}px,${Math.min(dy, 0) - 70 - R() * 60}px) scale(.8) rotate(${200 + R() * 160}deg)`, offset: .45, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: 'translate(0,0) scale(1.08,.9) rotate(360deg)', offset: .8 }, { transform: 'translate(0,-12px) rotate(360deg)', offset: .9 }, { transform: 'translate(0,0) rotate(360deg)' }], { duration: 950, delay: i * 75, fill: 'backwards' }); setTimeout(() => oto.poko(i), 760 + i * 75);
    });
    ugo(mac, [{ transform: 'none', opacity: 1 }, { transform: 'none', opacity: 1, offset: .5 }, { transform: 'translateY(16%) scale(.8)', opacity: 0 }], { duration: 1100, fill: 'forwards' });
    await wait(900); $('.hjtana').classList.remove('mada'); ugo($('.hjtana'), [{ transform: 'translateY(-120%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.6,1)' }); await wait(700);
    capsE.classList.add('mate'); hanasu('te', 'どれから あける？<br>すきな カプセルを <b>タップ！</b>'); yubi(C[4].x, C[4].y);

    // ---- 3 すきな じゅんに あける ----
    let machi = [], okosu = null, auto = false, nigeru = null; const tap = c => { if (!c.aku && (!nigeru || nigeru === c) && !machi.includes(c)) { machi.push(c); okosu && okosu(); } };
    for (const c of C) { osu(c.e, () => tap(c)); key(c.e, () => tap(c)); }
    const tsugi = async () => { for (;;) { if (auto) return C.find(c => !c.aku); const c = machi.shift(); if (c && !c.aku) return c; if (!c) await new Promise(r => { okosu = r; }); } };
    const miru = t => auto ? wait(Math.min(t, 260)) : Promise.race([wait(t), new Promise(r => { okosu = r; if (machi.length) r(); })]);
    const skip = $('.hjskip'); skip.onclick = () => { auto = true; skip.classList.remove('on'); okosu && okosu(); };
    let kazu = 0, heyaN = 0;
    const waruKara = e => { const u = e.querySelector('.ue'), s = e.querySelector('.sita'); e.querySelector('.obi').style.opacity = 0; ugo(u, [{ transform: 'none', opacity: 1 }, { transform: 'translate(-30px,-60px) rotate(-70deg)', opacity: 0 }], { duration: 380, fill: 'forwards' }); ugo(s, [{ transform: 'none', opacity: 1 }, { transform: 'translate(26px,50px) rotate(50deg)', opacity: 0 }], { duration: 380, fill: 'forwards' }); };
    const daru = (item, x, y, s, cls = '') => { const d = document.createElement('div'); d.className = 'hjm ' + cls + (item.kind === 'wall' || item.kind === 'floor' ? ' hari' : ''); d.style.cssText = `left:${x - s / 2}px;top:${y - s / 2}px;width:${s}px;height:${s}px`; d.innerHTML = `<i class="hikaru"></i>${prizeSVG(item)}<b>${item.name}</b>`; dai.appendChild(d); return d; };
    const tana = id => box.querySelector(`.hjs[data-id="${id}"]`);
    async function shimau(d, item) {
      const s = tana(item.id), [a, b] = at(d), [p, q] = at(s), k = s.offsetWidth * .9 / d.offsetWidth; d.classList.add('iku');
      const an = ugo(d, [{ transform: 'none' }, { transform: `translate(${(p - a) * .4}px,${(q - b) * .5 - 26}px) scale(${(1 + k) / 2}) rotate(-10deg)`, offset: .45 }, { transform: `translate(${p - a}px,${q - b}px) scale(${k}) rotate(0)` }], { duration: 400, easing: 'ease-in', fill: 'forwards' });
      await Promise.race([an.finished, wait(600)]).catch(() => {}); d.remove(); s.classList.add('on'); ugo(s, [{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 320 }); maku(p, q, 9, ['#ffe14d', '#fff'], { v: 4, l: 28, s: 5 }); oto.kachi(14 + kazu);
      if (heya.includes(item)) { heyaN++; $('#hjN1').textContent = heyaN; ugo($('#hjN1'), [{ transform: 'scale(2)' }, { transform: 'scale(1)' }]); }
    }
    const HOME = ['おへやの ものが でたよ！', 'いいね！ つぎは なにかな？', '', 'どんどん あけちゃおう！', '', 'いい かんじ！', '', 'あと すこしで そろうよ！', ''];
    async function akeru(c, item, x, y, s) {
      c.aku = true; c.e.classList.add('aku'); const [a, b] = at(c.e);
      await Promise.race([ugo(c.e, [{ transform: 'scale(1)' }, { transform: `translate(${x - a}px,${y - b}px) scale(1.25) rotate(${kazu % 2 ? 360 : -12}deg)` }], { duration: auto ? 120 : 240, fill: 'forwards' }).finished, wait(400)]);
      waruKara(c.e); setTimeout(() => c.e.remove(), 400); oto.aku(kazu); buru(18); wa(x, y, '#fff6c9', s * 1.5); maku(x, y, 26, IRO, { v: 8, l: 50 });
      const d = daru(item, x, y, s); ugo(d, [{ transform: 'scale(.1) rotate(-25deg)' }, { transform: 'scale(1.18,1.1) rotate(5deg)', offset: .55 }, { transform: 'scale(.96,1.03)', offset: .78 }, { transform: 'none' }], { duration: 460 }); kazu++; return d;
    }
    const S1 = Math.min(W * .56, (shita - top) * .66);
    for (let i = 0; i < jun.length;) {
      const c = await tsugi(); yubiOff(); const item = jun[i];
      if (i === 2 && !auto) { // にげる カプセル
        oto.niga(); moji('つるんっ！', { y: shita - 14, ms: 900 }); nigeru = c; capsE.classList.add('nigechu'); hanasu('kangaeru', 'あっ、にげた！ <b>つかまえて！</b>'); c.e.classList.add('nige'); const [a] = at(c.e), q = a < CX ? W - ch * .6 : ch * .6;
        ugo(c.e, [{ transform: 'none' }, { transform: `translate(${(q - a) * .5}px,-34px) rotate(200deg)`, offset: .4 }, { transform: `translate(${q - a}px,0) rotate(420deg)`, offset: .75 }, { transform: `translate(${(CX - a)}px,0) rotate(300deg)` }], { duration: 900, fill: 'forwards' }); await wait(320); machi = []; setTimeout(() => { if (nigeru === c) yubi(CX, at(c.e)[1]); }, 2200);
        await tsugi(); moji('つかまえた！', { y: shita - 14, ms: 700 }); const [p, r] = at(c.e); c.e.getAnimations().forEach(x => x.cancel()); c.e.style.left = p - ch / 2 + 'px'; c.e.style.top = r - ch / 2 + 'px'; // いまの 場所から つづける
        nigeru = null; yubiOff(); capsE.classList.remove('nigechu');
      }
      if (toku.includes(item)) { // ゴゴゴ… ピラミッド
        c.aku = true; capsE.classList.add('tome'); $('.hjkurai').classList.add('on'); uta(.03, .1); c.e.classList.add('aku', 'mae'); const [a, b] = at(c.e);
        ugo(c.e, [{ transform: 'none' }, { transform: `translate(${CX - a}px,${CY - b}px) scale(1.5)` }], { duration: 400, fill: 'forwards' }); hanasu('kangaeru', 'あれ？ なにか ちがうよ…？'); await wait(450);
        moji('ゴゴゴゴ…', { y: top + 26, ms: 1300, cls: 'aka' }); oto.dodo(1.3); buru([40, 40, 60, 40, 90]); c.e.innerHTML = cap(RC[3]); for (let k = 0; k < 4; k++) { yure(3 + k * 2.5, 300); maku(CX, CY + 40, 10, ['#f6d27a', '#e0a93c'], { v: 4 + k, up: 1, l: 36, s: 6, kata: 'suna' }); await wait(320); }
        waruKara(c.e); setTimeout(() => c.e.remove(), 400); pika('#ffe9a8'); yure(10); oto.don(); oto.aku(7); oto.kira(); $('.hjray2').innerHTML = hikari(['#ffd34d', '#ff7a5a']); $('.hjray2').classList.add('on'); maku(CX, CY, 90, ['#f6d27a', '#ffe14d', '#ff7a5a', '#fff'], { v: 11, l: 80 });
        const d = daru(item, CX, CY - 8, S1 * 1.25, 'dai'); d.insertAdjacentHTML('afterbegin', `<em style="background:#f0434f">げきレア</em>`); ugo(d, [{ transform: 'translateY(60%) scale(.3,.1)' }, { transform: 'scale(1.1,1.2)', offset: .6 }, { transform: 'none' }], { duration: 620 }); kazu++; hanasu('banzai', item.a2 === 'eg' ? '<b>エジプト</b>だ！ おもいだした！' : 'すごいのが でた！'); setTimeout(() => koe('k3_4'), 250);
        machi = []; await okuri(2600, 800); $('.hjray2').classList.remove('on'); $('.hjkurai').classList.remove('on'); uta(.2); await shimau(d, item); capsE.classList.remove('tome'); i++; if (!auto) skip.classList.add('on'); hanasu('te', 'まだ まだ あるよ！ つぎは どれ？'); continue;
      }
      if (i === 6 && !auto) { // 2こ いっぺん
        const c2 = machi.shift() || C.find(k => !k.aku && k !== c); const item2 = jun[7], s = Math.min(W * .42, S1 * .86); moji('2こ いっぺん！', { y: top + 26, ms: 1000 }); c2.aku = true;
        const a = akeru(c, item, W * .27, CY, s); await wait(130); const b = akeru(c2, item2, W * .73, CY, s); const [d1, d2] = [await a, await b]; hanasu('banzai', 'いっぺんに 2こも！<br>あと 1こで、おへやが そろうよ！'); machi = machi.filter(k => !k.aku); await miru(1300); shimau(d1, item); await wait(110); await shimau(d2, item2); i += 2; continue;
      }
      const d = await akeru(c, item, CX, CY - 6, S1); if (HOME[i]) hanasu(i % 2 ? 'ouen' : 'banzai', HOME[i]); await miru(i === jun.length - 1 ? 900 : 1000); await shimau(d, item); i++;
    }
    // おへやが そろった
    skip.classList.remove('on'); $('.hjtana').classList.add('sorotta'); hanasu('banzai', '<b>おへやセット</b>が そろったよ！'); moji('そろった！！', { y: CY, ms: 1700, cls: 'kin' }); oto.fan(); pika('#ffe14d', .45); box.querySelectorAll('.hjh .hjs').forEach((s, i) => ugo(s, [{ transform: 'none' }, { transform: 'translateY(-12px) scale(1.16)' }, { transform: 'none' }], { duration: 380, delay: i * 80 })); for (let k = 0; k < 3; k++) { maku(W * (.2 + k * .3), CY - 30, 46, [...IRO, '#ffe14d'], { v: 10, l: 85 }); await wait(260); } await okuri(auto ? 500 : 1100, 300);

    // ---- 4 さいごの 1こは わんぽが もって いた ----
    hanasu('kangaeru', 'あれ？ 10れん なのに、<b>9こ</b>しか ないよ…？'); uta(.08); await okuri(auto ? 700 : 1100);
    const wn = $('.hjwan'), wh = Math.min(H * .42, 300); wn.innerHTML = `<div class="sen"><img src="${E}w_karada.webp" alt="わんぽ"></div><div class="tamago">${cap(RC[0])}</div>`; wn.style.cssText = `height:${wh}px;width:${wh * .66}px;top:${shita - wh + 14}px;left:${W - wh * .3}px`;
    ugo(wn, [{ transform: 'translateX(60%)' }, { transform: 'translateX(-8%)', offset: .7 }, { transform: 'none' }], { duration: 420, fill: 'backwards' }); oto.pon(); await wait(260); hanasu('kangaeru', 'だれか いるよ！ <b>さわって みて！</b>'); yubi(W - wh * .16, shita - wh * .62);
    await new Promise(r => { wn.setAttribute('role', 'button'); wn.tabIndex = 0; wn.setAttribute('aria-label', 'わんぽを さわる'); osu(wn, r); key(wn, r); wn.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') r(); }; });
    yubiOff(); wn.querySelector('img').src = E + 'w_wan.webp'; koe('w5_1'); oto.pon(); hanasu('w_wan', 'あっ… ば、ばれたワン！', { wan: true }); wn.style.transition = 'left .45s cubic-bezier(.3,1.4,.6,1)'; wn.style.left = CX - wh * .33 + 'px'; await okuri(auto ? 1000 : 1900, 600);
    wn.querySelector('img').src = E + 'w_niko.webp'; hanasu('w_niko', 'ころがって きたから、ひろって おいたワン。 はい、どうぞ！', { wan: true }); await okuri(auto ? 900 : 1700, 500);
    const cs = Math.min(W * .56, (shita - top) * .72), big = document.createElement('button'); big.type = 'button'; big.className = 'hjbig'; big.setAttribute('aria-label', 'さいごの カプセルを タップ'); big.style.cssText = `width:${cs}px;height:${cs}px;left:${CX - cs / 2}px;top:${CY - cs / 2}px`; big.innerHTML = cap(RC[0]);
    const [gx, gy] = at(wn.querySelector('.tamago')); wn.querySelector('.tamago').remove(); dai.appendChild(big); wn.querySelector('img').src = E + 'w_tobi.webp'; ugo(big, [{ transform: `translate(${gx - CX}px,${gy - CY}px) scale(.3)` }, { transform: `translate(0,-${CY * .5}px) scale(.8) rotate(200deg)`, offset: .5 }, { transform: 'scale(1.1,.9) rotate(360deg)', offset: .85 }, { transform: 'rotate(360deg)' }], { duration: 760 }); ugo(wn, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(30%)' }], { duration: 500, fill: 'forwards' });
    $('.hjkurai').classList.add('on'); await wait(660); oto.don(); yure(9); buru(40); await wait(300);
    hanasu('ouen', 'さいごの 1こ、おおきい！<br><b>トントン</b> たたいて みよう！'); yubi(CX + cs * .2, CY + cs * .15);
    const hit = () => new Promise(r => { const f = () => { big.onpointerdown = big.onclick = null; r(); }; big.onpointerdown = e => { e.preventDefault(); f(); }; big.onclick = f; });
    let wareru = 0;
    for (let r = 1; r <= last.r; r++) {
      await hit(); yubiOff(); wareru = Math.min(4, Math.ceil(r * 4 / last.r)); big.innerHTML = cap(RC[r], wareru); oto.don(); oto.aku(r + 2); buru(25 + r * 8); yure(4 + r * 2); wa(CX, CY, RS[r], cs * (1.3 + r * .14)); maku(CX, CY, 14 + r * 7, r === 4 ? NIJI : [RS[r], '#fff'], { v: 7 + r, l: 50 });
      ugo(big, [{ transform: 'scale(.84) rotate(-6deg)' }, { transform: `scale(${1.1 + r * .02}) rotate(5deg)`, offset: .5 }, { transform: 'none' }], { duration: 300 }); moji(r === last.r ? RN[r] + '！！' : RN[r] + '！', { y: top + 26, ms: 0, cls: 'r' + r });
      $('.hjray2').innerHTML = hikari(r === 4 ? NIJI : [RS[r], '#ffffff'], .12 + r * .06); $('.hjray2').classList.add('on'); if (r === 2) hanasu('ouen', 'いろが かわった！ もっと！'); if (r === 3) hanasu('banzai', '<b>げきレア</b>！ すごい すごい！'); if (r === 4) hanasu('banzai', '<b>にじいろ</b>だ！！'); if (r === 5) hanasu('ouen', 'えっ、まだ あがるの！？'); if (r === 6) hanasu('banzai', '<b>ダイヤモンド</b>だ〜！！'); await wait(340);
    }
    // しーん … パカッ
    ji.style.opacity = 0; $('.hjray2').classList.remove('on'); uta(0, .05); big.classList.add('doki'); box.classList.add('shin'); hanasu('ouen', 'いくよ…！ <b>パカッと あけて！</b>'); oto.don(); await wait(500); yubi(CX + cs * .2, CY + cs * .15);
    const doki = setInterval(() => { ne(70, .16, { to: 45, v: .25, type: 'sine' }); ne(62, .16, { at: .2, to: 42, v: .18, type: 'sine' }); }, 900); await hit(); clearInterval(doki); yubiOff(); $('.hjhana').innerHTML = '';
    big.classList.remove('doki'); big.classList.add('fukuramu'); oto.dodo(.5); await wait(520);
    box.classList.remove('shin'); pika('#fff', .9, 900); oto.don(); oto.fan(); oto.kira(); buru([60, 40, 160]); waruKara(big); setTimeout(() => big.remove(), 400); uta(.2, .6);
    $('.hjray2').innerHTML = hikari(['#9ff6ff', '#ffffff', '#ffe14d', '#ffffff'], .6); $('.hjray2').classList.add('on'); maku(CX, CY, 150, ['#9ff6ff', '#fff', '#ffe14d', '#ff85b3', '#25c3cf'], { v: 14, up: 4, l: 130, s: 9 });
    const d = daru(last, CX, CY - 16, cs * 1.3, 'dai saigo'); d.insertAdjacentHTML('afterbegin', `<em class="dia">${RN[last.r]}</em>`); ugo(d, [{ transform: 'scale(.05)' }, { transform: 'scale(1.25)', offset: .5 }, { transform: 'scale(.95)', offset: .75 }, { transform: 'none' }], { duration: 760 });
    const futari = document.createElement('div'); futari.className = 'hjfutari'; futari.innerHTML = `<img src="${E}banzai.webp" alt="くにゃん"><img src="${E}w_tobi.webp" alt="わんぽ">`; w.appendChild(futari); setTimeout(() => koe('w1_4'), 1900);
    for (let k = 0; k < 5; k++) { await wait(300); maku(W * R(), H * .1, 24, [...NIJI, '#fff'], { v: 5, up: 0, l: 120, g: .1 }); oto.kira(); }
    await wait(500); await shimauMatsu(d);
    async function shimauMatsu(d) { const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn oo hjtsugi'; b.textContent = 'やった〜！'; w.appendChild(b); await new Promise(r => { b.onclick = r; }); b.remove(); futari.remove(); $('.hjray2').classList.remove('on'); $('.hjkurai').classList.remove('on'); await shimau(d, last); }

    // ---- 5 ぜんぶ ならぶ ----
    oto.fan(); box.classList.add('zenbu'); $('.hjtana').classList.add('mada'); const g = document.createElement('div'); g.className = 'hjz'; g.innerHTML = `<h2>10こ ぜんぶ ゲット！</h2><div>${[last, ...toku, ...[...heya].reverse()].map((i, n) => `<span class="${n < 1 + toku.length ? 'oki' : ''} ${i.kind === 'wall' || i.kind === 'floor' ? 'hari' : ''}" style="--i:${n}">${prizeSVG(i)}</span>`).join('')}</div>`; w.appendChild(g);
    maku(W * .2, H * .2, 50, [...IRO], { v: 9, l: 100 }); maku(W * .8, H * .2, 50, [...IRO], { v: 9, l: 100 }); hanasu('banzai', 'これで、きみの おへやが つくれるよ！', { btn: '<button type="button" class="abtn oo hjowari">おへやを かざる ▶</button>' });
    await new Promise(r => { $('.hjowari').onclick = r; });
  } finally { owari = true; clearTimeout(kt); clearTimeout(jt); if (ac) ac.close().catch(() => {}); box.remove(); }
}
