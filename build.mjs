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

// 中身が かわったら sw.js の キャッシュ名を かえる（スマホに あたらしい版が とどく）
const hash = crypto.createHash('sha1').update(html).update(fs.readFileSync('manifest.webmanifest')).digest('hex').slice(0, 10);
const sw = fs.readFileSync('sw.js', 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${hash}';`);
fs.writeFileSync('sw.js', sw);
console.log('index.html', (html.length / 1024).toFixed(0) + 'KB', 'version', hash);
