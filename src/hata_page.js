// お話・問題の ページ（iframe）で うごく ぶん。こっきの 絵は ゲームの 本体（parent.KUNI_HATA）から もらう。じかに ひらいた ときは つけない
import { mukeru, mukeruE } from './hata.js';
let M = null; try { M = parent !== window && parent.KUNI_HATA; } catch (e) { /* よその ページ */ }
if (M) {
  mukeruE(window, M);
  // 大きく 出る 名前・えらぶ ボタンは、こっきを 名前の 上に。ピンの ふだは 名前の 長さに 合わせる
  const s = document.createElement('style');
  s.textContent = '.na hata-k{position:absolute;bottom:100%;left:50%;width:1.6em;height:1.2em;margin:0 0 .12em -.8em}button .hn>hata-k,button [data-nohata]>hata-k{display:block;width:1.9em;height:1.4em;margin:.1em auto .2em}button .hn{display:inline-block}.pin b{width:max-content;min-width:100%;left:50%;translate:-50% 0;padding-left:8px;padding-right:8px}';
  const go = () => { document.getElementById('hataS').after(s); };
  addEventListener('DOMContentLoaded', () => { mukeru(window, M, document.body); go(); });
}
