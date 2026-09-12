// Zen portfolio builder — one content source, two languages, two outputs.
// Run:  node build.mjs
//   → v2/index.html (English site) + v2/ja/index.html (日本語 site)
//   → deck/en.html + deck/ja.html (A4 print layouts — make-pdf.ps1 turns them into PDFs in v2/)
// Edit the text below, then re-run. Images live in v2/assets/.
// Keep copy short: every section should make sense from its heading + image alone.
import { mkdirSync, writeFileSync } from 'node:fs';

const SITE = new URL('./v2/', import.meta.url);
const DECK = new URL('./deck/', import.meta.url);

// TODO: your real email — feeds the contact buttons, the copy button and the PDF.
const EMAIL = 'jevgenijs.sokolovs0@gmail.com';
// TODO: your live site address once it's published (shown in the PDF). Leave '' to hide.
const SITE_URL = 'https://flafstar.github.io/portfolio/';
const VIVIVIT = 'https://www.vivivit.com/sokorobuefugeni';
const STEAM = 'https://store.steampowered.com/app/4986250/MOCHIKA_AND_THE_SEVEN_PASTRY_SINS/';

/* ================================================================ MOCHIKA */

const heroSlides = [
  { img: 'm-battle.jpg', en: 'Battle', ja: 'バトル' },
  { img: 'm-menu.jpg', en: 'Main menu', ja: 'メインメニュー' },
  { img: 'm-card.jpg', en: 'Card dex', ja: 'カード図鑑' },
  { img: 'm-title.jpg', en: 'Title', ja: 'タイトル' },
];

// Key screens with numbered callouts. Pin x/y are pixels on the 816 × 624 canvas —
// place them at an element's corner so they never cover what they explain.
const annotated = [
  { img: 'm-battle.jpg', title: { en: 'Battle', ja: 'バトル' },
    lead: { en: 'Where players spend the most time — it has to read in one glance.', ja: 'プレイヤーが最も長く見る画面。ひと目で読めることが最優先。' },
    pins: [
      { x: 200, y: 250, en: 'Same command column as the main menu — one control scheme for the whole game.', ja: 'メインメニューと同じコマンド列。ゲーム全体で操作をひとつに。' },
      { x: 314, y: 366, en: 'Status effects: an icon at a glance, details only in a tooltip.', ja: '状態異常はアイコンでひと目で。詳細はツールチップだけに。' },
      { x: 532, y: 526, en: 'Transform stays locked until charged — then it’s the biggest number on screen.', ja: '変身はチャージまでロック。解放後は画面で一番大きな数字に。' },
    ] },
  { img: 'm-card.jpg', title: { en: 'Card dex', ja: 'カード図鑑' },
    lead: { en: 'The card art is the game’s best asset, so this screen shows it off.', ja: 'カードイラストはこのゲーム最大の魅力。それを見せるための画面。' },
    pins: [
      { x: 32, y: 82, en: 'Collected cards show art, the rest a card back — progress at a glance.', ja: '入手済みはイラスト、未入手は裏面。収集状況がひと目で。' },
      { x: 566, y: 72, en: 'The art is the reward, so the preview gets the most space.', ja: 'イラストこそが報酬。プレビューに最大の面積を。' },
      { x: 542, y: 374, en: 'Effect in bold, lore in mincho with quotes — rules and story never mix.', ja: '効果は太字、フレーバーは明朝＋引用符。ルールと物語を混ぜない。' },
    ] },
  { img: 'm-equip.jpg', title: { en: 'Equipment', ja: '装備' },
    lead: { en: 'Answers one question: is this better than what I have?', ja: '「今の装備より良いか？」に答えるための画面。' },
    pins: [
      { x: 18, y: 108, en: 'The selected slot uses the same glow as the command buttons.', ja: '選択中のスロットは、コマンドボタンと同じ光の表現。' },
      { x: 150, y: 376, en: 'Card slots: art = equipped, ✦ = empty, padlock = locked.', ja: 'カード枠：イラスト＝装備中、✦＝空き、鍵＝未解放。' },
      { x: 428, y: 378, en: 'Only the two stats gear changes, with before → after arrows.', ja: '装備で変わる2つの数値だけを、変更前 → 後の矢印で。' },
    ] },
];

const battleStory = {
  title: { en: 'Battle — wireframe to shipped', ja: 'バトル — ワイヤーフレームから実装まで' },
  steps: [
    { img: 'p-battle-wa.jpg', cap: { en: 'Wireframe A — cinematic split', ja: 'ワイヤーA — シネマティック' } },
    { img: 'p-battle-wb.jpg', cap: { en: 'Wireframe B — menu family', ja: 'ワイヤーB — メニュー型' } },
    { img: 'p-battle-v1.jpg', cap: { en: 'v1 — with emote icon', ja: 'v1 — 表情アイコンあり' } },
    { img: 'm-battle.jpg', cap: { en: 'Shipped', ja: '実装版' } },
  ],
  note: { en: 'Two wireframes first. The battle plugin puts commands on the left, so I chose B and matched the main menu to it. The emote icon in v1 read too comical for the tone and was cut.',
          ja: '最初に2つのワイヤーフレームを検討。戦闘プラグインがコマンドを左に置くためB案を採用し、メインメニューも合わせました。v1の表情アイコンはトーンに対してコミカルすぎたため削除。' },
  quote: { text: '「めっちゃいいですね！反映します！」', en: '“Looks great — implementing it!”', cite: { en: 'The developer, on the final battle screen', ja: '開発者（バトル画面の最終版に対して）' } },
};

// Drag-to-compare pairs.
const compares = [
  { before: 'p-menu-1.jpg', after: 'm-menu.jpg',
    title: { en: 'Menu — gold rough → ice-blue final', ja: 'メニュー — ゴールドのラフ → 氷の青の完成版' },
    note: { en: 'The developer asked for a more 幻想的 (mystical) mood, so the palette went ice-blue — and the empty centre got a real status sheet.', ja: '「もっと幻想的に」を受けて配色を氷の青へ。空いていた中央にはステータスシートを配置。' } },
  { before: 'p-cut-1.jpg', after: 'c-skill.jpg',
    title: { en: 'Skill cut-in — named → reusable', ja: 'スキルカットイン — 技名入り → 共通フレーム' },
    note: { en: 'Dropping the move name turned a one-off into one frame that works for every character’s special.', ja: '技名を外して、全キャラクターの必殺技で使える共通フレームに。' } },
];

const gallery = [
  ['m-title.jpg', 'Title', 'タイトル'], ['m-field.jpg', 'Field HUD', 'フィールドHUD'], ['m-menu.jpg', 'Main menu', 'メインメニュー'], ['m-battle.jpg', 'Battle', 'バトル'],
  ['m-battle-skill.jpg', 'Battle — transformed, skills', 'バトル（変身後・スキル）'], ['m-battle-form.jpg', 'Battle — transformed', 'バトル（変身後）'], ['m-skills.jpg', 'Skills', 'スキル'], ['m-equip.jpg', 'Equipment', '装備'],
  ['m-card.jpg', 'Card dex', 'カード図鑑'], ['m-shop.jpg', 'Shop', 'ショップ'], ['m-map.jpg', 'World map', 'ワールドマップ'],
  ['m-map-go.jpg', 'Map — travel confirm', 'マップ（移動確認）'], ['m-dialog.jpg', 'Dialogue', '会話'], ['m-options.jpg', 'Options', 'オプション'], ['m-save.jpg', 'Save', 'セーブ'],
  ['m-gameover.jpg', 'Game over', 'ゲームオーバー'], ['c-skill.jpg', 'Skill cut-in', 'スキルカットイン'], ['c-envy.jpg', 'Boss cut-in — Envy', 'ボスカットイン「嫉妬」'], ['c-wrath.jpg', 'Boss cut-in — Wrath', 'ボスカットイン「憤怒」'],
];

/* ================================================================ COMMERCIAL */

const giraffeArt = [
  { id: 'g-moon', title: { en: 'Moon & sakura — Valentine’s', ja: '月と桜（バレンタイン）' } },
  { id: 'g-sakura', title: { en: 'Sakura — final design', ja: '桜（採用デザイン）' } },
  { id: 'g-anniv', title: { en: '1st anniversary', ja: '1周年記念' } },
  { id: 'g-hydrangea', title: { en: 'Hydrangea', ja: '紫陽花' } },
];

