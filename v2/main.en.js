const figs = [...document.querySelectorAll('figure')];
for (const b of document.querySelectorAll('.filters button')) b.onclick = () => {
  document.querySelectorAll('.filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  figs.forEach((f) => (f.hidden = b.dataset.k !== 'all' && f.dataset.c !== b.dataset.k));
  document.querySelectorAll('.group').forEach((g) => (g.hidden = !g.querySelector('figure:not([hidden])')));
};

const lb = document.getElementById('lb');
let cur = 0;
const shown = () => figs.filter((f) => !f.hidden);
const show = (i) => {
  const list = shown();
  cur = (i + list.length) % list.length;
  const { full, video, steam } = list[cur].querySelector('button').dataset, img = lb.querySelector('img'), fr = lb.querySelector('iframe');
  img.hidden = !!video;
  fr.hidden = !video;
  if (video) fr.src = `https://www.youtube.com/embed/${video}?autoplay=1`;
  else { fr.removeAttribute('src'); img.src = full; }
  lb.querySelector('p').textContent = list[cur].querySelector('img').alt;
  if (steam) lb.querySelector('p').insertAdjacentHTML('beforeend', ` <a href="${steam}" target="_blank" rel="noopener">View on Steam ↗</a>`);
};
figs.forEach((f) => (f.querySelector('button').onclick = () => { show(shown().indexOf(f)); lb.showModal(); }));
lb.querySelector('.x').onclick = () => lb.close();
lb.querySelector('.p').onclick = () => show(cur - 1);
lb.querySelector('.n').onclick = () => show(cur + 1);
lb.onclick = (e) => { if (e.target === lb) lb.close(); };
addEventListener('keydown', (e) => {
  if (lb.open && e.key === 'ArrowLeft') show(cur - 1);
  if (lb.open && e.key === 'ArrowRight') show(cur + 1);
});

const dot = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cur', textContent: 'VIEW' }));
addEventListener('pointermove', (e) => {
  dot.style.translate = `${e.clientX}px ${e.clientY}px`;
  dot.classList.toggle('on', !!e.target.closest('figure button, .strip img') && !e.target.closest('.decks .group:not(.open)'));
});
addEventListener('scroll', () => dot.classList.remove('on'), { passive: true });
lb.addEventListener('close', () => { dot.classList.remove('on'); lb.querySelector('iframe').removeAttribute('src'); });
figs.forEach((f) => f.querySelector('button').addEventListener('click', () => dot.classList.remove('on')));

// parallax: title letters drift at different depths on scroll and with the mouse
document.querySelector('.hero').insertAdjacentHTML('beforeend', '<svg class="badge" viewBox="0 0 160 160" aria-hidden="true"><defs><path id="ring" d="M80 80m-60 0a60 60 0 1 1 120 0a60 60 0 1 1-120 0"/></defs><circle cx="80" cy="80" r="30"/><text><textPath href="#ring" textLength="374">ZEN · OSAKA · GRAPHIC DESIGNER ·</textPath></text></svg>');

const pick = document.querySelector('.hero').appendChild(Object.assign(document.createElement('ul'), { className: 'pick' }));
for (const b of document.querySelectorAll('.filters button:not([data-k=all])')) {
  const go = Object.assign(document.createElement('button'), { textContent: b.firstChild.textContent });
  go.onclick = () => b.click();
  const li = pick.appendChild(document.createElement('li'));
  li.style.setProperty('--t', `${(pick.children.length - 1) * 16 - 52}deg`);
  go.style.setProperty('--d', `${0.5 + (pick.children.length - 1) * 0.09}s`);
  li.appendChild(go);
}

const hero = document.querySelector('.hero'), letterN = hero.querySelector('.l2');
const base = letterN.appendChild(Object.assign(document.createElement('i'), { style: 'display:inline-block;width:0;height:0' }));
const align = () => hero.style.setProperty('--off', `${hero.clientHeight - letterN.offsetTop - base.offsetTop}px`);



const english = { all: 'All', game: 'Mochika', poster: 'Poster', menu: 'Menu', digital: 'Digital', web: 'Print' };
const filterButtons = [...document.querySelectorAll('.filters button')];
filterButtons.forEach((b) => (b.dataset.en = english[b.dataset.k]));
[...pick.querySelectorAll('button')].forEach((b, i) => (b.dataset.en = filterButtons[i + 1].dataset.en));
const words = '<span>Graphic Design ✳ Poster ✳ Menu ✳ Digital ✳ Print ✳ Graphic Design ✳ Poster ✳ Menu ✳ Digital ✳ Print ✳</span>';
document.querySelector('.strip').insertAdjacentHTML('afterend', `<div class="tape" aria-hidden="true"><div>${words}${words}</div></div>`);


// lava lamp: soft blobs that drift and merge behind the title
const blobs = [[8, 14, 17, 0], [24, 9, 23, -19], [40, 17, 29, -6], [56, 8, 19, -15], [66, 15, 25, -24], [80, 11, 21, -3], [33, 6, 15, -9]]
  .map(([x, s, d, t]) => `<i style="left:${x}%;width:${s}vw;--d:${d}s;--t:${t}s"></i>`).join('');
hero.insertAdjacentHTML('afterbegin', `<div class="lava" aria-hidden="true">${blobs}<svg width="0" height="0"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="28"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg></div>`);






// flowing stripes and a red sun with thin streaks, in the spirit of Zen's reference (own drawing)
const bump = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));
const stripe = (i) => {
  const base = 30 + i * 46, amp = Math.min(1, i / 7);
  const d = Array.from({ length: 81 }, (_, k) => {
    const x = -40 + k * 21;
    const y = base + amp * (-95 * bump(x, 330 + i * 9, 170) + 70 * bump(x, 850 - i * 6, 230) - 120 * bump(x, 1290 + i * 4, 150) + 14 * Math.sin(x / 90 + i * 0.7));
    return `${x},${y.toFixed(1)}`;
  }).join('L');
  return `<path d="M${d}" stroke-width="${(3 + 17 * Math.abs(Math.sin(i * 0.55))).toFixed(1)}"/>`;
};
const streaks = [[1010, 150, 70], [700, 300, 110], [1180, 318, 190], [640, 392, 240], [1140, 396, 90], [1080, 505, 130]]
  .map(([x, y, w]) => `<path d="M${x},${y}q${w / 4},-7 ${w / 2},0t${w / 2},-2q${-w / 3},9 ${-w * 0.6},6z"/>`).join('');
