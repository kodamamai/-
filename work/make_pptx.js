// 発表スライド（PowerPoint）生成: node make_pptx.js <出力.pptx>
const path = require("path");
const pptxgen = require(process.env.PPTXGEN || "pptxgenjs");
const out = process.argv[2] || "発表スライド.pptx";

const FONT = "游ゴシック";
const THEME = {
  name: "Kokoa Pastel", headFontFace: FONT, bodyFontFace: FONT,
  colors: { dk1: "4A2E3A", lt1: "FFFDFB", dk2: "6B4A5E", lt2: "FDEBEF",
    accent1: "C9466A", accent2: "F7B8C8", accent3: "BFE6D8", accent4: "DCD3F5",
    accent5: "FFD3B8", accent6: "7A5A66", hlink: "C9466A", folHlink: "6B4A5E" },
};
const K = { bg: "FFF7F3", bg2: "FDEBEF", ink: "4A2E3A", soft: "7A5A66", plum: "6B4A5E",
  coral: "C9466A", pink: "F7B8C8", mint: "BFE6D8", lav: "DCD3F5", peach: "FFD3B8",
  cream: "FFFDFB", plumCard: "7D5A70", plumSoft: "F6DCE4" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.author = "福井 心愛";
pres.title = "異文化適応から異文化享受へ";

const W = 13.333, M = 0.7;
const sh = () => ({ type: "outer", color: "E8C4CF", blur: 0, offset: 4, angle: 90, opacity: 1 });
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, fontFace: FONT, color: K.ink, margin: 0, valign: "top" }, o));
const card = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({
  x, y, w, h, rectRadius: 0.3, fill: { color: K.cream }, line: { color: K.pink, width: 2.5 }, shadow: sh() }, o));
const pill = (s, text, x, y, w, color, o = {}) => {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h: 0.42, rectRadius: 0.21, fill: { color }, line: { color, width: 0 } });
  T(s, text, Object.assign({ x, y, w, h: 0.42, fontSize: 14, bold: true, align: "center", valign: "middle" }, o));
};
const dot = (s, x, y, d, color, tr = 0) => s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color, transparency: tr }, line: { color, width: 0, transparency: tr } });
const eyebrow = (s, text, color = K.coral) => T(s, text, { x: M, y: 0.55, w: W - 2 * M, h: 0.4, fontSize: 15, bold: true, color, charSpacing: 3 });
const title = (s, text, color = K.ink) => T(s, text, { x: M, y: 0.95, w: W - 2 * M, h: 0.9, fontSize: 34, bold: true, color, valign: "middle" });
const mk = (sec, bg = K.bg) => { const s = pres.addSlide({ sectionTitle: sec }); s.background = { color: bg }; return s; };

// 3枚カード
function cards3(s, items, y, h, dark = false) {
  const gap = 0.4, w = (W - 2 * M - 2 * gap) / 3;
  items.forEach((it, i) => {
    const x = M + i * (w + gap);
    card(s, x, y, w, h, dark ? { fill: { color: K.plumCard }, line: { color: "A07A90", width: 2.5 }, shadow: { type: "outer", color: "563B4C", blur: 0, offset: 4, angle: 90, opacity: 1 } } : {});
    let yy = y + 0.35;
    if (it.pill) { pill(s, it.pill, x + 0.35, yy, Math.min(w - 0.7, 0.32 * it.pill.length + 0.6), it.pc || K.mint); yy += 0.62; }
    if (it.num) { T(s, it.num, { x: x + 0.35, y: yy, w: 1, h: 0.8, fontSize: 44, bold: true, color: K.coral }); yy += 0.85; }
    if (it.h) { T(s, it.h, { x: x + 0.35, y: yy, w: w - 0.7, h: it.hh || 0.55, fontSize: 22, bold: true, color: dark ? K.cream : K.ink }); yy += (it.hh || 0.55) + 0.12; }
    T(s, it.b, { x: x + 0.35, y: yy, w: w - 0.7, h: y + h - yy - 0.3, fontSize: 16, color: dark ? K.plumSoft : K.soft, lineSpacingMultiple: 1.3 });
  });
}

