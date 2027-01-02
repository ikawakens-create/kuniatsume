// はじめての 案内：お話の あと、くにゃんが「10か国 → 問題 → プレゼントの 10連 → へやを かざる」を 1つずつ 教える
// 保存は S.annai = { d: いまの だん }。前から あそんで いる 人には ない（なにも 出ない）
//   1 = 国を 10こ、2 = 問題、3 = プレゼントの 10連、4 = へやを かざる、5 = すきな ものを おく、9 = おわり
import NAMAE from './hanashi/namae.json';
import { KANA } from './gacha/kana.js';

const E = 'hanashi/1/'; // 絵と 声は お話と おなじ もの
export const PRESENT = ['wall_03', 'floor_01', 'furn_01', 'furn_02', 'furn_03', 'furn_05', 'furn_06', 'furn_07', 'item_eg_1', 'item_jp_2']; // はじめての おへやの 8こ ＋ お話の エジプトと 日本
export const HEYA = 'hajimete';
export const OSUSUME = [840, 250, 156, 36, 76, 404, 764, 380, 826, 124, 410, 724, 710, 484, 276, 360, 604]; // まよった ときの おすすめ（アメリカ・フランス・中国・オーストラリア・ブラジル・ケニア・タイ、そのあと イタリア・イギリス・カナダ・韓国・スペイン・南アフリカ・メキシコ・ドイツ・インドネシア・ペルー）
const HOMERU = ['せいかい！ すごい！', 'やったね！', 'ばっちり！', 'きみ、ものしり！', 'その ちょうし！'];
const J = 'ま、また くるからな！ じゃあな！', J_KOE = 'w5_4.mp3';

