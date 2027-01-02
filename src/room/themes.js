// テーマ（ふつうは 8こずつ）と「このセットで かざる」の 置きかた。景品の id は data/ に あるもの だけ
// [しるし（保存に つかう。かえない）, なまえ, 絵文字か 国, 壁紙, 床, [[景品, 置きかた]...]]
// にわの テーマは 壁紙を ''、床を '' に して、さいごの { } に garden: おうちの 景品 を 書く（置きかたは f だけ。8x8マスで、おくの 3x3は おうち）
// さいごに { more: 2こめを もっている とき だけ 置く もの, prize: 足す ごほうび, was: 作り直す 前の 中身（前に とどいて いた ごほうびを なくさない ため） } を 書ける
//   置きかた: f = ゆか [i, j, 反対]、w = かべ [L か R, 段, 列]、c = てんじょう、s = たな、m = まどべ、t = 家具の 上 [家具の id, 番号]
export const PRIZE = [[3, 100], [5, 300], [8, 1000]]; // [あつめた 数, コイン]。それぞれ 1回だけ
export const THEMES = [
  ['hajimete', 'はじめての おへや', '🏠', 'wall_03', 'floor_01', [['furn_01', { f: [3, 0] }], ['furn_02', { f: [3, 2] }], ['furn_05', { f: [0, 2, 1] }], ['furn_06', { f: [0, 5] }], ['furn_07', { f: [5, 0] }], ['furn_03', { f: [1, 0] }]]],
  ['kodomo', 'おもちゃの せかい', '🚂', 'wall_48', 'floor_27', [['furn_114', { f: [0, 2] }], ['furn_115', { f: [3, 2] }], ['furn_116', { f: [0, 4, 1] }], ['furn_118', { c: 1 }], ['furn_120', { f: [2, 0] }], ['furn_117', { f: [5, 0] }], ['furn_119', { f: [3, 0] }]],
    { prize: [[9, 500]], was: ['wall_04', 'floor_07', 'furn_04', 'furn_09', 'furn_12', 'furn_08', 'furn_20', 'furn_13'] }],
  ['umi', 'うみの おへや', '🐠', 'wall_15', 'floor_09', [['furn_68', { f: [0, 0] }], ['furn_69', { f: [0, 3, 1] }], ['furn_70', { f: [4, 4] }], ['furn_71', { f: [3, 0] }], ['furn_72', { c: 2 }], ['furn_73', { f: [2, 3] }], ['furn_23', { f: [5, 0] }], ['furn_74', { w: ['L', 0, 3] }], ['furn_75', { f: [5, 2] }], ['furn_76', { f: [0, 5] }]],
    { more: [['furn_76', { f: [3, 5] }], ['furn_75', { f: [1, 5] }], ['furn_72', { c: 0 }]], prize: [[12, 500]], was: ['wall_15', 'floor_09', 'furn_23', 'furn_24', 'furn_06', 'furn_10', 'furn_17', 'furn_18'] }],
  ['hoshi', 'つきの うえの きち', '🚀', 'wall_45', 'floor_24', [['furn_85', { f: [0, 0] }], ['furn_86', { f: [0, 4] }], ['furn_88', { f: [0, 3] }], ['furn_91', { f: [3, 0, 1] }], ['furn_92', { f: [5, 0] }], ['furn_87', { f: [4, 2] }], ['furn_93', { f: [3, 3, 1] }], ['furn_94', { f: [1, 3] }], ['furn_90', { f: [4, 5, 1] }], ['furn_89', { f: [5, 4] }]],
    { prize: [[12, 500]], was: ['wall_16', 'floor_10', 'furn_32', 'furn_34', 'furn_08', 'furn_07', 'furn_19', 'furn_15'] }],
  ['washitsu', 'にんじゃやしき', '🥷', 'wall_47', 'floor_26', [['furn_104', { f: [0, 1, 1] }], ['furn_107', { c: 1 }], ['furn_108', { f: [2, 0] }], ['furn_111', { t: ['furn_108', 0] }], ['furn_110', { w: ['L', 0, 3] }], ['furn_109', { f: [0, 5] }], ['furn_105', { f: [5, 0] }], ['furn_106', { f: [4, 2] }], ['furn_112', { f: [2, 5] }], ['furn_113', { f: [4, 5] }]],
    { prize: [[12, 500]], was: ['wall_07', 'floor_02', 'furn_jp_1', 'item_jp_3', 'furn_21', 'item_jp_2', 'item_jp_1', 'furn_06'] }],
  ['paris', 'パリの ひろば', 'fr', 'wall_44', 'floor_23', [['furn_77', { f: [0, 0] }], ['furn_80', { f: [0, 4, 1] }], ['furn_81', { f: [0, 3] }], ['item_fr_2', { f: [2, 5] }], ['item_fr_3', { t: ['item_fr_2', 0] }], ['furn_78', { f: [3, 0] }], ['furn_84', { f: [5, 0] }], ['furn_79', { f: [4, 3] }], ['furn_83', { f: [3, 4] }], ['furn_82', { f: [5, 5] }]],
    { prize: [[12, 500]], was: ['wall_11', 'floor_17', 'item_fr_2', 'furn_fr_1', 'item_fr_3', 'item_fr_1', 'furn_03', 'furn_06'] }],
  ['hokuou', 'こおりの ホテル', '🧊', 'wall_46', 'floor_25', [['furn_95', { f: [4, 0] }], ['furn_96', { c: 1 }], ['furn_97', { f: [0, 0] }], ['furn_98', { f: [0, 2, 1] }], ['item_se_1', { t: ['furn_98', 0] }], ['furn_101', { t: ['furn_98', 1] }], ['furn_99', { f: [0, 4, 1] }], ['furn_102', { f: [0, 5] }], ['furn_100', { f: [2, 0] }], ['furn_103', { f: [1, 4] }]],
    { prize: [[12, 500]], was: ['wall_08', 'floor_01', 'item_se_2', 'furn_10', 'furn_se_1', 'item_se_1', 'item_se_3', 'furn_07'] }],
  ['diner', 'アメリカン ダイナー', 'us', 'wall_24', 'floor_03', [['item_us_2', { f: [3, 0] }], ['furn_us_1', { f: [1, 0] }], ['furn_62', { f: [0, 4, 1] }], ['furn_63', { f: [1, 4] }], ['furn_64', { t: ['furn_62', 0] }], ['furn_65', { f: [3, 4] }], ['furn_67', { f: [2, 3] }], ['item_us_3', { f: [5, 2] }], ['item_us_1', { s: 0 }], ['furn_19', { c: 1 }], ['furn_66', { w: ['L', 0, 2] }]],
    { more: [['furn_63', { f: [1, 5] }], ['furn_64', { t: ['furn_62', 1] }]], prize: [[13, 500]], was: ['wall_24', 'floor_03', 'item_us_2', 'furn_us_1', 'item_us_3', 'item_us_1', 'furn_19', 'furn_11'] }],
  ['kitchen', 'もりの パンやさん', '🥐', 'wall_49', 'floor_28', [['furn_121', { f: [2, 0] }], ['furn_122', { f: [0, 4] }], ['furn_123', { f: [1, 2] }], ['furn_124', { c: 0 }], ['furn_125', { f: [3, 5] }], ['furn_126', { f: [5, 1] }], ['furn_127', { t: ['furn_126', 0] }], ['furn_128', { f: [5, 3] }]],
    { prize: [[10, 500]], was: ['wall_41', 'floor_08', 'furn_37', 'furn_38', 'furn_39', 'furn_40', 'furn_41', 'furn_42'] }],
  ['game', 'ゲームセンター', '🕹️', 'wall_42', 'floor_21', [['furn_43', { f: [0, 5, 1] }], ['furn_53', { f: [1, 0] }], ['furn_44', { f: [3, 0] }], ['furn_45', { f: [5, 2] }], ['furn_56', { f: [5, 0] }], ['furn_57', { f: [0, 1, 1] }], ['furn_54', { f: [0, 3, 1] }], ['furn_46', { f: [2, 2] }], ['furn_55', { f: [4, 5] }], ['furn_47', { w: ['R', 0, 0] }]],
    { more: [['furn_54', { f: [0, 4, 1] }], ['furn_44', { f: [4, 0] }], ['furn_43', { f: [0, 0] }], ['furn_56', { f: [0, 0] }], ['furn_46', { f: [1, 4] }], ['furn_55', { f: [5, 4] }], ['furn_47', { w: ['L', 0, 1] }]], prize: [[12, 500]] }],
  ['kyoryu', 'きょうりゅうの おへや', '🦖', 'wall_43', 'floor_22', [['furn_48', { f: [4, 4] }], ['furn_49', { f: [0, 3, 1] }], ['furn_50', { f: [3, 0] }], ['furn_51', { c: 1 }], ['furn_52', { m: 0 }], ['furn_06', { f: [0, 1] }], ['furn_61', { f: [1, 0] }], ['furn_58', { f: [5, 0] }], ['furn_60', { f: [2, 5] }], ['furn_59', { f: [5, 2] }]],
    { more: [['furn_59', { f: [0, 5] }], ['furn_60', { f: [3, 5] }]], prize: [[12, 500]] }],
  ['safari', 'サバンナの サファリ', '🦁', 'wall_50', 'floor_29', [['furn_bw_1', { f: [1, 2] }], ['furn_tz_1', { f: [0, 4, 1] }], ['furn_ke_2', { c: 2 }], ['item_za_2', { f: [0, 0] }], ['item_zw_2', { f: [3, 0] }], ['item_ug_2', { f: [5, 0] }], ['item_ke_1', { f: [5, 2] }], ['item_zm_2', { f: [3, 5] }], ['item_na_2', { f: [5, 4] }]],
    { prize: [[11, 500]] }],
  ['india', 'タージ・マハルの えいがさつえい', 'in', 'wall_51', 'floor_18', [['item_in_1', { f: [0, 0] }], ['furn_in_2', { f: [0, 4, 1] }], ['item_in_3', { t: ['furn_in_2', 0] }], ['item_in_6', { f: [5, 0] }], ['item_in_5', { f: [4, 1] }], ['item_in_2', { f: [5, 3] }], ['item_in_4', { f: [3, 5] }]],
    { prize: [[9, 500]] }],
  // o の いしょうは 床に 置かず、クローゼットから ランウェイに 出て くる（show.js）
  ['show', 'せかいの ファッションショー', '👗', 'wall_52', 'floor_30', [['furn_129', { f: [0, 1, 1] }], ['furn_130', { f: [2, 2] }], ['furn_131', { f: [3, 5] }], ['furn_132', { c: 1 }], ['item_jp_6', { f: [0, 4] }], ['item_gb_7', { f: [3, 0] }], ['item_mn_4', { f: [4, 0] }], ['item_br_6', { o: 0 }], ['item_es_5', { o: 1 }], ['item_vn_4', { o: 2 }], ['item_sa_5', { o: 3 }], ['item_na_3', { o: 4 }]],
    { prize: [[14, 500]] }],
  // ---- にわ ----
  ['niwa', 'はじめての にわ', '🌳', '', '', [['furn_25', { f: [0, 4] }], ['furn_26', { f: [4, 3] }], ['furn_27', { f: [2, 7] }], ['furn_28', { f: [5, 0] }], ['furn_29', { f: [4, 6] }], ['furn_30', { f: [7, 0] }], ['furn_14', { f: [7, 3] }]], { garden: 'house_01' }],
  ['carnival', 'アマゾンの カーニバル', '🦜', '', '', [['furn_py_1', { f: [0, 5] }], ['furn_gy_1', { f: [4, 0] }], ['furn_pe_2', { f: [7, 1] }], ['furn_ar_2', { f: [4, 7] }], ['furn_uy_1', { f: [6, 4] }], ['item_bo_2', { o: 0 }], ['item_co_4', { o: 1 }], ['item_ve_2', { o: 2 }], ['item_cl_4', { o: 3 }], ['item_ec_2', { o: 4 }]], { garden: 'house_21', niwa: 'carnival', prize: [[11, 500]] }],
  ['kikyu', 'ヨーロッパの ききゅうまつり', '🎈', '', '', [['item_it_4', { o: 0 }], ['item_es_4', { o: 1 }], ['item_nl_4', { o: 2 }], ['item_ch_4', { o: 3 }], ['item_mc_2', { o: 4 }], ['item_gb_4', { o: 5 }], ['item_be_4', { o: 6 }], ['item_at_4', { o: 7 }], ['item_pt_4', { o: 8 }], ['item_ie_4', { o: 9 }], ['item_de_4', { o: 10 }], ['item_lu_2', { o: 11 }], ['item_ad_2', { o: 12 }], ['item_sm_2', { o: 13 }]], { garden: 'house_22', niwa: 'kikyu', prize: [[15, 500]] }],
  ['arabian', 'アラビアンナイトの さばく', '🪔', '', '', ['item_sy_2', 'item_ir_2', 'item_ae_4', 'item_jo_2', 'item_tr_4', 'item_sa_4', 'item_om_2', 'item_kw_2', 'item_lb_2', 'item_ye_2', 'item_qa_2', 'item_bh_2', 'item_il_2'].map((id, o) => [id, { o }]), { garden: 'house_23', niwa: 'arabian', prize: [[14, 500]] }],
].map(([id, name, mark, wall, floor, set, { more = [], prize = [], was = [], garden = '', niwa = 'niwa' } = {}]) => ({ niwa, id, name, mark, wall, floor, house: garden, garden: !!garden, set, more, was, prizes: [...PRIZE, ...prize], list: [wall, floor, garden].filter(Boolean).concat(set.map(x => x[0])) }));
export const CAN_SET = 5; // 「このセットで かざる」が つかえる 数

