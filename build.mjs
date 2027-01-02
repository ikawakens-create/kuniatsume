// くにあつめ をつくる：src/main.js をひとつにまとめて index.html を書き出し、sw.js のバージョンを上げる
import * as esbuild from 'esbuild';
import fs from 'fs';
import crypto from 'crypto';
import { makePrizes } from './src/mkprizes.mjs';
import { makeQuiz } from './src/mkquiz.mjs';

await makePrizes();
await makeQuiz();

const r = await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', loader: { '.json': 'json', '.svg': 'text', '.css': 'text' } });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const html = fs.readFileSync('src/template.html', 'utf8').replace('/*BUNDLE*/', () => js);
fs.writeFileSync('index.html', html);

// お話（hanashi/1/）: 元は src/hanashi/1.html。地図の道具と 国の名前を 入れて 書き出す
const mkLib = async f => (await esbuild.build({ entryPoints: [f], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019' })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const lib = await mkLib('src/hanashi/lib.js'), mlib = await mkLib('src/mondai/lib.js');
// 国の 名前に こっきを つける（src/hata.js）。1字ずつ 出る せりふは、ぜんぶの 文も わたす
const hataJs = await mkLib('src/hata_page.js');
const hata = (h, moji = false) => { const k = 's.textContent=t.slice(0,i)'; if (moji && !h.includes(k)) throw new Error('せりふの 書き方が かわった: hata'); return h.split(k).join('(s._zen!==t&&(s._zen=t,window.hataN&&hataN(s,t)),' + k + ')').replace('<body', () => `<script>${hataJs}</script>\n<body`); };
const KIPPU = "textContent='グアイ';"; // m4 の きっぷ（ウル＋グアイ）は 名前が 2つに わかれて いるので、はまったら ここで つける
const DIR = 'hanashi/1/';
const files = [...fs.readdirSync(DIR), ...fs.readdirSync(DIR + 'koe').map(f => 'koe/' + f)].filter(f => /\.(webp|mp3|json|woff2)$/.test(f)).sort();
const story = hata(fs.readFileSync('src/hanashi/1.html', 'utf8'), true).replace('/*LIB*/', () => lib).replace('/*NA*/', () => fs.readFileSync('src/hanashi/namae.json', 'utf8').trim()).replace('/*FILES*/', () => JSON.stringify(files));
fs.writeFileSync(DIR + 'index.html', story);
const hh = crypto.createHash('sha1').update(story);
for (const f of files) hh.update(fs.readFileSync(DIR + f));
// はじめての 問題（hanashi/mondai/）: 元は src/mondai/mondai.html。絵と 声と 地図は お話の フォルダの ものを つかう
const mondai = hata(fs.readFileSync('src/mondai/mondai.html', 'utf8')).replace('/*LIB*/', () => mlib).replace('/*NA*/', () => fs.readFileSync('src/hanashi/namae.json', 'utf8').trim());
fs.writeFileSync('hanashi/mondai/index.html', mondai);
hh.update(mondai).update(fs.readFileSync('hanashi/mondai/maru.woff2'));
// まいごの 4つ（hanashi/m1〜m4/）と 2つ目の お話（hanashi/2/）: 元は src/hanashi/◯.html。音楽・地図・ボタンの 字は hanashi/1/ の ものを つかう
for (const id of ['m1', 'm2', 'm3', 'm4', '2']) {
  const d = `hanashi/${id}/`, fl = [...fs.readdirSync(d), ...fs.readdirSync(d + 'koe').map(f => 'koe/' + f)].filter(f => /\.(webp|mp3|json|woff2)$/.test(f)).sort();
  let h = hata(fs.readFileSync(`src/hanashi/${id}.html`, 'utf8'), true).replace('/*LIB*/', () => lib).replace('/*NA*/', () => fs.readFileSync('src/hanashi/namae.json', 'utf8').trim()).replace('/*FILES*/', () => JSON.stringify([...fl, '../1/map.json', '../1/uta_heya.mp3', '../1/uta_tabi.mp3', '../1/ju.woff2']));
  if (id === 'm4' && h.split(KIPPU).length !== 2) throw new Error('きっぷの 書き方が かわった: hata');
  h = h.replace(KIPPU, KIPPU + "window.hataK&&q.prepend(hataK(q.dataset.a=='uy'?'ウルグアイ':'パラグアイ'));");
  fs.writeFileSync(d + 'index.html', h);
  hh.update(h); for (const f of fl) hh.update(fs.readFileSync(d + f));
}
// くにゃんと おもいだす（hanashi/omoidasu/）: 元は src/omoidasu/。絵・声・地図は お話の フォルダの ものも つかう
const ojs = (await esbuild.build({ entryPoints: ['src/omoidasu/page.js'], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', loader: { '.json': 'json', '.txt': 'text' } })).outputFiles[0].text.replace(/<\/script/g, '<\\/script');
const omoidasu = hata(fs.readFileSync('src/omoidasu/omoidasu.html', 'utf8')).replace('/*JS*/', () => ojs);
fs.writeFileSync('hanashi/omoidasu/index.html', omoidasu);
hh.update(omoidasu); for (const f of ['mono.webp', 'maru.woff2']) hh.update(fs.readFileSync('hanashi/omoidasu/' + f));
// うごきを ためす ページ（hanashi/ugoki/）も、中身が かわったら スマホに とどく ように 名前に 入れる
for (const d of ['hanashi/ugoki/']) if (fs.existsSync(d)) for (const f of fs.readdirSync(d).sort()) if (fs.statSync(d + f).isFile()) hh.update(fs.readFileSync(d + f));
const hver = hh.digest('hex').slice(0, 10);

// 中身が かわったら sw.js の キャッシュ名を かえる（スマホに あたらしい版が とどく）
const hash = crypto.createHash('sha1').update(html).update(fs.readFileSync('manifest.webmanifest')).digest('hex').slice(0, 10);
const sw = fs.readFileSync('sw.js', 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${hash}';`).replace(/const HANASHI = '[^']*';/, `const HANASHI = 'kuniatsume-hanashi-${hver}';`);
fs.writeFileSync('sw.js', sw);
console.log('index.html', (html.length / 1024).toFixed(0) + 'KB', 'version', hash);
