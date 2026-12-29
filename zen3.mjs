// Zen portfolio in the former AGORIN design. Run: node zen3.mjs → v3/index.html (JA) + v3/en/index.html
// Text and works come from build.mjs (one content source). Look comes from ../Agorin Studio/_old_design.
// Only Zen's own works (v2/assets). Preview only: v2/ is still what's live.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const out = (p, s) => writeFileSync(new URL(p, import.meta.url), s);

const src = read('./build.mjs');
const data = src.slice(src.indexOf('const heroSlides'), src.indexOf('/* ================================================================ SHARED HELPERS'));
const { gallery, giraffeArt, works, filters, facts, timeline, T } = new Function('STEAM', 'EMAIL',
  `${data}; return { gallery, giraffeArt, works, filters, facts, timeline, T };`)(
  'https://store.steampowered.com/app/4986250/MOCHIKA_AND_THE_SEVEN_PASTRY_SINS/', '');
const MAIL = src.match(/const EMAIL = '([^']+)'/)[1];
const VIVIVIT = src.match(/const VIVIVIT = '([^']+)'/)[1];
const STEAM = src.match(/const STEAM = '([^']+)'/)[1];
const esc = (s) => String(s).replace(/&(?![a-z]+;|#\d+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page(lang, base) {
  const ja = lang === 'ja', t = (o) => o[lang], A = (f) => `${base}v2/assets/${f}`;
  const work = (id, title, cat) => ({ f: A(`${id}.jpg`), t: A(`${id}-t.jpg`), title, cat });
  const plain = (file, title, cat) => ({ f: A(file), t: A(file), title, cat });
  const steam = (w) => ({ ...w, steam: STEAM });

  const groups = [
    ...filters.filter((f) => f.key !== 'all').map((f) => ({ cat: f.key, label: { poster: 'POSTER', menu: 'MENU', digital: 'DIGITAL', web: 'PRINT' }[f.key], name: t(f.label), commercial: f.key === 'poster',
      list: works.filter((w) => w.cat === f.key).flatMap((w) => [work(w.id, t(w.title), f.key), ...(w.formats || []).map((v) => work(v.id, `${t(w.title)}（${t(v.label)}）`, f.key))]) })),
    { cat: 'digital', label: 'PROJECTION', name: t(T.giraffeH), list: giraffeArt.map((g) => work(g.id, t(g.title), 'digital')) },
    { cat: 'game', label: 'MOCHIKA', id: 'mochika-deck', name: ja ? 'モチカ（ゲームUI）' : 'Mochika — game UI', steam: STEAM,
      list: [...gallery.map(([f, en, j]) => steam(plain(f, ja ? j : en, 'game'))), ...[[`s-main-${lang}.jpg`, t(T.store).main], ['s-keyart.jpg', t(T.store).key], ['s-logo.jpg', t(T.store).logo]].map(([f, n]) => steam(plain(f, n, 'game')))] },
  ];
  const all = groups.flatMap((g) => g.list);
  const cats = [['all', t(filters[0].label)], ...filters.slice(1).map((f) => [f.key, t(f.label)]), ['game', ja ? 'モチカ（ゲームUI）' : 'Mochika (game UI)']];
  const count = (k) => (k === 'all' ? all.length : all.filter((w) => w.cat === k).length);
  const strip = [];
  for (let i = 0; strip.length < 36 && groups.some((g) => g.list[i]); i++) for (const g of groups) if (g.list[i] && strip.length < 36) strip.push(g.list[i]);
  const rows = (items) => `<ol>${items.map(([h, p], i) => `<li><i>${String(i + 1).padStart(2, '0')}</i><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>`;
  const nav = ja ? ['モチカ', '商業デザイン', 'プロフィール'] : ['Mochika', 'Design', 'About'];

  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${ja ? 'Zen（ソコロブ・エフゲニー）｜グラフィックデザイナー・大阪' : 'Zen (Jevgenijs Sokolovs) — Graphic Designer, Osaka'}</title><meta name="description" content="${ja ? '大阪のグラフィックデザイナー Zen の制作実績。' : 'Portfolio of Zen, a graphic designer in Osaka.'}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,800;1,6..96,400&family=Archivo:wdth,wght@125,600&family=Nanum+Brush+Script&family=DM+Mono&family=Anton&family=Zen+Antique&family=Shippori+Mincho+B1:wght@500;800&family=Zen+Kaku+Gothic+New:wght@400;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}v3/style.css?v=${Date.now()}"></head><body>
<header class="nav"><a href="#top" class="mark">ZEN<i>design</i></a><nav><a href="#mochika">${nav[0]}</a><a href="#commercial">${nav[1]}</a><a href="#about">${nav[2]}</a><a href="${ja ? 'en/' : '../'}">${ja ? 'EN' : 'JP'}</a><a href="#contact" class="cta">Contact</a></nav></header>

<section class="hero" id="top">
  <h1 aria-label="ZEN"><span class="moon l2" aria-hidden="true"><em class="brush"><b>Z</b><b>e</b><b>n</b></em></span></h1>
  <p class="tate">${ja ? '<span>ひと目で伝わる形に。</span>' : '<span>Clear at a glance.</span>'}</p>
  <p class="tag"><em>Zen — designer</em><br>${ja ? '大阪 ／ グラフィックデザイナー' : 'Osaka / Graphic designer'}</p>
  <p class="num">${all.length}<small>works</small></p>
</section>

<div class="strip" aria-hidden="true"><div>${[...strip, ...strip].map((w) => `<img src="${w.t}" alt="">`).join('')}</div></div>

<section id="works" class="works">
  <h2><em>Works</em><span>${ja ? '制作実績' : 'Selected and archive'}</span></h2>
  <div class="filters">${cats.map(([k, l], i) => `<button data-k="${k}" aria-pressed="${!i}">${l}<sup>${count(k)}</sup></button>`).join('')}</div>
  ${groups.map((g) => `<div class="group"${g.commercial ? ' id="commercial"' : g.id ? ` id="${g.id}"` : ''}><h3><i>${g.label}</i>${g.name}<small>${g.list.length}</small></h3>${g.steam ? `<a class="steam" href="${STEAM}" target="_blank" rel="noopener"><b>▶</b><span><em>PLAY ON STEAM</em>${ja ? 'モチカ のストアページへ' : 'Mochika store page'}</span><u>↗</u></a>` : ''}<div class="grid${g.wide ? ' wide' : ''}">${g.list.map((w) => `
    <figure data-c="${w.cat}"><button data-full="${w.f}"${w.steam ? ` data-steam="${w.steam}"` : ''}><img src="${w.t}" alt="${esc(w.title)}" loading="lazy"></button><figcaption><b>${String(all.indexOf(w) + 1).padStart(3, '0')}</b>${esc(w.title)}</figcaption></figure>`).join('')}
  </div></div>`).join('')}
</section>

<div id="mochika"></div>
<section id="service" class="dark">
  <h2><em>Mochika</em><span>${esc(t(T.caseSub))}</span></h2>
  ${rows(t(T.brief))}
</section>
<p class="credit">${t(T.credit)}</p>
<section id="about" class="studio">
  <h2><em>About</em><span>プロフィール</span></h2>
  <p class="lead">${t(T.aboutLead).join('<br>')}</p>
  <dl class="facts">${facts.map((f) => `<div><dt>${t(f.k)}</dt><dd>${t(f.v)}</dd></div>`).join('')}</dl>
  <h3 class="sub">${t(T.timelineH)}</h3>
  <dl class="facts">${timeline.map((x) => `<div><dt>${x.when}</dt><dd><b>${t(x.what)}</b><br>${t(x.org)}${x.note ? `<br><small>${t(x.note)}</small>` : ''}</dd></div>`).join('')}</dl>
</section>

<section id="contact" class="contact2">
  <p class="kicker">${ja ? 'お仕事のご相談はこちらから' : 'Get in touch'}</p>
  <h2>CONTACT</h2>
  <a class="bigmail" href="mailto:${MAIL}"><span>${MAIL}</span><u>↗</u></a>
  <p><a href="${VIVIVIT}" target="_blank" rel="noopener">${t(T.vivivit)} ↗</a></p>
  <footer><span class="logo">ZEN <i>design</i></span><span>© Zen — Osaka</span></footer>
</section>

<dialog id="lb"><button class="x" aria-label="close">×</button><button class="p" aria-label="previous">←</button><img alt=""><iframe title="video" allowfullscreen hidden></iframe><button class="n" aria-label="next">→</button><p></p></dialog>
<script src="${base}v3/main${ja ? '' : '.en'}.js?v=${Date.now()}"></script></body></html>`;
}

// ---- script: the old AGORIN behaviour, re-voiced for Zen
function script(lang) {
  let js = read('../Agorin Studio/_old_design/main.js').replace(/\r\n/g, '\n');
  const sub = (a, b) => { if (!js.includes(a)) throw new Error('not found in main.js: ' + a); js = js.split(a).join(b); };
  sub('AGORIN DESIGN · OSAKA · GRAPHIC · WEB ·', 'ZEN · OSAKA · GRAPHIC DESIGNER ·');
  sub('ようこそにゃん！AGORINはデザインをやってるにゃ！', 'ようこそにゃん！Zenの作品を見ていくにゃ！');
  sub("hero.querySelector('.l5')", "hero.querySelector('.l2')");
  sub('document.fonts.ready.then(align);', ''); sub("addEventListener('resize', align);", '');
  sub("const english = { all: 'All', menu: 'Menu', pop: 'Poster', web: 'Web', event: 'Event', print: 'Print', game: 'Game' };",
    "const english = { all: 'All', game: 'Mochika', poster: 'Poster', menu: 'Menu', digital: 'Digital', web: 'Print' };");
  sub('Menu ✳ Poster ✳ Web ✳ Event ✳ Print ✳ Game ✳ Menu ✳ Poster ✳ Web ✳ Event ✳ Print ✳ Game ✳', 'Graphic Design ✳ Poster ✳ Menu ✳ Digital ✳ Print ✳ Graphic Design ✳ Poster ✳ Menu ✳ Digital ✳ Print ✳');
  sub("location.hostname === 'localhost'", 'false');
  js = js.slice(0, js.indexOf('// clients who prefer to order through a platform')); // AGORIN-only links
  if (lang === 'en') {
    sub('閉じる ×', 'Close ×');
    sub("`デッキを開く（${g.querySelectorAll('figure').length}枚）`", "`Open deck (${g.querySelectorAll('figure').length})`");
    sub('お仕事のご相談はこちら', 'Get in touch');
    sub('ご相談・お見積もり', 'Get in touch');
    sub('Gmailで書く', 'Write in Gmail'); sub('メールアプリで開く', 'Open mail app'); sub('アドレスをコピー', 'Copy address');
    sub('コピーしました ✓', 'Copied ✓'); sub('上のアドレスを選んでコピー', 'Select the address above'); sub('Steamで見る', 'View on Steam');
  }
  return js;
}

const extra = `
/* ---- Zen: small elegant title ---- */
.hero h1{display:flex;flex-wrap:wrap;justify-content:center;column-gap:.05em;padding-top:clamp(80px,12svh,120px);font-size:clamp(76px,10.5vw,150px)}
#top{height:54svh!important;min-height:440px!important}
#top h1 span{position:relative!important;left:auto!important;top:auto!important;margin:0!important;translate:none!important;padding:0 .04em!important;font:600 1em/1.1 Archivo,sans-serif!important;font-stretch:125%!important;letter-spacing:-.01em}
#top h1 span::after{padding:0 .04em!important}
.hero h1::after{content:"GRAPHIC DESIGNER";flex-basis:100%;text-align:center;white-space:pre;font:15px/1 "DM Mono",monospace;letter-spacing:.42em;margin-top:14px;opacity:.9}
/* ---- Zen: brush lettering on a soft moon, same glow as the cat ---- */
#top h1 span.moon{display:grid!important;place-items:center;width:clamp(230px,23vw,320px);aspect-ratio:1;padding:0 0 .08em!important;border-radius:50%;font:400 clamp(100px,10.5vw,148px)/1 "Nanum Brush Script",cursive!important;font-stretch:normal!important;color:#fff!important;-webkit-text-fill-color:#fff;text-shadow:0 2px 18px rgba(0,0,0,.45);background:radial-gradient(circle at 36% 32%,rgba(255,255,255,.30),rgba(255,255,255,.17) 48%,rgba(255,255,255,.10) 66%,rgba(255,255,255,0) 71%)!important;filter:drop-shadow(0 0 38px rgba(230,236,255,.28))}
#top h1 span.moon::after,#top h1 span.moon::before{content:none!important}
#top h1 span.moon i{position:absolute}
.hero h1{padding-top:clamp(70px,9svh,96px)!important}
.hero h1::after{margin-top:0!important}
/* Zen gets written, one brush stroke at a time */
.brush{display:flex;font-style:normal}
.brush b{font-weight:400;padding:0 .02em;clip-path:inset(-30% 115% -30% -15%);animation:brush .55s cubic-bezier(.6,.05,.3,1) forwards}
.brush b:nth-child(1){animation-delay:.5s;animation-duration:.7s}
.brush b:nth-child(2){animation-delay:1.3s}
.brush b:nth-child(3){animation-delay:1.95s}
@keyframes brush{to{clip-path:inset(-30% -15% -30% -15%)}}
@media(prefers-reduced-motion:reduce){.brush b{animation:none;clip-path:none}}
/* no moon: just the brush lettering */
#top h1 span.moon{background:none!important;filter:none!important;width:auto!important;aspect-ratio:auto!important;border-radius:0!important;padding:.1em 0 .12em!important;font-size:clamp(110px,12vw,170px)!important}
#top h1 span.moon::before{content:none!important}
.brush,.brush b{font:inherit!important;color:inherit}
.hero h1{padding-top:clamp(64px,8svh,90px)!important}
@media(max-width:700px){#top h1 span.moon{width:230px;font-size:128px!important}.hero h1{padding-top:84px!important}}
/* bigger Zen, subtitle tucked under it, tagline dead centre */
#top h1 span.moon{font-size:clamp(205px,21vw,265px)!important;padding:0!important;line-height:.95!important}
.hero h1::after{margin-top:-46px!important;position:relative}
#top{height:54svh!important;min-height:450px!important}
@media(min-width:701px){.hero .tate{left:50%!important;right:auto!important;transform:translateX(-50%)!important;bottom:56px!important}}
@media(max-width:700px){#top h1 span.moon{font-size:182px!important}.hero h1::after{margin-top:-30px!important}}
/* one layout from tablet to wide, so nothing jumps while resizing */
@media(min-width:701px){.hero .num{left:28px!important;right:auto!important;top:auto!important;bottom:162px!important}.hero .badge{left:20px!important;right:auto!important;top:auto!important;bottom:34px!important;width:118px!important;height:118px!important}.hero .pick{left:178px!important;right:auto!important;top:auto!important;bottom:30px!important;translate:none!important;width:auto!important;height:auto!important}.hero .pick li{position:static!important;rotate:none!important}.hero .pick li button{position:static!important;translate:none!important;font-size:13px!important;line-height:1.9!important}
.hero .spirit{left:auto!important;right:24px!important;translate:none!important;height:300px!important;bottom:-90px!important}.hero .say{right:200px!important;bottom:120px!important;max-width:240px!important;font-size:15px!important}}
/* smooth resizing */
@media(min-width:701px){.hero .tate{left:max(50%,440px)!important}.hero .spirit{height:clamp(220px,27vw,300px)!important}.hero .num,.hero .pick,.hero .tate{animation:fadein .5s ease both}}
@media(max-width:700px){.hero .hero-cta,.hero .tate{animation:fadein .5s ease both}}
#top h1 span.moon{transition:font-size .3s ease}.hero .spirit{transition:height .3s ease,right .3s ease,bottom .3s ease}.hero .badge,.hero .num,.hero .pick,.hero .tate{transition:left .3s ease,bottom .3s ease}
@keyframes fadein{from{opacity:0}}
/* pull the cat and the left group towards the middle, more on wider screens */
@media(min-width:701px){.hero{--in:clamp(0px,calc((100vw - 800px) * .3),300px)}.hero .num{left:calc(28px + var(--in))!important}.hero .badge{left:calc(20px + var(--in))!important}.hero .pick{left:calc(178px + var(--in))!important}.hero .spirit{right:calc(24px + var(--in))!important}.hero .say{right:calc(200px + var(--in))!important}.hero .tate{left:max(50%,calc(462px + var(--in)))!important}}
@media(min-width:1500px){.nav nav{font-size:1.3vw!important}.nav .mark{font-size:1.55vw!important}.nav .cta{font-size:1.1vw!important;padding:.55em 1.3em!important}.nav nav{gap:2vw!important}}
/* big screens: the whole top scales as one composition around the centre */
@media(min-width:1200px){
#top{height:35vw!important;min-height:420px!important}
.hero h1{padding-top:6vw!important}
#top h1 span.moon{font-size:20.7vw!important}
.hero h1::after{font-size:1.2vw!important;margin-top:-3.6vw!important}
.hero .badge{width:9.4vw!important;height:9.4vw!important;left:calc(50% - 36vw)!important;bottom:2.8vw!important}
.hero .num{left:calc(50% - 36vw)!important;bottom:13vw!important;font-size:5vw!important}
.hero .num small{font-size:1.15vw!important}
.hero .pick{left:calc(50% - 24.5vw)!important;bottom:2.6vw!important}
.hero .pick li button{font-size:1.08vw!important}
.hero .tate{left:50%!important;bottom:4.4vw!important;font-size:1.45vw!important}
.hero .spirit{height:25vw!important;right:calc(50% - 39vw)!important;bottom:-7.5vw!important}
.hero .say{right:calc(50% - 25vw)!important;bottom:10vw!important;font-size:1.2vw!important;max-width:20vw!important}
}
/* the left group lines up with the logo */
@media(min-width:701px){.hero .num{left:var(--pad)!important}.hero .badge{left:calc(var(--pad) - 16px)!important}.hero .pick{left:calc(var(--pad) + 104px)!important}.hero .tate{left:max(50%,450px)!important}}
@media(min-width:1200px){.hero .badge{left:calc(var(--pad) - 1.3vw)!important}.hero .pick{left:calc(var(--pad) + 7.9vw)!important}.hero .tate{left:50%!important}}
/* cat lines up with the Contact button; its speech bubble sits above it */
@media(min-width:701px){.hero .spirit{right:calc(var(--pad) + 14px)!important}.hero .say{right:var(--pad)!important;bottom:222px!important;max-width:min(240px,calc(50vw - 175px))!important}}
@media(min-width:1200px){.hero .spirit{right:calc(var(--pad) + .8vw)!important}.hero .say{right:var(--pad)!important;bottom:18.2vw!important;max-width:20vw!important}}
@media(max-width:700px){#top{height:510px!important}.hero .say{top:250px!important;bottom:auto!important;right:14px!important;max-width:calc(100vw - 28px)!important;font-size:13px!important;padding:11px 16px!important}}
/* everything glides while the window changes size */
@media(prefers-reduced-motion:no-preference){
.hero{--g:.5s cubic-bezier(.22,.8,.3,1)}
#top{transition:height var(--g),min-height var(--g)}
#top h1,#top h1 span.moon{transition:font-size var(--g),padding var(--g)}
.hero h1::after{transition:font-size var(--g),margin var(--g)}
.hero .badge{transition:left var(--g),bottom var(--g),width var(--g),height var(--g)}
.hero .num,.hero .num small,.hero .pick,.hero .pick li button,.hero .tate{transition:left var(--g),right var(--g),bottom var(--g),top var(--g),font-size var(--g),translate .2s}
.hero .spirit{transition:right var(--g),bottom var(--g),height var(--g),left var(--g),transform .3s}
.hero .say{transition:right var(--g),bottom var(--g),top var(--g),font-size var(--g),max-width var(--g),opacity .25s,transform .25s cubic-bezier(.3,1.5,.5,1)}
.nav nav,.nav .mark,.nav .cta{transition:font-size var(--g),gap var(--g),padding var(--g)}
}
/* the bubble's tail points at the cat's head */
@media(min-width:701px){.hero .say{right:calc(var(--pad) + clamp(87px,10.7vw,118px) - 34px)!important;bottom:calc(clamp(220px,27vw,300px) - 104px)!important;max-width:230px!important;width:max-content;font-size:12.5px!important;padding:9px 13px!important;letter-spacing:.02em!important}}
@media(min-width:1200px){.hero .say{right:calc(var(--pad) + 10.7vw - 44px)!important;bottom:18.2vw!important;max-width:19vw!important;font-size:1.1vw!important;padding:16px 26px!important}}
/* ring and category list read as one block: same height, same centre line */
@media(min-width:701px){.hero .badge{width:134px!important;height:134px!important;left:calc(var(--pad) - 15px)!important;bottom:26px!important}.hero .num{bottom:164px!important}.hero .pick{left:calc(var(--pad) + 142px)!important;bottom:41px!important}.hero .pick li{height:24px!important;margin:0!important}.hero .pick li button{line-height:24px!important;font-size:14px!important}}
@media(min-width:1200px){.hero .badge{width:10.6vw!important;height:10.6vw!important;left:calc(var(--pad) - 1.1vw)!important;bottom:2vw!important}.hero .num{bottom:12.8vw!important}.hero .pick{left:calc(var(--pad) + 10.8vw)!important;bottom:3.05vw!important}.hero .pick li{height:1.95vw!important}.hero .pick li button{line-height:1.95vw!important;font-size:1.2vw!important}}
/* bubble hugs its text and breaks only between phrases */
@media(min-width:701px){.hero .say{width:max-content!important;word-break:auto-phrase;text-wrap:balance;text-align:center}}
@media(min-width:1200px){.hero .say{max-width:21vw!important;padding:14px 20px!important}}
@media(min-width:701px){.hero .hero-cta{display:none!important}}
@media(min-width:701px){.hero .pick{display:block!important}}
.credit{font-size:12px;opacity:.65;padding:16px var(--pad) 0}
@media(max-width:700px){.hero h1{font-size:20vw;padding-top:96px}.hero h1::after{font-size:10px;letter-spacing:.24em}.nav nav a[href^="#"]:not(.cta){display:none}.mark{white-space:nowrap}}
#service li p{font-size:14px}
#about{padding:clamp(64px,10vw,140px) var(--pad)}
.facts div{display:grid;grid-template-columns:200px 1fr;gap:20px;padding:18px 0;border-top:1px solid var(--line)}
.facts dt{font:13px "DM Mono",monospace;opacity:.6}.sub{margin:56px 0 16px;font:800 24px "Shippori Mincho B1",serif}
.group{scroll-margin-top:140px}
`;

mkdirSync(new URL('./v3/en/', import.meta.url), { recursive: true });
out('./v3/style.css', read('../Agorin Studio/_old_design/style.css') + extra);
out('./v3/main.js', script('ja'));
out('./v3/main.en.js', script('en'));
out('./v3/index.html', page('ja', '../'));
out('./v3/en/index.html', page('en', '../../'));
console.log('v3 built');

// node zen3.mjs --live → writes the published site into v2/ (the folder GitHub Pages deploys).
// Don't run build.mjs afterwards: it would put the old design back.
if (process.argv.includes('--live')) {
  const url = 'https://flafstar.github.io/portfolio/';
  for (const [lang, file, base] of [['ja', './v2/index.html', ''], ['en', './v2/en/index.html', '../']]) {
    const src = page(lang, base).split(base + 'v2/assets/').join(base + 'assets/').split(base + 'v3/').join(base);
    const title = src.match(/<title>(.*?)<\/title>/)[1], desc = src.match(/name="description" content="(.*?)"/)[1];
    const head = [
      '<meta name="theme-color" content="#0c0c0c">',
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="' + title + '">',
      '<meta property="og:description" content="' + desc + '">',
      '<meta property="og:image" content="' + url + 'assets/s-main-' + lang + '.jpg">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<link rel="alternate" hreflang="ja" href="' + url + '">',
      '<link rel="alternate" hreflang="en" href="' + url + 'en/">',
      "<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%230c0c0c'/%3E%3Ccircle cx='12' cy='12' r='6' fill='%23ff5a36'/%3E%3C/svg%3E\">",
    ].join('\n');
    out(file, src.replace('</title>', '</title>' + head));
  }
  out('./v2/style.css', read('./v3/style.css'));
  out('./v2/main.js', read('./v3/main.js'));
  out('./v2/main.en.js', read('./v3/main.en.js'));
  console.log('live → v2/');
}