// 保存データ S.theme = { しるし: [もらった 数...] }
export const taken = (S, id) => { const t = S.theme && typeof S.theme === 'object' && S.theme[id]; return Array.isArray(t) ? t : []; };
export const gotOf = (t, count) => t.list.filter(id => count(id) > 0).length;
export const reached = (t, n, count) => gotOf(t, count) >= n || t.was.filter(id => count(id) > 0).length >= n; // ごほうびに とどいたか
export const ready = (S, t, count) => t.prizes.filter(([n]) => reached(t, n, count) && !taken(S, t.id).includes(n));

// もっている ものだけ ならべる。have(id) = へやに つかえる 数。きめた 場所に 置けない ときは、置ける 場所の はじめへ
export function arrange(t, have, meta, canPut, spots) {
  const out = [];
  for (const [id, o] of [...t.set, ...t.more]) {
    const again = out.filter(q => q.id === id).length;
    if (have(id) <= again) continue;
    const n = out.length + 1, [at, v] = Object.entries(o)[0], p = { n, id, at };
    if (at === 'o') continue; // 外の ものは じめんに ついて いる。ショーの いしょうは ランウェイに 出る
    if (at === 'f') { [p.i, p.j] = v; if (v[2]) p.f = 1; }
    else if (at === 'w') [p.s, p.r, p.c] = v;
    else if (at === 't') { const b = out.find(q => q.id === v[0]); p.on = b ? b.n : 0; p.k = v[1]; }
    else p.k = v;
    if (canPut(p, meta, out)) { out.push(p); continue; }
    if (again) continue; // 2こめは、きめた 場所が あいて いる ときだけ
    const s = spots(id, n, 0, meta, out), q = s.find(x => x.at !== 'f') || s[0];
    if (q) { const c = { ...q }; if (!c.f) delete c.f; out.push(c); }
  }
  return out;
}