(async () => {
  // 1 表紙
  pres.addSection({ title: "はじめに" });
  let s = mk("はじめに");
  dot(s, 10.4, -1.0, 4.2, K.pink, 40); dot(s, 11.5, 5.2, 2.7, K.mint, 20); dot(s, 9.7, 4.1, 0.9, K.peach); dot(s, -0.6, 6.2, 1.9, K.lav, 15);
  pill(s, "卒業論文発表　生田ゼミナール", M, 0.7, 3.9, K.pink);
  T(s, [{ text: "異文化適応から", options: { breakLine: true } }, { text: "異文化享受", options: { color: K.coral } }, { text: "へ" }],
    { x: M, y: 1.8, w: 9.5, h: 2.2, fontSize: 54, bold: true, lineSpacingMultiple: 1.1, valign: "middle" });
  T(s, "フィジーとベトナムでの留学経験を通じた意識の変容", { x: M, y: 4.1, w: 9.5, h: 0.5, fontSize: 22, color: K.soft });
  s.addShape(pres.shapes.LINE, { x: M, y: 5.35, w: 1.5, h: 0, line: { color: K.coral, width: 3, dashType: "sysDot" } });
  T(s, "福井　心愛", { x: M, y: 5.55, w: 5, h: 0.5, fontSize: 24, bold: true });
  T(s, "文教大学 国際学部 国際観光学科", { x: M, y: 6.1, w: 6, h: 0.4, fontSize: 14, color: K.soft });
  s.addNotes("本日は，私自身のフィジーとベトナムでの留学経験をもとに，「異文化に慣れる」ことのその先にある「異文化を楽しむ」段階について発表します。");

  // 2 自己紹介
  s = mk("はじめに", K.bg2);
  dot(s, 11.6, 5.6, 2.4, K.mint, 20);
  eyebrow(s, "自己紹介");
  dot(s, M + 0.2, 1.9, 3.6, K.pink); dot(s, M + 2.9, 1.95, 0.9, K.peach);
  T(s, "心愛", { x: M + 0.2, y: 1.9, w: 3.6, h: 3.6, fontSize: 66, bold: true, color: K.cream, align: "center", valign: "middle" });
  const px = 5.2;
  T(s, [{ text: "福井　心愛", options: {} }, { text: "（ふくい　ここあ）", options: { fontSize: 20, color: K.soft, bold: false } }],
    { x: px, y: 1.55, w: W - px - M, h: 0.8, fontSize: 36, bold: true, valign: "middle" });
  [["所属", "文教大学 国際学部 国際観光学科　生田ゼミ", K.mint],
   ["性格", "好奇心旺盛！新しいことにワクワクするのが大好き", K.pink],
   ["海外経験", "カンボジア・フィジー・ベトナムで暮らした", K.lav]].forEach(([k, v, c], i) => {
    const y = 2.9 + i * 1.05;
    pill(s, k, px, y + 0.04, 1.7, c);
    T(s, v, { x: px + 1.95, y, w: W - px - 1.95 - M, h: 0.5, fontSize: 19, valign: "middle" });
  });
  s.addNotes("改めまして，国際観光学科生田ゼミの福井心愛です。好奇心が強く，新しいことにワクワクするのが大好きな性格です。これまでにカンボジア，フィジー，ベトナムの3つの国で暮らしてきました。");

  // 3 海外経験
  s = mk("はじめに");
  eyebrow(s, "これまでの海外経験"); title(s, "3つの国で暮らしてきました");
  cards3(s, [
    { pill: "2014年9月〜2015年8月", pc: K.mint, h: "カンボジア", b: "両親の仕事で約1年。プノンペン日本人学校の一期生。初めての海外生活。" },
    { pill: "2019年5月〜2021年11月", pc: K.pink, h: "フィジー", b: "高校留学，約2年6か月。インド系のホストファミリーと暮らす。コロナ禍も経験。" },
    { pill: "2023年8月〜12月", pc: K.lav, h: "ベトナム", b: "大学2年で協定校FPT大学へ，約3か月。一人暮らしと自炊。" }], 2.3, 3.4);
  s.addNotes("小学生のときのカンボジアでの生活をきっかけに海外に興味を持ち，高校ではフィジー，大学ではベトナムに留学しました。");

  // 4 問い
  s = mk("はじめに", K.bg2);
  dot(s, 11.2, -0.8, 3.0, K.lav, 30);
  eyebrow(s, "研究の問い");
  T(s, "異文化に「慣れる」の\nその先には，何がある？", { x: M, y: 1.6, w: 11, h: 2.4, fontSize: 48, bold: true, lineSpacingMultiple: 1.15, valign: "middle" });
  s.addShape(pres.shapes.LINE, { x: M, y: 4.3, w: 1.5, h: 0, line: { color: K.coral, width: 3, dashType: "sysDot" } });
  T(s, [{ text: "これまでの理論は，「適応」までの道のりを説明している。", options: { breakLine: true } },
        { text: "でも，どうすれば異文化を" }, { text: "楽しめる", options: { color: K.coral, bold: true } }, { text: "ようになるのかは，説明されていない。" }],
    { x: M, y: 4.6, w: 11.5, h: 1.3, fontSize: 22, color: K.soft, lineSpacingMultiple: 1.4 });
  s.addNotes("留学する人は増えていますが，その経験の中身を調べた研究はまだ少ないです。特に，適応した後に異文化を楽しむようになる過程は，これまでのモデルでは説明されていません。");

  // 5 モデル
  pres.addSection({ title: "理論" });
  s = mk("理論");
  eyebrow(s, "理論の枠組み"); title(s, "異文化適応の4段階と，その先");
  const st = [["ハネムーン期", "見るものすべてが新鮮でワクワクする"], ["ショック期", "違いに戸惑い，ストレスを感じる"], ["回復期", "違いの理由に気づき，落ち着く"], ["適応期", "困らずに生活できる"], ["異文化享受", "違いに自分から関わり，味わい，楽しむ"]];
  const aw = 0.32, sg = 0.12, sw = (W - 2 * M - 4 * (aw + 2 * sg)) / 5;
  st.forEach(([h, b], i) => {
    const x = M + i * (sw + aw + 2 * sg), goal = i === 4;
    card(s, x, 2.5, sw, 2.5, goal ? { fill: { color: K.coral }, line: { color: K.coral, width: 2.5 } } : {});
    T(s, h, { x: x + 0.15, y: 2.75, w: sw - 0.3, h: 0.5, fontSize: 17, bold: true, color: goal ? K.cream : K.ink });
    T(s, b, { x: x + 0.15, y: 3.35, w: sw - 0.3, h: 1.5, fontSize: 15, color: goal ? K.cream : K.soft, lineSpacingMultiple: 1.3 });
    if (i < 4) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + sw + sg, y: 3.6, w: aw, h: 0.3, fill: { color: K.pink }, line: { color: K.pink, width: 0 } });
  });
  T(s, "Uカーブモデル（Lysgaard, 1955），カルチャーショック論（Oberg, 1960）をもとに筆者作成", { x: M, y: 5.4, w: 11, h: 0.4, fontSize: 12, color: K.soft });
  s.addNotes("リスガードのUカーブモデルとオバーグのカルチャーショック論では，ハネムーン期，ショック期，回復期，適応期の4段階で異文化適応を説明します。本研究では，その先に「異文化享受」という段階を置きました。適応は「困らずに生活できる」状態，享受は「違いに自分から関わって楽しむ」状態です。");

  // 6 フィジー 144
  pres.addSection({ title: "フィジー" });
  s = mk("フィジー", K.plum);
  dot(s, 11.3, 5.3, 2.8, K.pink, 70); dot(s, -0.5, -0.6, 2.0, K.lav, 70);
  eyebrow(s, "フィジー　2019年5月〜2021年11月", K.pink);
  T(s, "144", { x: M, y: 1.7, w: 5.2, h: 2.6, fontSize: 150, bold: true, color: K.pink, valign: "middle" });
  T(s, "の「初めて」を記録した", { x: M, y: 4.3, w: 5.5, h: 0.6, fontSize: 24, bold: true, color: K.cream });
  T(s, "「世界でいちばん幸せな国」と言われるフィジーで，その幸せとは何かを知りたかった。", { x: 6.6, y: 2.2, w: 6.0, h: 1.3, fontSize: 21, color: K.cream, lineSpacingMultiple: 1.4 });
  T(s, "インド系のホストファミリーと約2年6か月。初めてやったこと・知ったこと・感じたことを「やったことリスト」に書き続けた。", { x: 6.6, y: 3.7, w: 6.0, h: 1.6, fontSize: 18, color: K.plumSoft, lineSpacingMultiple: 1.4 });
  s.addNotes("高校生のとき，フィジーに約2年半留学しました。留学中，初めてやったこと，知ったこと，感じたことを「やったことリスト」に記録していて，その数は全部で144項目になりました。");

  // 7 内訳グラフ
  s = mk("フィジー");
  eyebrow(s, "144項目の内訳"); title(s, "いちばん多いのは「食」と「生活環境」");
  const cats = ["食", "生活環境", "学校", "行事・宗教", "人間関係", "遊び・挑戦", "健康・安全", "コロナ禍", "気づき・価値観", "言葉"];
  const vals = [32, 27, 17, 17, 12, 9, 9, 8, 7, 6];
  s.addChart(pres.charts.BAR, [{ name: "件数", labels: cats.slice().reverse(), values: vals.slice().reverse() }], {
    x: M, y: 2.0, w: 8.2, h: 5.0, barDir: "bar", barGapWidthPct: 45,
    chartColors: vals.slice().reverse().map(v => v >= 27 ? K.coral : "B9A8E8"), varyColors: true,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 13, dataLabelColor: K.ink, dataLabelFontFace: "+mn-lt", dataLabelFontBold: true,
    catAxisLabelColor: K.ink, catAxisLabelFontSize: 13, catAxisLabelFontFace: "+mn-lt", catAxisLineShow: false,
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, valAxisMaxVal: 36,
  });
  card(s, 9.3, 2.4, 3.33, 3.6, { fill: { color: K.bg2 } });
  T(s, "約4割", { x: 9.6, y: 2.7, w: 2.8, h: 0.9, fontSize: 40, bold: true, color: K.coral });
  T(s, "「食」と「生活環境」で59件。手で食べるカレー，冷水シャワー，停電や断水など，毎日の暮らしの「初めて」がいちばん多かった。", { x: 9.6, y: 3.65, w: 2.75, h: 2.2, fontSize: 14, color: K.soft, lineSpacingMultiple: 1.35 });
  s.addNotes("144項目を種類ごとに分けると，食が32件，生活環境が27件で，この2つで全体の約4割になります。");

  // 8 転換
  s = mk("フィジー", K.bg2);
  eyebrow(s, "戸惑いが楽しさに変わった経験"); title(s, "「何とかなるマインド」への切り替え");
  cards3(s, [
    { pill: "食", pc: K.peach, h: "手で食べるカレー", b: "三食カレーで飽きそうに。ホストファミリーにスパイスの効能を教わり，「試してみるもの」に変わった。最後は「フォークより手のほうが簡単」。" },
    { pill: "行事", pc: K.pink, h: "インド系の結婚式", b: "ホームシックで部屋の扉を閉めていた頃。「こんな経験は二度とないかも」と感じ，「今しかできない経験をしよう」と思えた。" },
    { pill: "食", pc: K.peach, h: "羊の解体", b: "飼っていた羊が目の前で解体された。怖かったが興味がわき，食べてみると美味しかった。" }], 2.2, 4.5);
  s.addNotes("フィジーでは，最初は戸惑ったことも，見方を変えることで楽しさに変わっていきました。変わったのは出来事そのものではなく，私がその出来事をどう意味づけるかでした。");

  // 8b ケレケレ
  s = mk("フィジー");
  eyebrow(s, "フィジーの文化紹介"); title(s, "「ケレケレ」：物をみんなで分け合う文化");
  card(s, M, 2.2, 5.6, 3.3, { fill: { color: K.bg2 } });
  pill(s, "ケレケレとは？", M + 0.4, 2.55, 2.2, K.pink);
  T(s, "Kerekere", { x: M + 0.4, y: 3.15, w: 4.8, h: 0.6, fontSize: 28, bold: true, color: K.coral });
  T(s, "フィジー語で「お願い」という意味。家族や仲間に頼まれたら，持っている物を分け合うのが当たり前という習慣。", { x: M + 0.4, y: 3.85, w: 4.8, h: 1.5, fontSize: 16, color: K.soft, lineSpacingMultiple: 1.4 });
  const kx = M + 6.0, kw = W - M - kx;
  card(s, kx, 2.2, kw, 3.3);
  pill(s, "2021年7月ごろ　筆者の体験", kx + 0.4, 2.55, 3.4, K.mint);
  T(s, "ホストファミリーに体重計を使われた", { x: kx + 0.4, y: 3.15, w: kw - 0.8, h: 0.6, fontSize: 19, bold: true });
  T(s, "嫌な気持ちにはならず，「必要なものを共有する心」だと感じて，受け入れることができた。", { x: kx + 0.4, y: 3.85, w: kw - 0.8, h: 1.5, fontSize: 16, color: K.soft, lineSpacingMultiple: 1.4 });
  card(s, M, 5.85, W - 2 * M, 0.95, { fill: { color: K.peach }, line: { color: K.peach, width: 2.5 } });
  T(s, [{ text: "物は「みんなのもの」　→　" }, { text: "「本当の幸せとは何か」", options: { bold: true, color: K.coral } }, { text: "を考えるきっかけに" }],
    { x: M + 0.4, y: 5.85, w: W - 2 * M - 0.8, h: 0.95, fontSize: 18, valign: "middle" });
  s.addNotes("フィジーには「ケレケレ」という文化があります。ケレケレはフィジー語で「お願い」という意味で，家族や仲間に頼まれたら，持っている物を分け合うのが当たり前という習慣です。私も2021年7月ごろ，ホストファミリーに体重計を使われていたことがありましたが，嫌な気持ちにはならず，必要なものを共有する心だと感じました。「世界でいちばん幸せな国」と言われるフィジーで，物をみんなで分け合う姿から，本当の幸せとは何かを考えるようになりました。");

  // 9 変わりにくい違い
  s = mk("フィジー");
  eyebrow(s, "楽しさに変わりにくかった違い"); title(s, "すべての違いを楽しめたわけではない");
  cards3(s, [
    { pill: "人からの敵意", pc: K.pink, b: "ヒンディー語で悪口を言われる，中指を立てられる，バスの外から唾をかけられる" },
    { pill: "安全・健康", pc: K.pink, b: "犬に噛まれる，カンピロバクターになる，かばんをとられそうになる，ロックダウン" },
    { pill: "衛生・住環境", pc: K.pink, b: "ネズミとの生活。慣れはしたが，最後まで嫌だった" }], 2.2, 2.7);
  card(s, M, 5.35, W - 2 * M, 1.25, { fill: { color: K.mint }, line: { color: K.mint, width: 2.5 }, shadow: undefined });
  T(s, [{ text: "一方で，手で食べる・お祈り・肉を食べない期間などの" }, { text: "「習慣の違い」", options: { bold: true, color: K.coral } }, { text: "は，多くが楽しい発見に変わった。" }],
    { x: M + 0.4, y: 5.35, w: W - 2 * M - 0.8, h: 1.25, fontSize: 19, valign: "middle" });
  s.addNotes("一方で，楽しさに変わりにくい違いもありました。人からの敵意，安全や健康に関わること，そしてネズミとの生活のような衛生面の違いです。ネズミとの生活には慣れましたが，最後まで嫌なままでした。ただ，習慣の違いは多くが楽しい発見に変わっていました。");

  // 10 後悔
  s = mk("フィジー", K.peach);
  dot(s, 10.8, -1.0, 3.5, K.pink, 30); dot(s, 11.9, 5.6, 1.6, K.cream, 30);
  eyebrow(s, "フィジーから帰国するときに残った気持ち", K.ink);
  T(s, "「もっと異文化を楽しんで，\n受け入れていたら」", { x: M, y: 1.7, w: 11.5, h: 2.6, fontSize: 46, bold: true, lineSpacingMultiple: 1.25, valign: "middle" });
  T(s, "適応はできた。でも，楽しめたとは限らない。\nこの後悔が，次のベトナム留学の目的になった。", { x: M, y: 4.6, w: 11.5, h: 1.4, fontSize: 22, lineSpacingMultiple: 1.45 });
  s.addNotes("144項目もの「初めて」を経験して，現地の生活には適応できました。それでも帰国するとき，「もっと異文化を楽しんで，受け入れていたら」という後悔が残りました。この後悔が，ベトナム留学の目的になりました。");

  // 11 ベトナム目的
  pres.addSection({ title: "ベトナム" });
  s = mk("ベトナム", K.bg2);
  eyebrow(s, "ベトナム　FPT大学　2023年8月31日〜12月11日"); title(s, "目的：「現地のものを受け入れる，楽しむ」");
  T(s, "そのために意識した7つのこと", { x: M, y: 1.9, w: 8, h: 0.45, fontSize: 18, color: K.soft });
  const goals = ["深く考えずに挑戦する", "たくさん笑う", "自分からどんどん受け入れる", "わからないことは聞く", "とりあえずやってみる", "刺激を求めにいく", "最低限のベトナム語を話せるようになる"];
  const gw = (W - 2 * M - 0.4) / 2, cols = [K.pink, K.mint, K.lav, K.peach];
  goals.forEach((g, i) => {
    const x = M + (i % 2) * (gw + 0.4), y = 2.6 + Math.floor(i / 2) * 1.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: gw, h: 0.8, rectRadius: 0.4, fill: { color: K.cream }, line: { color: K.pink, width: 2 } });
    dot(s, x + 0.15, y + 0.12, 0.56, cols[i % 4]);
    T(s, String(i + 1), { x: x + 0.15, y: y + 0.12, w: 0.56, h: 0.56, fontSize: 16, bold: true, align: "center", valign: "middle" });
    T(s, g, { x: x + 0.9, y, w: gw - 1.1, h: 0.8, fontSize: 18, valign: "middle" });
  });
  s.addNotes("大学2年生のとき，ホーチミンのFPT大学に約3か月留学しました。フィジーでの後悔から，最初から「現地のものを受け入れる，楽しむ」ことを目的にして，この7つを意識して過ごしました。");

  // 12 タイムライン
  s = mk("ベトナム");
  eyebrow(s, "ベトナムでの3か月"); title(s, "ショック期は短く，楽しむ段階へ");
  const tl = [["8月31日", "到着。フィジーでの後悔を晴らそうと決めていて，ワクワクした", "ハネムーン期", K.pink],
    ["9月", "留学生の英語が聞き取れず，ITの授業も難しい。でも「刺激的でこれからが楽しみ」", "ショック期", K.lav],
    ["10月", "グループプレゼンで自分から役割を聞くように。初めてバスで帰宅し，自炊も始める", "回復期", K.mint],
    ["10月末", "ブンタウ旅行。英語力の成長を感じ，「英語を喋るのが楽しい」", "適応期→楽しむ段階", K.peach],
    ["11月", "市場を1人で回る，屋台飯，メコン川ツアー。「うまくいかないのは当たり前」", "楽しむ段階", K.peach],
    ["12月11日", "帰国。寂しさと「やりきった」気持ち。フィジーでの後悔を晴らせた", "楽しむ段階", K.peach]];
  s.addShape(pres.shapes.LINE, { x: M + 1.55, y: 2.15, w: 0, h: 4.75, line: { color: K.pink, width: 3, dashType: "sysDot" } });
  tl.forEach(([w_, what, stg, c], i) => {
    const y = 2.05 + i * 0.8;
    T(s, w_, { x: M, y, w: 1.3, h: 0.6, fontSize: 15, bold: true, color: K.coral, valign: "middle", align: "right" });
    dot(s, M + 1.42, y + 0.17, 0.26, c);
    T(s, what, { x: M + 1.95, y, w: 7.6, h: 0.6, fontSize: 15, valign: "middle" });
    pill(s, stg, W - M - 2.4, y + 0.09, 2.4, c, { fontSize: 13 });
  });
  s.addNotes("ベトナムでは，9月に言葉の壁や授業の難しさでショックを受けましたが，「刺激的でこれからが楽しみ」と感じていて，ショック期は短かったです。帰国するときには「やりきった」と感じ，フィジーでの後悔を晴らすことができました。");

  // 13 心に残った場面
  s = mk("ベトナム", K.plum);
  eyebrow(s, "心に残っている場面", K.pink); title(s, "挑戦を支えてくれたのは，現地の人", K.cream);
  cards3(s, [
    { h: "サービスエリアの店", b: "一度はあきらめた店。現地の学生が後押しして，一緒に店まで行ってくれた。" },
    { h: "バスの中で", b: "お年寄りや妊婦さんにすぐ席を譲る姿に，相手を思いやる心を感じた。" },
    { h: "大家さんとの別れ", b: "覚えたベトナム語で挨拶すると，泣きそうな顔で見えなくなるまで見送ってくれた。" }], 2.3, 3.0, true);
  s.addNotes("ベトナムで印象に残っているのは，人とのつながりです。帰国前，大家さんに3か月で覚えたベトナム語で挨拶すると，泣きそうな顔で見えなくなるまで見送ってくれて，言葉でつながる楽しさを感じました。");

  // 14 インタビュー
  pres.addSection({ title: "比較と結論" });
  s = mk("比較と結論", K.bg2);
  eyebrow(s, "比較：マレーシアの大学に留学中のR.Mさんへのインタビュー");
  T(s, "「今日もこれなら頼める」から\n「明日はあれを食べてみよう」へ", { x: M, y: 0.95, w: W - 2 * M, h: 1.4, fontSize: 30, bold: true, lineSpacingMultiple: 1.15, valign: "middle" });
  cards3(s, [
    { pill: "聞くこと", pc: K.mint, b: "「今，何を決めてるの？」と聞いてから，分からないまま黙る時間が減った" },
    { pill: "人の支え", pc: K.pink, b: "ハリラヤで友達の実家へ。「一緒に行こう」の一言が背中を押した" },
    { pill: "適応→享受", pc: K.lav, b: "約3か月で，友達のお皿を見て「次は私も食べてみたい」と言うように" }], 2.7, 3.1);
  T(s, "インタビュー実施日：2026年11月6日（1名）", { x: M, y: 6.3, w: 8, h: 0.4, fontSize: 12, color: K.soft });
  s.addNotes("比較のため，マレーシアの大学に留学しているR.Mさんにインタビューしました。「今日もこれなら頼める」と思えた頃に生活に慣れ，「明日はあれを食べてみよう」と思い始めた頃に毎日が楽しくなったと話していて，適応と享受の違いがよく表れていました。R.Mさんは一度の留学の中で約3か月で享受に近い段階に変わっていました。");

  // 15 結論
  s = mk("比較と結論");
  eyebrow(s, "結論"); title(s, "2つの国の経験に共通していた3つのこと");
  cards3(s, [
    { num: "1", h: "小さな「初めて」が入口になる", hh: 1.3, b: "一度に全部ではなく，「一つだけ試す」積み重ねが戸惑いを楽しさに変えた" },
    { num: "2", h: "人とのつながりが挑戦を支える", hh: 1.3, b: "一人ではあきらめたことも，現地の人の後押しで挑戦に変わった" },
    { num: "3", h: "受け入れられない違いや後悔も，次の力になる", hh: 1.3, b: "尊重して距離を取る。フィジーでの後悔はベトナムでの目的になった" }], 2.2, 4.5);
  s.addNotes("結論として，3つの共通点がありました。1つ目は小さな「初めて」が入口になること，2つ目は人とのつながりが挑戦を支えること，3つ目は受け入れられない違いや後悔も次の力になることです。この3つは，R.Mさんの経験にも見られました。");

  // 16 メッセージ
  s = mk("比較と結論", K.plum);
  dot(s, 11.0, -1.2, 3.6, K.pink, 70); dot(s, 12.0, 5.8, 1.6, K.pink, 50);
  eyebrow(s, "いちばん伝えたいこと", K.pink);
  T(s, [{ text: "異文化を楽しめるかどうかは，", options: { breakLine: true } }, { text: "性格や運ではなく，", options: { breakLine: true } },
        { text: "意識と小さな行動", options: { color: K.pink } }, { text: "で変えていける。" }],
    { x: M, y: 1.4, w: 11.5, h: 3.0, fontSize: 40, bold: true, color: K.cream, lineSpacingMultiple: 1.25, valign: "middle" });
  T(s, "適応はゴールではない。その先に，違いを自分から味わう「異文化享受」がある。\nこの考え方は，日本の日常の中の「常識の違い」にも生かせる。", { x: M, y: 4.8, w: 11.5, h: 1.4, fontSize: 19, color: K.plumSoft, lineSpacingMultiple: 1.45 });
  s.addNotes("私がいちばん伝えたいのは，異文化を楽しめるかどうかは，性格や運だけで決まるものではなく，自分の意識と小さな行動で変えていけるということです。つらい出来事そのものを好きになる必要はありません。でも，そこから何を学び，次にどう生かすかを自分で選ぶことで，どんな経験も意味のあるものに変えていけると考えています。");

  // 17 おわり
  s = mk("比較と結論", K.bg2);
  dot(s, 10.4, -1.0, 4.2, K.pink, 40); dot(s, 11.5, 5.2, 2.7, K.mint, 20); dot(s, 9.7, 4.1, 0.9, K.peach); dot(s, -0.6, 6.2, 1.9, K.lav, 15);
  T(s, "ご清聴ありがとう\nございました", { x: M, y: 1.6, w: 9.5, h: 2.4, fontSize: 52, bold: true, lineSpacingMultiple: 1.15, valign: "middle" });
  T(s, "福井　心愛　｜　生田ゼミナール", { x: M, y: 4.3, w: 9, h: 0.5, fontSize: 22, color: K.soft });
  T(s, "今後の課題：より多くの留学経験者の語りを集め，異文化享受に至る過程の共通点と個人差を明らかにしたい。", { x: M, y: 5.2, w: 8.8, h: 0.9, fontSize: 14, color: K.soft, lineSpacingMultiple: 1.4 });
  s.addNotes("本研究は私自身の経験を中心とした事例研究で，インタビューも1人にとどまります。今後は，より多くの留学経験者の話を集めていきたいです。ご清聴ありがとうございました。");

  await pres.writeFile({ fileName: out });
  const skill = process.env.PPTX_SKILL;
  if (skill) { const { applyTheme } = require(path.join(skill, "scripts/apply_theme.js")); await applyTheme(out, THEME); }
  console.log("wrote", out);
})();
