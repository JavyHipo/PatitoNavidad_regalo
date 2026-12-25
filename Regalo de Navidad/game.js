/* =========================================================
   El regalo navideño del patito — game.js
   ========================================================= */
(() => {
  'use strict';

  // ---------- Assets (mismo directorio) ----------
  const BG_SRC = 'personaje,%20fondo%20y%20regalo.jpeg';

  // ---------- Canvas ----------
  const W = 320, H = 240;
  const cvs = document.getElementById('game');
  const ctx = cvs.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const $ = (id) => document.getElementById(id);
  const dialog = $('dialog'), dialogName = $('dialogName'), dialogText = $('dialogText');
  const heart = $('heart'), heatLabel = $('heatLabel');
  const startScreen = $('startScreen'), finale = $('finale');

  // ---------- Paleta ----------
  const PAL = {
    Y: '#f7d23e', L: '#fde98a', O: '#f08a24', K: '#2a1a10', R: '#d63a3a',
    W: '#ffffff', G: '#1f5a35', g: '#3f8a45', B: '#7a4a24', b: '#a86a3a',
    S: '#eef6ff', s: '#c9dcef', A: '#8f969c', a: '#b8bec3', P: '#e8463a',
    p: '#ff8a7a', U: '#4a7be0', u: '#8fb4ff', C: '#f2c14e', c: '#c98d1e',
    M: '#b8452e', m: '#f4e6c8', D: '#8f1f1f',
  };

  // ---------- Sprites pixel ----------
  const DUCK_A = [
    '.........RRR....',
    '........RRRRRW..',
    '.......WWWWW.WW.',
    '.......YYYYY....',
    '......YYYYYYY...',
    '......YYYKYYYOO.',
    '......YYYYYYOOO.',
    '..Y...YYYYYYY...',
    '.YYY.YYYYYYY....',
    '.YYYYYYYYYYYY...',
    '.YYYYLLLYYYYY...',
    '..YYYYLLYYYYY...',
    '...YYYYYYYYY....',
    '.....O...O......',
    '....OO..OO......',
  ];
  const DUCK_B = DUCK_A.slice(0, 13).concat(['.....O....O.....', '....OO...OO.....']);

  const GIFT_BOX = [
    'RRRRRCCRRRRR',
    'RRRRRCCRRRRR',
    'RRPRRCCRRRPR',
    'RRRRRCCRRRRR',
    'CCCCCCCCCCCC',
    'RRRRRCCRRRRR',
    'RPRRRCCRRPRR',
    'RRRRRCCRRRRR',
    'DDDDDccDDDDD',
  ];
  const GIFT_LID = [
    '...CC..CC.....',
    '..C..CC..C....',
    '...CCCCCC.....',
    'RRRRRRCCRRRRRR',
    'DDDDDDccDDDDDD',
  ];
  const PINE = [
    '.....S.....',
    '....SGS....',
    '...GSGGS...',
    '..SSGGGSS..',
    '...GGGSG...',
    '..GSGGGGS..',
    '.SSGGSGGSS.',
    '..GGGGGSG..',
    '.GSGGGGGGS.',
    'SSGGGSGGGSS',
    '.....B.....',
    '.....B.....',
  ];
  const MUSH = [
    '.MMMM.......',
    'MmMMmM.MMM..',
    'MMMMMMMmMMM.',
    '..mm...MMMM.',
    '..mm....mm..',
    '..mm....mm..',
  ];
  const POINS = [
    '..P...P..',
    '.PpP.PpP.',
    '..PPCPP..',
    '.PpPPPpP.',
    '..P.g.P..',
    '....g....',
    '...ggg...',
  ];
  const ROCKS = [
    '...aaaa.......',
    '..aSSSAa......',
    '.aAaaAAAa.aa..',
    '.AAAAAAAAaSSa.',
    'AAAAAAAAAAAAA.',
  ];
  const BLUE = [
    '.u.u...',
    'uUuUu..',
    '.uCu.u.',
    '..g.uUu',
    '..g..u.',
    '.ggg.g.',
  ];

  function makeSprite(map, outline = true) {
    const h = map.length, w = map[0].length;
    const c = document.createElement('canvas');
    c.width = w + 2; c.height = h + 2;
    const x = c.getContext('2d');
    if (outline) {
      x.fillStyle = '#2a1a10';
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (map[j][i] !== '.') x.fillRect(i, j, 3, 3);
      }
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const ch = map[j][i];
      if (ch !== '.') { x.fillStyle = PAL[ch]; x.fillRect(i + 1, j + 1, 1, 1); }
    }
    return c;
  }
  const SPR = {
    duckA: makeSprite(DUCK_A), duckB: makeSprite(DUCK_B),
    box: makeSprite(GIFT_BOX), lid: makeSprite(GIFT_LID),
    pine: makeSprite(PINE), mush: makeSprite(MUSH), poins: makeSprite(POINS),
    rocks: makeSprite(ROCKS), blue: makeSprite(BLUE),
  };

  // ---------- Fondo: imagen + capa de nieve ----------
  const bgImg = new Image();
  bgImg.src = BG_SRC;
  const bgLayer = document.createElement('canvas');
  bgLayer.width = W; bgLayer.height = H;
  let bgReady = false;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function buildBackground() {
    const x = bgLayer.getContext('2d');
    x.imageSmoothingEnabled = true;
    if (bgImg.complete && bgImg.naturalWidth) x.drawImage(bgImg, 0, 0, W, H);
    else { x.fillStyle = '#3f7a45'; x.fillRect(0, 0, W, H); }
    x.imageSmoothingEnabled = false;

    // Tinte invernal
    x.fillStyle = 'rgba(210,230,255,0.18)';
    x.fillRect(0, 0, W, H);

    // Arbusto nevado (tapa al patito de la ilustración)
    const bush = (cx, cy, r) => {
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (i * i + j * j <= r * r) {
          x.fillStyle = (i + j) % 3 === 0 ? PAL.g : PAL.G;
          x.fillRect(cx + i, cy + j, 1, 1);
          if (j < -r * 0.45 && Math.random() < 0.85) { x.fillStyle = Math.random() < .3 ? PAL.s : PAL.S; x.fillRect(cx + i, cy + j, 1, 1); }
        }
      }
    };
    [[110, 104, 13], [128, 96, 15], [148, 94, 16], [166, 102, 13], [138, 110, 14], [120, 112, 11], [160, 113, 11]]
      .forEach(([a, b, r]) => bush(a, b, r));

    // Suelo nevado con borde irregular
    let edge = 118;
    for (let i = 0; i < W; i++) {
      if (i % 4 === 0) edge = 116 + Math.round(Math.sin(i * 0.11) * 3 + rand(-1.5, 1.5));
      for (let j = edge; j < H; j++) {
        const n = Math.random();
        x.fillStyle = n < 0.06 ? PAL.s : n < 0.09 ? '#ffffff' : n < 0.12 ? '#dbe8f6' : PAL.S;
        x.globalAlpha = j < edge + 2 ? 0.75 : 0.93;
        x.fillRect(i, j, 1, 1);
      }
    }
    x.globalAlpha = 1;
    // Sendero de huellas sutil
    x.fillStyle = '#d4e3f3';
    for (let i = 0; i < 40; i++) {
      const t = i / 40;
      const px = 40 + t * 240, py = 200 - Math.sin(t * Math.PI) * 50;
      x.fillRect(Math.round(px), Math.round(py), 2, 1);
    }
    // Nieve en copas de los árboles
    // (sin getImageData para que funcione abriendo el archivo directamente)
    x.fillStyle = 'rgba(255,255,255,0.55)';
    for (let k = 0; k < 260; k++) {
      x.fillRect((Math.random() * W) | 0, (Math.random() * 112) | 0, 2, 1);
    }
    bgReady = true;
  }
  bgImg.onload = buildBackground;
  bgImg.onerror = buildBackground;

  // ---------- Mundo ----------
  const GIFT = { x: 292, y: 160 };
  const HINTS = [
    { name: 'Pino nevado', spr: 'pine', x: 34, y: 168,
      text: '¡Jo, jo, jo! El regalo no está bajo este pino... El viento del norte me dijo que rodó hacia donde sale el sol: ¡al ESTE!' },
    { name: 'Hongos', spr: 'mush', x: 88, y: 214,
      text: 'Los hongos susurran: "Vimos pasar algo rojo con un moño dorado... iba camino a un árbol grande y viejo."' },
    { name: 'Nochebuena', spr: 'poins', x: 196, y: 136,
      text: '¡Somos nochebuenas, rojas como el regalo! Sigue más a la DERECHA, donde termina el camino de nieve.' },
    { name: 'Rocas', spr: 'rocks', x: 168, y: 222,
      text: 'Bajo nosotras solo hay nieve fría, brrr... El regalo se esconde junto al TRONCO GIGANTE de la derecha, ¡pero no tan abajo!' },
    { name: 'Flor de invierno', spr: 'blue', x: 252, y: 206,
      text: '¡Ya casi! ¿Sientes cómo late tu corazón? Sube un poquito, pegadito al gran tronco... ✨' },
  ];

  // ---------- Estado ----------
  let state = 'title'; // title | play | dialog | opening | end
  const duck = { x: 60, y: 200, vz: 0, z: 0, face: 1, walk: 0, moving: false };
  let quack = 0, giftVis = 0, openT = 0, t = 0, typing = null;
  const keys = {};
  const particles = [];

  function reset() {
    Object.assign(duck, { x: 60, y: 200, vz: 0, z: 0, face: 1, walk: 0 });
    quack = 0; giftVis = 0; openT = 0; particles.length = 0;
    HINTS.forEach(h => h.read = false);
    dialog.classList.add('hidden');
  }

  // ---------- Entrada ----------
  const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  addEventListener('keydown', (e) => {
    if (KEYMAP[e.code]) { keys[KEYMAP[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) action(); }
  });
  addEventListener('keyup', (e) => { if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false; });

  document.querySelectorAll('.dir').forEach(btn => {
    const d = btn.dataset.dir;
    const on = (e) => { e.preventDefault(); keys[d] = true; btn.classList.add('active'); };
    const off = (e) => { e.preventDefault(); keys[d] = false; btn.classList.remove('active'); };
    btn.addEventListener('pointerdown', on);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, off));
  });
  $('actionBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); action(); });
  dialog.addEventListener('click', action);

  $('startBtn').addEventListener('click', () => {
    Audio8.init(); Audio8.blip(880);
    startScreen.classList.add('hidden');
    reset(); state = 'play';
  });
  $('replayBtn').addEventListener('click', () => {
    Audio8.stop();
    finale.classList.add('hidden');
    reset(); state = 'play';
  });

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  function action() {
    if (state === 'dialog') {
      if (typing) { finishTyping(); return; }
      dialog.classList.add('hidden'); state = 'play'; Audio8.blip(520); return;
    }
    if (state !== 'play') return;
    if (dist(duck, GIFT) < 22) { openGift(); return; }
    const near = HINTS.find(h => dist(duck, h) < 26);
    if (near) { showDialog(near); return; }
    // ¡Cuac!
    if (duck.z === 0) duck.vz = 2.6;
    quack = 70;
    Audio8.quack();
  }

  function showDialog(h) {
    h.read = true;
    state = 'dialog';
    dialogName.textContent = h.name;
    dialogText.textContent = '';
    dialog.classList.remove('hidden');
    Audio8.blip(660);
    let i = 0;
    clearInterval(typing);
    typing = setInterval(() => {
      dialogText.textContent = h.text.slice(0, ++i);
      if (i % 3 === 0) Audio8.tick();
      if (i >= h.text.length) finishTyping(h.text);
    }, 28);
    typing.full = h.text;
    dialogText.dataset.full = h.text;
  }
  function finishTyping() {
    clearInterval(typing); typing = null;
    dialogText.textContent = dialogText.dataset.full;
  }

  function openGift() {
    state = 'opening'; openT = 0; giftVis = 1;
    Audio8.jingle();
    for (let i = 0; i < 140; i++) {
      particles.push({
        x: GIFT.x, y: GIFT.y - 12, vx: rand(-2.2, 2.2), vy: rand(-4.5, -1),
        c: ['#d63a3a', '#f2c14e', '#ffffff', '#3f8a45', '#4a7be0', '#ff8a7a'][i % 6],
        life: rand(60, 140), s: Math.random() < .3 ? 2 : 1,
      });
    }
  }

  // ---------- Bucle ----------
  let last = performance.now(), heatTimer = 0, lastLabel = '';
  function loop(now) {
    const dt = Math.min(2, (now - last) / 16.67); last = now; t += dt;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function update(dt) {
    if (state === 'play') {
      let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      let dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      duck.moving = !!(dx || dy);
      if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
      const sp = 1.15 * dt;
      duck.x = Math.max(10, Math.min(W - 10, duck.x + dx * sp));
      duck.y = Math.max(126, Math.min(H - 4, duck.y + dy * sp));
      if (dx) duck.face = dx > 0 ? 1 : -1;
      if (duck.moving) duck.walk += dt;
    }
    // Salto
    if (duck.vz || duck.z > 0) {
      duck.z += duck.vz * dt; duck.vz -= 0.25 * dt;
      if (duck.z <= 0) { duck.z = 0; duck.vz = 0; }
    }
    if (quack > 0) quack -= dt;

    // Regalo aparece al acercarse
    const d = dist(duck, GIFT);
    const target = d < 45 ? 1 : 0;
    if (state !== 'opening' && state !== 'end') giftVis += (target - giftVis) * 0.06 * dt;

    // Indicador frío/caliente
    heatTimer -= dt;
    if (heatTimer <= 0 && (state === 'play' || state === 'dialog')) {
      heatTimer = 15;
      const k = 1 - Math.min(d / 260, 1);
      const labels = ['Congelado', 'Frío', 'Tibio', 'Caliente', '¡Quemando!'];
      const lab = labels[Math.min(4, Math.floor(k * 5))];
      const hue = 215 - k * 215;
      heart.style.color = `hsl(${hue}, 85%, ${60 - k * 5}%)`;
      heart.style.setProperty('--glow', `${Math.round(k * 10)}px`);
      if (lab !== lastLabel) {
        heart.style.setProperty('--beat', `${(1.7 - k * 1.45).toFixed(2)}s`);
        heatLabel.textContent = lab; lastLabel = lab;
      }
    }

    // Apertura
    if (state === 'opening') {
      openT += dt;
      if (openT % 6 < dt) for (let i = 0; i < 6; i++) particles.push({
        x: GIFT.x + rand(-6, 6), y: GIFT.y - 14, vx: rand(-1.5, 1.5), vy: rand(-3, -1),
        c: Math.random() < .5 ? '#f2c14e' : '#fff6a0', life: rand(30, 60), s: 1,
      });
      if (openT > 150) {
        state = 'end';
        finale.classList.remove('hidden');
        heatLabel.textContent = '¡Encontrado!';
      }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.08 * dt; p.vx *= 0.99;
      p.life -= dt;
      if (p.life <= 0 || p.y > H) particles.splice(i, 1);
    }
  }

  // ---------- Dibujo ----------
  function drawSprite(spr, x, y, scale = 2, flip = false) {
    const w = spr.width * scale, h = spr.height * scale;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(spr, -w / 2, -h, w, h);
    ctx.restore();
  }
  function shadow(x, y, w) {
    ctx.fillStyle = 'rgba(60,90,130,0.28)';
    ctx.fillRect(Math.round(x - w / 2), Math.round(y - 1), w, 3);
    ctx.fillRect(Math.round(x - w / 2 + 2), Math.round(y - 2), w - 4, 5);
  }
  function sparkle(x, y, c, s = 1) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y - s, 1, 1 + 2 * s);
    ctx.fillRect(x - s, y, 1 + 2 * s, 1);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    if (bgReady) ctx.drawImage(bgLayer, 0, 0);
    else { ctx.fillStyle = '#24435a'; ctx.fillRect(0, 0, W, H); }

    // Brillos navideños flotantes (dorados y rojos)
    for (let i = 0; i < 14; i++) {
      const a = (t * 0.02 + i * 1.7);
      const px = (i * 53 + Math.sin(a) * 10) % W, py = 20 + (i * 37) % 90 + Math.cos(a) * 4;
      if (Math.sin(t * 0.08 + i) > 0.6) sparkle(px | 0, py | 0, i % 2 ? '#f2c14e' : '#ff6a5a', 1);
    }

    // Lista de objetos ordenados por profundidad
    const objs = HINTS.map(h => ({ y: h.y, draw: () => drawHint(h) }));
    objs.push({ y: GIFT.y, draw: drawGift });
    objs.push({ y: duck.y, draw: drawDuck });
    objs.sort((a, b) => a.y - b.y).forEach(o => o.draw());

    // Partículas
    particles.forEach(p => { ctx.fillStyle = p.c; ctx.fillRect(p.x | 0, p.y | 0, p.s + 1, p.s + 1); });

    // Destello de apertura
    if (state === 'opening' || state === 'end') {
      const k = Math.min(1, openT / 40);
      ctx.save();
      ctx.globalAlpha = 0.35 * k;
      ctx.fillStyle = '#fff2a8';
      ctx.translate(GIFT.x, GIFT.y - 14);
      for (let i = 0; i < 10; i++) {
        ctx.rotate(Math.PI / 5 + t * 0.002);
        ctx.fillRect(0, -2, 120 * k, 4);
      }
      ctx.restore();
    }

    // Indicación de interacción
    if (state === 'play') {
      const near = dist(duck, GIFT) < 22 ? 'abrir' : HINTS.some(h => dist(duck, h) < 26) ? 'leer' : null;
      if (near) {
        const bob = Math.sin(t * 0.15) * 1.5;
        bubble(duck.x, duck.y - 38 - duck.z + bob, near === 'abrir' ? '¡Abrir! 🎁' : '¡?', '#f2c14e');
      }
    }
    if (quack > 0) bubble(duck.x + duck.face * 8, duck.y - 40 - duck.z, '¡Cuac!', '#ffffff');
  }

  function drawHint(h) {
    const pulse = (Math.sin(t * 0.07 + h.x) + 1) / 2;
    const w = SPR[h.spr].width * 2;
    // Halo suave
    ctx.save();
    ctx.globalAlpha = 0.18 + pulse * 0.22;
    ctx.fillStyle = h.read ? '#bfe3ff' : '#ffe27a';
    ctx.beginPath();
    ctx.ellipse(h.x, h.y - 2, w * 0.7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    shadow(h.x, h.y, w * 0.8);
    drawSprite(SPR[h.spr], h.x, h.y);
    // Chispitas
    const k = Math.floor(t / 10 + h.x) % 4;
    if (pulse > 0.4) sparkle(Math.round(h.x - w / 2 + ((k * 7) % w)), Math.round(h.y - SPR[h.spr].height * 2 + (k * 5) % 10), '#fff6a0', 1);
  }

  function drawGift() {
    if (giftVis < 0.02) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, giftVis);
    shadow(GIFT.x, GIFT.y, 24);
    let wob = state === 'play' && dist(duck, GIFT) < 30 ? Math.round(Math.sin(t * 0.4)) : 0;
    drawSprite(SPR.box, GIFT.x + wob, GIFT.y);
    // Tapa
    let ly = GIFT.y - SPR.box.height * 2 + 2, lx = GIFT.x + 2 + wob, rot = 0;
    if (state === 'opening' || state === 'end') {
      const k = Math.min(1, openT / 30);
      ly -= 40 * k - 10 * k * k; lx += 18 * k; rot = 0.6 * k;
    }
    ctx.translate(lx, ly); ctx.rotate(rot);
    drawSprite(SPR.lid, 0, 0);
    ctx.restore();
    if (giftVis > 0.5 && state === 'play' && Math.sin(t * 0.2) > 0.3) {
      sparkle(GIFT.x - 10, GIFT.y - 22, '#f2c14e', 1);
      sparkle(GIFT.x + 11, GIFT.y - 8, '#fff6a0', 1);
    }
  }

  function drawDuck() {
    shadow(duck.x, duck.y, 18 - Math.min(8, duck.z));
    const frame = duck.moving && Math.floor(duck.walk / 8) % 2 ? SPR.duckB : SPR.duckA;
    const bob = duck.moving ? Math.abs(Math.sin(duck.walk * 0.2)) * 1 : 0;
    drawSprite(frame, duck.x, duck.y - duck.z - bob, 2, duck.face < 0);
  }

  function bubble(x, y, text, bg) {
    ctx.font = '8px "Press Start 2P", monospace';
    const tw = Math.ceil(ctx.measureText(text).width) + 8;
    const bx = Math.round(Math.max(2, Math.min(W - tw - 2, x - tw / 2))), by = Math.round(y - 12);
    ctx.fillStyle = '#2a1a10';
    ctx.fillRect(bx - 1, by - 1, tw + 2, 14);
    ctx.fillRect(Math.round(x) - 2, by + 12, 5, 3);
    ctx.fillStyle = bg;
    ctx.fillRect(bx, by, tw, 12);
    ctx.fillRect(Math.round(x) - 1, by + 12, 3, 2);
    ctx.fillStyle = '#2a1a10';
    ctx.textBaseline = 'top';
    ctx.fillText(text, bx + 4, by + 2);
  }

  // ---------- Nieve de pantalla completa ----------
  const snowC = $('snow'), sctx = snowC.getContext('2d');
  let flakes = [];
  function resizeSnow() {
    snowC.width = Math.ceil(innerWidth / 3); snowC.height = Math.ceil(innerHeight / 3);
    const n = Math.round(snowC.width * snowC.height / 450);
    flakes = Array.from({ length: n }, () => ({
      x: Math.random() * snowC.width, y: Math.random() * snowC.height,
      v: rand(0.08, 0.3), s: Math.random() < 0.2 ? 2 : 1, ph: Math.random() * 6,
    }));
  }
  function snowLoop() {
    sctx.clearRect(0, 0, snowC.width, snowC.height);
    for (const f of flakes) {
      f.y += f.v; f.ph += 0.01;
      const x = f.x + Math.sin(f.ph) * 2;
      if (f.y > snowC.height) { f.y = -2; f.x = Math.random() * snowC.width; }
      sctx.fillStyle = f.s > 1 ? 'rgba(255,255,255,0.85)' : 'rgba(235,245,255,0.6)';
      sctx.fillRect(x | 0, f.y | 0, f.s, f.s);
    }
    requestAnimationFrame(snowLoop);
  }
  addEventListener('resize', resizeSnow);
  resizeSnow(); snowLoop();

  // ---------- Audio 8-bits (Web Audio API) ----------
  const Audio8 = (() => {
    let ac = null, master = null, timers = [];
    function init() {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.16; master.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
    }
    function tone(freq, start, dur, type = 'square', vol = 1, slideTo = null) {
      if (!ac) return;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, start);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      o.connect(g); g.connect(master);
      o.start(start); o.stop(start + dur + 0.02);
    }
    const now = () => (ac ? ac.currentTime : 0);
    const blip = (f) => { init(); tone(f, now(), 0.08, 'square', 0.6); };
    const tick = () => tone(1200, now(), 0.02, 'square', 0.15);
    const quack = () => {
      init();
      tone(700, now(), 0.12, 'sawtooth', 0.7, 380);
      tone(650, now() + 0.14, 0.1, 'sawtooth', 0.6, 360);
    };
    // Jingle Bells (8-bits)
    const N = { C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, B4: 493.9, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, C3: 130.8, G3: 196, F3: 174.6, D3: 146.8 };
    const MEL = [
      ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', .5], ['E5', 4],
      ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', .5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', .5], ['E5', .5],
      ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2],
      ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2],
      ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', .5], ['E5', 4],
      ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', .5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', .5], ['E5', .5],
      ['G5', 1], ['G5', 1], ['F5', 1], ['D5', 1], ['C5', 4],
    ];
    const BASS = ['C3', 'G3', 'C3', 'G3', 'C3', 'G3', 'C3', 'G3', 'F3', 'C3', 'C3', 'G3', 'D3', 'G3', 'G3', 'G3'];
    function jingle() {
      init(); stop();
      const beat = 0.22;
      let tt = now() + 0.15;
      // Fanfarria de apertura
      ['C5', 'E5', 'G5', 'C5'].forEach((n, i) => tone(N[n] * (i === 3 ? 2 : 1), tt + i * 0.08, 0.12, 'square', 0.5));
      tt += 0.5;
      const start = tt;
      MEL.forEach(([n, d]) => { tone(N[n], tt, d * beat * 0.9, 'square', 0.5); tt += d * beat; });
      const total = tt - start;
      for (let b = 0, bt = start; bt < start + total - 0.01; b++, bt += beat * 2) {
        const bn = N[BASS[Math.floor(b / 2) % BASS.length]];
        tone(bn, bt, beat * 1.6, 'triangle', 0.9);
      }
      // Campanitas
      for (let bt = start; bt < start + total; bt += beat * 2) tone(2093, bt + beat, 0.05, 'square', 0.12);
    }
    function stop() { if (ac) { master.disconnect(); master = ac.createGain(); master.gain.value = 0.16; master.connect(ac.destination); } }
    return { init, blip, tick, quack, jingle, stop };
  })();

  requestAnimationFrame(loop);
})();
