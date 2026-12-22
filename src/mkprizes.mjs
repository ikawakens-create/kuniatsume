// 景品の一覧を つくる：data/catalog.json（レア度・国・種類）＋ data/prize_names.tsv（ひらがなの名前）＋ items/（絵）→ src/gacha/prizes.json
// npm run build の はじめに いつも うごく。絵を足すには data/add_art.py を 見てね
import fs from 'fs';
import crypto from 'crypto';
import sharp from 'sharp';

// 種類の しるし（id の 頭文字では なく catalog の kind で 決める。item_us_2 は ソファなので furn）
const KIND = { 置物: 'item', 家具: 'furn', 壁紙: 'wall', 床: 'floor', 外装: 'house' };
const R = { ノーマル: 0, レア: 1, スーパーレア: 2, げきレア: 3, にじいろ: 4, 超超超レア: 5, ダイヤモンド: 6 };
export async function makePrizes() {
  const names = Object.fromEntries(fs.readFileSync('data/prize_names.tsv', 'utf8').trim().split('\n').map(l => l.split('\t')));
  const cat = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
  const out = []; let art = 0;
  for (const x of cat) {
    const kind = KIND[x.kind];
    if (!kind) continue; // 季節・特別は ガチャに 出さない（プレゼント用）
    if (!names[x.id] || R[x.rarity] == null) throw new Error('景品の なまえ か レア度が ない: ' + x.id);
    const row = [x.id, names[x.id], x.a2, R[x.rarity], kind];
    const f = `items/${x.id}.webp`;
    if (fs.existsSync(f)) {
      // 絵の まわりの すきまを はかる（ガチャでは 大きく 見せる）
      const { data, info: { width: W, height: H } } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      if (W !== 512 || H !== 512) throw new Error('絵は 512x512 に してね: ' + f);
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) if (data[(y * W + i) * 4 + 3] > 10) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      row.push([x0, y0, x1 - x0 + 1, y1 - y0 + 1, crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 6)]); art++;
    }
    out.push(row);
  }
  const ids = new Set(out.map(r => r[0]));
  for (const f of fs.readdirSync('items')) if (!ids.has(f.replace('.webp', ''))) console.warn('一覧に ない 絵:', f);
  fs.writeFileSync('src/gacha/prizes.json', '[\n' + out.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
  console.log(`景品 ${out.length}（絵あり ${art}）`);
}
