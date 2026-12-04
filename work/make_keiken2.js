// 海外経験発表（シンプル版）: node make_keiken2.js <出力.pptx>
const path = require("path");
const pptxgen = require(process.env.PPTXGEN || "pptxgenjs");
const out = process.argv[2] || "海外経験発表.pptx";

const FONT = "游ゴシック";
const THEME = {
  name: "Kokoa Simple", headFontFace: FONT, bodyFontFace: FONT,
  colors: { dk1: "3F2A33", lt1: "FFFFFF", dk2: "5E4252", lt2: "FFF4F6",
    accent1: "C9466A", accent2: "F4C6D2", accent3: "CFE9DF", accent4: "FFE0CC",
    accent5: "E4DDF5", accent6: "7A6670", hlink: "C9466A", folHlink: "5E4252" },
};
const K = { bg: "FFF8F9", ink: "3F2A33", soft: "6E5A63", plum: "5E4252", coral: "C9466A",
  pinkL: "FBE3EA", pink: "F4C6D2", mintL: "E3F3EC", peach: "FFE0CC", cream: "FFFFFF", plumSoft: "EBD9E1" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.author = "福井 心愛";
pres.title = "フィジーとベトナムでの海外経験について";

const W = 13.333, M = 0.8;
let TID = 0;
const T = (s, text, o) => s.addText(text, Object.assign({ objectName: "txt" + (++TID), isTextBox: true, fontFace: FONT, color: K.ink, margin: 0, valign: "top" }, o));
let NID = 0;
const { execFileSync } = require("child_process");
const SHP = process.env.SHAPES || path.join(require("os").tmpdir(), "keiken_shapes");
require("fs").mkdirSync(SHP, { recursive: true });
// 図形はPNG画像として貼る（iPhoneのプレビューで図形が別スライドに出る問題の回避）
const shapeImg = (s, kind, x, y, w, h, color) => {
  const f = path.join(SHP, `${kind}_${w.toFixed(3)}_${h.toFixed(3)}_${color}.png`);
  if (!require("fs").existsSync(f)) execFileSync("python3", [path.join(__dirname, "shape_png.py"), kind, String(w), String(h), color, f]);
  s.addImage({ objectName: "deco" + (++NID), path: f, x, y, w, h });
};
const block = (s, x, y, w, h, color) => shapeImg(s, "round", x, y, w, h, color);
const circ = (s, x, y, d, color) => shapeImg(s, "oval", x, y, d, d, color);
const title = (s, text, color = K.ink) => T(s, text, { x: M, y: 0.6, w: W - 2 * M, h: 0.8, fontSize: 32, bold: true, color, valign: "middle" });
const mk = (sec, bg = K.bg) => { const s = pres.addSlide({ sectionTitle: sec }); s.background = { color: bg }; return s; };
// 3列（枠なし）
function cols3(s, items, y, o = {}) {
  const gap = 0.6, w = (W - 2 * M - 2 * gap) / 3;
  items.forEach((it, i) => {
    const x = M + i * (w + gap);
    let yy = y;
    if (it.num) { T(s, it.num, { x, y: yy, w: 1, h: 0.9, fontSize: 48, bold: true, color: o.accent || K.coral }); yy += 0.95; }
    T(s, it.h, { x, y: yy, w, h: it.hh || 0.5, fontSize: 21, bold: true, color: o.accent || K.coral }); yy += (it.hh || 0.5) + 0.15;
    T(s, it.b, { x, y: yy, w, h: 2.4, fontSize: 17, color: o.text || K.ink, lineSpacingMultiple: 1.45 });
  });
}

(async () => {
  pres.addSection({ title: "はじめに" });
  // 1 表紙
  let s = mk("はじめに");
  circ(s, 9.7, 1.0, 5.4, K.pinkL);
  T(s, [{ text: "フィジー", options: { color: K.coral } }, { text: "と" }, { text: "ベトナム", options: { color: K.coral } }, { text: "での", options: { breakLine: true } }, { text: "海外経験について" }],
    { x: M, y: 1.7, w: 10, h: 2.4, fontSize: 56, bold: true, lineSpacingMultiple: 1.15, valign: "middle" });
  T(s, "福井　心愛", { x: M, y: 5.8, w: 5, h: 0.5, fontSize: 22, bold: true });
  T(s, "文教大学 国際学部 国際観光学科", { x: M, y: 6.3, w: 6, h: 0.4, fontSize: 14, color: K.soft });
  s.addNotes("今日は，私のフィジーとベトナムでの留学経験についてお話しします。");

  // 2 自己紹介
  s = mk("はじめに");
  title(s, "自己紹介");
  T(s, [{ text: "福井　心愛" }, { text: "　ふくい　ここあ", options: { fontSize: 20, color: K.soft, bold: false } }],
    { x: M, y: 1.9, w: W - 2 * M, h: 0.9, fontSize: 40, bold: true, valign: "middle" });
  [["所属", "文教大学 国際学部 国際観光学科　生田ゼミ"], ["性格", "好奇心旺盛！新しいことにワクワクするのが大好き"], ["海外経験", "カンボジア・フィジー・ベトナムで暮らした"]]
    .forEach(([k, v], i) => {
      const y = 3.3 + i * 0.85;
      T(s, k, { x: M, y, w: 1.8, h: 0.5, fontSize: 19, bold: true, color: K.coral, valign: "middle" });
      T(s, v, { x: M + 1.9, y, w: 9, h: 0.5, fontSize: 20, valign: "middle" });
    });
  s.addNotes("改めまして，国際観光学科生田ゼミの福井心愛です。好奇心が強く，新しいことにワクワクするのが大好きな性格です。これまでにカンボジア，フィジー，ベトナムの3つの国で暮らしてきました。");

  // 3 3か国（タイムライン）
  s = mk("はじめに");
  title(s, "3つの国で暮らしてきました");
  shapeImg(s, "rect", M, 2.885, W - 2 * M, 0.04, K.pink);
  const cs = [["2014〜2015年", "カンボジア", "小学生のとき，両親の仕事で約1年。プノンペン日本人学校の一期生。"],
    ["2019〜2021年", "フィジー", "高校留学で約2年6か月。インド系のホストファミリーと暮らした。コロナ禍も経験。"],
    ["2023年", "ベトナム", "大学2年のとき，協定校のFPT大学に約3か月。一人暮らしで自炊。"]];
  const cw = (W - 2 * M - 1.2) / 3;
  cs.forEach(([y_, c, d], i) => {
    const x = M + i * (cw + 0.6);
    T(s, y_, { x, y: 2.25, w: cw, h: 0.45, fontSize: 17, bold: true, color: K.coral });
    circ(s, x, 2.77, 0.26, K.coral);
    T(s, c, { x, y: 3.35, w: cw, h: 0.7, fontSize: 30, bold: true });
    T(s, d, { x, y: 4.15, w: cw - 0.2, h: 2.0, fontSize: 17, color: K.soft, lineSpacingMultiple: 1.45 });
  });
  s.addNotes("小学生のときのカンボジアでの生活をきっかけに海外に興味を持ち，高校ではフィジー，大学ではベトナムに留学しました。");

  // 12b 比較
  s = mk("はじめに");
  title(s, "フィジーとベトナムってどんな国？");
  const H = (t, c) => ({ text: t, options: { bold: true, color: K.cream, fill: { color: c }, fontSize: 17, align: "center" } });
  const L = (t) => ({ text: t, options: { bold: true, color: K.coral } });
  const cmp = [[{ text: "", options: { fill: { color: K.bg } } }, H("フィジー", "2A8BB3"), H("ベトナム", "C8323A")],
    [L("場所"), "南太平洋の島国（約330の島）", "東南アジア，インドシナ半島"],
    [L("首都"), "スバ", "ハノイ"],
    [L("人口"), "約90万人", "約1億人"],
    [L("広さ"), "約1.8万km²（四国くらい）", "約33万km²（日本の約9割）"],
    [L("言葉"), "英語・フィジー語・ヒンディー語", "ベトナム語"],
    [L("宗教"), "キリスト教，ヒンドゥー教，イスラム教", "仏教が多い"],
    [L("お金"), "フィジー・ドル", "ドン"],
    [L("日本との時差"), "＋3時間", "−2時間"]];
  s.addTable(cmp, { objectName: "tblCountry", x: M, y: 1.6, w: W - 2 * M, colW: [2.2, (W - 2 * M - 2.2) / 2, (W - 2 * M - 2.2) / 2], fontFace: FONT, fontSize: 16, color: K.ink,
    rowH: 0.52, valign: "middle", border: { type: "solid", pt: 1, color: K.pink }, fill: { color: K.cream }, margin: 0.08 });
  T(s, "数字はおおよそ。外務省「国・地域」情報などをもとに作成", { x: M, y: 6.45, w: W - 2 * M, h: 0.4, fontSize: 12, color: K.soft });
  s.addNotes("まず，フィジーとベトナムがどんな国かを紹介します。フィジーは南太平洋にある約330の島からなる国で，人口は約90万人，広さは四国くらいです。言葉は英語・フィジー語・ヒンディー語が使われています。ベトナムは東南アジアの国で，人口は約1億人，広さは日本の約9割です。言葉はベトナム語で，仏教の人が多いです。日本との時差は，フィジーが3時間早く，ベトナムは2時間遅いです。同じ「海外」でも，大きさも言葉も宗教も全然違う2つの国でした。");

  // 4 フィジー
  pres.addSection({ title: "フィジー" });
  s = mk("フィジー", "2A8BB3");
  shapeImg(s, "rect", 0, 6.75, W, 0.75, "F3DFAF");
  T(s, "高校留学　2019年5月〜2021年11月（約2年6か月）", { x: M, y: 0.7, w: 11, h: 0.5, fontSize: 18, color: "D4EEF7" });
  T(s, [{ text: "フィジー", options: { color: K.cream } }, { text: "  Bula!", options: { color: "FFE08A", fontFace: "Arial", fontSize: 54 } }],
    { x: M, y: 1.7, w: 11.5, h: 1.6, fontSize: 88, bold: true, valign: "middle" });
  T(s, "「世界でいちばん幸せな国」と言われるフィジーで，\nその幸せとは何かを知りたかった。", { x: M, y: 3.7, w: 11.5, h: 1.4, fontSize: 26, bold: true, color: K.cream, lineSpacingMultiple: 1.45 });
  T(s, "インド系のホストファミリーの家で暮らしながら，現地の高校に通った。\n初めてやったこと・知ったこと・感じたことは，「やったことリスト」に毎回書き留めた。", { x: M, y: 5.2, w: 11.8, h: 1.1, fontSize: 18, color: "D4EEF7", lineSpacingMultiple: 1.45 });
  s.addNotes("高校生のとき，フィジーに約2年半留学しました。フィジーは「世界でいちばん幸せな国」と言われることがあり，その幸せとは何かを知りたいと思ったのが留学のきっかけです。インド系のホストファミリーの家で暮らしながら，現地の高校に通いました。そして，初めてやったこと，知ったこと，感じたことを「やったことリスト」に書き留めていました。");

  // 4a 幸せな国
  s = mk("フィジー");
  title(s, "フィジーはなぜ「世界でいちばん幸せな国」？");
  block(s, M, 1.7, 5.2, 4.3, K.pinkL);
  T(s, "国際的な調査で何度も1位", { x: M + 0.4, y: 1.95, w: 4.5, h: 0.5, fontSize: 19, bold: true, color: K.coral });
  T(s, "93%", { x: M + 0.4, y: 2.5, w: 4.5, h: 1.2, fontSize: 72, bold: true, color: K.coral, valign: "middle" });
  T(s, "2014年の調査で「幸せ」と答えたフィジーの人の割合。2012年・2014年・2017年に，幸福度ランキングで世界1位になった。", { x: M + 0.4, y: 3.8, w: 4.4, h: 1.5, fontSize: 15, lineSpacingMultiple: 1.45 });
  T(s, "出典：WIN/ギャラップ・インターナショナルの世論調査", { x: M + 0.4, y: 5.4, w: 4.5, h: 0.4, fontSize: 11, color: K.soft });
  const rx2 = M + 5.8;
  T(s, "住んでみて感じた理由", { x: rx2, y: 1.7, w: 6, h: 0.5, fontSize: 21, bold: true, color: K.coral });
  [["物をみんなで分け合う", "「ケレケレ」の文化。自分の物も家族や仲間のもの"],
   ["人との距離が近い", "会うとハグ，手を振ると振り返してくれる"],
   ["みんなでお祝いする", "クラスメイトの誕生日をみんなで祝う，歳の数だけ拍手する"],
   ["ゆっくり過ごす時間がある", "ティータイムが1日2回。急がず，今を楽しむ"]].forEach(([h, b], i) => {
    const y = 2.4 + i * 1.0;
    T(s, h, { x: rx2, y, w: W - M - rx2, h: 0.4, fontSize: 18, bold: true });
    T(s, b, { x: rx2, y: y + 0.4, w: W - M - rx2, h: 0.5, fontSize: 15, color: K.soft });
  });
  s.addNotes("フィジーは「世界でいちばん幸せな国」と言われることがあります。これは，WIN/ギャラップ・インターナショナルという国際的な世論調査で，フィジーが2012年，2014年，2017年に幸福度1位になったからです。2014年には，93%の人が「幸せ」と答えました。実際に住んでみて，物をみんなで分け合うケレケレの文化や，会うとハグをしてくれる人との距離の近さ，誕生日をみんなでお祝いすることなどが，幸せにつながっているのだと感じました。");

  // 6 ケレケレ
  s = mk("フィジー");
  title(s, "幸せの理由①：物を分け合う「ケレケレ」文化");
  T(s, "Kerekere", { x: M, y: 1.8, w: 5.5, h: 0.9, fontSize: 44, bold: true, color: K.coral, fontFace: "Arial" });
  T(s, "フィジー語で「お願い」という意味。家族や仲間に頼まれたら，持っている物を分け合うのが当たり前という習慣。", { x: M, y: 2.8, w: 5.4, h: 1.8, fontSize: 18, color: K.soft, lineSpacingMultiple: 1.5 });
  block(s, 6.9, 1.8, W - M - 6.9, 3.0, K.pinkL);
  T(s, "2021年7月ごろ", { x: 7.3, y: 2.1, w: 4, h: 0.4, fontSize: 15, bold: true, color: K.coral });
  T(s, "ホストファミリーに体重計を使われた", { x: 7.3, y: 2.55, w: 5.0, h: 0.5, fontSize: 20, bold: true });
  T(s, "嫌な気持ちにはならず，「必要なものを共有する心」だと感じて，受け入れることができた。", { x: 7.3, y: 3.2, w: 4.9, h: 1.4, fontSize: 17, color: K.soft, lineSpacingMultiple: 1.45 });
  T(s, [{ text: "物は「みんなのもの」。" }, { text: "「本当の幸せとは何か」", options: { bold: true, color: K.coral } }, { text: "を考えるようになった。" }],
    { x: M, y: 5.5, w: W - 2 * M, h: 0.8, fontSize: 20, valign: "middle" });
  s.addNotes("フィジーには「ケレケレ」という文化があります。ケレケレはフィジー語で「お願い」という意味で，家族や仲間に頼まれたら，持っている物を分け合うのが当たり前という習慣です。私も2021年7月ごろ，ホストファミリーに体重計を使われたことがありましたが，嫌な気持ちにはならず，必要なものを共有する心だと感じました。物をみんなで分け合う姿から，本当の幸せとは何かを考えるようになりました。");

  // 4b 2つの系統
  s = mk("フィジー");
  title(s, "幸せの理由②：フィジー系とインド系が尊重し合う");
  const gw2 = (W - 2 * M - 0.6) / 2;
  [["フィジー系", "人口の約6割", K.mintL, ["もともとフィジーに住んできた人たち", "キリスト教の人が多い", "フィジー語を話す（Bula!＝こんにちは）", "タロイモや，伝統の飲み物カヴァ"]],
   ["インド系", "人口の約4割", K.pinkL, ["インドから移り住んだ人たちの子孫", "ヒンドゥー教やイスラム教の人が多い", "ヒンディー語を話す", "カレーやロティ，お祭りのディワリ"]]].forEach(([h, pct, c, items], i) => {
    const x = M + i * (gw2 + 0.6);
    block(s, x, 1.55, gw2, 2.75, c);
    T(s, h, { x: x + 0.4, y: 1.7, w: 3, h: 0.55, fontSize: 24, bold: true });
    T(s, pct, { x: x + gw2 - 2.6, y: 1.72, w: 2.2, h: 0.5, fontSize: 15, bold: true, color: K.coral, align: "right", valign: "middle" });
    T(s, items.map((t, k) => ({ text: t, options: { bullet: true, breakLine: k < items.length - 1 } })),
      { x: x + 0.4, y: 2.3, w: gw2 - 0.8, h: 1.9, fontSize: 15, paraSpaceAfter: 4, lineSpacingMultiple: 1.15 });
  });
  T(s, "お互いを尊重しているところ", { x: M, y: 4.45, w: 6, h: 0.45, fontSize: 17, bold: true, color: K.coral });
  const ew = (W - 2 * M - 0.6) / 3;
  [["みんなのお祭りが国の祝日", "ディワリ（ヒンドゥー教），預言者生誕祭（イスラム教），クリスマスとイースター（キリスト教）"],
   ["学校で両方の言葉を学ぶ", "小学校では，フィジー語とヒンディー語の両方が必修（2013年の憲法で決定）"],
   ["どちらの歴史も記念日に", "フィジー系の指導者ラトゥ・スクナの日と，インド系の人たちが移住してきた歴史のギルミットの日"]].forEach(([h, b], i) => {
    const x = M + i * (ew + 0.3);
    block(s, x, 4.95, ew, 1.45, K.cream);
    T(s, h, { x: x + 0.25, y: 5.02, w: ew - 0.5, h: 0.45, fontSize: 16, bold: true });
    T(s, b, { x: x + 0.25, y: 5.45, w: ew - 0.5, h: 0.9, fontSize: 12, color: K.soft, lineSpacingMultiple: 1.2, valign: "top" });
  });
  T(s, [{ text: "私のホストファミリーは", options: {} }, { text: "インド系", options: { bold: true, color: K.coral } },
        { text: "。毎日のカレー，サリー，お祈り，ディワリを一緒に経験した。" }],
    { x: M, y: 6.5, w: W - 2 * M, h: 0.5, fontSize: 15, valign: "middle" });
  s.addNotes("フィジーには，もともとフィジーに住んできたフィジー系の人たちと，インドから移り住んだ人たちの子孫であるインド系の人たちがいます。フィジー系の人はキリスト教の人が多くフィジー語を話し，インド系の人はヒンドゥー教やイスラム教の人が多くヒンディー語を話します。宗教も言葉も違いますが，お互いを尊重する仕組みがあります。たとえば，ヒンドゥー教のディワリ，イスラム教の預言者生誕祭，キリスト教のクリスマスやイースターが，すべて国の祝日になっています。また小学校では，フィジー語とヒンディー語の両方を学ぶことが必修になっています。さらに，フィジー系の指導者をたたえるラトゥ・スクナの日と，インド系の人たちの移住の歴史を記念するギルミットの日の両方が祝日です。私のホストファミリーはインド系だったので，毎日カレーを食べたり，サリーを着たり，ディワリを一緒に過ごしたりしました。（質問用メモ：過去には政治的な対立やクーデターもあったが，日常の中ではお互いの違いを受け入れて暮らしている。）");

  // 5 食の初めて
  s = mk("フィジー");
  title(s, "「やったことリスト」でいちばん多かったのは「食」");
  const foods = ["初めてマンゴーを食べた", "手でご飯を食べた", "甘いお米を食べた", "草とご飯を食べた", "大きい箱のアイスを2人で食べた", "朝ごはんが5日間同じだった",
    "チョコボールを作った", "お昼ご飯にラーメンを作った", "ロティーにお茶をつけて食べた", "シチューを作った", "フィジーでたこ焼きをした",
    "インドのお菓子は甘い・辛いが極端", "ケーキは日本よりおいしい", "床に座ってご飯を食べた", "初めてパパイヤを食べた", "手が黄色になるまでカレーを食べた",
    "ココナッツの身を初めて食べた", "インド系の人はフォークが苦手", "ティータイムが1日2回", "冷たいご飯を食べた", "粉を溶かすジュースを飲んだ",
    "知らない国のおやつも平気になった", "フォークより手で食べるほうが簡単", "ロティーとお茶だけの日もあった", "インド系の人は片手でご飯を食べる",
    "ご飯とおかずを手で混ぜて食べる", "インド系の人は熱いものが得意", "お箸をほとんど使わない", "ラーメンをスプーンで食べた", "グリーンカレーが3日連続",
    "飼っていた羊が解体され，食卓に出てきた", "ディワリの夜ご飯は甘いお菓子だけ"];
  const hot = new Set(["手でご飯を食べた", "手が黄色になるまでカレーを食べた", "フォークより手で食べるほうが簡単", "飼っていた羊が解体され，食卓に出てきた"]);
  const fcw = (W - 2 * M - 0.8) / 3, per = [11, 11, 10];
  let k0 = 0;
  per.forEach((n, c) => {
    const part = foods.slice(k0, k0 + n);
    T(s, part.map((t, k) => ({ text: t, options: { bullet: { code: "25CF" }, breakLine: k < part.length - 1, color: hot.has(t) ? K.coral : K.ink, bold: hot.has(t) } })),
      { x: M + c * (fcw + 0.4), y: 1.65, w: fcw, h: 5.0, fontSize: 14, paraSpaceAfter: 6, lineSpacingMultiple: 1.15 });
    k0 += n;
  });
  T(s, "「やったことリスト」は全部で144項目。そのうち32件が「食」だった。ピンクの文字は特に心に残っていること。", { x: M, y: 6.6, w: W - 2 * M, h: 0.6, fontSize: 12, color: K.soft });
  s.addNotes("最初にお話しした「やったことリスト」は，全部で144項目になりました。その中でいちばん多かったのは「食」で，32件ありました。初めて食べたマンゴーやパパイヤ，手でご飯を食べること，ロティーにお茶をつけて食べることなどです。最初は手で食べることに戸惑いましたが，手が黄色になるまでカレーを食べるうちに，最後は「フォークより手のほうが簡単」と思えるようになりました。ホストファミリーが飼っていた羊が目の前で解体されて食卓に出てきたときは怖かったですが，食べてみると美味しかったです。");

  // 5b 写真で見るフィジー
  s = mk("フィジー");
  title(s, "写真で見るフィジー");
  {
    const PHF = process.env.PHOTOS || path.join(__dirname, "photos");
    const sq = (W - 2 * M - 0.8) / 3;
    [["fj1.jpg", "ホストファミリーと誕生日のお祝い"], ["fj2.jpg", "家の庭。ニワトリと犬がいつもいた"], ["fj3.jpg", "ヤシの木の下で草を食べる馬"]].forEach(([f, cap], i) => {
      const x = M + i * (sq + 0.4);
      s.addImage({ objectName: "fjphoto" + i, path: path.join(PHF, f), x, y: 1.5, w: sq, h: sq, altText: cap });
      T(s, cap, { x, y: 1.5 + sq + 0.08, w: sq, h: 0.4, fontSize: 14, color: K.soft });
    });
    T(s, [{ text: "自然も動物も人も，" }, { text: "すぐそばにある毎日", options: { color: K.coral } }, { text: "だった。" }],
      { x: M, y: 6.0, w: W - 2 * M, h: 0.6, fontSize: 19, bold: true, valign: "middle" });
  }
  s.addNotes("これはフィジーでの写真です。左は，ホストファミリーが私の誕生日をお祝いしてくれたときの写真です。真ん中は家の庭で，ニワトリや犬がいつもいました。右は，ヤシの木の下で草を食べている馬です。自然も動物も人もすぐそばにある毎日でした。");

  // 7 変わりにくい違い
  s = mk("フィジー");
  title(s, "楽しめなかったこともある");
  cols3(s, [
    { h: "人からの敵意", b: "ヒンディー語で悪口を言われる，中指を立てられる，バスの外から唾をかけられる" },
    { h: "安全・健康", b: "犬に噛まれる，カンピロバクターになる，かばんをとられそうになる，ロックダウン" },
    { h: "衛生・住環境", b: "ネズミとの生活。慣れはしたけど，最後まで嫌だった" }], 1.9);
  block(s, M, 5.2, W - 2 * M, 1.3, K.mintL);
  T(s, [{ text: "でも，手で食べる・お祈り・肉を食べない期間などの" }, { text: "「習慣の違い」", options: { bold: true, color: K.coral } }, { text: "は，多くが楽しい発見に変わった。" }],
    { x: M + 0.4, y: 5.2, w: W - 2 * M - 0.8, h: 1.3, fontSize: 19, valign: "middle" });
  s.addNotes("一方で，楽しめなかったこともありました。人からの敵意，安全や健康に関わること，そしてネズミとの生活のような衛生面の違いです。ネズミとの生活には慣れましたが，最後まで嫌なままでした。ただ，習慣の違いは多くが楽しい発見に変わっていました。");

  // 9 ベトナム目標
  pres.addSection({ title: "ベトナム" });
  s = mk("ベトナム");
  title(s, "ベトナムでの目標：「現地のものを受け入れる，楽しむ」");
  T(s, "FPT大学（ホーチミン）　2023年8月31日〜12月11日　／　意識した7つのこと", { x: M, y: 1.45, w: W - 2 * M, h: 0.45, fontSize: 16, color: K.soft });
  const goals = ["深く考えずに挑戦する", "たくさん笑う", "自分からどんどん受け入れる", "わからないことは聞く", "とりあえずやってみる", "刺激を求めにいく", "最低限のベトナム語を話せるようになる"];
  const gw = (W - 2 * M - 0.8) / 2;
  goals.forEach((g, i) => {
    const x = M + (i % 2) * (gw + 0.8), y = 2.4 + Math.floor(i / 2) * 1.0;
    T(s, String(i + 1), { x, y, w: 0.6, h: 0.7, fontSize: 30, bold: true, color: K.coral, valign: "middle" });
    T(s, g, { x: x + 0.7, y, w: gw - 0.7, h: 0.7, fontSize: 21, valign: "middle" });
  });
  s.addNotes("大学2年生のとき，ホーチミンのFPT大学に約3か月留学しました。「現地のものを受け入れる，楽しむ」ことを目標にして，この7つを意識して過ごしました。");

  // 9b ベトナムの文化
  s = mk("ベトナム");
  title(s, "ベトナムならではの文化：歩道の屋台で食べる");
  T(s, "Quán ốc", { x: M, y: 1.8, w: 5.5, h: 0.9, fontSize: 44, bold: true, color: K.coral, fontFace: "Arial" });
  T(s, "ベトナム語で「貝料理のお店」。夕方になると歩道に小さなプラスチックのイスとテーブルが並び，道ばたがそのままレストランになる。", { x: M, y: 2.8, w: 5.4, h: 2.0, fontSize: 18, color: K.soft, lineSpacingMultiple: 1.5 });
  block(s, 6.9, 1.8, W - M - 6.9, 3.4, K.pinkL);
  [["ひざより低いイス", "小さなイスに座って，歩道で食べるのがふつう"],
   ["何種類もの貝", "にんにくやレモングラスなどで味付け"],
   ["みんなでシェア", "たくさん頼んで分け合い，夜おそくまでおしゃべり"]].forEach(([h, b], i) => {
    const y = 2.1 + i * 1.0;
    T(s, h, { x: 7.3, y, w: 5.0, h: 0.42, fontSize: 19, bold: true });
    T(s, b, { x: 7.3, y: y + 0.42, w: 5.0, h: 0.45, fontSize: 15, color: K.soft });
  });
  T(s, [{ text: "屋台は「ご飯を食べる場所」というより，" }, { text: "友達と集まる場所", options: { bold: true, color: K.coral } }, { text: "。", options: { breakLine: true } }, { text: "私も友達と，ホーチミン1区の貝料理の屋台に行った。" }],
    { x: M, y: 5.55, w: W - 2 * M, h: 0.8, fontSize: 19, valign: "middle" });
  s.addNotes("ベトナムならではの文化として，歩道の屋台を紹介します。ホーチミンでは夕方になると，歩道に小さなプラスチックのイスとテーブルが並び，道ばたがそのままレストランになります。特に人気なのが「クアン・オック」，貝料理のお店です。何種類もの貝を，にんにくやレモングラス，ココナッツミルクなどで味付けして，みんなでたくさん頼んでシェアします。屋台はご飯を食べる場所というより，友達と集まっておしゃべりする場所です。私も友達と，ホーチミン1区の貝料理の屋台に行きました。");

  // 9c 呼び方
  s = mk("ベトナム");
  title(s, "ベトナムならではの文化：年齢で呼び方が変わる");
  T(s, "Anh / Chị / Em", { x: M, y: 1.8, w: 5.8, h: 0.9, fontSize: 40, bold: true, color: K.coral, fontFace: "Arial" });
  T(s, "ベトナム語では，相手が自分より年上か年下かで「私」「あなた」の言い方が変わる。だから初めて会うと，まず年齢を聞かれる。", { x: M, y: 2.8, w: 5.4, h: 2.0, fontSize: 18, color: K.soft, lineSpacingMultiple: 1.5 });
  block(s, 6.9, 1.8, W - M - 6.9, 3.4, K.mintL);
  [["Anh（アン）", "年上の男性に（お兄さん）"], ["Chị（チー）", "年上の女性に（お姉さん）"], ["Em（エム）", "年下の人に"]].forEach(([h, b], i) => {
    const y = 2.1 + i * 1.0;
    T(s, h, { x: 7.3, y, w: 5.0, h: 0.42, fontSize: 19, bold: true, fontFace: "Arial" });
    T(s, b, { x: 7.3, y: y + 0.42, w: 5.0, h: 0.45, fontSize: 15, color: K.soft });
  });
  T(s, [{ text: "年齢を聞くのは失礼ではなく，" }, { text: "相手を家族のように大切にするため", options: { bold: true, color: K.coral } }, { text: "。", options: { breakLine: true } },
        { text: "フィジーのケレケレと同じく，人とのつながりを大事にする文化。" }],
    { x: M, y: 5.55, w: W - 2 * M, h: 0.8, fontSize: 19, valign: "middle" });
  s.addNotes("もう一つ，ベトナムならではの文化を紹介します。ベトナム語では，相手が自分より年上か年下かで，「私」や「あなた」の言い方が変わります。年上の男性には「アン」，お兄さんという意味です。年上の女性には「チー」，お姉さんという意味です。年下の人には「エム」を使います。そのため，初めて会うとまず年齢を聞かれます。日本では年齢を聞くのは少し失礼に感じることもありますが，ベトナムでは相手を家族のように大切にするためです。フィジーのケレケレと同じように，人とのつながりを大事にする文化だと感じました。");

  // 9d 文化くらべ
  s = mk("ベトナム");
  title(s, "くらべてみよう：フィジーとベトナムの文化");
  const H2 = (t, c) => ({ text: t, options: { bold: true, color: K.cream, fill: { color: c }, fontSize: 17, align: "center" } });
  const L2 = (t) => ({ text: t, options: { bold: true, color: K.coral } });
  s.addTable([[{ text: "", options: { fill: { color: K.bg } } }, H2("フィジー", "2A8BB3"), H2("ベトナム", "C8323A")],
    [L2("あいさつ"), "Bula!（ブラ）", "Xin chào（シンチャオ）"],
    [L2("分け合う文化"), "ケレケレ：持っている物を分け合う", "屋台：料理をたくさん頼んでシェア"],
    [L2("人との距離"), "会うとハグ，みんなで誕生日を祝う", "年齢で呼び方が変わる（Anh / Chị / Em）"],
    [L2("ご飯の食べ方"), "インド系の家庭では手で食べる", "お箸で食べる，歩道の低いイスで食べる"],
    [L2("大きなお祭り"), "ディワリ，クリスマス", "テト（旧正月）"]],
    { objectName: "tblCulture", x: M, y: 1.6, w: W - 2 * M, colW: [2.3, (W - 2 * M - 2.3) / 2, (W - 2 * M - 2.3) / 2], fontFace: FONT, fontSize: 16, color: K.ink,
      rowH: 0.7, valign: "middle", border: { type: "solid", pt: 1, color: K.pink }, fill: { color: K.cream }, margin: 0.1 });
  T(s, "国も言葉も違うけれど，どちらも「人とのつながり」を大切にしていた。", { x: M, y: 6.1, w: W - 2 * M, h: 0.6, fontSize: 19, bold: true, valign: "middle" });
  s.addNotes("ここで，フィジーとベトナムの文化をくらべてみます。あいさつは，フィジーでは「ブラ」，ベトナムでは「シンチャオ」です。分け合う文化として，フィジーにはケレケレがあり，ベトナムでは屋台で料理をたくさん頼んでみんなでシェアします。人との距離では，フィジーでは会うとハグをしたり，みんなで誕生日を祝ったりします。ベトナムでは年齢によって呼び方が変わります。食べ方は，インド系のホストファミリーの家では手で食べましたが，ベトナムではお箸で食べます。大きなお祭りは，フィジーではディワリやクリスマス，ベトナムではテトという旧正月です。国も言葉も違いますが，どちらも人とのつながりを大切にしていると感じました。");

  // 10b 写真
  s = mk("ベトナム");
  title(s, "写真で見るベトナム");
  const PH = process.env.PHOTOS || path.join(__dirname, "photos");
  const pw = 3.5, ph = 2.33;
  [["vn1.jpg", "留学生の仲間と"], ["vn2.jpg", "FPT大学で友達と"], ["vn3.jpg", "ホーチミン1区の貝料理の屋台"], ["vn4.jpg", "自宅でMovie night"]].forEach(([f, cap], i) => {
    const x = M + (i % 2) * (pw + 0.25), y = 1.6 + Math.floor(i / 2) * (ph + 0.55);
    s.addImage({ objectName: "photo" + i, path: path.join(PH, f), x, y, w: pw, h: ph, altText: cap, rounding: false });
    T(s, cap, { x, y: y + ph + 0.07, w: pw, h: 0.35, fontSize: 13, color: K.soft });
  });
  const tx = M + 2 * pw + 0.25 + 0.6;
  T(s, "授業のあとも，留学生やベトナム人の友達といろいろな場所に出かけた。", { x: tx, y: 1.9, w: W - M - tx, h: 1.3, fontSize: 20, bold: true, lineSpacingMultiple: 1.45 });
  T(s, "屋台飯，市場，メコン川ツアー，家でのMovie night。「刺激を求めにいく」を実行した3か月だった。", { x: tx, y: 3.85, w: W - M - tx, h: 1.8, fontSize: 17, color: K.soft, lineSpacingMultiple: 1.5 });
  s.addNotes("これはベトナムでの写真です。授業のあとも，留学生やベトナム人の友達といろいろな場所に出かけました。ホーチミン1区の貝料理の屋台に行ったり，家で友達とMovie nightをしたりしました。「刺激を求めにいく」という目標を，実際に行動に移せた3か月でした。");

  // 11 英語とベトナム語
  s = mk("ベトナム");
  title(s, "英語で学んで，ベトナム語でつながる");
  T(s, "FPT大学の英語", { x: M, y: 1.7, w: 5, h: 0.5, fontSize: 21, bold: true, color: K.coral });
  T(s, [{ text: "授業も毎週のプレゼンも，すべて英語", options: { bullet: true, breakLine: true } },
        { text: "フランス・ベルギー・ドイツ・台湾などの留学生と一緒", options: { bullet: true, breakLine: true } },
        { text: "フランス人のアクセントが聞き取れず，最初は会話につまった", options: { bullet: true, breakLine: true } },
        { text: "「わからなかったら聞く」と決めてから，英語を話すのが楽しくなった", options: { bullet: true } }],
    { x: M, y: 2.35, w: 5.3, h: 4.2, fontSize: 17, paraSpaceAfter: 12, lineSpacingMultiple: 1.3 });
  const vx = 6.8, vw = W - M - vx;
  T(s, "覚えたベトナム語", { x: vx, y: 1.7, w: 5, h: 0.5, fontSize: 21, bold: true, color: K.coral });
  const hdr = (t) => ({ text: t, options: { bold: true, color: K.soft, fontSize: 13 } });
  const rows = [[hdr("ベトナム語"), hdr("読み"), hdr("意味")],
    ["Xin chào", "シン チャオ", "こんにちは"], ["Cảm ơn", "カム オン", "ありがとう"], ["Ngon quá!", "ンゴン クァ", "おいしい！"],
    ["Bao nhiêu?", "バオ ニェウ", "いくら？"], ["Một, hai, ba, dô!", "モッ ハイ バー ヨー", "乾杯！"]]
    .map((r, i) => i === 0 ? r : [{ text: r[0], options: { bold: true, color: K.coral, fontFace: "Arial" } }, { text: r[1], options: { color: K.soft } }, r[2]]);
  s.addTable(rows, { objectName: "tblViet", x: vx, y: 2.35, w: vw, colW: [2.15, 2.25, vw - 4.4], fontFace: FONT, fontSize: 15, color: K.ink, rowH: 0.55, valign: "middle",
    border: { type: "solid", pt: 1, color: K.pink }, fill: { color: K.bg } });
  T(s, "「Một, hai, ba, dô!」は「1・2・3，飲もう！」という乾杯の掛け声。ベトナム語は声の高さで意味が変わるので，発音を何回も聞いて練習した。", { x: vx, y: 5.85, w: vw, h: 0.8, fontSize: 13, color: K.soft, lineSpacingMultiple: 1.35 });
  s.addNotes("ベトナムのFPT大学では，授業も毎週のプレゼンもすべて英語でした。最初はフランス人の英語のアクセントが聞き取れず，会話につまりました。でも「わからなかったら聞く」と決めてからは，英語を話すのが楽しくなりました。また，ベトナム語で挨拶やお礼を言えるように，発音を何回も聞いて練習しました。");

  pres.addSection({ title: "まとめ" });
  // 13 学んだこと
  s = mk("まとめ");
  title(s, "2つの国で学んだこと");
  cols3(s, [
    { num: "1", h: "小さな「初めて」から始める", hh: 0.9, b: "一度に全部ではなく，「一つだけ試す」の積み重ねで，戸惑いが楽しさに変わった" },
    { num: "2", h: "人とのつながりに助けられる", hh: 0.9, b: "一人ではあきらめたことも，現地の人の後押しで挑戦できた" },
    { num: "3", h: "うまくいかなかったことも次の力になる", hh: 0.9, b: "苦手なことは無理せず距離を取る。フィジーでの経験が，ベトナムでの目標につながった" }], 1.8);
  s.addNotes("2つの国での経験から，3つのことを学びました。1つ目は小さな「初めて」から始めること，2つ目は人とのつながりに助けられること，3つ目はうまくいかなかったことも次の力になることです。");

  await pres.writeFile({ fileName: out });
  const skill = process.env.PPTX_SKILL;
  if (skill) { const { applyTheme } = require(path.join(skill, "scripts/apply_theme.js")); await applyTheme(out, THEME); }
  console.log("wrote", out);
})();