// sel: shown in "Selected work" (keep it at 6 — the grid is 3 columns); everything else lives in the archive.
// formats: other deliverables of the same job — small thumbs under the card, browsable together in the lightbox.
// deck: also shown on the PDF's selected-work page (its grid is 4 columns, so it needs one extra).
// flat: artwork on a plain background — no drop shadow on the mat.
// Retired 2026-09-11 (assets kept): cw-loan, cw-gym, cw-ladies, cw-jager, cw-white, rb-maruki, cw-macana, cw-xmas, cw-viva, cw-halloween;
// removed by Zen: cw-panasonic, rb-bagus, rb-bambi, rb-climax, cw-cocabomb.
const works = [
  { id: 'cw-autumn', sel: true, cat: 'poster', title: { en: 'Autumn sweets buffet', ja: '秋のスイーツビュッフェ' }, meta: { en: 'Campaign · A0 poster, signage, social · 2026', ja: 'キャンペーン · A0ポスター・サイネージ・SNS · 2026' },
    formats: [
      { id: 'cw-autumn-sns', label: { en: 'Social 4:5', ja: 'SNS（4:5）' } },
      { id: 'cw-autumn-tate', label: { en: 'Vertical signage', ja: '縦型サイネージ' } },
      { id: 'cw-autumn-mon', label: { en: 'Wide monitor', ja: 'ワイドモニター' } },
    ] },
  { id: 'cw-pxrge', sel: true, cat: 'digital', title: { en: 'PXRGE TRXXXPER × FUJI TRILL', ja: 'PXRGE TRXXXPER × FUJI TRILL' }, meta: { en: 'Club event · social, signage · 2026', ja: 'クラブイベント · SNS・サイネージ · 2026' },
    formats: [
      { id: 'cw-pxrge-tate', label: { en: 'Vertical signage', ja: '縦型サイネージ' } },
      { id: 'cw-pxrge-yoko', label: { en: 'Landscape screen', ja: '横型スクリーン' } },
    ] },
  { id: 'cw-bill', sel: true, cat: 'web', land: true, title: { en: 'Cash-cannon banknotes', ja: 'キャッシュキャノン紙幣' }, meta: { en: 'Print novelty · G2 Osaka · 2026', ja: 'ノベルティ印刷物 · G2 OSAKA · 2026' },
    formats: [{ id: 'cw-bill-back', label: { en: 'Back', ja: '裏面' } }] },
  { id: 'rb-alpha', sel: true, cat: 'poster', title: { en: 'Red Bull Winter Edition', ja: 'Red Bull ウィンターエディション' }, meta: { en: 'A1 poster · 2025', ja: 'A1ポスター · 2025' } },
  { id: 'cw-whisky', sel: true, cat: 'menu', title: { en: 'Japanese whisky menu', ja: 'ジャパニーズウイスキー メニュー' }, meta: { en: 'Menu · 2025', ja: 'メニュー · 2025' } },
  { id: 'cw-fruit', sel: true, cat: 'poster', title: { en: 'Premium fruit soft-serve', ja: 'プレミアム果実ソフト' }, meta: { en: 'A1 poster · 2025', ja: 'A1ポスター · 2025' } },

  { id: 'cw-coolish', deck: true, cat: 'menu', title: { en: 'Coolish Frozen sours', ja: 'クーリッシュ フローズンサワー' }, meta: { en: 'Menu · 2026', ja: 'メニュー · 2026' } },
  { id: 'cw-mascot', cat: 'web', flat: true, title: { en: 'Black Bambi mascot', ja: 'BLACK BAMBI キャラクター' }, meta: { en: 'Character design · 2026', ja: 'キャラクターデザイン · 2026' } },
  { id: 'cw-sudachi', cat: 'menu', title: { en: 'Red Bull Frozen Sudachi', ja: 'レッドブル フローズンすだち' }, meta: { en: 'A4 menu + signage · 2026', ja: 'A4メニュー＋サイネージ · 2026' },
    formats: [{ id: 'cw-sudachi-sign', label: { en: 'Signage 16:9', ja: 'サイネージ（16:9）' } }] },
  { id: 'cw-recruit', cat: 'digital', title: { en: 'Staff recruitment', ja: 'スタッフ募集' }, meta: { en: 'Social · G2 Osaka · 2026', ja: 'SNS · G2 OSAKA · 2026' } },
  { id: 'cw-tsukimi', cat: 'digital', land: true, title: { en: 'Moon-viewing shot', ja: 'お月見ショット' }, meta: { en: 'Banner · 2026', ja: 'バナー · 2026' } },
  { id: 'cw-sango', cat: 'digital', title: { en: 'JP Night app notice', ja: 'JPNight 掲示板告知' }, meta: { en: 'Social · 2026', ja: 'SNS · 2026' } },
  { id: 'cw-kakigori', cat: 'poster', title: { en: 'Summer shaved ice', ja: 'かき氷' }, meta: { en: 'Poster · 2025', ja: 'ポスター · 2025' } },
  { id: 'cw-seijin', cat: 'poster', title: { en: 'Coming-of-Age campaign', ja: '新成人キャンペーン' }, meta: { en: 'Campaign · 2026', ja: 'キャンペーン · 2026' } },
  { id: 'cw-ferris', cat: 'menu', title: { en: 'Shot Ferris wheel', ja: 'ショット観覧車' }, meta: { en: 'Menu · 2026', ja: 'メニュー · 2026' } },
  { id: 'cw-peach', cat: 'digital', land: true, title: { en: 'Horoyoi peach tower', ja: 'ほろよい ももタワー' }, meta: { en: 'Signage · 2025', ja: 'サイネージ · 2025' } },
  { id: 'cw-syringe', cat: 'poster', title: { en: 'Syringe drink', ja: '注射器ドリンク' }, meta: { en: 'POP · 2026', ja: 'POP · 2026' } },
  { id: 'cw-vip', cat: 'menu', title: { en: 'VIP set menu', ja: 'VIPセットメニュー' }, meta: { en: 'iPad menu · 2026', ja: 'iPadメニュー · 2026' } },
  { id: 'rb-pride', cat: 'poster', title: { en: 'Pride special', ja: 'プライド限定企画' }, meta: { en: 'POP · 2026', ja: 'POP · 2026' } },
  { id: 'cw-cats', cat: 'poster', title: { en: 'Red Bull free-flow night', ja: 'レッドブル飲み放題' }, meta: { en: 'A4 POP · 2025', ja: 'A4 POP · 2025' } },
  { id: 'cw-giga', cat: 'digital', land: true, title: { en: 'Giga G2 double drink', ja: 'ギガG2倍ドリンク' }, meta: { en: 'Signage · 2025', ja: 'サイネージ · 2025' } },
  { id: 'cw-sukiyaki', cat: 'menu', title: { en: 'Sukiyaki — multilingual', ja: 'すき焼き（多言語）' }, meta: { en: 'Menu · 2025', ja: 'メニュー · 2025' } },
  { id: 'cw-katsuo', cat: 'menu', title: { en: 'Seared bonito — multilingual', ja: 'かつおのたたき（多言語）' }, meta: { en: 'Menu · 2026', ja: 'メニュー · 2026' } },
  { id: 'cw-shabu', cat: 'menu', title: { en: 'Oyster & shrimp shabu-shabu', ja: '牡蠣エビしゃぶ' }, meta: { en: 'Menu · 2025', ja: 'メニュー · 2025' } },
  { id: 'cw-towel', cat: 'web', land: true, title: { en: 'Character towel', ja: 'キャラクタータオル' }, meta: { en: 'Merch · 2026', ja: 'グッズ · 2026' } },
];

const filters = [
  { key: 'all', label: { en: 'All', ja: 'すべて' } },
  { key: 'poster', label: { en: 'Posters & POP', ja: 'ポスター・POP' } },
  { key: 'menu', label: { en: 'Menus', ja: 'メニュー' } },
  { key: 'digital', label: { en: 'Digital & signage', ja: 'デジタル・サイネージ' } },
  { key: 'web', label: { en: 'Web, print & merch', ja: 'Web・印刷物・グッズ' } },
];

/* ================================================================ ABOUT */

