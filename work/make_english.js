// Global English 発表（スライドは日本語，ノートに英語の台本）: node make_english.js <出力.pptx>
const path = require("path");
const pptxgen = require(process.env.PPTXGEN || "pptxgenjs");
const out = process.argv[2] || "GlobalEnglish発表.pptx";

const FONT = "游ゴシック";
const THEME = {
  name: "Kokoa Simple", headFontFace: FONT, bodyFontFace: FONT,
  colors: { dk1: "3F2A33", lt1: "FFFFFF", dk2: "5E4252", lt2: "FFF4F6",
    accent1: "C9466A", accent2: "F4C6D2", accent3: "CFE9DF", accent4: "FFE0CC",
    accent5: "E4DDF5", accent6: "7A6670", hlink: "C9466A", folHlink: "5E4252" },
};
const K = { bg: "FFF8F9", ink: "3F2A33", soft: "54404A", plum: "5E4252", coral: "C9466A",
  pinkL: "FBE3EA", pink: "F4C6D2", mintL: "E3F3EC", peach: "FFE0CC", cream: "FFFFFF", plumSoft: "EBD9E1" };

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
pres.author = "福井 心愛";
pres.title = "フィジーとベトナムでの留学経験からの英語学習";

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
    T(s, it.b, { x, y: yy, w, h: 2.4, fontSize: 19, color: o.text || K.ink, lineSpacingMultiple: 1.45 });
  });
}

// 写真を入れる枠（あとで写真に差し替える）
const photo = (s, x, y, w, h, label) => {
  block(s, x, y, w, h, K.plumSoft);
  T(s, [{ text: "写真", options: { fontSize: 22, bold: true, color: K.plum, breakLine: true } }, { text: label, options: { fontSize: 15, color: K.soft } }],
    { x, y, w, h, align: "center", valign: "middle" });
};
const SCRIPT = [];
const notes = (s, en) => { s.addNotes(en); SCRIPT.push(en); };

