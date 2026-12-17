/* Aldoria: castillo en exploración libre, llave de la mazmorra con reunión de 7 minutos y aldeanos rescatables.
   Se carga el último; envuelve las funciones del juego sin tocar a los héroes ni a los jefes. */
(function () {
  'use strict';
  const NAMES = ['Salón del Trono', 'Biblioteca', 'Gran Comedor', 'Armería', 'Pasillo Real', 'Alcoba Real', 'Laboratorio Arcano', 'Tesoro',
    'Patio de la Fuente', 'Gran Escalera', 'Capilla', 'Calabozos', 'Balcón', 'Sala Ritual', 'Bodega', 'Almenas'];
  const POOL = [['knight', 'skel', 'garg'], ['ghost', 'ghost', 'zombi'], ['skel', 'zombi', 'ghost'], ['knight', 'skel', 'knight'], ['ghost', 'skel'],
    ['ghost', 'zombi'], ['ghost', 'zombi', 'garg'], ['garg', 'knight'], ['zombi', 'skel', 'garg'], ['skel', 'skel', 'zombi'], ['ghost', 'skel', 'zombi'],
    ['skel', 'zombi', 'ghost'], ['garg', 'ghost'], ['ghost', 'zombi', 'knight'], ['skel', 'zombi'], ['knight', 'garg', 'skel']];
  const START = 9, DOOR = 11, BY = 318, LIMIT = 7 * 60000, KEYMOVE = 85000;
  const ART = ['el', 'la', 'el', 'la', 'el', 'la', 'el', 'el', 'el', 'la', 'la', 'los', 'el', 'la', 'la', 'las'];
  const placeOf = r => ART[r] + ' ' + NAMES[r];
  ['castle-moon', 'throne-gold', 'ritual'].forEach(n => { window.ALDORIA_SETTINGS[n] = Object.assign(new Image(), { src: './assets/' + n + '.webp' }); });
  const KIMG = Object.assign(new Image(), { src: './assets/llave.png' });
  window.drawKeyImg = function (x, y, w, t, glow) {
    if (!KIMG.complete || !KIMG.naturalWidth) return; const h = w * KIMG.naturalHeight / KIMG.naturalWidth;
    g.save(); g.imageSmoothingEnabled = true; g.translate(x, y); g.rotate(-.35 + Math.sin(t / 500) * .06);
    if (glow) { g.shadowColor = '#ffd166'; g.shadowBlur = 18 + 6 * Math.sin(t / 150); } g.drawImage(KIMG, -w / 2, -h / 2, w, h); g.restore();
  };
  const IM = NAMES.map((_, i) => Object.assign(new Image(), { src: './assets/room-' + String(i).padStart(2, '0') + '.webp' }));
  let RM = null, FP = [];

  /* ---------- aldeanos: el aspecto de siempre (los 4 ciudadanos de las cinemáticas) ---------- */
  const VIL = { free: [0, 1, 2, 3] };
  const VNAME = ['Tomás el granjero', 'Marta la cestera', 'el viejo Anselmo', 'la pequeña Elia'];
  const VGIFT = ['una llave de hierro con una hoja grabada', 'una llave de latón envuelta en un paño', 'una vieja llave que guardó toda su vida', 'una llavecita brillante que escondía en su delantal'];
  window.drawVillager = (i, x, y, h, t, flip) => drawCitizen(i, x, y, h, t, flip);
  function assignKeyRooms() {
    S.keyRooms = [...Array(16).keys()].filter(i => i !== START && i !== DOOR).sort(() => Math.random() - .5).slice(0, 4);
  }
  function rescueCine(i) {
    const e = ['👨‍🌾', '👩‍🌾', '🧓', '👧'][i % 4], b = stageBg(), hs = { heroes: 1, x: .3, y: .74, s: 100 };
    return [
      { bg: b.bg, fl: b.fl, art: [hs, { e, x: .7, y: .6, s: 120, a: 'zoom' }], who: VNAME[i % 4].replace(/^./, c => c.toUpperCase()), text: '¡Me habéis liberado! Gracias, valientes. Estaba seguro de que no volvería a ver el sol.' },
      { bg: b.bg, fl: b.fl, flash: '#ffd166', art: [hs, { e, x: .72, y: .6, s: 110 }, { keyimg: 1, x: .5, y: .45, s: 90 }], who: VNAME[i % 4].replace(/^./, c => c.toUpperCase()), text: 'Tomad ' + VGIFT[i % 4] + '. Abre ' + placeOf(S.keyRooms[i % 4]) + ' del castillo del Brujo. ' + (i < 3 ? '¡Id con cuidado y salvad a los demás!' : '¡Ahora, al castillo!') }
    ];
  }

  /* ---------- utilidades ---------- */
  const meP = () => (NET.role === 'guest' ? P[S.you] : P[0]);
  const viewRoom = () => { const m = meP(); return m && m.rm != null ? m.rm : START; };
  window.inRV = p => !(S.cur && S.cur.roam && S.roam) || p.rm == null || p.rm === viewRoom();
  const toast = (a, b) => { S.roam.toast = { a, b: b || '', u: now() + 4500 }; };
  const pname = p => (p.ai ? 'IA ' : 'J') + (p.ai ? '' : p.i + 1) + ' ' + p.c.n;
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- plano del castillo: cuadrícula 4x4 con pasos aleatorios ---------- */
  function genGraph() {
    const ex = Array.from({ length: 16 }, () => [-1, -1, -1, -1]); // izq, der, arriba, abajo
    const nb = i => { const r = i >> 2, c = i & 3, o = []; if (c > 0) o.push([i - 1, 0, 1]); if (c < 3) o.push([i + 1, 1, 0]); if (r > 0) o.push([i - 4, 2, 3]); if (r < 3) o.push([i + 4, 3, 2]); return o; };
    const link = (a, b, da, db) => { ex[a][da] = b; ex[b][db] = a; };
    const seen = new Set([START]), st = [START];
    while (st.length) { const a = st[st.length - 1], c = nb(a).filter(q => !seen.has(q[0])); if (!c.length) { st.pop(); continue; } const q = c[Math.random() * c.length | 0]; link(a, q[0], q[1], q[2]); seen.add(q[0]); st.push(q[0]); }
    for (let extra = 2, n = 0; extra > 0 && n++ < 90;) { const a = Math.random() * 16 | 0, o = nb(a), q = o[Math.random() * o.length | 0]; if (ex[a][q[1]] < 0) { link(a, q[0], q[1], q[2]); extra--; } }
    return ex;
  }
  function mkRoom(ex) {
    const R_ = ex[2] >= 0 ? [{ x: 0, y: TOP, w: W / 2 - 58, h: BY - TOP, inv: 1 }, { x: W / 2 + 58, y: TOP, w: W / 2 - 58, h: BY - TOP, inv: 1 }] : [{ x: 0, y: TOP, w: W, h: BY - TOP, inv: 1 }];
    return { E: [], B: [], PK: [], FX: [], R: R_, pop: 0, tn: 0 };
  }
  function placeKey(rm) { const k = S.roam.key; k.rm = rm; k.x = rnd(120, W - 120); k.y = rnd(BY + 50, H - 60); }
  function spawnEn(rm, elite) {
    const ro = RM[rm], pool = POOL[rm], t = pool[Math.random() * pool.length | 0], d = T[t]; if (!d) return;
    let x = 0, y = 0;
    for (let k = 0; k < 12; k++) { x = rnd(60, W - 60); y = rnd(BY + 36, H - 40); if (!P.some(p => p.alive && p.rm === rm && Math.hypot(p.x - x, p.y - y) < 200)) break; }
    const kk = 1 + .3 * lv;
    const em = elite ? 2.4 : 1; ro.E.push({ t, d, x, y, hp: d.hp * kk * em, max: d.hp * kk * em, sp: d.sp * Math.min(1.9, 1 + .08 * lv), r: d.r, sh: now() + rnd(800, 2000) });
  }
  function populate(rm, light) {
    const nIn = Math.max(1, P.filter(p => p.alive && p.rm === rm).length), base = 6 + (rm % 4) + (RM[rm].lk ? 4 : 0);
    const n = light ? 2 : Math.ceil(base * (.65 + .35 * nIn));
    for (let k = 0; k < n; k++) spawnEn(rm, RM[rm].lk && k < 2);
    RM[rm].pop = 1; RM[rm].tn = now() + 12000;
  }
  function roamInit() {
    const ex = genGraph(); RM = ex.map(mkRoom);
    if (!S.keyRooms) assignKeyRooms(); const nl = Math.min(4, S.keys.length), lock = Array(16).fill(0);
    S.keys.forEach(n => { lock[S.keyRooms[n]] = n + 1; });
    const pool = lock.map((l, i) => l ? i : -1).filter(i => i >= 0), kr = pool.length ? pool[Math.random() * pool.length | 0] : [...Array(16).keys()].filter(i => i !== START)[Math.random() * 15 | 0];
    S.roam = { ph: 1, kh: -1, te: 0, vis: Array(16).fill(0), ex, door: DOOR, key: { rm: kr, x: 0, y: 0 }, km: now() + KEYMOVE, toast: null, done: 0, tn: 0, ta: 0, lock, open: Array(16).fill(0), ku: nl, tt: 0 };
    lock.forEach((l, i) => { if (l) RM[i].lk = 1; });
    placeKey(kr);
    if (nl) toast('Salas cerradas en rojo 🔒', 'Cada llave de aldeano abre una: ' + nl + ' disponibles');
    P.forEach((p, k) => { p.rm = START; p.rs = 0; p.x = W / 2 + (k - (P.length - 1) / 2) * 34; p.y = H - 110; });
    S.roam.vis[START] = 1; populate(START, true);
    const v = RM[START]; E = v.E; B = v.B; PK = v.PK; FX = v.FX; R = v.R; MZ = null; queue = 0;
  }
  function enter(p, to, nx, ny, t) {
    p.rm = to; p.x = Math.max(40, Math.min(W - 40, nx)); p.y = Math.max(BY + 30, ny); p.vx = p.vy = 0; p.tgt = null; p.inv = Math.max(p.inv || 0, t + 700);
    S.roam.vis[to] = 1; if (!RM[to].pop) populate(to);
  }
  function dropKey(p) { const s = S.roam; s.kh = -1; s.key.rm = p.rm; s.key.x = p.x; s.key.y = p.y; toast('¡' + pname(p) + ' ha caído!', 'La llave se ha quedado en el suelo'); }

  /* ---------- lógica por fotograma (solo anfitrión / solitario) ---------- */
  function roamCheck(t) {
    const s = S.roam, ex = s.ex, lead = P.find(q => !q.ai && q.alive);
    P.forEach(p => {
      if (!p.alive) return;
      const e = ex[p.rm]; let to = -1, nx = p.x, ny = p.y;
      if (p.x <= p.r + 2 && e[0] >= 0) { to = e[0]; nx = W - 46; }
      else if (p.x >= W - p.r - 2 && e[1] >= 0) { to = e[1]; nx = 46; }
      else if (p.y < BY - 4 && e[2] >= 0 && Math.abs(p.x - W / 2) < 70) { to = e[2]; nx = W / 2; ny = H - 56; }
      else if (p.y >= H - p.r - 3 && e[3] >= 0 && Math.abs(p.x - W / 2) < 120) { to = e[3]; nx = W / 2; ny = BY + 34; }
      if (to >= 0 && s.lock[to] && !s.open[to]) {
        if (S.keys.includes(s.lock[to] - 1)) { s.ku--; s.open[to] = 1; S.keys = S.keys.filter(q => q !== s.lock[to] - 1); toast('🗝 ¡Giras la llave de ' + VNAME[s.lock[to] - 1] + '!', 'Se abre: ' + NAMES[to] + ' · llaves que quedan: ' + s.ku); }
        else { if (t > s.tt) { s.tt = t + 2500; toast('Puerta cerrada 🔒', 'Necesita la llave de ' + VNAME[s.lock[to] - 1]); } p.x = Math.max(p.r + 40, Math.min(W - p.r - 40, p.x < p.r + 3 ? p.r + 40 : p.x > W - p.r - 3 ? W - p.r - 40 : p.x)); p.y = p.y < BY ? BY + 34 : Math.min(p.y, H - p.r - 40); to = -1; }
      }
      if (to >= 0) enter(p, to, nx, ny, t);
    });
    P.forEach(p => { // aliados con IA: siguen al humano; en la cuenta atrás van a la puerta
      if (!p.ai || !p.alive) return;
      const tr = s.ph === 2 ? DOOR : (lead ? lead.rm : p.rm);
      if (p.rm !== tr) { if (!p.fw) p.fw = t + (s.ph === 2 ? 3500 : 1800); if (t > p.fw) { p.fw = 0; const f = lead && s.ph === 1; enter(p, tr, f ? lead.x + rnd(-40, 40) : W / 2, f ? lead.y + rnd(-30, 30) : H - 120, t); } } else p.fw = 0;
    });
    const anyAlive = P.some(p => p.alive);
    P.forEach(p => {
      if (p.alive) { p.rs = 0; return; }
      if (!p.rs) { p.rs = t + 9000; if (s.kh === p.i) dropKey(p); }
      else if (anyAlive && t > p.rs) { p.alive = true; p.hp = Math.ceil(p.max * .6); p.rs = 0; enter(p, START, W / 2, H - 110, t); p.inv = t + 2000; }
    });
    s.vis.forEach((v, i) => { if (P.some(p => p.alive && p.rm === i)) s.vis[i] = 1; });
    const k = s.key;
    if (s.kh < 0) {
      P.forEach(p => {
        if (s.kh < 0 && p.alive && p.rm === k.rm && !RM[k.rm].E.length && Math.hypot(p.x - k.x, p.y - k.y) < 30) {
          s.kh = p.i;
          if (s.ph === 1) { s.ph = 2; s.te = t + LIMIT; toast('¡' + pname(p) + ' tiene la llave!', 'Reuníos todos en los Calabozos: ¡7 minutos!'); }
          else toast('¡' + pname(p) + ' recoge la llave!', 'Llevadla a la puerta de los Calabozos');
        }
      });
      if (s.ph === 1 && t > s.km) {
        const c = [...Array(16).keys()].filter(i => i !== START && i !== k.rm && (s.lock.some(x => x) ? s.lock[i] : true) && !P.some(p => p.alive && p.rm === i));
        if (c.length) { RM[k.rm].FX.push({ x: k.x, y: k.y, r: 6, max: 60, t: 0, c: '#ffd166', l: 22 }); placeKey(c[Math.random() * c.length | 0]); s.km = t + KEYMOVE; toast('La llave ha cambiado de lugar…', 'Una luz dorada brilla en otra sala'); }
        else s.km = t + 5000;
      }
    }
    if (s.ph === 2 && !s.done) {
      const al = P.filter(p => p.alive), h = P[s.kh];
      s.ta = al.length; s.tn = al.filter(p => p.rm === DOOR).length;
      if (h && h.alive && h.rm === DOOR && h.x > W * .6 && h.y > BY && s.tn === s.ta) { s.done = 1; next(); return; }
      if (t > s.te) { timeout(); return; }
    }
    const gap = s.ph === 2 ? 6000 : 12000, cap = s.ph === 2 ? 10 : 7;
    new Set(P.filter(p => p.alive).map(p => p.rm)).forEach(r => { const ro = RM[r]; if (t > ro.tn) { ro.tn = t + gap * (.8 + Math.random() * .5); if (ro.pop && ro.E.length < cap && (s.ph === 2 || s.kh >= 0 || r !== k.rm)) spawnEn(r); } });
  }
  function timeout() {
    state = 'over'; ov.classList.remove('off'); const solo = S.mode === 'solo';
    panel.innerHTML = '<h1>¡Se acabó el tiempo!</h1><p class="sub">El brujo selló la mazmorra antes de que el grupo se reuniera ante su puerta.</p>' + (solo ? '<button class="go" id="rt">Reintentar el castillo</button> ' : '') + '<button class="go" id="go">Volver al menú</button>';
    document.getElementById('go').onclick = () => { scr = 'main'; ms = 0; menu(); };
    const rt = document.getElementById('rt'); if (rt) rt.onclick = () => { ov.classList.add('off'); loadStage(S.i); };
  }

  /* ---------- envoltorios ---------- */
  Object.defineProperty(CINE, 'castle', { configurable: true, get() {
    const ks = (S.keys || []).map(n => ({ keyimg: 1, x: .3 + .13 * n, y: .52, s: 60 })), hs = { heroes: 1, x: .5, y: .84, s: 74 };
    return [
      { setting: 'castle-moon', biome: 4, bg: NIGHT, fl: '#1a1418', art: [{ heroes: 1, x: .5, y: .86, s: 80 }], who: 'Narrador', text: 'Los cuatro señores han caído. Bajo la luna llena, las puertas del castillo se abren solas… el brujo os espera dentro.' },
      { setting: 'throne-gold', biome: 4, bg: DARKB, fl: '#15101c', art: [hs], who: 'Narrador', text: 'El salón del trono está vacío, pero el brujo ha sellado las salas del castillo. Cada uno debéis ir por vuestra cuenta, derrotando a sus siervos.' },
      { setting: 'ritual', biome: 4, bg: DARKB, fl: '#15101c', flash: '#b05cff', art: ks.concat([hs]), who: 'Narrador', text: 'Las llaves de los aldeanos abren las salas selladas. En una de ellas se esconde la llave de la mazmorra: cuando alguien la tenga, ¡tendréis 7 minutos para reuniros ante su puerta!' }
    ];
  } });
  const _hurt = hurt;
  hurt = function (p, d) { return _hurt(p, d * (1 + .06 * (lv - 1))); };
  const _ws = writeStorySave;
  writeStorySave = function (stage) {
    _ws(stage);
    try { const d = JSON.parse(localStorage.getItem(STORY_SAVE_KEY)); d.keys = S.keys || []; d.keyRooms = S.keyRooms || null; localStorage.setItem(STORY_SAVE_KEY, JSON.stringify(d)); } catch (e) { }
  };
  const _cs = continueStory;
  continueStory = function () {
    const d = readStorySave();
    if (d) { S.keys = Array.isArray(d.keys) ? d.keys.slice() : []; S.rescued = []; S.keyRooms = Array.isArray(d.keyRooms) && d.keyRooms.length === 4 ? d.keyRooms : null; }
    _cs();
  };
  const _ls = loadStage;
  loadStage = function (i) {
    _ls(i); const c = ST[i];
    S.rescued = S.rescued || []; S.keys = S.keys || []; if (!S.keyRooms) assignKeyRooms(); S.cap = null; S.roam = null; RM = null; FP = []; window.ALLP = null;
    P.forEach(p => { p.rm = null; p.rs = 0; });
    while (S.rescued.length < Math.min(i, 4)) { const n = S.rescued.length % 4; S.rescued.push(n); if (!S.keys.includes(n)) S.keys.push(n); }
    if (c.roam) roamInit();
    else if (c.vil && !S.keys.includes(i)) setupCap(); // la llave de este aldeano ya se entregó: no vuelve a aparecer
  };
  function setupCap() {
    const cands = [[130, 440], [480, 510], [830, 470], [150, 270], [820, 265], [480, 290], [300, 470], [680, 500]].sort(() => Math.random() - .5);
    const pos = cands.find(([x, y]) => !R.some(r => x > r.x - 46 && x < r.x + r.w + 46 && y > r.y - 50 && y < r.y + r.h + 46) && Math.hypot(x - W / 2, y - (H / 2 + 20)) > 170) || [130, 440];
    S.cap = { x: pos[0], y: pos[1], ok: false, spr: VIL.free[S.i % 4] };
  }
  const _start = start;
  start = function () { S.rescued = []; S.keys = []; assignKeyRooms(); S.cap = null; _start(); };

  const _sc = storyCheck;
  storyCheck = function (t) {
    const c = S.cur; if (!c || c.roam) return;
    const cap = S.cap;
    if (cap && !cap.ok && t >= banner && P.some(p => p.alive && Math.hypot(p.x - cap.x, p.y - cap.y) < 36)) {
      cap.ok = true; S.rescued.push(cap.spr);
      FX.push({ x: cap.x, y: cap.y, r: 6, max: 50, t: 0, c: '#ffd166', l: 22 }, { x: cap.x, y: cap.y - 40, tx: '¡Aldeano rescatado!', c: '#ffd166', t: 0, l: 70 });
      cine(rescueCine(cap.spr), () => { state = 'play'; last = now(); });
      return;
    }
    if (cap && cap.ok && !cap.kt) {
      const q = P.find(p => p.alive && Math.hypot(p.x - cap.x, p.y - cap.y) < 34);
      if (q) { cap.kt = 1; S.keys.push(cap.spr); writeStorySave(S.i); FX.push({ x: cap.x, y: cap.y - 30, tx: '🗝 Llave: ' + NAMES[S.keyRooms[cap.spr]], c: '#ffd166', t: 0, l: 80 }); }
    }
    if (c.vil && cap && !cap.kt && S.vs && E.length === 0 && t >= banner) {
      if (t > (cap.nag || 0)) { cap.nag = t + 2500; FX.push({ x: cap.x, y: cap.y - 52, tx: cap.ok ? '¡Recoge la llave del aldeano!' : '¡Falta liberar al aldeano!', c: '#ffd166', t: 0, l: 60 }); }
      return;
    }
    _sc(t);
  };

  const _u = update;
  update = function (dt) {
    if (!(S.cur && S.cur.roam && S.roam && RM) || NET.role === 'guest') return _u(dt);
    const full = P; window.ALLP = full; MZ = null; queue = 0;
    try {
      new Set(full.filter(p => p.alive).map(p => p.rm)).forEach(r => {
        const ro = RM[r]; P = full.filter(p => p.alive && p.rm === r); E = ro.E; B = ro.B; PK = ro.PK; FX = ro.FX; R = ro.R;
        try { _u(dt); } finally { ro.E = E; ro.B = B; ro.PK = PK; ro.FX = FX; }
      });
    } finally { P = full; window.ALLP = null; }
    if (state !== 'play') return;
    roamCheck(now());
    if (!RM || !S.roam) return;
    const v = RM[viewRoom()]; E = v.E; B = v.B; PK = v.PK; FX = v.FX; R = v.R;
  };

  const pub = () => { const s = S.roam; return { lock: s.lock, open: s.open, ku: s.ku, ph: s.ph, kh: s.kh, te: s.te, tn: s.tn, ta: s.ta, vis: s.vis, ex: s.ex, key: s.key, toast: s.toast }; };
  window.roamSnap = function (s, k) {
    const o = Object.assign({}, s), on = S.cur && S.cur.roam && S.roam && RM, p = P[k];
    o.S = Object.assign({}, s.S, { you: k, cap: S.cap, rescued: S.rescued, keys: S.keys, keyRooms: S.keyRooms, roam: on ? pub() : null });
    if (on && p && p.rm != null) { const ro = RM[p.rm]; o.E = ro.E; o.B = ro.B; o.PK = ro.PK; o.R = ro.R; o.FX = ro.FX.slice(-40); }
    return o;
  };
  window.roamObjective = () => { const s = S.roam; if (!s) return ''; return s.ph === 1 ? 'Llave de la mazmorra 🗝 · llaves de aldeano: ' + s.ku + ' · Enemigos: ' + E.length : 'Todos a los Calabozos · ' + (s.tn || 0) + '/' + (s.ta || 0) + ' reunidos'; };

  /* ---------- dibujo ---------- */
  function portals(v, t) {
    const s = S.roam, e = s.ex[v], pulse = .55 + .25 * Math.sin(t / 260);
    const lk = d => s.lock[d] && !s.open[d], col = d => (lk(d) ? '#ff5a5a' : s.ph === 2 && d === DOOR ? '#8bffb0' : (s.kh < 0 && s.key.rm === d ? '#ffd166' : '#c9b4ff'));
    const nm = d => (lk(d) ? '🔒 ' : '') + NAMES[d];
    g.font = '700 12px Cinzel,Georgia,serif'; g.textBaseline = 'alphabetic';
    [0, 1].forEach(side => {
      const d = e[side]; if (d < 0) return; const c = col(d), x = side ? W : 0, dir = side ? -1 : 1;
      const gr = g.createLinearGradient(x, 0, x + dir * 90, 0); gr.addColorStop(0, c + 'cc'); gr.addColorStop(1, c + '00');
      g.globalAlpha = pulse; g.fillStyle = gr; g.fillRect(side ? W - 90 : 0, BY, 90, H - BY); g.globalAlpha = 1;
      g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 4; g.textAlign = side ? 'right' : 'left';
      g.fillText(side ? nm(d) + ' ›' : '‹ ' + nm(d), side ? W - 10 : 10, BY + 22); g.shadowBlur = 0;
    });
    if (e[2] >= 0) { const c = col(e[2]), gr = g.createLinearGradient(0, BY - 60, 0, BY); gr.addColorStop(0, c + '00'); gr.addColorStop(1, c + 'cc'); g.globalAlpha = pulse; g.fillStyle = gr; g.fillRect(W / 2 - 58, BY - 60, 116, 60); g.globalAlpha = 1; g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 4; g.fillText('▲ ' + nm(e[2]), W / 2, BY - 64); g.shadowBlur = 0; }
    if (e[3] >= 0) { const c = col(e[3]), gr = g.createLinearGradient(0, H - 30, 0, H); gr.addColorStop(0, c + '00'); gr.addColorStop(1, c + 'cc'); g.globalAlpha = pulse; g.fillStyle = gr; g.fillRect(W / 2 - 110, H - 30, 220, 30); g.globalAlpha = 1; g.fillStyle = '#fff'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 4; g.fillText('▼ ' + nm(e[3]), W / 2, H - 8); g.shadowBlur = 0; }
  }
  function keyIcon(x, y, s, t) { drawKeyImg(x, y, s * 2.1, t, 1); }
  function keyDraw(v, t) {
    const s = S.roam, k = s.key; if (s.kh >= 0 || k.rm !== v) return;
    const bob = Math.sin(t / 240) * 4; g.save(); if (RM && RM[v] && RM[v].E.length) { g.globalAlpha = .6; g.fillStyle = '#ff9a9a'; g.font = '700 13px Georgia,serif'; g.textAlign = 'center'; g.fillText('🔒 Los guardianes protegen la llave', W / 2, BY + 30); g.globalAlpha = 1; } const q = g.createRadialGradient(k.x, k.y, 2, k.x, k.y, 46); q.addColorStop(0, 'rgba(255,220,120,.5)'); q.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = q; g.fillRect(k.x - 46, k.y - 46, 92, 92);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(k.x, k.y + 18, 18, 5, 0, 0, 7); g.fill(); g.restore(); keyIcon(k.x, k.y + bob, 30, t);
  }
  function doorDraw(v, t) {
    if (v !== DOOR) return; const s = S.roam, on = s.ph === 2, x0 = W * .62, x1 = W * .97, y0 = BY + 4, y1 = H * .8;
    g.save(); g.globalAlpha = on ? .5 + .3 * Math.sin(t / 220) : .3; g.strokeStyle = on ? '#8bffb0' : '#c9a45c'; g.lineWidth = 3; g.setLineDash([10, 8]); g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.setLineDash([]);
    g.globalAlpha = 1; g.fillStyle = on ? '#8bffb0' : '#d9b66d'; g.font = '700 13px Cinzel,Georgia,serif'; g.textAlign = 'center'; g.shadowColor = '#000'; g.shadowBlur = 5;
    g.fillText('PUERTA DE LA MAZMORRA', (x0 + x1) / 2, y0 + 20);
    g.fillText(on ? 'Reunidos ' + (s.tn || 0) + '/' + (s.ta || 0) + ' · llave: ' + (s.kh >= 0 && P[s.kh] ? pname(P[s.kh]) : 'en el suelo') : '🔒 Sellada: falta la llave', (x0 + x1) / 2, y0 + 40); g.restore();
  }
  const _terrain = window.drawAldoriaTerrain;
  window.drawAldoriaTerrain = function (t) {
    if (!(S.cur && S.cur.roam && S.roam)) return _terrain ? _terrain(t) : false;
    const v = viewRoom(), im = IM[v]; if (!im.complete || !im.naturalWidth) return false;
    g.save(); g.imageSmoothingEnabled = false;
    const sc = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * sc, h = im.naturalHeight * sc; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    portals(v, t); doorDraw(v, t); keyDraw(v, t); g.restore(); return true;
  };

  const _sw = storyWorld;
  storyWorld = function (t) {
    _sw(t);
    const c = S.cap;
    if (c && !c.ok && !(S.cur && S.cur.roam)) {
      g.save(); g.shadowColor = '#ffd166'; g.shadowBlur = 16; drawVillager(c.spr, c.x, c.y + 24, 52, t); g.shadowBlur = 0;
      g.strokeStyle = '#9a9aa4'; g.lineWidth = 3; g.strokeRect(c.x - 24, c.y - 36, 48, 60);
      for (let k = -16; k <= 16; k += 8) { g.beginPath(); g.moveTo(c.x + k, c.y - 36); g.lineTo(c.x + k, c.y + 24); g.stroke(); }
      g.fillStyle = '#ffd166'; g.font = '700 13px Georgia,serif'; g.textAlign = 'center'; g.fillText('¡Ayuda!', c.x, c.y - 44 + Math.sin(t / 200) * 3); g.restore();
    }
    if (c && c.ok && !(S.cur && S.cur.roam)) {
      if (!c.go) c.go = t; const q = (t - c.go) / 2200;
      if (q < 1) { const dir = c.x < W / 2 ? -1 : 1; g.save(); g.globalAlpha = 1 - q * q; drawVillager(c.spr, c.x + dir * q * 160, c.y + 24, 52, t * 2, dir > 0); g.restore(); }
    }
    if (c && c.ok && !c.kt && !(S.cur && S.cur.roam)) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(c.x, c.y + 20, 16, 5, 0, 0, 7); g.fill(); keyIcon(c.x, c.y + Math.sin(t / 240) * 4, 30, t); }
  };

  const _draw = draw;
  draw = function () {
    _draw();
    if (state !== 'cine' && S.keys && S.keys.length && S.keyRooms) {
      g.save(); g.font = '700 12px Georgia,serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.shadowColor = '#000'; g.shadowBlur = 4;
      S.keys.forEach((n, i) => { drawKeyImg(30, 66 + i * 28, 44, now(), 0); g.fillStyle = '#f0d48a'; g.fillText(placeOf(S.keyRooms[n]), 58, 66 + i * 28); });
      g.restore();
    }
    if (state === 'cine' || !(S.cur && S.cur.roam && S.roam)) return;
    const s = S.roam, t = now(), v = viewRoom();
    g.save(); g.textBaseline = 'alphabetic';
    g.textAlign = 'center'; g.font = '700 15px Cinzel,Georgia,serif'; g.fillStyle = '#f0d48a'; g.shadowColor = '#000'; g.shadowBlur = 5; g.fillText(NAMES[v], W / 2, 66);
    if (s.ph === 2) { const left = s.te - t; g.font = '700 30px Cinzel,Georgia,serif'; g.fillStyle = left < 60000 ? (Math.floor(t / 400) % 2 ? '#ff6b6b' : '#ffd0d0') : '#8bffb0'; g.fillText('🗝 ' + fmt(left), W / 2, 98); g.font = '700 13px Georgia,serif'; g.fillStyle = '#f3ead7'; g.fillText('Reunidos en la puerta de los Calabozos: ' + (s.tn || 0) + '/' + (s.ta || 0), W / 2, 118); }
    g.shadowBlur = 0;
    const mx = W - 100, my = 54; g.fillStyle = 'rgba(8,10,16,.75)'; g.fillRect(mx - 6, my - 6, 98, 98);
    for (let i = 0; i < 16; i++) {
      const r = i >> 2, c = i & 3, x = mx + c * 24, y = my + r * 24, e = s.ex[i];
      g.fillStyle = s.vis[i] ? '#4a3a62' : (s.lock[i] && !s.open[i] ? '#4a1414' : '#16121e'); g.fillRect(x, y, 18, 18);
      if (s.vis[i]) { g.fillStyle = '#7a6a96'; if (e[1] >= 0) g.fillRect(x + 18, y + 7, 6, 4); if (e[3] >= 0) g.fillRect(x + 7, y + 18, 4, 6); }
      if (i === DOOR) { g.strokeStyle = s.ph === 2 ? (Math.floor(t / 300) % 2 ? '#8bffb0' : '#2f6d46') : '#8a7340'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 16, 16); }
      if (i === v) { g.strokeStyle = '#ffd166'; g.lineWidth = 2; g.strokeRect(x - 1, y - 1, 20, 20); }
    }
    P.forEach(p => { if (p.alive && p.rm != null) { const x = mx + (p.rm & 3) * 24 + 9 + (p.i % 3 - 1) * 4, y = my + (p.rm >> 2) * 24 + 9 + ((p.i / 3 | 0) - .5) * 4; g.fillStyle = PC[p.i % 8]; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); if (s.kh === p.i) { g.fillStyle = '#ffd166'; g.fillRect(x - 5, y - 8, 10, 3); } } });
    const h = s.kh >= 0 ? P[s.kh] : null; if (h && h.alive && h.rm === v) keyIcon(h.x + 2, h.y - 54 + Math.sin(t / 200) * 2, 18, t);
    const me = meP(); if (me && !me.alive && me.rs) { g.textAlign = 'center'; g.font = '700 22px Cinzel,Georgia,serif'; g.fillStyle = '#ffb3b3'; g.shadowColor = '#000'; g.shadowBlur = 6; g.fillText('Caído… reapareces en ' + Math.max(0, Math.ceil((me.rs - t) / 1000)) + ' s', W / 2, H / 2); g.shadowBlur = 0; }
    const q = s.toast; if (q && t < q.u) { g.globalAlpha = Math.min(1, (q.u - t) / 500); g.textAlign = 'center'; g.fillStyle = 'rgba(8,6,12,.78)'; g.fillRect(W / 2 - 280, 132, 560, 52); g.strokeStyle = '#b78b4c'; g.lineWidth = 2; g.strokeRect(W / 2 - 280, 132, 560, 52); g.font = '700 17px Cinzel,Georgia,serif'; g.fillStyle = '#f0d48a'; g.fillText(q.a, W / 2, 154); g.font = '600 13px Georgia,serif'; g.fillStyle = '#f3ead7'; g.fillText(q.b, W / 2, 174); g.globalAlpha = 1; }
    g.restore();
  };
})();