const facts = [
  { k: { en: 'Based in', ja: '拠点' }, v: { en: 'Osaka, Japan', ja: '大阪' } },
  { k: { en: 'Languages', ja: '言語' }, v: { en: 'Russian & Latvian (native) · English (advanced) · Japanese (intermediate)', ja: 'ロシア語・ラトビア語（ネイティブ）／英語（上級）／日本語（中級）' } },
  { k: { en: 'Tools', ja: 'ツール' }, v: { en: 'Photoshop · Illustrator · Figma · After Effects · XD — Blender, ZBrush (basics)', ja: 'Photoshop・Illustrator・Figma・After Effects・XD／Blender・ZBrush（基礎）' } },
  { k: { en: 'Certified', ja: '資格' }, v: { en: 'Web Creator Certification (HTML5), Standard — 2023', ja: 'Webクリエイター能力認定試験（HTML5）スタンダード（2023年）' } },
  // Kept last: the PDF reads facts[1] (Languages) by index.
  { k: { en: 'Work status', ja: '在留資格' }, v: { en: 'Japanese work visa (Engineer / Specialist in Humanities / International Services) — no sponsorship needed for design roles', ja: '技術・人文知識・国際業務（デザイン職は新たなビザ手続き不要）' } },
];

const timeline = [
  { when: '2025 —', what: { en: 'Graphic Designer / Ad Planner', ja: 'グラフィックデザイナー／広告プランナー' }, org: { en: 'ENJOY CREATIVE Inc. · Osaka', ja: '株式会社ENJOY CREATIVE・大阪' },
    note: { en: 'Design and direction of social ads for Facebook, TikTok and Instagram.', ja: 'Facebook・TikTok・Instagram広告のデザイン・制作・ディレクション。' } },
  { when: '2026', what: { en: 'Game UI Designer', ja: 'ゲームUIデザイナー' }, org: { en: 'Mochika & the Seven Pastry Sins · RPG', ja: '『モチカと七つの菓罪』・RPG' },
    note: { en: 'Full in-game UI, cut-ins, English logo and Steam store assets.', ja: '全画面のゲームUI、カットイン、英語ロゴ、Steamストア素材。' } },
  { when: '2023 — 2025', what: { en: 'Media Design, Graphic Design course', ja: 'メディアデザイン学科 グラフィックデザインコース' }, org: { en: 'Osaka Information & Computer College', ja: '大阪情報コンピュータ専門学校' },
    note: { en: 'Web, graphic and character design, illustration. Studied in Japan on a MEXT (Japanese government) scholarship.', ja: 'Web・グラフィック・キャラクターデザイン、イラストを専攻。文部科学省（MEXT）奨学金で来日。' } },
  { when: '2020 — 2023', what: { en: 'Freelance Designer', ja: 'フリーランスデザイナー' }, org: { en: 'Fiverr · international clients', ja: 'Fiverr・海外クライアント' },
    note: { en: '20+ projects: logos, illustration, UI and web design — including a logo commission from an animation studio.', ja: 'ロゴ、イラスト、UI・Webデザインなど20件以上。アニメーション会社からのロゴ制作依頼も。' } },
  { when: '2019 — 2022', what: { en: 'BA, Asian Studies', ja: 'アジア研究 学士' }, org: { en: 'University of Latvia', ja: 'ラトビア大学' }, note: null },
];

/* ================================================================ UI TEXT */

