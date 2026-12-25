"""できあがった景品の絵を、ゲームに入れる（items/景品のid.webp を作る）

つかいかた:
  1. data/art_list.csv に「絵のファイル名, 景品のid, 大きさ, 中心」を1行たす
     中心は ふつう 空らん（足もとの中央で合わせる）。人形がならぶ絵など、ずれるときは「全体」と書く。
     かべがみ・ゆかは T（くりかえす もよう）、K（けしきの かべがみ。横長1まい）、O（ゆか ぜんたいの 1まい絵）。
     大きさL（横長の家具など）は、いつも絵の全体の中央で合わせる（足もとだと はしが切れるため）
  2. python3 data/add_art.py 絵のフォルダ
  3. npm run build

フォルダにある絵だけを作り直す。仕上げ（背景を消す・足もとをそろえる など）は prototypes/nano/finish_items.py と同じ。
色は、いつ足しても同じようにそろうよう、最初の4枚の平均（TARGET）に合わせる。
"""
import csv, os, sys
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, '..', 'prototypes', 'nano'))
from PIL import Image
import finish_items as F

TARGET = (73, 210)  # あざやかさ, 明るさ
OUT = os.path.join(D, '..', 'items')

def main(src):
    os.makedirs(OUT, exist_ok=True)
    rows = list(csv.reader(open(os.path.join(D, 'art_list.csv'), encoding='utf-8')))[1:]
    files = {os.path.splitext(f)[0]: f for f in os.listdir(src)}
    known = {r[0] for r in rows if r}
    for r in rows:
        if not r or r[0] not in files:
            continue
        stem, pid, size, center = (x.strip() for x in (r + [''])[:4])
        im = Image.open(os.path.join(src, files[stem]))
        if size == 'K':  # けしきの かべがみ。よこ いっぱいで、上の あまりを 切る
            im = im.convert('RGB'); h = round(im.width * 495 / 1440)
            im = im.crop((0, im.height - h, im.width, im.height)).resize((1440, 495), Image.LANCZOS)
        elif size == 'O':  # ゆか ぜんたいの 1まい絵
            im = im.convert('RGB').resize((768, 768), Image.LANCZOS)
        elif size == 'T':
            im = im.convert('RGB').resize((512, 512), Image.LANCZOS)
        else:
            c, foot = F.trim(F.remove_bg(im))
            if center == '全体' or size == 'L':
                foot = (c.width / 2, foot[1])
            im = F.place(F.normalize_color(c, TARGET), foot, size)
        im.save(os.path.join(OUT, pid + '.webp'), quality=88, method=6)
        print('ok', files[stem], '->', pid)
    for s in sorted(set(files) - known):
        print('art_list.csv に ありません:', files[s])

if __name__ == '__main__':
    main(sys.argv[1])
