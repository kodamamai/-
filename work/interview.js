// インタビューの質問票を作る： node work/interview.js <出力.docx>
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat, BorderStyle } = require('docx');

const F = { ascii: '游明朝', eastAsia: '游明朝', hAnsi: '游明朝', cs: '游明朝' };
const t = (text, o = {}) => new TextRun({ text, ...o });
const title = (s) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [t(s, { size: 32, bold: true })] });
const h = (s) => new Paragraph({ spacing: { before: 280, after: 120 }, keepNext: true,
  border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '999999', space: 2 } }, children: [t(s, { size: 24, bold: true })] });
const p = (s) => new Paragraph({ spacing: { after: 100, line: 320 }, children: [t(s)] });
const note = (s) => new Paragraph({ indent: { left: 420 }, spacing: { after: 100, line: 300 }, children: [t('→ ' + s, { size: 19, color: '595959' })] });
let qn = 0;
const q = (s) => { qn += 1; return new Paragraph({ spacing: { before: 120, after: 60, line: 320 }, children: [t(`Q${qn}．`, { bold: true }), t(s, { bold: true })] }); };
const b = (s) => new Paragraph({ numbering: { reference: 'dot', level: 0 }, spacing: { after: 40, line: 300 }, children: [t(s)] });

const kids = [
  title('卒業論文　インタビュー質問票'),
  p('研究テーマ：異文化適応から異文化享受へ：フィジーとベトナムでの留学経験を通じた意識の変容'),
  p('所要時間：30分程度　／　協力者：　　　　（イニシャル）　／　実施日：　　年　　月　　日'),

  h('はじめに（インタビューの前に伝えること）'),
  b('留学中に戸惑ったことが、どのように「楽しい」に変わっていったのかを知るための卒業論文の調査であること。'),
  b('論文では名前を出さず、イニシャルで書くこと。個人が特定される内容は書かないこと。'),
  b('メモ（または録音）をとってよいか。録音は論文を書くためだけに使い、終わったら消すこと。'),
  b('答えたくない質問には答えなくてよく、途中でやめても問題ないこと。'),

  h('基本情報'),
  q('どこに、いつからいつまで、どのような形で留学しましたか。'),
  note('国・都市、期間（年月）、当時の年齢や学年、留学の形（交換・派遣・語学留学など）、住まい（ホームステイ・寮・一人暮らし）'),

  h('1．到着直後とカルチャーショック（研究課題1）'),
  q('到着したばかりの頃は、どんな気持ちでしたか。'),
  q('留学中に一番戸惑ったこと、ショックだったことは何ですか。それはいつ頃でしたか。'),
  note('そのとき、どう感じて、どう行動しましたか（例：部屋にこもった、日本人とばかり話した、すぐ聞いた など）'),

  h('2．気づきと気持ちの変化（研究課題2）'),
  q('気持ちや考え方が大きく変わったきっかけ（ターニングポイント）はありましたか。'),
  note('いつ頃、何があって、どう変わりましたか'),
  q('「日本と違うのも悪くない」「面白い」と思えるようになった出来事はありますか。'),

  h('3．行動と工夫（研究課題3）'),
  q('留学中に「初めてやったこと」で、特に印象に残っていることは何ですか。'),
  note('やってみる前と後で、気持ちはどう変わりましたか'),
  q('自分から挑戦するために、工夫していたことはありますか。'),
  note('例：日記やリストに記録する、目標を決める、わからないことはすぐ聞く など'),
  q('挑戦するときに、背中を押してくれた人はいましたか。'),

  h('4．受け入れられなかったこと（研究課題4）'),
  q('最後まで受け入れられなかったこと、慣れなかったことはありますか。'),
  note('それとはどう向き合いましたか（例：距離を取った、気にしないようにした、人に相談した など）'),

  h('5．「慣れる」と「楽しむ」の違い（異文化適応と異文化享受）'),
  q('「生活に慣れた（困らなくなった）」と感じた時期と、「楽しい」と感じた時期は同じでしたか。違いましたか。'),
  q('留学を振り返って、後悔していることはありますか。もう一度行くなら、何を変えたいですか。'),
  q('留学の経験は、今の生活や、人との関わり方に生きていると思いますか。'),

  h('おわりに'),
  b('最後に、言い足りないことがないか聞く。'),
  b('お礼を伝える。書いた内容を確認したい場合は、論文に使う部分を見せることを伝える。'),

  h('メモのポイント'),
  b('答えはできるだけ本人の言葉のまま書く（論文で「 」に入れて引用できるように）。'),
  b('出来事には「いつ頃」を必ず聞いておく（Uカーブの段階に当てはめるため）。'),
  b('時間が足りないときは、Q3・Q4・Q6・Q9・Q10を優先する。'),
];

const doc = new Document({
  styles: { default: { document: { run: { font: F, size: 21 } } } },
  numbering: { config: [{ reference: 'dot', levels: [{ level: 0, format: LevelFormat.BULLET, text: '・', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 420, hanging: 280 } } } }] }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, children: kids }],
});
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(process.argv[2], buf); console.log('written'); });