const T = {
  title: { en: 'Zen (Jevgenijs Sokolovs) — Game UI Designer, Osaka', ja: 'Zen（ソコロブ・エフゲニー）｜ゲームUIデザイナー・大阪' },
  desc: { en: 'Game UI designer in Osaka. Case study: the full in-game UI for the RPG Mochika & the Seven Pastry Sins — annotated screens, process and system — plus five years of commercial design.',
          ja: '大阪のゲームUIデザイナー。RPG『モチカと七つの菓罪』の全画面UIのケーススタディ（解説付き画面・制作過程・デザインシステム）と、5年以上の商業デザイン作品。' },
  nav: { en: ['Mochika', 'Process', 'Graphic Design', 'About', 'Contact'], ja: ['モチカ', '制作過程', '商業デザイン', 'プロフィール', 'お問い合わせ'] },
  rail: { en: ['Mochika', 'Commercial', 'About'], ja: ['モチカ', '商業デザイン', 'プロフィール'] },
  skip: { en: 'Skip to work', ja: '作品へスキップ' },
  heroEyebrow: { en: 'Jevgenijs Sokolovs (Zen) · Game UI Designer · Osaka', ja: 'ソコロブ・エフゲニー（Zen）· ゲームUIデザイナー · 大阪' },
  h1: { en: 'Interfaces that belong<br> <em>inside</em> the game.', ja: 'ゲームの世界に<br><em>溶け込む</em>UIを。' },
  lead: { en: 'I designed every screen of the Steam RPG <strong>Mochika &amp; the Seven Pastry Sins</strong> — backed by five years of client design.',
          ja: 'Steamで体験版配信中のRPG<strong>『モチカと七つの菓罪』</strong>の全画面UIを担当。商業デザインの実務経験5年以上。' },
  ctaCase: { en: 'See the case study', ja: 'ケーススタディを見る' },
  ctaContact: { en: 'Get in touch', ja: 'お問い合わせ' },
  ctaPdf: { en: 'PDF portfolio', ja: 'PDFポートフォリオ' },
  stats: { en: [['Steam', 'UI live in the free demo'], ['16', 'screens, one system'], ['5+', 'years of client design']],
           ja: [['Steam', '体験版で配信中'], ['16', '画面・ひとつのシステム'], ['5+', '年の実務経験']] },
  nowShowing: { en: 'Now showing', ja: 'Now showing' },
  status: { en: 'Open to game UI roles · Osaka / Kansai / remote · Japanese work visa held', ja: 'ゲームUIデザイナー職を希望（大阪・関西／リモート可）・就労ビザ保有' },

  caseEyebrow: { en: 'Case study · Game UI', ja: 'ケーススタディ · ゲームUI' },
  caseTitle: { en: 'Mochika &amp; the Seven Pastry Sins', ja: 'モチカと七つの菓罪' },
  caseSub: { en: 'モチカと七つの菓罪', ja: 'Mochika &amp; the Seven Pastry Sins' },
  brief: {
    en: [['The game', 'Dark-fantasy RPG made in RPG Maker MZ — <strong>cute surface, heavy themes.</strong>'],
         ['My role', '<strong>Sole UI designer</strong> — every screen, cut-ins, English logo and Steam store layouts. Built into the game by the developer. Character art and some icons are AI-generated, as the developer intended.'],
         ['Constraints', 'Fixed <strong>816 × 624</strong> canvas, battle layout fixed by the engine plugin.'],
         ['Outcome', `<a href="${STEAM}" target="_blank" rel="noopener"><strong>Live in the free Steam demo</strong> ↗</a> · 2026. Built Jun – Sep 2026 in Photoshop, Illustrator &amp; Figma, alongside a full-time design job.`]],
    ja: [['作品', 'RPGツクールMZ製のダークファンタジーRPG。<strong>かわいい見た目に、重いテーマ。</strong>'],
         ['担当', '<strong>UIデザインを一人で担当</strong>——全画面・カットイン・英語ロゴ・Steam素材のレイアウト。開発者がゲームに実装。キャラクターイラストと一部のアイコンは、開発者の方針によりAI生成。'],
         ['制約', '<strong>816 × 624</strong>固定、戦闘レイアウトはプラグイン仕様に依存。'],
         ['結果', `<a href="${STEAM}" target="_blank" rel="noopener"><strong>Steam無料体験版に実装済み</strong> ↗</a> · 2026。2026年6〜9月、Photoshop・Illustrator・Figmaで制作（本業と並行）。`]] },
  annoH: { en: 'Key screens, annotated', ja: '主要画面の解説' }, annoP: { en: 'Hover to magnify · numbers explain', ja: 'カーソルで拡大 · 番号で解説' },
  screenWord: { en: 'Screen', ja: 'Screen' },
  processH: { en: 'Process', ja: '制作過程' }, processP: { en: 'How the screens got there', ja: '完成までの道のり' },
  quoteLabel: { en: 'Developer feedback', ja: '開発者の反応' },
  iterH: { en: 'Before / after', ja: 'Before / After' }, iterP: { en: 'Drag to compare', ja: 'ドラッグで比較' },
  beforeTag: { en: 'Before', ja: '変更前' }, afterTag: { en: 'After', ja: '変更後' },
  systemH: { en: 'The system', ja: 'デザインシステム' }, systemP: { en: 'Why it looks like this', ja: 'なぜこのデザインなのか' },
  dec: {
    en: [['Gold → ice-blue', 'Rebuilt around the icy blue of the key art when the developer asked for a more 幻想的 (mystical) mood. Gold stays only where it means something.'],
         ['Four fonts, four jobs', 'One typeface per job, so a label never looks like a sentence.'],
         ['One system, every screen', 'Same frame, ✦ cursor, buttons and key hints on every screen — players learn it once.']],
    ja: [['ゴールドから、氷の青へ', '開発者の「もっと幻想的に」を受け、キービジュアルの氷の青で再構築。金は意味のある場所だけに。'],
         ['4つの書体、4つの役割', '役割ごとに書体をひとつ。ラベルが文章に見えることはありません。'],
         ['ひとつのシステムで、全画面を', '全画面で同じフレーム・✦カーソル・ボタン・操作ガイド。操作は一度覚えれば済みます。']] },
  specRoles: { en: ['Names', 'Sentences', 'HUD labels', 'Numbers'], ja: ['名前・見出し', '文章・会話', 'HUDラベル', '数値'] },
  chips: { en: ['Frame', '✦ Cursor', 'Button states', 'Gauges', 'Key hints'], ja: ['フレーム', '✦カーソル', 'ボタン状態', 'ゲージ', '操作ガイド'] },
  galleryH: { en: 'Every screen', ja: '全画面' }, galleryP: { en: 'Click to browse', ja: 'クリックで閲覧' },
  storeH: { en: 'Steam store art', ja: 'Steamストア素材' }, storeP: { en: 'Layout · logo · composition', ja: 'レイアウト・ロゴ・構図' },
  store: { en: { main: 'Main capsule', key: 'Key visual — social', logo: 'English logo' },
           ja: { main: 'メインカプセル', key: 'キービジュアル（SNS）', logo: '英語ロゴ' } },
  storeNote: { en: 'Delivered as a full Japanese + English set: main, vertical, library, header and small capsules.',
               ja: '日英2言語でフルセット制作：メイン・縦型・ライブラリ・ヘッダー・スモールの各カプセル。' },
  nextH: { en: 'What I’d improve next', ja: '次に改善したいこと' },
  nextP: { en: 'I playtested the demo as a player: new players got lost, and battle info read unclear. I proposed a skill-description box and clearer field objectives to the developer.',
           ja: '体験版をプレイヤーとして検証し、「行き先に迷う」「戦闘情報が分かりにくい」の2点を発見。スキル説明ボックスとフィールドの目的表示の改善を開発者に提案しました。' },
  credit: { en: 'Game, story and character illustration by MOCHIKA PROJECT — the character art and some icons are AI-generated, as the developer intended. UI design, cut-in and store-asset layouts, and the English logo by Zen.',
            ja: 'ゲーム・シナリオ・キャラクターイラスト：MOCHIKA PROJECT（キャラクターイラストと一部のアイコンは、開発者の方針によりAI生成）。UIデザイン、カットイン・ストア素材のレイアウト、英語ロゴ：Zen。' },

  comEyebrow: { en: 'Commercial design', ja: '商業デザイン' },
  comTitle: { en: 'Campaigns, menus &amp; signage', ja: '広告・メニュー・サイネージ' },
  comSub: { en: '広告・メニュー・サイネージ', ja: 'Campaigns, menus &amp; signage' },
  comLead: { en: 'Five years of client work for bars, restaurants and companies in Japan — the same job as game UI in a different medium: key information first.',
             ja: 'バー・飲食店・企業向けの5年以上のクライアントワーク。媒体は違っても、ゲームUIと同じ——大事な情報をいちばんに。' },
  giraffeH: { en: 'Giraffe Japan — seasonal building projections', ja: 'Giraffe Japan — 季節のプロジェクション演出' },
  giraffeP: { en: 'Seasonal artworks projected onto the venue’s outer wall — sakura, Valentine’s, hydrangea, 1st anniversary.',
              ja: '店舗の外壁に投影する季節のアートワーク——桜、バレンタイン、紫陽花、1周年。' },
  giraffeTags: { en: ['Illustration', 'Light projection', '2026'], ja: ['イラスト', 'プロジェクション', '2026'] },
  insitu: { en: 'Context mockup — hydrangea edition', ja: '投影イメージ（紫陽花）' },
  selectedH: { en: 'Selected work', ja: '代表作' }, selectedP: { en: 'Campaigns · events · print · menus', ja: 'キャンペーン・イベント・印刷物・メニュー' },
  archiveOpen: { en: 'Show full archive', ja: 'すべての作品を見る' }, archiveClose: { en: 'Hide archive', ja: 'アーカイブを閉じる' },
  filterLabel: { en: 'Filter work', ja: '作品を絞り込む' },

  aboutEyebrow: { en: 'About', ja: 'About' }, aboutEyebrowJp: { en: 'プロフィール', ja: '' },
  aboutH: { en: 'Hi, I’m Zen.<br>I design the parts <em>you touch.</em>', ja: 'はじめまして、Zenです。<br>プレイヤーが<em>触れる場所</em>を、つくっています。' },
  aboutLead: {
    en: ['I’m Jevgenijs Sokolovs — Zen for short — a designer from Latvia, based in Osaka. I came to Japan on a MEXT scholarship to study design, and have worked on client projects since 2020.',
         'Mochika was my first full game UI, built alongside my day job. I’m drawn to stylized, character-driven, anime-influenced games.'],
    ja: ['ソコロブ・エフゲニー（通称 Zen）。ラトビア出身、大阪在住。文部科学省（MEXT）奨学金で来日してデザインを学び、2020年からクライアントワークに携わっています。',
         '『モチカと七つの菓罪』は本業と並行して手がけた初めてのゲームUI。スタイライズされた、キャラクター性の強いアニメ調のゲームに惹かれます。'] },
  timelineH: { en: 'Experience &amp; education', ja: '経歴' },
  contactEyebrow: { en: 'Contact', ja: 'Contact' }, contactEyebrowJp: { en: 'お問い合わせ', ja: '' },
  contactH: { en: 'Let’s make something playable.', ja: '一緒に、遊べるものを<br>つくりましょう。' },
  contactP: { en: 'Open to game UI roles — Osaka / Kansai / remote. English, Japanese or Russian.', ja: 'ゲームUIデザイナー職を希望しています（大阪・関西／リモート可）。日本語・英語・ロシア語で対応できます。' },
  copyEmail: { en: 'Copy email', ja: 'メールをコピー' }, copied: { en: 'Email copied', ja: 'コピーしました' },
  vivivit: { en: 'Vivivit profile', ja: 'Vivivit プロフィール' },
  footer: { en: '© 2026 Zen (Jevgenijs Sokolovs) · Osaka, Japan', ja: '© 2026 Zen（ソコロブ・エフゲニー）· 大阪' },
  top: { en: 'Back to top ↑', ja: 'トップへ ↑' },
  builtWith: { en: 'This site runs on my Mochika UI system — same palette, type and ✦ cursor.', ja: 'このサイトは、モチカのUIシステム（配色・書体・✦カーソル）で構築しています。' },
  close: { en: 'Close ×', ja: '閉じる ×' },
  prev: { en: 'Previous', ja: '前へ' }, next: { en: 'Next', ja: '次へ' },
  viewer: { en: 'Image viewer', ja: '画像ビューア' },
};

// PDF-only text.
const DK = {
  role: { en: 'Game UI Designer — Osaka', ja: 'ゲームUIデザイナー（大阪）' },
  profile: { en: 'Profile', ja: 'プロフィール' },
  keyScreens: { en: 'Mochika — key screens', ja: 'モチカ — 主要画面' },
  processK: { en: 'Mochika — process', ja: 'モチカ — 制作過程' },
  systemK: { en: 'Mochika — the system', ja: 'モチカ — デザインシステム' },
  screensK: { en: 'Mochika — every screen', ja: 'モチカ — 全画面' },
  storeK: { en: 'Mochika — Steam store art', ja: 'モチカ — Steamストア素材' },
  thanks: { en: 'Thank you for looking.', ja: 'ご覧いただき、<br>ありがとうございました。' },
  siteLine: { en: 'Every screen and the full commercial archive are on the website', ja: '全画面と商業デザインのアーカイブはWebサイトに掲載しています' },
  foot: 'Zen — Jevgenijs Sokolovs · Portfolio 2026',
};

