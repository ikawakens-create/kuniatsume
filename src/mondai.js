// はじめての 問題（hanashi/mondai/）を ゲームの 上に ひらく。お話と おなじで 別の ページなので、こわれても 保存データに 広がらない
// おくる もの: もって いる 国と、その国の もの（景品の 絵）。もらう もの: 国ごとの せいかい・まちがい
import PRIZES from './gacha/prizes.json';
import { artURL } from './mondai/mono.js';
import NAMAE from './hanashi/namae.json';
import { KANA } from './gacha/kana.js';

const URL_ = 'hanashi/mondai/index.html';
const OHANASHI = [356, 818, 392]; // お話で あった 国。はじめから「ふくしゅう」に 出る
// 食べもの（ごほうびで ぱくっと 食べる）・生きもの・のりもの。ほかは「ジャーン」と 出る
const TABE = 'jp_4 jp_5 us_4 fr_3 fr_4 cn_4 cn_5 ca_4 ru_4 in_3 br_4 au_4 kr_4 mx_4 id_4 sa_3 za_4 es_3 be_2 at_2 se_4 pl_2 eg_4 ma_2 et_4 th_4 vn_3 tw_1 it_5 ch_5 gb_5 gb_6 pt_5 de_5 tr_5 tr_6 nz_4 no_4 lt_2 ph_4 sn_2 jm_2 ar_4 fj_2 ae_5 ir_3 ma_4'.split(' ');
const IKIMONO = 'cn_2 ca_3 au_2 ke_1 sa_4 za_2 vc_1 ug_2 zm_2 na_2 bo_2 co_4 ve_2 cl_4 ec_2 qa_2 il_2 bt_2 lr_2 dm_2 se_3'.split(' ');
const NORIMONO = 'th_1 bd_1 kn_1'.split(' ');
const TSUKAWANAI = 'in_6 eg_3 ru_1 br_1 ir_2 sy_2 am_1 sl_1'.split(' '); // 国と むすびつきにくい もの・しんこうの もの
const SAKI = ['cn_5', 'fr_3']; // 食べものが いくつか ある 国で、先に つかう もの

const MONO = {};
for (const [id, name, a2, , kind, art] of PRIZES) {
  const k = id.slice(5);
  if (kind !== 'item' || !a2 || !art || TSUKAWANAI.includes(k)) continue;
  const t = TABE.includes(k) ? 'taberu' : k === 'cn_2' ? 'koro' : IKIMONO.includes(k) ? 'hane' : NORIMONO.includes(k) ? 'hashi' : 'haeru';
  (MONO[a2] || (MONO[a2] = [])).push([k, name.replace(/の (もけい|ぬいぐるみ|クッション|おきもの|おさら|せいろ|どんぶり)$/, ''), artURL(id, art), art.slice(0, 4), t]);
}
// 国の もの：食べもの いがいと 食べものを 1つずつ。絵が ない 国は こっき
function mono(a2, flag) {
  const l = MONO[a2] || [], f = l.filter(m => m[4] === 'taberu'), h = l.find(m => m[4] !== 'taberu'), t = f.find(m => SAKI.includes(m[0])) || f[0], a = [h, t].filter(Boolean);
  return a.length ? a : [['flag', 'こっき', flag, null, 'haeru']];
}

export function initMondai(D) {
  let box = null, fr = null, dame = null, owatta = false;
  function data() {
    const S = D.S(), m = S.modes.name, ids = Object.keys(m.owned).map(Number);
    return {
      oto: S.sound ? 1 : 0,
      kuni: ids.map(id => { const c = D.C.get(id), p = m.prog[id]; return { id, n: NAMAE[id] || KANA[c.a2] || c.name, c: D.CENTER.get(id), old: OHANASHI.includes(id) || (p && p.n) ? 1 : 0, lv: p ? p.lv : 0, m: mono(c.a2, D.FLAGS[c.a2]) }; }),
    };
  }
  // dameTara = 問題の ページが ひらけない ときに すること（電波が なくて、まだ しまって いない など）
  async function open(dameTara) {
    if (box) return;
    owatta = false; dame = dameTara;
    box = document.createElement('div'); box.id = 'mondai';
    box.innerHTML = '<div class="hmachi"><img src="hanashi/kao.webp" alt=""><p>もんだいを よういちゅう…</p><button class="big">やめる</button></div>';
    box.querySelector('button').onclick = close;
    document.body.append(box);
    const me = box, ok = await fetch(URL_).then(r => r.ok && r.text()).then(t => /id="michi"/.test(t || '')).catch(() => false);
    if (box !== me) return;
    if (!ok) { close(); dame && dame(); return; }
    fr = document.createElement('iframe'); fr.title = 'もんだい'; fr.allow = 'autoplay'; fr.src = URL_;
    box.append(fr);
  }
  function close() { if (!box) return; box.remove(); box = fr = null; D.render(); }
  addEventListener('message', e => {
    if (!fr || e.source !== fr.contentWindow || e.origin !== location.origin || !e.data || !e.data.mondai) return;
    const d = e.data;
    if (d.t === 'yoi') fr.contentWindow.postMessage({ mondai: 1, ...data() }, location.origin);
    else if (d.t === 'dame') { close(); dame && dame(); }
    else if (d.t === 'owari' && !owatta) {
      owatta = true;
      const own = D.S().modes.name.owned, k = Object.entries(d.kekka || {}).filter(([id]) => own[id]).map(([id, ok]) => [+id, !!ok]);
      const coin = D.owari(k, Math.max(0, Math.min(10, d.seikai | 0)));
      fr.contentWindow.postMessage({ mondai: 1, coin }, location.origin);
    } else if (d.t === 'yameru') close();
    else if (d.t === 'gacha') { close(); D.gacha(); }
  });
  // 国の もの 1つ（国を とった ときに 見せる）。くにゃんの もんだいで、おなじ ものが 出る
  function mise(id) {
    const c = D.C.get(id), [, n, src, w] = mono(c.a2, D.FLAGS[c.a2])[0], u = src.replace('../../', '');
    return w ? `<span class="amono"><svg viewBox="${w.join(' ')}"><image href="${u}" width="512" height="512"/></svg><small>${n}</small></span>` : `<span class="amono"><img src="${u}" alt=""></span>`;
  }
  return { mise, open, close, isOpen: () => !!box, data };
}
