# Nano Banana 用 指示文（第2版）

英語の文はそのままコピーして使ってください（英語のほうが絵柄が安定します）。
［ ］の中だけ書きかえます。

---

## 0. まず「お手本シート」を1枚つくる（いちばん大事）

気に入るまで何回か作り直して、1枚決めます。以後はずっとこの1枚を参照画像として使います。

```
Create a style reference sheet of 6 cute miniature collectible figurines, arranged in a 3x2 grid on a plain white background, each object isolated with generous space around it:
an Eiffel Tower model, a maneki-neko lucky cat, a Russian matryoshka doll, an Egyptian pyramid model, a small teal sofa, a potted monstera plant.
Style: cute miniature 3D figurine, like polished vinyl/clay toys. Soft but cheerful colors. Thin dark-brown outline around every object. Smooth soft shading, light coming from the upper-left.
Camera: isometric view from about 30 degrees above, every object's front facing the lower-left.
All 6 must share exactly the same lighting, outline thickness, color mood and level of detail.
No ground shadows, no pedestals, no text.
```

---

## 1. 置物・家具（1まいに1こ）

参照画像を2まい付けます：①お手本シート ②大きさの下絵（S・M・L のどれか）

```
Use the first attached image as the exact art style reference (same rendering, outline, colors, lighting).
Use the second attached image only as a size and angle guide: the object stands on the green diamond, its front faces the purple arrow (lower-left), it stays below the dotted line, light comes from the sun icon (upper-left).
Draw ONE object: [景品の名前 in English], a souvenir from [国名 in English].
[レア度の文（下の表から1つ）]
Output only the object, centered, on a transparent background.
Remove all guide elements: no diamond, no arrow, no dotted line, no sun.
No ground shadow, no text, no extra objects.
```

大きさの下絵（景品リスト `data/` の「大きさ」と「置き場所」で決める）：
- guide_S_komono.png … 机にのる小物（まねきねこ・ボール・カップ など）
- guide_M_1masu.png … 1x1（いす・テーブル・植木ばち など）、庭の大きな名所（2x2）、天井から下げるもの
- guide_L_2masu.png … 2x1（ソファ・つくえ など）、2x2の家具（ベッド・こたつ など）

小物をのせられる家具（リストの「のせられる」が○）は、上を平らに、何ものせずに描いてもらう。

---

## 2. かべにかざるもの（絵・時計・旗・ガーランドなど）

```
Use the first attached image as the exact art style reference.
Use the second attached image as the angle guide: the object hangs flat on the green wall panel, seen at the same isometric angle.
Draw ONE wall decoration: [名前 in English], from [国名 in English].
[レア度の文]
Transparent background, no wall, no guide elements, no shadow, no text.
```
大きさの下絵：guide_W_kabe.png

---

## 3. かべがみ・ゆか（もようのタイル）

ななめにするのはゲームがやります。ここでは「まっすぐ正面から見たもよう」を作ります。

```
Create a seamless, tileable pattern texture, viewed perfectly flat from the front (no perspective, no lighting, no shadows).
Theme: [例 Paris cafe wallpaper with soft blue vertical stripes and thin gold lines].
Cute, soft colors matching the attached style reference. The left edge must continue perfectly into the right edge, and the top into the bottom.
Square image, no text, no objects in front.
```
大きさの下絵：guide_T_tile.png（ふちまで もようを つなげる目安）

---

## レア度の文（1つえらんで入れる）

| レア度 | 入れる文 |
|---|---|
| ノーマル | Simple everyday version made of plain materials (wood, clay, cloth), modest details. |
| レア | A nicer version with a few decorative details and one accent color. |
| スーパーレア | A detailed version with a glossy finish and small decorative patterns. |
| げきレア | A luxurious version: polished surfaces, thin gold trim, a few tiny sparkles. |
| にじいろ | A magical version with a soft rainbow iridescent sheen and tiny star sparkles. |
| ちょう×3レア | A golden deluxe version: shiny gold body with small colorful gems and a warm glow. |
| ダイヤモンド | A crystal version: translucent faceted diamond-like material with light-blue sparkles. |

---

## ファイル名と、できたあと

ファイル名は「S_」「M_」「L_」「W_」で始めてください（例：M_eiffel.png）。できたら そのまま送ってください。
題材の英語は、景品リスト（`data/assets_catalog.py`）にあります。ゲームへの入れ方は HANDOFF.md の「景品の絵の足し方」です。

---

## うまくいかないとき

- 背景が白や市松もようになる → そのままでOK（仕上げスクリプトで消せます）
- 地面に影がつく → うすい影なら消せます。こい影は「No ground shadow」を文の最初に書いて作り直し
- 向きがちがう → 「front faces the lower-left」を2回書く
- 絵柄がずれてきた → お手本シートを必ず1まいめに付ける