hero.insertAdjacentHTML('afterbegin', `<svg class="sea" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><filter id="ragged"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter><g class="stripes" filter="url(#ragged)" fill="none" stroke="#f3f2ee">${Array.from({ length: 20 }, (_, i) => stripe(i)).join('')}</g><g filter="url(#ragged)" fill="#c9301a"><circle cx="985" cy="340" r="150"/>${streaks}</g></svg>`);



// abstract flowing ink: domain-warped noise on a small WebGL canvas
{
  const c = document.createElement('canvas'), gl = c.getContext('webgl');
  if (gl) {
    c.className = 'flow'; c.setAttribute('aria-hidden', 'true'); hero.prepend(c);
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 r;uniform float t;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return v;}
      void main(){vec2 p=gl_FragCoord.xy/r.y*1.6;float s=t*.02;
        vec2 q=vec2(fbm(p+s),fbm(p+vec2(5.2,1.3)-s));
        vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+s*1.4),fbm(p+3.*q+vec2(8.3,2.8)-s));
        float f=fbm(p+3.*w);
        float v=smoothstep(.34,.78,f)*.11+smoothstep(.02,0.,abs(f-.52))*.035;
        gl_FragColor=vec4(vec3(.035+v),1.);}`));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't');
    const draw = (t) => {
      const w = Math.ceil(hero.clientWidth / 2), hh = Math.ceil(hero.clientHeight / 2);
      if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; gl.viewport(0, 0, w, hh); }
      gl.uniform2f(uR, w, hh); gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    draw(8);
    const tick = (ms) => { if (scrollY < innerHeight) draw(8 + ms / 1000); requestAnimationFrame(tick); };
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(tick);
  }
}

// sprayed cat (our own drawing): blurred shapes dissolved into grain
{
  const W = 600, H = 760, src = document.createElement('canvas'), out = document.createElement('canvas');
  src.width = out.width = W; src.height = out.height = H;
  const a = src.getContext('2d'), b = out.getContext('2d');
  const body = new Path2D('M165,120C200,140 228,170 245,195C280,185 320,185 355,195C372,170 400,140 435,120C448,165 452,220 440,265C465,320 455,385 420,420C475,480 495,580 450,690C380,715 220,715 160,680C105,610 120,500 185,425C145,385 132,320 160,265C148,220 152,165 165,120Z');
  const blob = (x, y, r, c) => { const g = a.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c + '00'); a.fillStyle = g; a.fillRect(0, 0, W, H); };
  a.filter = 'blur(14px)'; a.fillStyle = '#1668c8'; a.fill(body); a.filter = 'none';
  a.globalCompositeOperation = 'source-atop';
  blob(480, 150, 300, '#ff1f6b'); blob(520, 520, 280, '#ff5a3c'); blob(430, 690, 220, '#ffc21a'); blob(300, 370, 250, '#070a18'); blob(290, 330, 170, '#070a18');
  const s = a.getImageData(0, 0, W, H), d = b.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.random() * 16, t = Math.random() * 6.283;
    const sx = Math.max(0, Math.min(W - 1, (x + Math.cos(t) * r) | 0)), sy = Math.max(0, Math.min(H - 1, (y + Math.sin(t) * r) | 0));
    d.data.set(s.data.subarray((sy * W + sx) * 4, (sy * W + sx) * 4 + 4), (y * W + x) * 4);
  }
  b.putImageData(d, 0, 0);
  const spirit = document.createElement('div');
  spirit.className = 'spirit'; spirit.setAttribute('aria-hidden', 'true');
  spirit.append(out);
  // tail: its own sprayed layer so it can sway
  const tail = document.createElement('canvas'), tmp = document.createElement('canvas');
  tail.width = tmp.width = W; tail.height = tmp.height = H; tail.className = 'tail';
  const t2 = tmp.getContext('2d');
  t2.filter = 'blur(9px)'; t2.strokeStyle = '#5277b5'; t2.lineWidth = 46; t2.lineCap = 'round';
  t2.stroke(new Path2D('M400,625C495,605 535,500 505,405C488,345 500,300 540,295'));
  const ts = t2.getImageData(0, 0, W, H), td = tail.getContext('2d').createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.random() * 14, q = Math.random() * 6.283;
    const sx = Math.max(0, Math.min(W - 1, (x + Math.cos(q) * r) | 0)), sy = Math.max(0, Math.min(H - 1, (y + Math.sin(q) * r) | 0));
    td.data.set(ts.data.subarray((sy * W + sx) * 4, (sy * W + sx) * 4 + 4), (y * W + x) * 4);
  }
  tail.getContext('2d').putImageData(td, 0, 0);
  spirit.prepend(tail);
  // paws: soft furry mitts with three toe bumps, same sprayed grain
  const paws = document.createElement('canvas'), pt = document.createElement('canvas');
  paws.width = pt.width = W; paws.height = pt.height = H; paws.className = 'paws';
  const p2 = pt.getContext('2d');
  for (const x of [214, 386]) {
    const fur = p2.createLinearGradient(0, 378, 0, 432);
    fur.addColorStop(0, '#b4b4b4'); fur.addColorStop(1, '#4c4c4c');
    p2.filter = 'blur(2px)'; p2.fillStyle = fur;
    p2.fill(new Path2D(`M${x - 34},440C${x - 44},408 ${x - 34},390 ${x - 18},395C${x - 16},376 ${x + 16},376 ${x + 18},395C${x + 34},390 ${x + 44},408 ${x + 34},440Z`));
    p2.filter = 'blur(1.5px)'; p2.strokeStyle = 'rgba(20,20,20,.55)'; p2.lineWidth = 3; p2.lineCap = 'round';
    p2.stroke(new Path2D(`M${x - 17},397q3,8 2,17M${x + 17},397q-3,8 -2,17`));
  }
  const ps = p2.getImageData(0, 0, W, H), pd = paws.getContext('2d').createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.random() * 5, q = Math.random() * 6.283;
    const sx = Math.max(0, Math.min(W - 1, (x + Math.cos(q) * r) | 0)), sy = Math.max(0, Math.min(H - 1, (y + Math.sin(q) * r) | 0));
    pd.data.set(ps.data.subarray((sy * W + sx) * 4, (sy * W + sx) * 4 + 4), (y * W + x) * 4);
  }
  paws.getContext('2d').putImageData(pd, 0, 0);
  out.after(paws);
  spirit.insertAdjacentHTML('beforeend', '<i style="left:41%"></i><i style="left:59%"></i><svg class="whisk" viewBox="0 0 600 760"><path d="M262,338Q215,326 170,330M262,356Q215,356 174,370M268,372Q232,386 196,406"/><path d="M338,338Q385,326 430,330M338,356Q385,356 426,370M332,372Q368,386 404,406"/><path class="nose" d="M290,336h20l-10,11z"/><path class="mouth" d="M280,356q10,12 20,0q10,12 20,0"/></svg>');
  (hero.querySelector('.flow') || hero.firstChild).after(spirit);
  addEventListener('pointermove', (e) => {
    const box = spirit.getBoundingClientRect(), dx = e.clientX - (box.left + box.width / 2), dy = e.clientY - (box.top + box.height * 0.38), k = 9 / Math.max(200, Math.hypot(dx, dy));
    spirit.querySelectorAll('i').forEach((i) => (i.style.translate = `${dx * k}px ${dy * k}px`));
    spirit.querySelector('.whisk').style.translate = `${dx * k * 0.45}px ${dy * k * 0.45}px`;
  }, { passive: true });
}

// the cat comments on whatever you point at
{
  const cat = hero.querySelector('.spirit');
  const bubble = hero.appendChild(Object.assign(document.createElement('div'), { className: 'say' }));
  const lines = {
    cat: ['にゃ…見すぎにゃ。', 'うちの作品、見ていくにゃ？下にいっぱいあるにゃ。', 'よかったら、一緒にお仕事しませんかにゃ？', '撫でるのは有料にゃ。', '締切前は起こすにゃ。'],
    letter: ['その文字、爪とぎ用にゃ。', 'カーニング？ねこには関係ないにゃ。', '3ミリずれてる？…気のせいにゃ。'],
    pick: ['カテゴリがいっぱいにゃ。押して見てみるにゃ。', 'お目が高いにゃ。', 'それ、自信作にゃ。', 'まずはメニューにゃ。お腹すいた。'],
    badge: ['赤い玉…追いかけたいにゃ。', 'ぐるぐる回って目が回るにゃ。'],
    tate: ['いいこと言うにゃ。考えたのは私にゃ。'],
    nav: ['よかったら、一緒にお仕事しませんかにゃ？', 'お仕事の依頼にゃ？どうぞどうぞ！', '報酬はちゅ〜るでも可にゃ。'],
  };
  const zones = [['.hero h1 span', 'letter'], ['.pick li', 'pick'], ['.badge, .num', 'badge'], ['.tate', 'tate'], ['.nav a', 'nav']];
  let last = '', turn = 0, hide;
  const mouths = {
    '': 'M280,356q10,12 20,0q10,12 20,0',
    cat: 'M280,354q10,15 20,0q10,15 20,0',
    letter: 'M284,366q16,-10 32,0',
    pick: 'M280,354q10,15 20,0q10,15 20,0',
    badge: 'M300,358a7,8 0 1 0 .1,0z',
    tate: 'M284,362q18,8 32,-6',
    nav: 'M280,354q10,15 20,0q10,15 20,0',
    poke: 'M284,366q8,-8 16,0q8,8 16,0',
  };
  const mood = (k) => { cat.dataset.mood = k; cat.querySelector('.mouth').setAttribute('d', mouths[k]); };
  let gone = false;
  addEventListener('pointerdown', (e) => {
    const r = cat.getBoundingClientRect();
    if (gone || e.clientX < r.left + r.width * 0.2 || e.clientX > r.right - r.width * 0.2 || e.clientY < r.top + r.height * 0.15 || e.clientY > hero.getBoundingClientRect().bottom) return;
    gone = true;
    clearTimeout(hide);
    bubble.textContent = 'ひどいにゃ！もう帰る。';
    bubble.classList.add('on');
    cat.classList.add('talk');
    mood('poke');
    setTimeout(() => cat.classList.add('gone'), 1100);
    setTimeout(() => bubble.classList.remove('on'), 2200);
    setTimeout(() => { cat.classList.remove('gone'); mood('letter'); bubble.textContent = '…許したわけじゃないにゃ。'; bubble.classList.add('on'); }, 6000);
    setTimeout(() => { mood('cat'); bubble.textContent = 'でも…よかったら、一緒にお仕事しませんかにゃ？'; }, 8500);
    setTimeout(() => { gone = false; last = ''; bubble.classList.remove('on'); cat.classList.remove('talk'); mood(''); }, 12500);
  });
  addEventListener('pointermove', (e) => {
    const r = cat.getBoundingClientRect(), h = hero.getBoundingClientRect();
    const onCat = e.clientX > r.left + r.width * 0.2 && e.clientX < r.right - r.width * 0.2 && e.clientY > r.top + r.height * 0.15 && e.clientY < h.bottom;
    const key = onCat ? 'cat' : (zones.find(([sel]) => e.target.closest(sel)) || [])[1] || '';
    if (gone || key === last) return;
    last = key;
    clearTimeout(hide);
    if (key) {
      bubble.textContent = lines[key][turn++ % lines[key].length];
      bubble.classList.add('on');
      cat.classList.add('talk');
      mood(key);
    } else hide = setTimeout(() => { bubble.classList.remove('on'); cat.classList.remove('talk'); mood(''); }, 900);
  }, { passive: true });
}

// big slow bubbles in the upper part of the hero
hero.insertAdjacentHTML('afterbegin', `<div class="orbs" aria-hidden="true">${[[6, 6, 24, 19, 0], [34, -8, 30, 25, -8], [62, 16, 20, 17, -5], [80, -6, 26, 22, -13], [20, 38, 13, 15, -3]]
  .map(([x, y, w, d, t]) => `<i style="left:${x}%;top:${y}%;width:${w}vw;animation-duration:${d}s;animation-delay:${t}s"></i>`).join('')}</div>`);

// fur filter for the cat's speech bubble
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fur" x="-30%" y="-60%" width="160%" height="220%"><feTurbulence type="fractalNoise" baseFrequency=".22" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="22" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".8"/></filter></svg>');

// the cat shouts a welcome when the page opens
{
  const cat = hero.querySelector('.spirit'), bubble = hero.querySelector('.say');
  const text = 'ようこそにゃん！Zenの作品を見ていくにゃ！';
  setTimeout(() => {
    if (bubble.classList.contains('on')) return;
    bubble.textContent = text;
    bubble.classList.add('on');
    cat.classList.add('talk');
    cat.dataset.mood = 'cat';
    cat.querySelector('.mouth').setAttribute('d', 'M280,354q10,15 20,0q10,15 20,0');
    setTimeout(() => {
      if (bubble.textContent !== text) return;
      bubble.classList.remove('on'); cat.classList.remove('talk'); cat.dataset.mood = '';
    }, 4500);
  }, 900);
}

// back-to-top button, shown once you leave the first screen
{
  const top = document.body.appendChild(Object.assign(document.createElement('button'), { className: 'totop', type: 'button', innerHTML: '<svg viewBox="0 0 80 72" aria-hidden="true"><path class="head" d="M12,4C20,8 26,14 30,19C36,17 44,17 50,19C54,14 60,8 68,4C71,16 70,26 67,32C74,48 66,68 40,68C14,68 6,48 13,32C10,26 9,16 12,4Z"/><g class="eyes"><circle cx="29" cy="37" r="5"/><circle cx="51" cy="37" r="5"/></g><path class="line" d="M36,49l4,4l4,-4M22,48L4,45M22,53L6,57M58,48L76,45M58,53L74,57"/></svg><span>↑ TOP</span>' }));
  top.setAttribute('aria-label', 'ページの一番上へ');
  top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
  const show = () => top.classList.toggle('on', scrollY > innerHeight * 0.7);
  addEventListener('scroll', show, { passive: true });
  show();
}

// the same cat as the back-to-top button; it pipes up now and then
{
  const top = document.querySelector('.totop'), cat = hero.querySelector('.spirit'), mini = cat.cloneNode(true);
  const from = cat.querySelectorAll('canvas');
  mini.querySelectorAll('canvas').forEach((c, i) => c.getContext('2d').drawImage(from[i], 0, 0));
  mini.className = 'spirit mini';
  delete mini.dataset.mood;
  top.innerHTML = '';
  top.append(mini);
  const say = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'say2' }));
  const lines = ['見て見て、これがうちの作品にゃ！', 'カテゴリがいっぱいにゃ。押して見てみるにゃ。', 'おすすめはメニューにゃ。おいしそうにゃ。', '作品を押すと大きく見れるにゃ。', '上に戻るにゃ？押すにゃ。', 'いい作品あったにゃ？', 'よかったら、一緒にお仕事しませんかにゃ？', 'スクロールしすぎて目が回るにゃ。', 'まだ見るにゃ？えらいにゃ。'];
  let n = 0, timer, off;
  const smiles = 'M280,354q10,15 20,0q10,15 20,0';
  const face = (k) => {
    mini.dataset.mood = k;
    mini.querySelector('.mouth').setAttribute('d', { pick: smiles, cat: smiles, tate: 'M284,362q18,8 32,-6', poke: 'M284,366q8,-8 16,0q8,8 16,0', '': smiles, letter: 'M284,366q16,-10 32,0' }[k]);
  };
  top.addEventListener('pointerdown', () => face('cat'));
  const speak = () => { if (document.getElementById('contact').getBoundingClientRect().top < innerHeight) { say.classList.remove('on'); return; }
    say.textContent = lines[n++ % lines.length];
    // face matches the line
    const t = say.textContent, k = t.includes('お仕事') || t.includes('作品にゃ') ? 'cat' : t.includes('目が回る') ? 'poke' : t.includes('戻る') ? 'tate' : 'pick';
    face(k);
    say.classList.add('on');
    clearTimeout(off);
    off = setTimeout(() => { say.classList.remove('on'); face(''); }, 4000);
  };
  new MutationObserver(() => {
    const on = top.classList.contains('on');
    if (on && !timer) { off = setTimeout(speak, 1200); timer = setInterval(speak, 11000); }
    if (!on && timer) { clearInterval(timer); clearTimeout(off); timer = 0; say.classList.remove('on'); }
  }).observe(top, { attributes: true, attributeFilter: ['class'] });
  top.addEventListener('pointerenter', speak);
}

// the moving strip opens the same viewer
document.querySelector('.strip').addEventListener('click', (e) => {
  const src = e.target.getAttribute('src'), f = figs.find((x) => x.querySelector('img').getAttribute('src') === src);
  if (!f) return;
  if (f.hidden) document.querySelector('.filters button[data-k="all"]').click();
  dot.classList.remove('on');
  show(shown().indexOf(f));
  lb.showModal();
});

// local draft only: reload by itself after every rebuild
if (false) {
  const stamp = document.querySelector('script[src^="main.js"]').getAttribute('src');
  setInterval(async () => {
    const t = await fetch('index.html', { cache: 'no-store' }).then((r) => r.text()).catch(() => '');
    const now = t.match(/main\.js\?v=\d+/);
    if (now && now[0] !== stamp && !lb.open) location.reload();
  }, 2000);
}

// holographic cards: tilt toward the pointer and sweep a foil shine across
if (matchMedia('(hover: hover)').matches) for (const card of document.querySelectorAll('.grid figure button')) {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--x', x.toFixed(3));
    card.style.setProperty('--y', y.toFixed(3));
  });
  card.addEventListener('pointerleave', () => { card.style.removeProperty('--x'); card.style.removeProperty('--y'); });
}

// every theme is a deck of cards, zigzagging left and right; click one to deal it out
{
  const groups = [...document.querySelectorAll('#works .group')];
  const box = document.createElement('div');
  box.className = 'decks';
  groups[0].before(box);
  box.append(...groups);

  const zig = () => {
    const vis = groups.filter((g) => !g.hidden);
    vis.forEach((g, i) => g.classList.toggle('low', i % 2 === 1));
    if (vis.length === 1) vis[0].classList.add('open');
  };
  const set = (g, open) => {
    g.classList.toggle('open', open);
    if (open) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  for (const g of groups) {
    g.querySelectorAll('figure').forEach((f, i) => f.style.setProperty('--i', Math.min(i, 16)));
    const more = Object.assign(document.createElement('button'), { className: 'toggle', type: 'button' });
    g.querySelector('.grid').after(more);
    const label = () => (more.textContent = g.classList.contains('open') ? 'Close ×' : `Open deck (${g.querySelectorAll('figure').length})`);
    new MutationObserver(label).observe(g, { attributes: true, attributeFilter: ['class'] });
    label();
    more.onclick = () => {
      const open = !g.classList.contains('open');
      set(g, open);
      if (!open) g.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    // a closed deck opens instead of showing a single work
    g.querySelector('.grid').addEventListener('click', (e) => {
      if (g.classList.contains('open')) return;
      e.stopPropagation();
      e.preventDefault();
      set(g, true);
    }, true);
  }

  document.querySelector('.filters').addEventListener('click', () => {
    groups.forEach((g) => g.classList.remove('open'));
    zig();
  });
  zig();
}

// choosing a category deals its decks out straight away and brings them into view
for (const b of document.querySelectorAll('.filters button')) b.addEventListener('click', () => {
  setTimeout(() => {
    if (b.dataset.k !== 'all') document.querySelectorAll('.decks .group:not([hidden])').forEach((g) => g.classList.add('open'));
    const bar = document.querySelector('.filters').offsetHeight;
    scrollTo({ top: document.querySelector('.decks').getBoundingClientRect().top + scrollY - bar - 12, behavior: 'instant' });
  }, 30);
});

// soft wheel scrolling on desktop
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  let target = scrollY, raf = 0;
  const step = () => {
    const d = target - scrollY;
    if (Math.abs(d) < 1.5) { raf = 0; return; }
    scrollTo({ top: scrollY + Math.sign(d) * Math.max(1, Math.abs(d) * 0.14), behavior: 'instant' });
    raf = requestAnimationFrame(step);
  };
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || document.querySelector('dialog[open]') || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    if (!raf) target = scrollY;
    target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target + e.deltaY * (e.deltaMode ? 40 : 1)));
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: false });
  addEventListener('pointerdown', () => { cancelAnimationFrame(raf); raf = 0; });
}

addEventListener('scroll', () => {
  if (document.getElementById('contact').getBoundingClientRect().top < innerHeight - 80) document.querySelector('.say2')?.classList.remove('on');
}, { passive: true });

// contact stays within reach: a floating button once the header has scrolled away
{
  const b = document.body.appendChild(Object.assign(document.createElement('a'), { className: 'float-cta', href: '#contact', textContent: '✉ Contact Us' }));
  const check = () => b.classList.toggle('on', scrollY > innerHeight * 0.6 && document.getElementById('contact').getBoundingClientRect().top > innerHeight - 60);
  addEventListener('scroll', check, { passive: true });
  check();
}

// big contact button in the hero, beside the category list
document.querySelector('.hero').insertAdjacentHTML('beforeend', '<a class="hero-cta" href="#contact"><span>✉ Contact Us</span><small>Get in touch</small></a>');

// every Contact Us button opens a small mail card
{
  const link = document.querySelector('#contact .bigmail'), mail = link.getAttribute('href').replace('mailto:', '');
  const dlg = document.body.appendChild(Object.assign(document.createElement('dialog'), { className: 'mailbox' }));
  dlg.innerHTML = `<button class="shut" type="button" aria-label="閉じる">×</button><p class="k">Get in touch</p><h3>CONTACT US</h3><p class="adr">${mail}</p>
    <a href="https://mail.google.com/mail/?view=cm&fs=1&to=${mail}" target="_blank" rel="noopener">Write in Gmail</a>
    <a href="mailto:${mail}">Open mail app</a>
    <button class="copy" type="button">Copy address</button>`;
  for (const a of document.querySelectorAll('.nav .cta, .float-cta, .hero-cta')) a.addEventListener('click', (e) => { e.preventDefault(); copy.textContent = 'Copy address'; dlg.showModal(); });
  const copy = dlg.querySelector('.copy');
  copy.onclick = () => navigator.clipboard.writeText(mail).then(() => (copy.textContent = 'Copied ✓'), () => (copy.textContent = 'Select the address above'));
  dlg.querySelector('.shut').onclick = () => dlg.close();
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
document.querySelector('.mailbox h3').insertAdjacentHTML('beforebegin', '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/></svg>');

