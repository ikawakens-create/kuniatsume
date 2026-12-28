// 景品の一覧を つくる：data/catalog.json（レア度・国・種類）＋ data/prize_names.tsv（ひらがなの名前）＋ items/（絵）→ src/gacha/prizes.json と src/room/room.json（箱庭の 置く場所）
// npm run build の はじめに いつも うごく。絵を足すには data/add_art.py を 見てね
import fs from 'fs';
import crypto from 'crypto';
import sharp from 'sharp';
import { hasPattern, isScene, isOne } from './room/pattern.js';
import { hasHouse } from './room/house.js';
import { THEMES } from './room/themes.js';

// 種類の しるし（id の 頭文字では なく catalog の kind で 決める。item_us_2 は ソファなので furn）
const KIND = { 置物: 'item', 家具: 'furn', 壁紙: 'wall', 床: 'floor', 外装: 'house' };
const R = { ノーマル: 0, レア: 1, スーパーレア: 2, げきレア: 3, にじいろ: 4, 超超超レア: 5, ダイヤモンド: 6 };
const PLACE = { 床: 'f', かべ: 'w', 天井: 'c', 庭: 'g', 庭の外: 'o' };
// 箱庭用：景品の id → [置く場所, よこ, おく, しるし, 仮の絵の形, 物をのせる位置（本物の絵が あるとき）, 本物の絵の倍率（ふつうは なし）]
//   場所 f=床 w=かべ c=天井 g=庭 o=庭の 外の きまった 場所（src/room/carnival.js）。しるし s=小さい置物 l=名所（部屋では小さくなる） r=しくもの t=上に のせられる n=左右を 反対に しない b=あかり o=のせる 場所が 1つだけ
function roomRow(x, art, surf) {
  if (!PLACE[x.place]) return null; // 壁紙・床・外装
  const [w, d] = x.size.split('x').map(Number), land = x.kind === '置物' && x.place === '庭';
  const mark = (x.small ? 's' : '') + (land ? 'l' : '') + (x.rug ? 'r' : '') + (x.can ? 't' : '') + (x.noflip ? 'n' : '') + (x.hitotsu ? 'o' : '') + (x.lamp ? 'b' : '');
  const row = [PLACE[x.place], w, d, mark, x.shape];
  if (x.can && art) {
    if (surf[x.id]) row.push(surf[x.id]);
    else console.warn('data/surface.csv に のせる場所を 足してね（今は だいたいの 位置）:', x.id, x.name);
  }
  if (x.artsize !== 1) { row[5] = row[5] || null; row[6] = x.artsize; }
  return row;
}
export async function makePrizes() {
  const surf = Object.fromEntries(fs.readFileSync('data/surface.csv', 'utf8').trim().split('\n').slice(1).map(l => { const [id, p] = l.split(','); return [id, p.split('/').map(q => q.trim().split(/\s+/).map(Number))]; }));
  const room = {};
  const names = Object.fromEntries(fs.readFileSync('data/prize_names.tsv', 'utf8').trim().split('\n').map(l => l.split('\t')));
  const cat = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
  // 7つめは、さわると 回る とびらの 部品（data/add_pair.py）が ある ときだけ
  const parts = id => { const l = ['waku', 'naka', 'omote', 'ura'].map(k => `items/${id}_${k}.webp`); return l.every(f => fs.existsSync(f)) ? [crypto.createHash('sha1').update(Buffer.concat(l.map(f => fs.readFileSync(f)))).digest('hex').slice(0, 6)] : []; };
  const out = [], kawari = {}; let art = 0;
  for (const x of cat) {
    const kind = KIND[x.kind];
    if (x.kawari) { kawari[x.id] = x.kawari; continue; } // 入れかえた 前の 景品は 出さない
    if (!kind) continue; // 季節・特別は ガチャに 出さない（プレゼント用）
    if (!names[x.id] || R[x.rarity] == null) throw new Error('景品の なまえ か レア度が ない: ' + x.id);
    const row = [x.id, names[x.id], x.a2, R[x.rarity], kind];
    const f = `items/${x.id}.webp`;
    if (fs.existsSync(f)) {
      // 絵の まわりの すきまを はかる（ガチャでは 大きく 見せる）
      const { data, info: { width: W, height: H } } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const scene = isScene(x.id), [okW, okH] = scene ? [1440, 495] : isOne(x.id) ? [768, 768] : [512, 512];
      if (W !== okW || H !== okH) throw new Error(`絵は ${okW}x${okH} に してね: ${f}`);
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (data[(y * W + i) * 4 + 3] > 10) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      // よるの 絵の ほうが 大きい ことも ある（なわばしご）ので、両方が 入る はんいに する
      if (!scene && fs.existsSync(`items/${x.id}_yoru.webp`)) { const n = await sharp(`items/${x.id}_yoru.webp`).ensureAlpha().raw().toBuffer(); for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (n[(y * W + i) * 4 + 3] > 10) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
      const ver = p => crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 6), night = `items/${x.id}_yoru.webp`;
      // 6つめは、よるに 上に かさねる 絵（まどの 夜空。data/add_night.py）が ある ときだけ
      // けしきは 横長なので、ガチャの カードでは エッフェルとうの まわりだけを 四角く 見せる
      row.push([...(scene ? [332, 168, 176, 176] : isOne(x.id) ? [0, 0, 512, 512] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1]), ver(f), ...(fs.existsSync(night) ? [ver(night)] : []), ...parts(x.id)]); art++;
    }
    out.push(row);
    if ((kind === 'wall' || kind === 'floor') && !hasPattern(x.id)) throw new Error('src/room/pattern.js に 仮の もようを 足してね: ' + x.id);
    if (kind === 'house' && !hasHouse(x.id)) throw new Error('src/room/house.js に 仮の おうちを 足してね: ' + x.id);
    const rr = roomRow(x, row[5], surf); if (rr) room[x.id] = rr;
  }
  const ids = new Set(out.map(r => r[0]));
  for (const f of fs.readdirSync('items')) if (f.endsWith('.webp') && !ids.has(f.replace(/(_yoru|_waku|_naka|_omote|_ura|_kara|_uma|_hikari|_ha|_tsuchi|_eda|_maru|_suwaru|_hane|_inko0|_inko1|_hanbun|_tojita|_hantai|_mizu|_mizuf|_hana0|_hana1)?\.webp$/, ''))) console.warn('一覧に ない 絵:', f);
  for (const t of THEMES) for (const id of t.list) if (!out.some(r => r[0] === id)) throw new Error(`テーマ「${t.name}」の 景品が data/ に ない: ${id}`);
  fs.writeFileSync('src/gacha/prizes.json', '[\n' + out.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
  for (const n of Object.values(kawari)) if (!ids.has(n)) throw new Error('入れかえた 先の 景品が ない: ' + n);
  fs.writeFileSync('src/gacha/kawari.json', JSON.stringify(kawari) + '\n');
  fs.writeFileSync('src/room/room.json', '{\n' + Object.entries(room).map(([k, v]) => JSON.stringify(k) + ':' + JSON.stringify(v)).join(',\n') + '\n}\n');
  console.log(`景品 ${out.length}（絵あり ${art}）`);
}