/* ================================================================ SHARED HELPERS */

function helpers(lang, base) {
  const ja = lang === 'ja';
  const L = o => (o !== null && typeof o === 'object' && !Array.isArray(o)) ? o[lang] : o;
  const A = f => `${base}assets/${f}`;
  const x = s => String(s).replace(/&(?![a-z]+;|#\d+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const strip = s => String(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const n2 = i => String(i + 1).padStart(2, '0');
  const pad = n => String(n).padStart(2, '0');
  const pinStyle = p => `left:${(p.x / 8.16).toFixed(2)}%;top:${(p.y / 6.24).toFixed(2)}%`;
  return { ja, L, A, x, strip, n2, pad, pinStyle, sv: ja ? 'ja' : 'en', game: ja ? 'モチカ' : 'Mochika', gameFull: strip(L(T.caseTitle)) };
}

const FONTS = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600&family=M+PLUS+1:wght@400;500&family=Shippori+Mincho+B1:wght@700;800&family=Teko:wght@400;500&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap';
const SZ = ' width="816" height="624"';
const SPARK = '<i class="spark" aria-hidden="true"></i>';
// Logo mark: crescent moon with the Mochika ✦ sitting in its hollow.
const MOON = '<svg class="moon" viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path fill="currentColor" d="M10.59 2.6A9.5 9.5 0 1 0 21.17 14.5A8 8 0 0 1 10.59 2.6Z"/><path fill="currentColor" d="M19.5 3C19.7 4.9 20.1 5.3 22 5.5C20.1 5.7 19.7 6.1 19.5 8C19.3 6.1 18.9 5.7 17 5.5C18.9 5.3 19.3 4.9 19.5 3Z"/></svg>';

/* ================================================================ WEBSITE */

function site(lang) {
  const { ja, L, A, x, strip, n2, pad, pinStyle, sv, game, gameFull } = helpers(lang, lang === 'en' ? '../' : '');
  const base = lang === 'en' ? '../' : '';
  const zoom = ({ thumb, full, alt, cap, cls = '', group = '', lazy = true, size = '' }) =>
    `<button class="${cls}" type="button" data-zoom${group ? ` data-group="${group}"` : ''} data-full="${full}" data-caption="${x(cap)}"><img src="${thumb}" alt="${x(alt)}"${size}${lazy ? ' loading="lazy"' : ''}></button>`;
  const store = L(T.store);
  const nav = L(T.nav);
  const rail = L(T.rail);
  const pdf = `${base}Zen_Portfolio_${sv.toUpperCase()}.pdf`;
  // Pieces with formats get their own lightbox group, so ←/→ walks through that job's deliverables.
  const gdItem = (w, group) => {
    const g = w.formats ? w.id : group;
    const fmts = w.formats ? `<div class="fmts"><small>${lang === 'ja' ? `他${w.formats.length}サイズ` : `+${w.formats.length} format${w.formats.length > 1 ? 's' : ''}`}</small>${w.formats.map(f => zoom({ thumb: A(f.id + '-t.jpg'), full: A(f.id + '.jpg'), alt: `${L(w.title)} — ${L(f.label)}`, cap: `${L(w.title)} — ${L(f.label)}`, group: g })).join('')}</div>` : '';
    return `<figure class="gd${w.land ? ' land' : ''}${w.flat ? ' flat' : ''} reveal" data-cat="${w.cat}">${zoom({ thumb: A(w.id + '-t.jpg'), full: A(w.id + '.jpg'), alt: L(w.title), cap: `${L(w.title)} — ${L(w.meta)}`, cls: 'mat', group: g })}<figcaption><h3>${L(w.title)}</h3><p>${L(w.meta)}</p></figcaption>${fmts}</figure>`;
  };
  const selected = works.filter(w => w.sel);
  const archive = works.filter(w => !w.sel);
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', name: 'Jevgenijs Sokolovs', alternateName: ['Zen', 'ソコロブ・エフゲニー'],
    jobTitle: 'Game UI Designer', address: { '@type': 'PostalAddress', addressLocality: 'Osaka', addressCountry: 'JP' },
    knowsLanguage: ['ru', 'lv', 'en', 'ja'], sameAs: [VIVIVIT],
  };

  return `<!doctype html>
<html lang="${lang}" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${L(T.title)}</title>
<meta name="description" content="${x(L(T.desc))}">
<meta name="theme-color" content="#04060c">
<meta property="og:type" content="website">
<meta property="og:title" content="${x(L(T.title))}">
<meta property="og:description" content="${x(L(T.desc))}">
<meta property="og:image" content="${A(`s-main-${sv}.jpg`)}">
<meta property="og:locale" content="${ja ? 'ja_JP' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" hreflang="en" href="${ja ? 'en/' : './'}">
<link rel="alternate" hreflang="ja" href="${ja ? './' : '../'}">
<link rel="alternate" hreflang="x-default" href="${ja ? './' : '../'}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%2304060c'/%3E%3Cpath fill='%239fd0ff' d='M10.59 2.6A9.5 9.5 0 1 0 21.17 14.5A8 8 0 0 1 10.59 2.6Z'/%3E%3Cpath fill='%239fd0ff' d='M19.5 3C19.7 4.9 20.1 5.3 22 5.5C20.1 5.7 19.7 6.1 19.5 8C19.3 6.1 18.9 5.7 17 5.5C18.9 5.3 19.3 4.9 19.5 3Z'/%3E%3C/svg%3E">
<link rel="preload" as="image" href="${A('m-battle.jpg')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${base}style.css">
<script type="application/ld+json">${JSON.stringify(person)}</script>
<script>document.documentElement.classList.replace('no-js', 'js')</script>
<script src="${base}main.js" defer></script>
</head>
<body>
<a class="skip" href="#mochika">${L(T.skip)}</a>

<header class="topbar">
  <div class="wrap">
    <a class="logo" href="#top" aria-label="Zen">ZEN${MOON}</a>
    <nav class="nav" aria-label="${ja ? 'メイン' : 'Main'}">
      <a href="#mochika">${nav[0]}</a>
      <a href="#process">${nav[1]}</a>
      <a href="#commercial">${nav[2]}</a>
      <a href="#about">${nav[3]}</a>
      <div class="lang" aria-label="Language">
        ${ja ? '<a href="en/" lang="en" hreflang="en">EN</a><a aria-current="true" lang="ja">JP</a>' : '<a aria-current="true" lang="en">EN</a><a href="../" lang="ja" hreflang="ja">JP</a>'}
      </div>
      <a class="nav-cta" href="#contact">${nav[4]}</a>
    </nav>
  </div>
</header>

<nav class="rail" aria-label="${ja ? 'セクション' : 'Sections'}">
  ${['mochika', 'commercial', 'about'].map((id, i) => `<a href="#${id}"><b>${pad(i + 1)}</b><span>${rail[i]}</span></a>`).join('\n  ')}
</nav>

<main id="top">

  <!-- HERO -->
  <section class="wrap portfolio-entry">
    <div class="entry-intro"><div><p class="eyebrow">${L(T.heroEyebrow)}</p><h1>${L(T.h1)}</h1></div><p>${L(T.lead)}</p></div>
    <div class="category-covers">
      <a href="#mochika" class="category-cover game-cover"><div class="cover-image"><img src="${base}assets/s-main-${lang === 'ja' ? 'ja' : 'en'}.jpg" alt="Mochika" width="1232" height="706" fetchpriority="high"></div><div class="cover-caption"><div><span class="cover-kicker">01 / GAME INTERFACES</span><h2>${lang === 'ja' ? 'モチカ' : 'Mochika'}</h2><p>${lang === 'ja' ? 'ゲームUI・制作過程・Steamアセット' : 'Interfaces, process & Steam artwork'}</p></div><span class="cover-arrow" aria-hidden="true">↗</span></div></a>
      <a href="#commercial" class="category-cover graphic-cover"><div class="cover-image graphic-composition"><img src="${base}assets/cw-autumn-t.jpg" alt="${lang === 'ja' ? '秋のスイーツビュッフェのポスター' : 'Autumn sweets buffet poster'}"><img src="${base}assets/cw-pxrge-t.jpg" alt="${lang === 'ja' ? 'クラブイベントの告知ビジュアル' : 'Club event visual'}"></div><div class="cover-caption"><div><span class="cover-kicker">02 / VISUAL COMMUNICATION</span><h2>${lang === 'ja' ? 'グラフィックデザイン' : 'Graphic Design'}</h2><p>${lang === 'ja' ? '広告・メニュー・空間ビジュアル' : 'Campaigns, print & spatial graphics'}</p></div><span class="cover-arrow" aria-hidden="true">↗</span></div></a>
    </div>
    <div class="entry-footer"><p class="status">${L(T.status)}</p><div class="entry-links"><a href="#contact">${L(T.ctaContact)} →</a><a href="${base}Zen_Portfolio_${lang === 'ja' ? 'JA' : 'EN'}.pdf" target="_blank" rel="noopener">${L(T.ctaPdf)} ↓</a></div></div>
  </section>

  <!-- 01 MOCHIKA -->
  <section id="mochika" class="section">
    <div class="wrap">
      <div class="sec-head reveal">
        <span class="sec-n">01</span>
        <div>
          <p class="eyebrow">${L(T.caseEyebrow)}</p>
          <h2>${L(T.caseTitle)}</h2>
          <p class="jp-sub">${L(T.caseSub)}</p>
        </div>
      </div>

      <dl class="brief reveal">
        ${L(T.brief).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('\n        ')}
      </dl>

      <div class="block">
        <div class="sub-h reveal"><h3>${L(T.annoH)}</h3><p>${L(T.annoP)}</p></div>
        ${annotated.map((a, i) => `<article class="anno${i % 2 ? ' flip' : ''} reveal">
          <figure class="anno-fig">
            ${zoom({ thumb: A(a.img), full: A(a.img), alt: `${L(a.title)} — ${gameFull}`, cap: `${game} — ${L(a.title)}`, cls: 'frame', group: 'anno', size: SZ })}
            <div class="pins" aria-hidden="true">${a.pins.map((p, j) => `<span class="pin" data-n="${j + 1}" style="${pinStyle(p)}">${j + 1}</span>`).join('')}</div>
          </figure>
          <div class="anno-text">
            <p class="anno-k">${L(T.screenWord)} ${n2(i)}</p>
            <h4>${L(a.title)}</h4>
            <p class="anno-lead">${L(a.lead)}</p>
            <ol class="anno-notes">
              ${a.pins.map((p, j) => `<li data-n="${j + 1}"><b>${j + 1}</b><span>${p[lang]}</span></li>`).join('\n              ')}
            </ol>
          </div>
        </article>`).join('\n        ')}
      </div>

      <div class="block" id="process">
        <div class="sub-h reveal"><h3>${L(T.processH)}</h3><p>${L(T.processP)}</p></div>
        <article class="story reveal">
          <h4>${L(battleStory.title)}</h4>
          <div class="steps" style="--n:${battleStory.steps.length}">
            ${battleStory.steps.map((st, i) => `<figure>${zoom({ thumb: A(st.img), full: A(st.img), alt: `${L(st.cap)} — ${gameFull}`, cap: `${L(battleStory.title)} · ${L(st.cap)}`, cls: 'frame', group: 'process', size: SZ })}<figcaption><b>${n2(i)}</b>${L(st.cap)}</figcaption></figure>`).join('\n            ')}
          </div>
          <p class="story-note">${L(battleStory.note)}</p>
          <blockquote class="quote"><p class="q-label">${L(T.quoteLabel)}</p>${battleStory.quote.text}${ja ? '' : `<span>${battleStory.quote.en}</span>`}<cite>— ${L(battleStory.quote.cite)}</cite></blockquote>
        </article>

        <div class="iters-h reveal"><h4>${L(T.iterH)}</h4><p>${L(T.iterP)}</p></div>
        <div class="iters">
          ${compares.map(c => `<figure class="compare reveal">
            <div class="frame cmp"><div class="cmp-in" style="--pos:50%">
              <img src="${A(c.after)}" alt="${x(strip(L(c.title)))} — ${L(T.afterTag)}"${SZ} loading="lazy">
              <img class="before" src="${A(c.before)}" alt="${x(strip(L(c.title)))} — ${L(T.beforeTag)}"${SZ} loading="lazy">
              <span class="handle" aria-hidden="true"></span>
              <span class="tag l" aria-hidden="true">${L(T.beforeTag)}</span><span class="tag r" aria-hidden="true">${L(T.afterTag)}</span>
              <input type="range" min="0" max="100" value="50" aria-label="${x(strip(L(c.title)))} — ${L(T.iterP)}">
            </div></div>
            <figcaption><h5>${L(c.title)}</h5><p>${L(c.note)}</p></figcaption>
          </figure>`).join('\n          ')}
        </div>
      </div>

      <div class="block">
        <div class="sub-h reveal"><h3>${L(T.systemH)}</h3><p>${L(T.systemP)}</p></div>
        <div class="dec-grid">
          <article class="dec frame reveal">
            <p class="n">D-01</p><h4>${L(T.dec)[0][0]}</h4><p>${L(T.dec)[0][1]}</p>
            <div class="swatches" aria-hidden="true">${['04060c', '152244', '3a6bb0', '6fb0ee', '9fd0ff', 'e4ecff'].map(c => `<span style="background:#${c}"></span>`).join('')}</div>
            <div class="hexes" aria-hidden="true">${['04060C', '152244', '3A6BB0', '6FB0EE', '9FD0FF', 'E4ECFF'].map(c => `<span>${c}</span>`).join('')}</div>
          </article>
          <article class="dec frame reveal">
            <p class="n">D-02</p><h4>${L(T.dec)[1][0]}</h4><p>${L(T.dec)[1][1]}</p>
            <ul class="specimens">
              <li><span class="s" style="font:800 20px var(--f-display)">モチカ</span><span class="r">Shippori Mincho<br>${L(T.specRoles)[0]}</span></li>
              <li><span class="s" style="font:400 15px var(--f-body)">北の霊窟──三つの区画</span><span class="r">Zen Kaku Gothic<br>${L(T.specRoles)[1]}</span></li>
              <li><span class="s" style="font:500 15px var(--f-jp);letter-spacing:.08em">攻撃力　防御力</span><span class="r">M PLUS 1<br>${L(T.specRoles)[2]}</span></li>
              <li><span class="s" style="font:500 26px/1 var(--f-num);letter-spacing:.04em">12,000 G · 245</span><span class="r">Teko<br>${L(T.specRoles)[3]}</span></li>
            </ul>
          </article>
          <article class="dec frame reveal">
            <p class="n">D-03</p><h4>${L(T.dec)[2][0]}</h4><p>${L(T.dec)[2][1]}</p>
            <div class="chips">${L(T.chips).map(c => `<span>${c}</span>`).join('')}</div>
          </article>
        </div>
      </div>

      <div class="block">
        <div class="sub-h reveal"><h3>${L(T.galleryH)}</h3><p>${L(T.galleryP)}</p></div>
        <div class="gallery reveal">
          ${gallery.map(([f, en, jp]) => `<figure>${zoom({ thumb: A(f), full: A(f), alt: `${ja ? jp : en} — ${gameFull}`, cap: `${game} — ${ja ? jp : en}`, cls: 'frame', group: 'screens', size: SZ })}<figcaption>${ja ? jp : en}</figcaption></figure>`).join('\n          ')}
        </div>
      </div>

      <div class="block">
        <div class="sub-h reveal"><h3>${L(T.storeH)}</h3><p>${L(T.storeP)}</p></div>
        <div class="store-row reveal">
          ${[['main', `s-main-${sv}.jpg`, '1232 × 706'], ['key', 's-keyart.jpg', '1200 × 1200'], ['logo', 's-logo.jpg', 'EN']].map(([k, f, s]) => `<figure>${zoom({ thumb: A(f), full: A(f), alt: `${store[k]} — ${gameFull}`, cap: `${game} — ${store[k]}`, cls: 'frame', group: 'store' })}<figcaption>${store[k]} <b>${s}</b></figcaption></figure>`).join('\n          ')}
        </div>
        <p class="block-note reveal">${L(T.storeNote)}</p>
      </div>

      <div class="next frame reveal">
        <p class="eyebrow">${ja ? 'Next' : 'Next iteration'}</p>
        <h3>${L(T.nextH)}</h3>
        <p>${L(T.nextP)}</p>
      </div>
      <p class="credit reveal">${L(T.credit)}</p>
    </div>
  </section>

  <!-- 02 COMMERCIAL -->
  <section id="commercial" class="section daylight">
    <div class="wrap">
      <div class="sec-head reveal">
        <span class="sec-n">02</span>
        <div>
          <p class="eyebrow">${L(T.comEyebrow)}</p>
          <h2>${L(T.comTitle)}</h2>
          <p class="jp-sub">${L(T.comSub)}</p>
        </div>
      </div>
      <p class="lead intro reveal">${L(T.comLead)}</p>

      <article class="feature reveal">
        <header class="feature-head">
          <h3>${L(T.giraffeH)}</h3>
          <div><p>${L(T.giraffeP)}</p><div class="tags">${L(T.giraffeTags).map(t => `<span>${t}</span>`).join('')}</div></div>
        </header>
        <div class="giraffe">
          <figure class="insitu">${zoom({ thumb: A('g-insitu-t.jpg'), full: A('g-insitu.jpg'), alt: L(T.insitu), cap: `Giraffe Japan — ${L(T.insitu)}`, cls: 'dmat', group: 'giraffe' })}<figcaption>${L(T.insitu)}</figcaption></figure>
          <div class="arts">
            ${giraffeArt.map(g => `<figure>${zoom({ thumb: A(g.id + '-t.jpg'), full: A(g.id + '.jpg'), alt: `Giraffe Japan — ${L(g.title)}`, cap: `Giraffe Japan — ${L(g.title)}`, cls: 'dmat', group: 'giraffe' })}<figcaption>${L(g.title)}</figcaption></figure>`).join('\n            ')}
          </div>
        </div>
      </article>

      <div class="sub-h reveal selected-h"><h3>${L(T.selectedH)}</h3><p>${L(T.selectedP)}</p></div>
      <div class="gd-grid">
        ${selected.map(w => gdItem(w, 'selected')).join('\n        ')}
      </div>

      <div class="archive-toggle">
        <button type="button" class="btn-ink" data-archive aria-expanded="false" aria-controls="archive" data-open="${L(T.archiveOpen)} (${archive.length})" data-close="${L(T.archiveClose)}"><span>${L(T.archiveOpen)} (${archive.length})</span></button>
      </div>
      <div id="archive" hidden>
        <div class="filters" role="group" aria-label="${L(T.filterLabel)}">
          ${filters.map((f, i) => `<button type="button" data-filter="${f.key}" aria-pressed="${i === 0}">${L(f.label)}<small>${f.key === 'all' ? archive.length : archive.filter(w => w.cat === f.key).length}</small></button>`).join('')}
        </div>
        <div class="gd-grid">
          ${archive.map(w => gdItem(w, 'archive')).join('\n          ')}
        </div>
      </div>
    </div>
  </section>

  <!-- 03 ABOUT -->
  <section id="about" class="section">
    <div class="wrap">
      <div class="sec-head reveal">
        <span class="sec-n">03</span>
        <div>
          <p class="eyebrow">${L(T.aboutEyebrow)} <span class="jp">${L(T.aboutEyebrowJp)}</span></p>
          <h2>${L(T.aboutH)}</h2>
        </div>
      </div>
      <div class="about">
        <div class="reveal">
          ${L(T.aboutLead).map(p => `<p class="lead">${p}</p>`).join('\n          ')}
          <dl class="facts">
            ${facts.map(f => `<div><dt>${L(f.k)}</dt><dd>${L(f.v)}</dd></div>`).join('\n            ')}
          </dl>
        </div>
        <div class="reveal">
          <h3 class="tl-h">${L(T.timelineH)}</h3>
          <ol class="timeline">
            ${timeline.map(t => `<li><p class="tl-when">${t.when}</p><h4>${L(t.what)}</h4><p class="tl-org">${L(t.org)}</p>${t.note ? `<p class="tl-note">${L(t.note)}</p>` : ''}</li>`).join('\n            ')}
          </ol>
        </div>
      </div>

      <div id="contact" class="contact frame reveal">
        <p class="eyebrow">${L(T.contactEyebrow)} <span class="jp">${L(T.contactEyebrowJp)}</span></p>
        <h2>${L(T.contactH)}</h2>
        <p>${L(T.contactP)}</p>
        <div class="contact-actions"><a class="btn btn-primary" href="${VIVIVIT}" target="_blank" rel="noopener">${lang === 'ja' ? 'Vivivitでプロフィールを見る ↗' : 'View my Vivivit profile ↗'}</a></div>
        <div class="contact-links">
          <a href="${pdf}" target="_blank" rel="noopener">${L(T.ctaPdf)} ↓</a>
          <a href="${VIVIVIT}" target="_blank" rel="noopener">${L(T.vivivit)} ↗</a>
        </div>
      </div>
    </div>
  </section>
</main>

<footer class="footer">
  <div class="wrap">
    <span>${L(T.footer)}</span>
    <span class="built">${SPARK} ${L(T.builtWith)}</span>
    <a href="#top">${L(T.top)}</a>
  </div>
</footer>

<dialog id="lightbox" aria-label="${L(T.viewer)}">
  <div class="lb-bar">
    <p id="lb-caption"></p>
    <div class="lb-ctrl">
      <button type="button" data-prev aria-label="${L(T.prev)}">‹</button>
      <span id="lb-count"></span>
      <button type="button" data-next aria-label="${L(T.next)}">›</button>
      <button type="button" data-close>${L(T.close)}</button>
    </div>
  </div>
  <img id="lb-img" alt="">
</dialog>
</body>
</html>
`;
}

/* ================================================================ PDF DECK (A4 landscape) */

function deck(lang) {
  const { ja, L, A, x, strip, n2, pad, pinStyle, sv, gameFull } = helpers(lang, '../v2/');
  const store = L(T.store);
  const fr = (img, alt, extra = '') => `<div class="frame fr"><img src="${A(img)}" alt="${x(alt)}">${extra}</div>`;
  const pages = [];
  const page = (cls, html) => pages.push({ cls, html });
  const head = (eyebrow, h2, extra = '') => `<header class="pg-h"><p class="eyebrow">${eyebrow}</p><h2>${h2}</h2>${extra}</header>`;

  // 1 — cover
  page('cover-pg', `<div class="cover">
    <div>
      <p class="eyebrow">Portfolio 2026 <span class="jp">ポートフォリオ</span></p>
      <h1>Zen${MOON}</h1>
      <p class="cv-name">Jevgenijs Sokolovs<span>ソコロブ・エフゲニー</span></p>
      <p class="cv-role">${L(DK.role)}</p>
      <dl class="cv-contact">
        <div><dt>Email</dt><dd>${EMAIL}</dd></div>
        ${SITE_URL ? `<div><dt>Web</dt><dd>${SITE_URL}</dd></div>` : ''}
        <div><dt>Vivivit</dt><dd>vivivit.com/sokorobuefugeni</dd></div>
        <div><dt>${L(facts[1].k)}</dt><dd>${L(facts[1].v)}</dd></div>
      </dl>
    </div>
    <figure>${fr('m-battle.jpg', gameFull)}<figcaption>${gameFull} — ${L(annotated[0].title)}</figcaption></figure>
  </div>`);

  // 2 — profile
  page('', `${head(L(DK.profile), L(T.aboutH))}
  <div class="prof">
    <div>${L(T.aboutLead).map(p => `<p class="lead">${p}</p>`).join('')}
      <dl class="facts">${facts.map(f => `<div><dt>${L(f.k)}</dt><dd>${L(f.v)}</dd></div>`).join('')}</dl>
    </div>
    <div><h3 class="tl-h">${L(T.timelineH)}</h3>
      <ol class="timeline">${timeline.map(t => `<li><p class="tl-when">${t.when}</p><h4>${L(t.what)}</h4><p class="tl-org">${L(t.org)}</p>${t.note ? `<p class="tl-note">${L(t.note)}</p>` : ''}</li>`).join('')}</ol>
    </div>
  </div>`);

  // 3 — Mochika overview
  page('', `${head(`01 · ${L(T.caseEyebrow)}`, L(T.caseTitle), `<p class="sub">${L(T.caseSub)}</p>`)}
  <dl class="brief">${L(T.brief).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <div class="duo">
    <figure>${fr('m-title.jpg', 'Title')}<figcaption>${ja ? 'タイトル' : 'Title'}</figcaption></figure>
    <figure>${fr('m-field.jpg', 'Field HUD')}<figcaption>${ja ? 'フィールドHUD' : 'Field HUD'}</figcaption></figure>
  </div>`);

  // 4–6 — annotated screens
  annotated.forEach((a, i) => page('', `${head(L(DK.keyScreens), `${L(T.screenWord)} ${n2(i)} — ${L(a.title)}`)}
  <div class="an">
    <figure class="an-fig">${fr(a.img, L(a.title), `<div class="pins">${a.pins.map((p, j) => `<span class="pin" style="${pinStyle(p)}">${j + 1}</span>`).join('')}</div>`)}</figure>
    <div class="an-text">
      <p class="lead">${L(a.lead)}</p>
      <ol class="notes">${a.pins.map((p, j) => `<li><b>${j + 1}</b><span>${p[lang]}</span></li>`).join('')}</ol>
    </div>
  </div>`));

  // 7 — process: battle
  page('', `${head(L(DK.processK), L(battleStory.title))}
  <div class="steps">${battleStory.steps.map((st, i) => `<figure>${fr(st.img, L(st.cap))}<figcaption><b>${n2(i)}</b>${L(st.cap)}</figcaption></figure>`).join('')}</div>
  <p class="note">${L(battleStory.note)}</p>
  <blockquote class="quote"><p class="q-label">${L(T.quoteLabel)}</p>${battleStory.quote.text}${ja ? '' : `<span>${battleStory.quote.en}</span>`}<cite>— ${L(battleStory.quote.cite)}</cite></blockquote>`);

  // 8 — before / after
  page('', `${head(L(DK.processK), L(T.iterH))}
  <div class="pairs">${compares.map(c => `<div class="pair">
    <figure>${fr(c.before, L(T.beforeTag))}<figcaption>${L(T.beforeTag)}</figcaption></figure>
    <span class="arrow">→</span>
    <figure>${fr(c.after, L(T.afterTag))}<figcaption>${L(T.afterTag)}</figcaption></figure>
    <div><h4>${L(c.title)}</h4><p>${L(c.note)}</p></div>
  </div>`).join('')}</div>`);

  // 9 — system + next
  page('', `${head(L(DK.systemK), L(T.systemH))}
  <div class="dec3">
    <article class="dec"><p class="n">D-01</p><h4>${L(T.dec)[0][0]}</h4><p>${L(T.dec)[0][1]}</p>
      <div class="swatches">${['04060c', '152244', '3a6bb0', '6fb0ee', '9fd0ff', 'e4ecff'].map(c => `<span style="background:#${c}"><i>${c.toUpperCase()}</i></span>`).join('')}</div></article>
    <article class="dec"><p class="n">D-02</p><h4>${L(T.dec)[1][0]}</h4><p>${L(T.dec)[1][1]}</p>
      <ul class="specimens">
        <li><span style="font:800 15pt var(--f-display)">モチカ</span><em>Shippori Mincho · ${L(T.specRoles)[0]}</em></li>
        <li><span style="font:400 10.5pt var(--f-body)">北の霊窟──三つの区画</span><em>Zen Kaku Gothic · ${L(T.specRoles)[1]}</em></li>
        <li><span style="font:500 10.5pt var(--f-jp)">攻撃力　防御力</span><em>M PLUS 1 · ${L(T.specRoles)[2]}</em></li>
        <li><span style="font:500 18pt/1 var(--f-num)">12,000 G · 245</span><em>Teko · ${L(T.specRoles)[3]}</em></li>
      </ul></article>
    <article class="dec"><p class="n">D-03</p><h4>${L(T.dec)[2][0]}</h4><p>${L(T.dec)[2][1]}</p>
      <div class="chips">${L(T.chips).map(c => `<span>${c}</span>`).join('')}</div></article>
  </div>
  <div class="next"><p class="eyebrow">${ja ? 'Next' : 'Next iteration'}</p><h3>${L(T.nextH)}</h3><p>${L(T.nextP)}</p></div>`);

  // 10 — every screen
  page('', `${head(L(DK.screensK), L(T.galleryH))}
  <div class="grid6">${gallery.map(([f, en, jp]) => `<figure>${fr(f, ja ? jp : en)}<figcaption>${ja ? jp : en}</figcaption></figure>`).join('')}</div>`);

  // 11 — store art
  page('', `${head(L(DK.storeK), L(T.storeH))}
  <div class="store1">
    <figure>${fr(`s-main-${sv}.jpg`, store.main)}<figcaption>${store.main} · 1232 × 706</figcaption></figure>
    <figure>${fr('s-keyart.jpg', store.key)}<figcaption>${store.key} · 1200 × 1200</figcaption></figure>
  </div>
  <div class="store2">
    <figure>${fr('s-logo.jpg', store.logo)}<figcaption>${store.logo}</figcaption></figure>
    <div><p>${L(T.storeNote)}</p><p class="credit">${L(T.credit)}</p></div>
  </div>`);

  // 12 — Giraffe Japan
  page('', `${head(`02 · ${L(T.comEyebrow)}`, L(T.giraffeH), `<p class="desc">${L(T.giraffeP)}</p>`)}
  <div class="gir">
    <figure class="insitu"><div class="dmat"><img src="${A('g-insitu-t.jpg')}" alt="${x(L(T.insitu))}"></div><figcaption>${L(T.insitu)}</figcaption></figure>
    <div class="arts">${giraffeArt.map(g => `<figure><div class="dmat"><img src="${A(g.id + '-t.jpg')}" alt="${x(L(g.title))}"></div><figcaption>${L(g.title)}</figcaption></figure>`).join('')}</div>
  </div>`);

  // 13 — selected commercial work
  page('light', `${head(`02 · ${L(T.comEyebrow)}`, L(T.selectedH), `<p class="desc">${L(T.comLead)}</p>`)}
  <div class="sel">${works.filter(w => w.sel || w.deck).map(w => `<figure class="${w.land ? 'land' : ''}"><div class="mat"><img src="${A(w.id + '-t.jpg')}" alt="${x(L(w.title))}"></div><h3>${L(w.title)}</h3><p>${L(w.meta)}</p></figure>`).join('')}</div>`);

  // 14 — thank you
  page('end', `<div class="closing">
    <p class="eyebrow">${L(T.contactEyebrow)}</p>
    <h2>${L(DK.thanks)}</h2>
    <p class="cl-p">${L(T.contactP)}</p>
    <dl class="cv-contact">
      <div><dt>Email</dt><dd>${EMAIL}</dd></div>
      ${SITE_URL ? `<div><dt>Web</dt><dd>${SITE_URL}</dd></div>` : ''}
      <div><dt>Vivivit</dt><dd>vivivit.com/sokorobuefugeni</dd></div>
    </dl>
    ${SITE_URL ? `<p class="cl-site">${L(DK.siteLine)} — ${SITE_URL}</p>` : ''}
    <p class="credit">${L(T.credit)}</p>
  </div>`);

  const total = pages.length;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>Zen — Portfolio 2026 (${sv.toUpperCase()})</title>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="deck.css">
</head>
<body>
${pages.map((p, i) => `<section class="page ${p.cls}">
  ${p.html}
  <footer class="pg-foot"><span>${DK.foot}</span><span>${pad(i + 1)} / ${pad(total)}</span></footer>
</section>`).join('\n')}
</body>
</html>
`;
}

/* ================================================================ WRITE */

mkdirSync(new URL('en/', SITE), { recursive: true });
mkdirSync(new URL('ja/', SITE), { recursive: true });
mkdirSync(DECK, { recursive: true });
writeFileSync(new URL('index.html', SITE), site('ja'));
writeFileSync(new URL('en/index.html', SITE), site('en'));
// old /ja/ address kept alive — it is now the site root.
writeFileSync(new URL('ja/index.html', SITE), '<!doctype html><meta charset="utf-8"><title>Zen</title><link rel="canonical" href="../"><meta http-equiv="refresh" content="0; url=../"><script>location.replace("../")</script><a href="../">→</a>\n');
writeFileSync(new URL('en.html', DECK), deck('en'));
writeFileSync(new URL('ja.html', DECK), deck('ja'));
console.log('Built v2/index.html (JA), v2/en/index.html, v2/ja/ redirect, deck/en.html, deck/ja.html');