(async () => {
  let s;
  pres.addSection({ title: "はじめに" });
  // 1 表紙
  s = mk("はじめに");
  circ(s, 9.7, 1.0, 5.4, K.pinkL);
  T(s, "Global English", { x: M, y: 1.0, w: 6, h: 0.5, fontSize: 18, bold: true, color: K.coral, fontFace: "Arial" });
  T(s, [{ text: "フィジー", options: { color: K.coral } }, { text: "と" }, { text: "ベトナム", options: { color: K.coral } }, { text: "での", options: { breakLine: true } }, { text: "留学経験からの英語学習" }],
    { x: M, y: 1.7, w: 9.5, h: 2.6, fontSize: 48, bold: true, lineSpacingMultiple: 1.25, valign: "middle" });
  T(s, [{ text: "福井　心愛", options: { bold: true, fontSize: 22, breakLine: true } }, { text: "文教大学 国際学部 国際観光学科", options: { fontSize: 15, color: K.soft } }],
    { x: M, y: 5.3, w: 8, h: 1.1, valign: "top" });
  notes(s, "Hello everyone. My name is Kokoa Fukui. Today, I'd like to talk about my English learning through my study abroad experiences in Fiji and Vietnam.");

  // 2 自己紹介
  s = mk("はじめに");
  title(s, "自己紹介：3つの国で暮らしてきました");
  shapeImg(s, "rect", M, 2.885, W - 2 * M, 0.04, K.pink);
  const cs = [["2014〜2015年", "カンボジア", "小学生のとき，家族の都合で約1年。プノンペン日本人学校の一期生。"],
    ["2019〜2021年", "フィジー", "高校留学で約2年6か月。現地の高校に通い，インド系のホストファミリーと暮らした。"],
    ["2023年", "ベトナム", "大学2年のとき，協定校のFPT大学に約3か月。授業はすべて英語。"]];
  const cw = (W - 2 * M - 1.2) / 3;
  cs.forEach(([y_, c, d], i) => {
    const x = M + i * (cw + 0.6);
    T(s, y_, { x, y: 2.25, w: cw, h: 0.45, fontSize: 17, bold: true, color: K.coral });
    circ(s, x, 2.77, 0.26, K.coral);
    T(s, c, { x, y: 3.35, w: cw, h: 0.7, fontSize: 30, bold: true });
    T(s, d, { x, y: 4.15, w: cw - 0.1, h: 2.3, fontSize: 19, color: K.soft, lineSpacingMultiple: 1.4 });
  });
  notes(s, "First, let me introduce myself. I'm a student in the Department of International Tourism Management at Bunkyo University. I'm very curious, and I love trying new things. I have lived in three countries. When I was in elementary school, I lived in Cambodia for about one year because of my family. In high school, I studied in Fiji for about two and a half years. And in my second year of university, I studied at FPT University in Vietnam for about three months.");

  pres.addSection({ title: "フィジー" });
  // 3 なぜフィジー
  s = mk("フィジー");
  title(s, "なぜフィジーに行ったの？");
  [["きっかけ", "小学生のときのカンボジアでの生活で，日本とは違う国の暮らしや人に興味を持った。"],
   ["理由", "フィジーは「世界でいちばん幸せな国」と言われることがある。その「幸せ」とは何かを，自分の目で知りたかった。"]].forEach(([h, b], i) => {
    const y = 1.75 + i * 2.05;
    T(s, h, { x: M, y, w: 6.4, h: 0.5, fontSize: 20, bold: true, color: K.coral });
    T(s, b, { x: M, y: y + 0.55, w: 6.6, h: 1.45, fontSize: 21, lineSpacingMultiple: 1.35 });
  });
  photo(s, 7.9, 1.75, 4.6, 3.45, "フィジーの風景やホストファミリー");
  T(s, [{ text: "→ 高校生で，" }, { text: "約2年6か月", options: { bold: true, color: K.coral } }, { text: "のフィジー留学へ" }], { x: M, y: 5.75, w: W - 2 * M, h: 0.6, fontSize: 21, valign: "middle" });
  notes(s, "So, why did I go to Fiji? Living in Cambodia made me interested in countries and people that are different from Japan. Then I learned that Fiji is sometimes called \"the happiest country in the world.\" I wanted to find out with my own eyes what happiness means there. That's why I went to Fiji as a high school student, and I stayed there for about two and a half years.");

  // 4 英語が公用語
  s = mk("フィジー", "2A8BB3");
  shapeImg(s, "rect", 0, 6.75, W, 0.75, "F3DFAF");
  T(s, "フィジーは英語が公用語", { x: M, y: 0.6, w: W - 2 * M, h: 0.8, fontSize: 32, bold: true, color: K.cream, valign: "middle" });
  const lw = (W - 2 * M - 0.8) / 3;
  [["English", "英語", "学校の授業，役所，新聞など"], ["Fijian", "フィジー語", "フィジー系の人たちの言葉"], ["Fiji Hindi", "ヒンディー語", "インド系の人たちの言葉"]].forEach(([en, ja, d], i) => {
    const x = M + i * (lw + 0.4);
    T(s, en, { x, y: 1.9, w: lw, h: 0.75, fontSize: 32, bold: true, color: i === 0 ? "FFE08A" : K.cream, fontFace: "Arial" });
    T(s, ja, { x, y: 2.65, w: lw, h: 0.5, fontSize: 20, bold: true, color: K.cream });
    T(s, d, { x, y: 3.2, w: lw, h: 1.0, fontSize: 20, color: "EAF6FB" });
  });
  T(s, [{ text: "言葉の違う人どうしをつなぐのが英語。", options: { breakLine: true } }, { text: "だから，毎日の生活の中で英語を使い続けることになった。" }],
    { x: M, y: 4.6, w: W - 2 * M, h: 1.4, fontSize: 22, bold: true, color: K.cream, lineSpacingMultiple: 1.4 });
  notes(s, "Many people are surprised when I say I learned English in Fiji. But English is one of Fiji's official languages, together with Fijian and Fiji Hindi. Fijian people and Indo-Fijian people have different mother tongues, so English connects them. It is also the language of school, government and newspapers. So in Fiji, English was the language I used every single day.");

  // 5 フィジーの学校
  s = mk("フィジー");
  title(s, "フィジーの学校");
  T(s, "Jasper Williams High School（ラウトカ）", { x: M, y: 1.4, w: 7.2, h: 0.45, fontSize: 18, bold: true, color: K.coral, fontFace: "Arial" });
  const sch = [["毎朝，同じ時間にみんなで歌う", ""], ["先生はとても尊敬されていて，あまり笑わない", ""], ["クラスメイトはとにかく勉強熱心", ""],
    ["クラスメイトの誕生日をみんなでお祝いする", ""], ["学校でパイナップルを切って食べたことも", ""], ["フィジーで初めてTOEICを受けた", ""]];
  T(s, sch.map(([t], k) => ({ text: t, options: { bullet: { code: "25CF" }, breakLine: k < sch.length - 1 } })),
    { x: M, y: 2.0, w: 7.0, h: 4.0, fontSize: 21, paraSpaceAfter: 6, lineSpacingMultiple: 1.2 });
  photo(s, 8.0, 1.5, 4.5, 2.1, "学校・制服");
  photo(s, 8.0, 3.9, 4.5, 2.0, "クラスメイトと");
  T(s, "授業も友達との会話も，ぜんぶ英語。", { x: M, y: 6.1, w: W - 2 * M, h: 0.6, fontSize: 21, bold: true, color: K.coral, valign: "middle" });
  notes(s, "Let me tell you about my school in Fiji. I went to Jasper Williams High School, a local high school in Lautoka. Every morning, all the students sang together at the same time. Teachers were very respected, and they didn't smile much in class. My classmates studied really hard. But school was also fun. We celebrated our classmates' birthdays together, and once we even cut and ate pineapples at school. I also took the TOEIC test for the first time in Fiji. Classes and conversations with friends were all in English.");

  pres.addSection({ title: "ベトナム" });
  // 6 FPT大学
  s = mk("ベトナム");
  title(s, "ベトナム：FPT大学ってどんな大学？");
  T(s, "Trường Đại học FPT", { x: M, y: 1.65, w: 6.6, h: 0.6, fontSize: 26, bold: true, color: K.coral, fontFace: "Arial" });
  [["できた年", "2006年"], ["つくったのは", "ベトナムの大手IT企業 FPT"], ["キャンパス", "ハノイ，ホーチミン，ダナンなど"], ["私の留学", "2023年8月〜12月（ホーチミン）"]].forEach(([k, v], i) => {
    const y = 2.55 + i * 0.75;
    T(s, k, { x: M, y, w: 2.0, h: 0.55, fontSize: 19, bold: true, color: K.coral, valign: "middle" });
    T(s, v, { x: M + 2.1, y, w: 4.9, h: 0.55, fontSize: 20, valign: "middle" });
  });
  photo(s, 7.9, 1.65, 4.6, 3.45, "FPT大学のキャンパス");
  T(s, "大学の協定校派遣留学として，約3か月通った。", { x: M, y: 5.75, w: W - 2 * M, h: 0.6, fontSize: 20, valign: "middle" });
  notes(s, "Next, Vietnam. In 2023, I studied at FPT University in Ho Chi Minh City as an exchange student from my university. FPT University is a private university. It was founded in 2006 by FPT, a big IT company in Vietnam, and it has campuses in several cities, such as Hanoi, Ho Chi Minh City and Da Nang. I studied there from the end of August to December.");

  // 7 FPTの授業
  s = mk("ベトナム");
  title(s, "FPT大学の授業");
  cols3(s, [
    { h: "授業はすべて英語", b: "ITの授業（computer science）と，マーケティングの授業を受けた" },
    { h: "毎週プレゼンとクイズ", b: "グループで英語のプレゼン。スライドはCanvaで英語で作った" },
    { h: "世界中の仲間と", b: "フランス，ベルギー，ドイツ，台湾の留学生。ベトナム人のバディーもいた" }], 1.75);
  photo(s, M, 4.75, 5.5, 1.85, "授業・プレゼンの様子");
  photo(s, M + 5.9, 4.75, W - 2 * M - 5.9, 1.85, "留学生の仲間と");
  notes(s, "At FPT, all my classes were in English. I took IT classes, computer science, and marketing classes. Every week, we had a group presentation and a quiz, and I made my slides in English with Canva. My classmates were exchange students from France, Belgium, Germany and Taiwan, and I also had a Vietnamese buddy who helped me.");

  // 8 FPTでの英語の学び方
  s = mk("ベトナム");
  title(s, "FPT大学で，どうやって英語を学んだ？");
  const hw = (W - 2 * M - 0.6) / 2;
  block(s, M, 1.7, hw, 3.7, K.pinkL);
  block(s, M + hw + 0.6, 1.7, hw, 3.7, K.mintL);
  T(s, "最初は大変だった", { x: M + 0.4, y: 1.9, w: hw - 0.8, h: 0.5, fontSize: 21, bold: true, color: K.coral });
  T(s, ["留学生の英語がネイティブ並み", "フランス人の英語が聞き取れない", "グループでの役割がわからない"].map((t, k, a) => ({ text: t, options: { bullet: true, breakLine: k < a.length - 1 } })),
    { x: M + 0.4, y: 2.55, w: hw - 0.7, h: 2.8, fontSize: 20, paraSpaceAfter: 14, lineSpacingMultiple: 1.15 });
  T(s, "だから，こうした", { x: M + hw + 1.0, y: 1.9, w: hw - 0.8, h: 0.5, fontSize: 21, bold: true, color: "2E7D5B" });
  T(s, ["わからないことは，自分から聞く", "授業のあとは毎回，友達とランチ", "毎週のプレゼンでたくさん話す"].map((t, k, a) => ({ text: t, options: { bullet: true, breakLine: k < a.length - 1 } })),
    { x: M + hw + 1.0, y: 2.55, w: hw - 0.7, h: 2.8, fontSize: 20, paraSpaceAfter: 14, lineSpacingMultiple: 1.15 });
  T(s, [{ text: "→ 先生から「積極的な参加」をほめられ，" }, { text: "「英語を話すのが楽しい！」", options: { bold: true, color: K.coral } }, { text: "と思えるように。" }],
    { x: M, y: 5.7, w: W - 2 * M, h: 0.7, fontSize: 20, valign: "middle" });
  notes(s, "But at first, it was hard. The other exchange students spoke English almost like native speakers, and I couldn't understand the French students' accent. In group presentations, I didn't even know what my role was. So I decided one thing: if I don't understand, I ask. I asked my group what I should do, and after class, I always had lunch with my friends from Taiwan, France and Vietnam. Every week's presentation also gave me more chances to speak. Little by little, I got used to it. Near the end, my teacher sent me a message praising my active participation in class, and I realized that speaking English had become fun.");

  // 9 写真
  s = mk("ベトナム");
  title(s, "写真で見る，2つの国");
  const pw2 = (W - 2 * M - 0.9) / 4;
  ["フィジーの学校", "フィジーの友達", "FPT大学", "ベトナムの友達"].forEach((c, i) => {
    photo(s, M + i * (pw2 + 0.3), 1.8, pw2, pw2 * 1.25, c);
  });
  notes(s, "Here are some photos from Fiji and Vietnam.");

  pres.addSection({ title: "まとめ" });
  // 10 一つの事実
  s = mk("まとめ", K.peach);
  T(s, "私が英語を身につけた，たった一つの事実", { x: M, y: 1.0, w: W - 2 * M, h: 0.6, fontSize: 22, bold: true, color: K.soft });
  T(s, "英語を「勉強」したのではなく，\n英語で「生活」していた。", { x: M, y: 1.9, w: W - 2 * M, h: 2.4, fontSize: 46, bold: true, lineSpacingMultiple: 1.3, valign: "middle" });
  T(s, "フィジーでは学校と毎日の暮らしで，ベトナムでは授業と友達との時間で。\n使う場所にいたからこそ，英語が「伝えるための道具」になった。", { x: M, y: 4.7, w: W - 2 * M, h: 1.4, fontSize: 20, lineSpacingMultiple: 1.5 });
  notes(s, "So, how did I learn English? Here is one fact: I didn't just study English. I lived in English. In Fiji, I used it at school and in my daily life. In Vietnam, I used it in class and with my friends. Because I was in a place where I had to use it, English became a tool to communicate, and the more I used it, the more fun it became. Thank you for listening.");

  await pres.writeFile({ fileName: out });
  require("fs").writeFileSync(out.replace(/\.pptx$/, "_script.txt"), SCRIPT.map((t, i) => `Slide ${i + 1}\n${t}\n`).join("\n"));
  console.log("wrote", out);
})();