export function initAnnai(D) {
  let kao = 'te', msg = '', got = null, box = null;
  const d = () => { const a = D.S().annai; return a && a.d < 9 ? a.d : 0; };
  const go = n => { D.S().annai.d = n; D.save(); };
  const nokori = () => 10 - Object.keys(D.S().modes.name.owned).length;
  const fuki = (img, txt, btn = '', cls = '') => `<div class="annai ${cls}"><img src="${E + img}.webp" alt="くにゃん"><div class="afuki"><p>${txt}</p>${btn}</div></div>`;
  const na = id => NAMAE[id] || KANA[D.C.get(id).a2] || D.C.get(id).name;
  // えらぶ たびに、くにゃんの ことばと かおが かわる（のこりの 数ごと）
  const YOROKOBI = { 9: ['banzai', 'さいしょの くに！'], 8: ['ouen', 'いい かんじ！'], 7: ['banzai', 'ワクワク するね！'], 6: ['ouen', 'そこ、いって みたい！'], 5: ['banzai', 'はんぶん きたよ！'], 4: ['oishii', 'うれしいな〜！'], 3: ['ouen', 'たからの ちずみたい！'], 2: ['oishii', 'もう すこし！'], 1: ['mochiageru', 'さいごの 1こ！ ふんぬー！'] };
  const b = (act, t, cls = '') => `<button type="button" class="abtn ${cls}" data-act="${act}">${t}</button>`;

  const modoru = () => fuki('te', d() === 1 ? 'さきに、ちきゅうぎで くにを えらぼう！' : 'さきに、もんだいに ちょうせん しよう！', b('annaiglobe', 'ちきゅうぎへ ▶'));

  return {
    d, go, na,
    start() { const S = D.S(); S.annai = { d: 1 }; S.seenHelp = true; },
    osusume() { const o = D.S().modes.name.owned, a = OSUSUME.filter(id => !o[id]); return a[0] || [...D.C.keys()].find(id => !o[id] && !D.C.get(id).terr) || null; },
    kounyuu(id) { got = { n: na(id), e: D.mise(id) }; if (d() === 6) go(9); },

    // ---- ちきゅうぎ ----
    globe(pick) {
      if (d() === 1) {
        D.S().mode = 'name';
        if (nokori() <= 0) go(2);
      }
      const n = d(), g = got; got = null;
      if (n === 1) {
        const k = nokori(), dots = `<span class="adots" aria-label="${10 - k}こ えらんだ">${Array.from({ length: 10 }, (_, i) => `<i class="${i < 10 - k ? 'on' : ''}"></i>`).join('')}</span>`;
        const h = (D.S().hanashi || {})[1] || {};
        if (pick != null) return fuki('ouen', D.S().modes.name.owned[pick] ? `もう もって いる くにだよ${dots}` : `${D.mise(pick)}<b>${na(pick)}</b>に する？${dots}`);
        return fuki(g ? YOROKOBI[k][0] : 'te', (g ? `${g.e}<span class="agot">${g.n}</span>${YOROKOBI[k][1]}<br>あと <b>${k}こ</b>！` : `あと <b>${k}こ</b>！ すきな くにを さわって えらぼう！`) + dots,
          (h.kuni ? '' : b('hanashi', h.ba ? 'おはなしの つづき' : 'おはなしを みる', 'usui')) + b('osusume', 'おすすめは？'));
      }
      if (n === 2) return fuki('banzai', `${g ? `${g.e}<span class="agot">${g.n}</span>` : ''}10こ そろった！ どこに あるか、おぼえてるかな？`);
      if (n === 3) return fuki('banzai', 'プレゼントの ガチャが とどいてるよ！', b('annaigacha', 'もらいに いく ▶'));
      if (n === 6) return pick != null ? '' : fuki('ouen', `コインが <b>${D.S().coins.toLocaleString()}まい</b>！<br>コインで、あたらしい くにを ふやせるよ！`, b('annaiwakatta', 'わかった', 'usui') + b('osusume', 'おすすめは？'));
      if (n >= 4) return fuki('te', n === 4 ? 'ガチャで でた ものを、おへやに かざろう！' : 'おへやの つづきを しよう！', b('annaiheya', 'おうちへ いく ▶'));
      return '';
    },

    // ---- はじめての 問題 ----
    kotae(ok) { kao = ok ? 'banzai' : 'kangaeru'; msg = ok ? HOMERU[Math.floor(Math.random() * HOMERU.length)] : 'だいじょうぶ！ ここだよ。おぼえて おこう！'; },
    quiz(Q) {
      if (d() !== 2) return '';
      if (Q.i === 0 && Q.phase === 'ask') { kao = 'ouen'; msg = Q.sel == null ? 'いろの ついた くにから さがして、さわってね！' : 'ここだと おもったら「けってい」！'; }
      else if (Q.phase === 'ask' && Q.sel != null) { kao = 'ouen'; msg = 'ここかな？'; }
      const r = fuki(kao, msg || 'どこかな？', Q.phase === 'ask' && Q.sel == null ? b('hint', 'ヒント', 'usui') : '', 'qz');
      return r;
    },
    result(Q) {
      if (d() !== 3) return '';
      return fuki(Q.perfect ? 'banzai' : 'ouen', Q.perfect ? 'ぜんもん せいかい！ すごーい！' : 'さいごまで できたね！ がんばった きみに…', b('annaigacha', '🎁 プレゼントを もらう ▶', 'oo'));
    },

    // ---- ガチャ ----
    gacha(busy) {
      if (busy) return d() === 4 ? fuki('ouen', 'なにが でるかな？') : '';
      if (d() === 1 || d() === 2) return modoru();
      if (d() === 3) return fuki('ouen', 'はじめての プレゼント！<br>10れんを <b>むりょう</b>で まわせるよ！', '<button type="button" class="abtn oo" data-present="1">10れん まわす！</button>');
      if (d() === 4) return fuki('banzai', 'おへやの ものが、ぜんぶ そろったよ！', b('annaiheya', 'おへやを かざる ▶', 'oo'));
      return '';
    },

    // ---- おうち ----
    // kado = まだ おいて いない ものの ボタン（room.js）
    heya(edit, kado) {
      if (edit) return '';
      if (d() > 0 && d() < 4) return d() === 3 ? '' : modoru();
      if (d() === 4) return fuki('ouen', 'すきな じゅんに さわって、<br>おへやを かざろう！', '', 'mijikai') + kado;
      if (d() === 5) return fuki('banzai', 'すてきな おへや！ ごほうびに <b>1,400コイン</b>！<br>まねきねこも、すきな ところに おいて みる？', '<button type="button" class="abtn" data-do="edit">おいて みる</button><button type="button" class="abtn usui" data-do="annaiowari">これで いい</button>');
      return '';
    },

    // ---- おわり：わんぽが はしって いく ----
    owari() {
      if (box || d() !== 5) return;
      go(6);
      box = document.createElement('div'); box.id = 'aowari';
      box.innerHTML = `<div class="abutai"><img class="awan" src="${E}w_tobi.webp" alt="わんぽ"><img class="akun" src="${E}te.webp" alt="くにゃん"></div>
        <div class="aserifu"><b>わんぽ</b><p>${J}</p></div>
        <div class="asaigo"><p><b>きみの ぼうけんが はじまるよ！</b><br>コインで くにを ふやして、せかいちずを いっしょに うめよう！<br><small>…あれ？ だれか きたみたい。<br>ひだりしたの くにゃんを さわって みて！</small></p><button type="button" class="big green">ちきゅうぎへ ▶</button></div>`;
      document.body.append(box);
      const me = box, wan = box.querySelector('.awan');
      if (D.S().sound) new Audio(E + 'koe/' + J_KOE).play().catch(() => {});
      setTimeout(() => { wan.src = E + 'w_hashi.webp'; wan.classList.add('hashiru'); me.classList.add('ato'); }, 2300);
      box.querySelector('button').onclick = () => { me.remove(); box = null; D.sfx('ok'); D.app('globe'); };
    },
  };
}
