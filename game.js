/* Ghorofa — a Nairobi building game by Jwincott. Plain canvas, no dependencies. */
(() => {
  'use strict';

  const COLS = 10;
  const ROWS = 18;
  const RUBBLE = 10;
  const MUD = 11;
  const BRAND = { navy: '#14243a', cream: '#f5f2eb', gold: '#c5a46d' };

  const MATERIALS = [
    { color: '#c9b27c', pattern: 'stone' },     // 0 mawe
    { color: '#4f8fc0', pattern: 'mabati' },    // 1 blue mabati
    { color: '#b5533c', pattern: 'brick' },     // 2 brick
    { color: '#3fb6a8', pattern: 'glass' },     // 3 glass
    { color: '#e08a2e', pattern: 'container' }, // 4 container
    { color: '#8d99a6', pattern: 'steel' },     // 5 steel
    { color: '#9a6b3f', pattern: 'wood' },      // 6 timber
    { color: '#5aa05a', pattern: 'mabati' },    // 7 green mabati
    { color: '#8a63b8', pattern: 'glass' },     // 8 tinted glass
    { color: '#e9c33f', pattern: 'boda' },      // 9 boda boda
    { color: '#6f6a62', pattern: 'rubble' },    // 10 rubble
    { color: '#5b4635', pattern: 'rubble' },    // 11 flood debris
  ];

  // Building materials. w = how often the fundi delivers it.
  const SHAPES = {
    beam:      { mat: 6, w: 9,  m: [[0, 0, 0], [1, 1, 1], [0, 0, 0]] },
    corner:    { mat: 0, w: 9,  m: [[1, 0], [1, 1]] },
    container: { mat: 4, w: 10, m: [[1, 1], [1, 1]] },
    girder:    { mat: 5, w: 9,  m: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]] },
    tee:       { mat: 2, w: 10, m: [[0, 1, 0], [1, 1, 1], [0, 0, 0]] },
    ell:       { mat: 1, w: 10, m: [[0, 0, 1], [1, 1, 1], [0, 0, 0]] },
    jay:       { mat: 7, w: 10, m: [[1, 0, 0], [1, 1, 1], [0, 0, 0]] },
    ess:       { mat: 3, w: 9,  m: [[0, 1, 1], [1, 1, 0], [0, 0, 0]] },
    zed:       { mat: 8, w: 9,  m: [[1, 1, 0], [0, 1, 1], [0, 0, 0]] },
    balcony:   { mat: 0, w: 3,  m: [[1, 0, 1], [1, 1, 1], [0, 0, 0]] },
    boda:      { mat: 9, w: 5,  m: [[1]] },
  };
  const SHAPE_KEYS = Object.keys(SHAPES);
  const TOTAL_W = SHAPE_KEYS.reduce((s, k) => s + SHAPES[k].w, 0);

  // idle range in seconds, warning and active time in ms
  const TRICKS = {
    kanjo:      { idle: [12, 20], warn: 1600, active: 12000, name: 'Kanjo', desc: 'Marks a column illegal, then demolishes what you built there.' },
    matatu:     { idle: [9, 15],  warn: 1200, active: 450,   name: 'Matatu', desc: 'Hoots, then shoves your piece one column.' },
    liar:       { name: 'Wrong material', desc: 'A wobbling Next box is lying to you.' },
    blackout:   { idle: [13, 20], warn: 1500, active: 7000,  name: 'Blackout', desc: 'Lights out. You only see around your piece.' },
    flood:      { idle: [15, 22], warn: 2200, active: 600,   name: 'Flood', desc: 'Rain pushes a row of debris up from below.' },
    roundabout: { idle: [12, 18], warn: 1300, active: 8000,  name: 'Roundabout', desc: 'Left, right and rotation all flip.' },
    stork:      { idle: [13, 19], warn: 1500, active: 700,   name: 'Marabou stork', desc: 'Steals a block and leaves a hole.' },
    sinkhole:   { idle: [14, 20], warn: 1800, active: 400,   name: 'Sinkhole', desc: 'One column of ground drops a level.' },
  };
  const TIMED = Object.keys(TRICKS).filter((k) => TRICKS[k].idle);

  const DISTRICTS = [
    {
      name: 'CBD', target: 6, drop: 800, cheap: 0.10, tricks: ['kanjo'],
      sky: ['#f7b267', '#f27059', '#6d3b6e'], facade: '#d9c8a0',
      intro: 'Finish 6 floors.\n\nKanjo will mark a column as illegal. Anything you build there gets demolished unless you finish that floor in time.\n\nPale blocks are cheap cement: they leave rubble behind.',
    },
    {
      name: 'Thika Road', target: 7, drop: 700, cheap: 0.13, tricks: ['matatu'],
      sky: ['#9ad1ff', '#5b8fd6', '#2c3e73'], facade: '#c9d3da',
      intro: 'Finish 7 floors.\n\nWhen you hear the hoot, a matatu is about to swerve through and shove your piece one column.',
    },
    {
      name: 'Eastleigh', target: 8, drop: 620, cheap: 0.16, tricks: ['liar', 'kanjo'],
      sky: ['#ffd27a', '#e0803c', '#4a2c4f'], facade: '#e3b98a',
      intro: 'Finish 8 floors.\n\nThe fundi sometimes brings the wrong material. If the Next box is wobbling, do not trust it.\n\nKanjo is back too.',
    },
    {
      name: 'Upper Hill', target: 8, drop: 580, cheap: 0.16, tricks: ['blackout', 'matatu'], night: true,
      sky: ['#1d2b53', '#2a2a5a', '#0c0c1e'], facade: '#9fb4c7',
      intro: 'Finish 8 floors.\n\nThe power keeps going. During a blackout you can only see the area around your falling piece.\n\nMatatus still pass here.',
    },
    {
      name: 'Mombasa Road', target: 9, drop: 560, cheap: 0.17, tricks: ['flood', 'kanjo'],
      sky: ['#7f8c9b', '#566273', '#2b3340'], facade: '#b9b3a6',
      intro: 'Finish 9 floors.\n\nIt is raining. Each flood pushes a row of debris up from the bottom, so do not build too high.',
    },
    {
      name: 'Globe Roundabout', target: 9, drop: 540, cheap: 0.17, tricks: ['roundabout', 'liar'],
      sky: ['#ffc38a', '#c86b8a', '#3c2a5e'], facade: '#d4a5a5',
      intro: 'Finish 9 floors.\n\nEvery time you enter the roundabout, left, right and rotation all flip for a few seconds.',
    },
    {
      name: 'Gikomba', target: 10, drop: 520, cheap: 0.2, tricks: ['stork', 'matatu'],
      sky: ['#bfe3ff', '#7fb4e0', '#3d5a80'], facade: '#c7a57a',
      intro: 'Finish 10 floors.\n\nA marabou stork is watching the site. It will swoop in, steal a block and leave a hole.',
    },
    {
      name: 'Westlands', target: 10, drop: 500, cheap: 0.2, tricks: ['sinkhole', 'blackout', 'kanjo'], night: true,
      sky: ['#3a1c5a', '#1f1b4d', '#0a0a1c'], facade: '#8fa3c9',
      intro: 'Finish 10 floors.\n\nThe ground is not solid. A sinkhole drops one whole column by a level.\n\nBlackouts and kanjo too. Good luck.',
    },
    {
      name: 'Nairobi Nzima', target: Infinity, drop: 620, cheap: 0.2, endless: true, night: true,
      tricks: ['kanjo', 'matatu', 'liar', 'blackout', 'flood', 'roundabout', 'stork', 'sinkhole'],
      sky: ['#2a2a5a', '#1b1b3d', '#0c0c1e'], facade: '#c5a46d',
      intro: 'Endless night shift. Every trick in the city, and it only gets faster.\n\nHow tall can you go?',
    },
  ];

  // ---------- DOM ----------
  const el = (id) => document.getElementById(id);
  const canvas = el('board');
  const ctx = canvas.getContext('2d');
  const nextCanvas = el('next');
  const nctx = nextCanvas.getContext('2d');
  const scene = el('scene');
  const sctx = scene.getContext('2d', { alpha: false });
  const stage = el('stage'), controls = el('controls'), overlay = el('overlay');
  const kkBtn = controls.querySelector('[data-act="bribe"]');
  const toastEl = el('toast'), bannerEl = el('banner');

  const boardwrap = el('boardwrap');

  // ---------- storage ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ghorofa.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ghorofa.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const settings = Object.assign(
    { sfx: 0.8, music: 0.4, muted: false, ghost: true, shake: true, vibrate: true, buttons: 'auto',
      // phones get the gentler pace unless the player chooses otherwise
      pace: window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'relaxed' : 'standard' },
    store.get('settings', {})
  );
  const relaxed = () => settings.pace === 'relaxed';
  const LOCK_DELAY = 500;   // ms a landed piece can still be slid or turned
  const LOCK_MOVES = 12;    // how many times moving it can restart that timer
  let best = store.get('best', 0);
  let unlocked = store.get('unlocked', 0);

  // ---------- state ----------
  let S = 24;            // cell size in device pixels
  let dpr = 1;
  let sprites = [];      // [mat][cheap ? 1 : 0]
  let bg = null;         // cached board background
  let grid = null, piece = null, next = null, state = 'menu';
  let level = 0, floors = 0, totalFloors = 0, score = 0, kitu = 1;
  let dropAcc = 0, phaseT = 0, chain = 0, fullRows = [];
  let T = {};            // trick states
  let shake = 0, shakeFor = 1, shaking = false;
  let lockT = 0, lockMoves = 0;
  let lastKey = null, sameCount = 0;
  let kkReady = false;

  const D = () => DISTRICTS[level];
  const has = (t) => D().tricks.includes(t);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const inGame = () => state === 'play' || state === 'flash' || state === 'collapse';
  const reversed = () => T.roundabout.phase === 'active';

  function seeded(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    return 'rgb(' + f(n >> 16) + ',' + f((n >> 8) & 255) + ',' + f(n & 255) + ')';
  }

  // ---------- audio ----------
  let ac = null, sfxGain = null, musicGain = null, nextNote = 0, mStep = 0;
  function note(time, freq, dur, type, vol, dest, slide) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, time);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, freq + slide), time + dur);
    g.gain.setValueAtTime(vol, time);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    o.connect(g).connect(dest);
    o.start(time);
    o.stop(time + dur + 0.02);
  }
  function beep(freq, dur, type = 'square', vol = 0.08, slide = 0, delay = 0) {
    if (!ac || settings.muted || settings.sfx <= 0) return;
    note(ac.currentTime + delay, freq, dur, type, vol, sfxGain, slide);
  }
  function applyVolumes() {
    if (!ac) return;
    sfxGain.gain.value = settings.muted ? 0 : settings.sfx;
    musicGain.gain.value = settings.muted ? 0 : settings.music * 0.55;
  }
  function initAudio() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      sfxGain = ac.createGain();
      musicGain = ac.createGain();
      sfxGain.connect(ac.destination);
      musicGain.connect(ac.destination);
      applyVolumes();
      setInterval(musicTick, 90);
    } catch (e) { ac = null; }
  }
  // a small looping groove: bass on the beat, a pentatonic line on top
  const MELODY = [0, null, 4, 7, null, 4, 2, null, 7, null, 9, 7, null, 4, null, 2];
  const ROOTS = [0, -3, 5, 7];
  function musicTick() {
    if (!ac || !inGame() || settings.muted || settings.music <= 0) { nextNote = 0; return; }
    if (nextNote < ac.currentTime) nextNote = ac.currentTime + 0.05;
    const stepDur = D().endless ? 0.17 : 0.2;
    while (nextNote < ac.currentTime + 0.25) {
      const s = mStep % 16, bar = ((mStep / 16) | 0) % 4, root = ROOTS[bar];
      if (s % 4 === 0) note(nextNote, 110 * Math.pow(2, root / 12), 0.3, 'triangle', 0.5, musicGain);
      if (s % 8 === 6) note(nextNote, 110 * Math.pow(2, (root + 7) / 12), 0.2, 'triangle', 0.35, musicGain);
      const m = MELODY[(s + (bar === 3 ? 8 : 0)) % 16];
      if (m !== null) note(nextNote, 440 * Math.pow(2, (root + m) / 12), 0.22, 'sine', 0.22, musicGain);
      if (s % 2 === 1) note(nextNote, 6000, 0.03, 'square', 0.03, musicGain);
      mStep++;
      nextNote += stepDur;
    }
  }
  const sfx = {
    lock: () => beep(140, 0.07, 'triangle', 0.12),
    floor: (c) => { beep(330 + c * 110, 0.12, 'square', 0.08); beep(495 + c * 110, 0.18, 'square', 0.07, 0, 0.08); },
    rumble: () => beep(70, 0.3, 'sawtooth', 0.1, -30),
    whistle: () => { beep(1900, 0.12, 'sine', 0.1, 300); beep(1900, 0.2, 'sine', 0.1, 300, 0.16); },
    hoot: () => { beep(420, 0.16, 'sawtooth', 0.09); beep(420, 0.3, 'sawtooth', 0.09, 0, 0.2); },
    demolish: () => beep(110, 0.35, 'sawtooth', 0.12, -70),
    coin: () => { beep(880, 0.07, 'square', 0.07); beep(1320, 0.12, 'square', 0.07, 0, 0.07); },
    over: () => beep(220, 0.8, 'sawtooth', 0.1, -170),
    zap: () => { beep(90, 0.5, 'sawtooth', 0.09, -50); beep(1200, 0.05, 'square', 0.05, 0, 0.1); },
    thunder: () => { beep(60, 0.9, 'sawtooth', 0.14, -25); beep(45, 0.7, 'triangle', 0.14, 0, 0.15); },
    squawk: () => { beep(700, 0.12, 'sawtooth', 0.08, -300); beep(620, 0.16, 'sawtooth', 0.08, -280, 0.15); },
    spin: () => { beep(300, 0.3, 'sine', 0.09, 500); beep(800, 0.3, 'sine', 0.09, -500, 0.3); },
    crack: () => { beep(160, 0.08, 'square', 0.1, -80); beep(120, 0.08, 'square', 0.1, -60, 0.12); beep(80, 0.3, 'sawtooth', 0.1, -40, 0.25); },
    win: () => { [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.16, 'square', 0.08, 0, i * 0.1)); },
  };
  // Android vibrates through navigator.vibrate. iPhones do not support it, but
  // Safari gives a light tap when a switch-style checkbox is toggled, so use that.
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const canVibrate = typeof navigator.vibrate === 'function';
  let tapSwitch = null;
  function iosTap() {
    if (!tapSwitch) {
      tapSwitch = document.createElement('label');
      tapSwitch.setAttribute('aria-hidden', 'true');
      tapSwitch.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none';
      const input = document.createElement('input');
      input.type = 'checkbox'; input.setAttribute('switch', ''); input.tabIndex = -1;
      tapSwitch.appendChild(input);
      document.body.appendChild(tapSwitch);
    }
    tapSwitch.click();
  }
  function buzz(ms) {
    if (!settings.vibrate) return;
    try {
      if (canVibrate) navigator.vibrate(ms);
      else if (IOS) iosTap();
    } catch (e) { /* unsupported */ }
  }
  function addShake(ms) {
    if (!settings.shake) return;
    if (ms > shake) { shake = ms; shakeFor = ms; }
  }

  // ---------- toast / banner / hud ----------
  let toastTimer = 0, bannerText = '';
  function toast(msg, danger) {
    toastEl.textContent = msg;
    toastEl.className = 'show' + (danger ? ' danger' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.className = ''; }, 1800);
  }
  function updateBanner() {
    const parts = [];
    const secs = (t) => Math.ceil(t / 1000) + 's';
    const playing = inGame();
    if (playing) {
      if (T.roundabout.phase === 'active') parts.push('Controls reversed ' + secs(T.roundabout.t));
      if (T.blackout.phase === 'active') parts.push('Blackout ' + secs(T.blackout.t));
      if (T.kanjo.phase === 'active') parts.push('Kanjo · column ' + (T.kanjo.col + 1) + ' · ' + secs(T.kanjo.t));
    }
    const text = parts.join('  ·  ');
    if (text !== bannerText) {
      bannerText = text;
      bannerEl.textContent = text;
      bannerEl.className = text ? 'show' : '';
    }
    // the bribe button only lights up when there is somebody to bribe
    const ready = playing && T.kanjo.phase !== 'idle' && kitu > 0;
    if (ready !== kkReady) { kkReady = ready; kkBtn.classList.toggle('ready', ready); }
  }
  function updateHud() {
    const d = D();
    el('district').textContent = d.name;
    el('level-no').textContent = d.endless ? 'Endless' : 'District ' + (level + 1) + ' of ' + (DISTRICTS.length - 1);
    el('floors').textContent = d.endless ? totalFloors + ' floors' : floors + ' / ' + d.target + ' floors';
    el('floor-bar').style.width = (d.endless ? 100 : Math.min(100, (floors / d.target) * 100)) + '%';
    el('score').textContent = score.toLocaleString();
    el('best').textContent = Math.max(best, score).toLocaleString();
    el('kitu').textContent = '●'.repeat(kitu) + '○'.repeat(3 - kitu);
  }
  function updateHazards() {
    el('hazards').innerHTML = D().tricks.slice(0, 4).map((t) => '<li><b>' + TRICKS[t].name + '</b>' + TRICKS[t].desc + '</li>').join('')
      + (D().tricks.length > 4 ? '<li><b>…and everything else</b></li>' : '');
  }

  // ---------- sprites ----------
  function makeSprite(mat, cheap) {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d');
    const b = Math.max(1, Math.round(S * 0.09));
    const grad = g.createLinearGradient(0, 0, S, S);
    grad.addColorStop(0, shade(mat.color, 0.12));
    grad.addColorStop(1, shade(mat.color, -0.14));
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(0,0,0,.28)';
    g.lineWidth = Math.max(1, S * 0.05);
    g.beginPath();
    switch (mat.pattern) {
      case 'stone':
        g.moveTo(0, S / 2); g.lineTo(S, S / 2);
        g.moveTo(S / 2, 0); g.lineTo(S / 2, S / 2);
        g.moveTo(S / 4, S / 2); g.lineTo(S / 4, S);
        g.moveTo(S * 0.75, S / 2); g.lineTo(S * 0.75, S);
        break;
      case 'mabati':
        for (let i = 1; i < 5; i++) { g.moveTo(S * i / 5, 0); g.lineTo(S * i / 5, S); }
        break;
      case 'brick':
        for (let i = 1; i < 3; i++) { g.moveTo(0, S * i / 3); g.lineTo(S, S * i / 3); }
        g.moveTo(S / 2, 0); g.lineTo(S / 2, S / 3);
        g.moveTo(S / 4, S / 3); g.lineTo(S / 4, S * 2 / 3);
        g.moveTo(S * 0.75, S / 3); g.lineTo(S * 0.75, S * 2 / 3);
        g.moveTo(S / 2, S * 2 / 3); g.lineTo(S / 2, S);
        break;
      case 'container':
        for (let i = 1; i < 4; i++) { g.moveTo(S * i / 4, b * 2); g.lineTo(S * i / 4, S - b * 2); }
        break;
      case 'steel':
        g.moveTo(b, b); g.lineTo(S - b, S - b);
        g.moveTo(S - b, b); g.lineTo(b, S - b);
        break;
      case 'wood':
        g.moveTo(0, S * 0.3); g.lineTo(S, S * 0.36);
        g.moveTo(0, S * 0.62); g.lineTo(S, S * 0.56);
        g.moveTo(0, S * 0.8); g.lineTo(S, S * 0.84);
        break;
      case 'rubble':
        g.moveTo(0, S * 0.4); g.lineTo(S * 0.35, S * 0.55); g.lineTo(S * 0.6, S * 0.3); g.lineTo(S, S * 0.5);
        g.moveTo(S * 0.35, S * 0.55); g.lineTo(S * 0.45, S);
        g.moveTo(S * 0.6, S * 0.3); g.lineTo(S * 0.7, 0);
        break;
      default: break;
    }
    g.stroke();
    if (mat.pattern === 'glass') {
      g.fillStyle = 'rgba(255,255,255,.22)';
      g.fillRect(b * 2, b * 2, S - b * 4, S - b * 4);
      g.fillStyle = 'rgba(255,255,255,.35)';
      g.beginPath();
      g.moveTo(b * 2, S * 0.6); g.lineTo(S * 0.6, b * 2); g.lineTo(S * 0.8, b * 2); g.lineTo(b * 2, S * 0.8);
      g.fill();
    }
    if (mat.pattern === 'boda') {
      g.fillStyle = '#2a2a2a';
      g.beginPath();
      g.arc(S * 0.3, S * 0.68, S * 0.16, 0, 6.3);
      g.arc(S * 0.72, S * 0.68, S * 0.16, 0, 6.3);
      g.fill();
      g.fillRect(S * 0.28, S * 0.42, S * 0.46, S * 0.12);
      g.fillStyle = '#d6402f';
      g.fillRect(S * 0.4, S * 0.24, S * 0.2, S * 0.2);
    }
    g.fillStyle = 'rgba(255,255,255,.32)';
    g.fillRect(0, 0, S, b); g.fillRect(0, 0, b, S);
    g.fillStyle = 'rgba(0,0,0,.34)';
    g.fillRect(0, S - b, S, b); g.fillRect(S - b, 0, b, S);
    if (cheap) {
      g.fillStyle = 'rgba(236,232,220,.62)';
      g.fillRect(0, 0, S, S);
      g.strokeStyle = 'rgba(40,30,30,.75)';
      g.lineWidth = Math.max(1, S * 0.06);
      g.beginPath();
      g.moveTo(S * 0.2, 0); g.lineTo(S * 0.42, S * 0.35); g.lineTo(S * 0.3, S * 0.6); g.lineTo(S * 0.55, S);
      g.moveTo(S * 0.42, S * 0.35); g.lineTo(S * 0.8, S * 0.45);
      g.stroke();
    }
    return c;
  }
  function buildSprites() {
    sprites = MATERIALS.map((m) => [makeSprite(m, false), makeSprite(m, true)]);
  }

  // ---------- scenery ----------
  function drawSky(g, W, H, d) {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, d.sky[0]); grad.addColorStop(0.55, d.sky[1]); grad.addColorStop(1, d.sky[2]);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    const r = seeded(level * 977 + 5);
    const u = Math.min(W, H);
    if (d.night) {
      g.fillStyle = 'rgba(255,255,255,.8)';
      for (let i = 0; i < 40; i++) g.fillRect(r() * W, r() * H * 0.6, Math.max(1, u * 0.004), Math.max(1, u * 0.004));
      g.fillStyle = '#f3ecd2';
      g.beginPath(); g.arc(W * 0.78, H * 0.13, u * 0.06, 0, 6.3); g.fill();
      g.fillStyle = d.sky[0];
      g.beginPath(); g.arc(W * 0.78 + u * 0.025, H * 0.13 - u * 0.012, u * 0.052, 0, 6.3); g.fill();
    } else {
      const sx = W * 0.24, sy = H * 0.16;
      const glow = g.createRadialGradient(sx, sy, 0, sx, sy, u * 0.3);
      glow.addColorStop(0, 'rgba(255,244,200,.75)'); glow.addColorStop(1, 'rgba(255,244,200,0)');
      g.fillStyle = glow;
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#fff3c4';
      g.beginPath(); g.arc(sx, sy, u * 0.055, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 3; i++) {
        const cx = r() * W, cy = H * (0.1 + r() * 0.3), cw = u * (0.1 + r() * 0.1);
        g.beginPath();
        g.ellipse(cx, cy, cw, cw * 0.3, 0, 0, 6.3);
        g.ellipse(cx + cw * 0.5, cy + cw * 0.08, cw * 0.7, cw * 0.24, 0, 0, 6.3);
        g.fill();
      }
    }
  }
  function drawSkyline(g, W, baseY, H, d) {
    const r = seeded(level * 131 + 17);
    const u = Math.min(W, H * 0.62);
    for (let layer = 0; layer < 2; layer++) {
      g.fillStyle = layer ? 'rgba(18,22,40,.72)' : 'rgba(30,36,60,.42)';
      let x = -W * 0.02;
      while (x < W) {
        const w = u * (0.09 + r() * 0.1), h = H * (layer ? 0.08 + r() * 0.16 : 0.16 + r() * 0.24);
        g.fillRect(x, baseY - h, w, h);
        if (r() < 0.3) g.fillRect(x + w * 0.4, baseY - h - H * 0.03, w * 0.08, H * 0.03); // mast
        if (d.night && layer) {
          g.fillStyle = 'rgba(255,214,120,.55)';
          for (let i = 0; i < 6; i++) g.fillRect(x + w * (0.15 + r() * 0.7), baseY - h * (0.1 + r() * 0.8), Math.max(1, w * 0.08), Math.max(1, w * 0.08));
          g.fillStyle = 'rgba(18,22,40,.72)';
        }
        x += w + u * 0.014;
      }
      if (!layer) {
        // a round-topped conference tower
        const tx = W * 0.5 + u * 0.62, tw = u * 0.07, th = H * 0.46;
        g.fillRect(tx, baseY - th, tw, th);
        g.beginPath();
        g.ellipse(tx + tw / 2, baseY - th, tw * 0.95, tw * 0.32, 0, 0, 6.3);
        g.fill();
      }
    }
  }

  // The player's building, drawn in 2.5D: front face, shaded side face, roof.
  function drawBuilding(g, x, baseY, w, h, n, target, d, withFence) {
    const dep = w * 0.3, rise = dep * 0.45;
    const face = d.facade, sideC = shade(face, -0.3), slab = shade(face, -0.45);
    const done = isFinite(target) && n >= target;
    const lw = Math.max(1, w * 0.012);
    const hash = (i, c) => (Math.imul(i + 3, 73856093) ^ Math.imul(c + 7, 19349663) ^ Math.imul(level + 1, 83492791)) >>> 0;
    g.lineJoin = 'round';

    // shadow on the ground
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.beginPath();
    g.moveTo(x, baseY); g.lineTo(x + w, baseY); g.lineTo(x + w + dep * 1.6, baseY - rise * 0.5); g.lineTo(x + w + dep, baseY - rise);
    g.fill();

    // the floors still to build, as a dashed outline
    if (isFinite(target) && n < target) {
      g.save();
      g.setLineDash([w * 0.05, w * 0.04]);
      g.strokeStyle = 'rgba(255,255,255,.3)';
      g.lineWidth = lw;
      for (let i = n; i < target; i++) g.strokeRect(x, baseY - (i + 1) * h, w, h);
      g.restore();
    }

    for (let i = 0; i < n; i++) {
      const y0 = baseY - (i + 1) * h;
      // side face
      g.fillStyle = i % 2 ? sideC : shade(face, -0.34);
      g.beginPath();
      g.moveTo(x + w, y0); g.lineTo(x + w + dep, y0 - rise); g.lineTo(x + w + dep, y0 - rise + h); g.lineTo(x + w, y0 + h);
      g.fill();
      for (let s = 0; s < 2; s++) {
        const sx = x + w + dep * (0.16 + s * 0.44), sw = dep * 0.26, k = rise / dep;
        const ty = y0 + h * 0.3 - (sx - x - w) * k;
        g.fillStyle = d.night ? (hash(i, s + 9) % 3 ? '#ffd87a' : '#141a2c') : '#5d87a8';
        g.beginPath();
        g.moveTo(sx, ty); g.lineTo(sx + sw, ty - sw * k); g.lineTo(sx + sw, ty - sw * k + h * 0.45); g.lineTo(sx, ty + h * 0.45);
        g.fill();
      }
      // front face
      const fg = g.createLinearGradient(x, 0, x + w, 0);
      fg.addColorStop(0, shade(face, 0.1)); fg.addColorStop(1, shade(face, -0.08));
      g.fillStyle = fg;
      g.fillRect(x, y0, w, h);
      g.fillStyle = slab;
      g.fillRect(x, y0, w, Math.max(1, h * 0.1));
      if (i === 0) {
        // ground floor shops with awnings
        const cols = ['#c4452f', '#2f7d55', '#2a5d9c'];
        for (let c = 0; c < 3; c++) {
          const wx = x + w * (0.06 + c * 0.31), ww = w * 0.26;
          g.fillStyle = '#1d2233';
          g.fillRect(wx, y0 + h * 0.38, ww, h * 0.62);
          g.fillStyle = d.night ? '#ffd87a' : '#7fa9c9';
          g.fillRect(wx + ww * 0.12, y0 + h * 0.48, ww * 0.42, h * 0.4);
          for (let s = 0; s < 4; s++) {
            g.fillStyle = s % 2 ? '#f5f2eb' : cols[c];
            g.fillRect(wx - ww * 0.04 + s * ww * 0.27, y0 + h * 0.24, ww * 0.27, h * 0.18);
          }
        }
      } else {
        for (let c = 0; c < 4; c++) {
          const wx = x + w * (0.07 + c * 0.23), ww = w * 0.16, wy = y0 + h * 0.3, wh = h * 0.46;
          const hv = hash(i, c);
          if (d.night) {
            g.fillStyle = hv % 3 ? '#ffd87a' : '#141a2c';
            g.fillRect(wx, wy, ww, wh);
          } else {
            g.fillStyle = hv % 5 === 0 ? '#eadcbd' : '#79a8cc';
            g.fillRect(wx, wy, ww, wh);
            g.fillStyle = 'rgba(255,255,255,.35)';
            g.beginPath();
            g.moveTo(wx, wy + wh * 0.7); g.lineTo(wx + ww * 0.7, wy); g.lineTo(wx + ww, wy); g.lineTo(wx, wy + wh);
            g.fill();
          }
          g.fillStyle = 'rgba(0,0,0,.35)';
          g.fillRect(wx + ww / 2 - lw / 2, wy, lw, wh);
          if (i % 2 === 1 && (c === 1 || c === 2)) {
            // balcony rail
            g.fillStyle = slab;
            g.fillRect(wx - ww * 0.12, y0 + h * 0.8, ww * 1.24, h * 0.07);
            g.fillRect(wx - ww * 0.12, y0 + h * 0.6, lw, h * 0.22);
            g.fillRect(wx + ww * 1.12 - lw, y0 + h * 0.6, lw, h * 0.22);
          }
        }
      }
    }

    const top = baseY - n * h;
    if (n > 0) {
      // roof slab
      g.fillStyle = done ? shade(face, 0.2) : '#a7a39a';
      g.beginPath();
      g.moveTo(x, top); g.lineTo(x + dep, top - rise); g.lineTo(x + w + dep, top - rise); g.lineTo(x + w, top);
      g.fill();
    }
    if (done) {
      // parapet, water tanks and a flag
      g.fillStyle = slab;
      g.fillRect(x, top - h * 0.12, w, h * 0.12);
      for (let i = 0; i < 2; i++) {
        const tx = x + w * (0.3 + i * 0.3), tw = w * 0.16, th = h * 0.5, ty = top - rise * 0.5 - th;
        g.fillStyle = '#16181d';
        g.fillRect(tx, ty, tw, th);
        g.beginPath(); g.ellipse(tx + tw / 2, ty, tw / 2, tw * 0.16, 0, 0, 6.3); g.fill();
        g.fillStyle = '#2a2d36';
        g.beginPath(); g.ellipse(tx + tw / 2, ty, tw * 0.3, tw * 0.09, 0, 0, 6.3); g.fill();
      }
      g.fillStyle = '#ddd';
      g.fillRect(x + w * 0.1, top - h * 1.2, lw * 1.5, h * 1.2);
      g.fillStyle = BRAND.gold;
      g.fillRect(x + w * 0.1 + lw * 1.5, top - h * 1.2, w * 0.16, h * 0.32);
    } else {
      // rebar, scaffolding and a tower crane
      g.strokeStyle = '#8a4b2a';
      g.lineWidth = lw;
      g.beginPath();
      for (let c = 0; c <= 4; c++) {
        const cx = x + w * c / 4;
        g.moveTo(cx, top); g.lineTo(cx, top - h * 0.55);
        g.moveTo(cx + dep, top - rise); g.lineTo(cx + dep, top - rise - h * 0.45);
      }
      g.stroke();
      if (n > 0) {
        const sTop = top - h * 0.3, sBot = Math.min(baseY, top + h * 2);
        g.fillStyle = 'rgba(60,140,90,.28)';
        g.fillRect(x, top, w, Math.min(h, baseY - top));
        g.strokeStyle = '#7b5b3a';
        g.lineWidth = lw * 1.2;
        g.beginPath();
        for (let c = 0; c <= 5; c++) { const cx = x + w * c / 5; g.moveTo(cx, sTop); g.lineTo(cx, sBot); }
        for (let yy = top; yy <= sBot; yy += h / 2) { g.moveTo(x - w * 0.03, yy); g.lineTo(x + w * 1.03, yy); }
        g.stroke();
      }
      const mx = x - w * 0.2, mw = w * 0.07, mTop = top - h * 2.4, jib = w * 1.15;
      g.strokeStyle = '#e0b23a';
      g.lineWidth = lw * 1.3;
      g.beginPath();
      g.moveTo(mx, baseY); g.lineTo(mx, mTop); g.moveTo(mx + mw, baseY); g.lineTo(mx + mw, mTop);
      for (let yy = baseY, k = 0; yy > mTop; yy -= mw * 1.4, k++) {
        g.moveTo(k % 2 ? mx : mx + mw, yy); g.lineTo(k % 2 ? mx + mw : mx, Math.max(mTop, yy - mw * 1.4));
      }
      g.moveTo(mx - w * 0.3, mTop); g.lineTo(mx + jib, mTop);
      g.moveTo(mx - w * 0.3, mTop + mw * 0.7); g.lineTo(mx + jib, mTop + mw * 0.7);
      g.moveTo(mx + mw / 2, mTop - h * 0.7); g.lineTo(mx + jib * 0.85, mTop);
      g.moveTo(mx + mw / 2, mTop - h * 0.7); g.lineTo(mx - w * 0.28, mTop);
      g.moveTo(mx, mTop); g.lineTo(mx + mw / 2, mTop - h * 0.7); g.lineTo(mx + mw, mTop);
      g.stroke();
      g.fillStyle = '#6b6f78';
      g.fillRect(mx - w * 0.32, mTop + mw * 0.7, w * 0.14, h * 0.4);
      const hx = mx + jib * 0.62;
      g.strokeStyle = '#222';
      g.lineWidth = lw;
      g.beginPath(); g.moveTo(hx, mTop + mw * 0.7); g.lineTo(hx, top - h * 0.9); g.stroke();
      g.drawImage(sprites[4][0], hx - h * 0.22, top - h * 0.9, h * 0.44, h * 0.44);
    }

    if (withFence && !done) {
      // mabati hoarding with the developer's board
      const fx = x - w * 0.34, fw = w * 1.34 + dep + w * 0.1, fh = Math.min(h * 0.75, w * 0.2), fy = baseY - fh;
      const sheets = 16;
      for (let i = 0; i < sheets; i++) {
        g.fillStyle = i % 2 ? '#2e5f8f' : '#3a70a4';
        g.fillRect(fx + (fw * i) / sheets, fy, fw / sheets + 1, fh);
      }
      g.fillStyle = 'rgba(0,0,0,.25)';
      g.fillRect(fx, fy, fw, Math.max(1, fh * 0.08));
      const bw = w * 0.86, bh = fh * 1.25, bx = x + w * 0.07, by = baseY - fh * 1.55;
      g.fillStyle = '#4b3a2a';
      g.fillRect(bx + bw * 0.12, by + bh, lw * 2, baseY - by - bh);
      g.fillRect(bx + bw * 0.86, by + bh, lw * 2, baseY - by - bh);
      g.fillStyle = BRAND.navy;
      g.fillRect(bx, by, bw, bh);
      g.strokeStyle = BRAND.gold;
      g.lineWidth = Math.max(1, bh * 0.06);
      g.strokeRect(bx + g.lineWidth, by + g.lineWidth, bw - g.lineWidth * 2, bh - g.lineWidth * 2);
      g.fillStyle = BRAND.gold;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '800 ' + Math.round(bh * 0.4) + 'px system-ui, sans-serif';
      g.fillText('JWINCOTT', bx + bw / 2, by + bh * 0.42, bw * 0.86);
      g.fillStyle = BRAND.cream;
      g.font = '600 ' + Math.round(bh * 0.2) + 'px system-ui, sans-serif';
      g.fillText('DEVELOPERS', bx + bw / 2, by + bh * 0.76, bw * 0.8);
    }
  }
  function storeyHeight(w, room, n, target) {
    const shown = isFinite(target) ? Math.max(target, n) : n + 3;
    return Math.max(2, Math.min(w * 0.4, room / (shown + 3.2)));
  }

  // the full-screen scene behind everything: sky, skyline, ground and your building
  function renderScene() {
    if (!sprites.length || !scene.width) return;
    const W = scene.width, H = scene.height, d = D();
    const k = W / Math.max(1, window.innerWidth);
    const r = canvas.getBoundingClientRect();
    const baseY = Math.min(H, Math.round(r.bottom * k));
    drawSky(sctx, W, H, d);
    drawSkyline(sctx, W, baseY, H, d);
    sctx.fillStyle = '#1c1f25';
    sctx.fillRect(0, baseY, W, H - baseY);
    sctx.fillStyle = 'rgba(255,255,255,.1)';
    sctx.fillRect(0, baseY, W, Math.max(1, Math.round(k)));
    const n = d.endless ? totalFloors : floors;
    const space = r.left * k;
    if (r.left >= 230) {
      // wide screens: the site stands beside the board
      const w = Math.min(space * 0.4, H * 0.24);
      drawBuilding(sctx, space * 0.52 - w * 0.6, baseY, w, storeyHeight(w, baseY - H * 0.08, n, d.target), n, d.target, d, true);
    } else {
      // phones: it rises behind the board
      const bw = r.width * k, w = bw * 0.44;
      drawBuilding(sctx, r.left * k + bw * 0.5 - w * 0.62, baseY, w, storeyHeight(w, r.height * k * 0.94, n, d.target), n, d.target, d, false);
    }
    const top = sctx.createLinearGradient(0, 0, 0, H * 0.2);
    top.addColorStop(0, 'rgba(8,14,24,.6)');
    top.addColorStop(1, 'rgba(8,14,24,0)');
    sctx.fillStyle = top;
    sctx.fillRect(0, 0, W, H * 0.2);
  }

  // the board itself is dark glass over the scene, with a faint grid
  function buildBg() {
    const W = COLS * S, H = ROWS * S;
    if (!bg) bg = document.createElement('canvas');
    bg.width = W; bg.height = H;
    const g = bg.getContext('2d');
    g.fillStyle = 'rgba(8,14,24,.86)';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,.055)';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = 1; x < COLS; x++) { g.moveTo(x * S + 0.5, 0); g.lineTo(x * S + 0.5, H); }
    for (let y = 1; y < ROWS; y++) { g.moveTo(0, y * S + 0.5); g.lineTo(W, y * S + 0.5); }
    g.stroke();
  }

  function resize() {
    document.body.classList.toggle('buttons-on', settings.buttons === 'on');
    document.body.classList.toggle('buttons-off', settings.buttons === 'off');
    const cell = Math.max(10, Math.floor(Math.min((stage.clientWidth - 2) / COLS, (stage.clientHeight - 2) / ROWS)));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const newS = Math.round(cell * dpr);
    if (newS !== S || !sprites.length) {
      S = newS;
      canvas.width = COLS * S;
      canvas.height = ROWS * S;
      buildSprites();
      buildBg();
    }
    canvas.style.width = COLS * cell + 'px';
    canvas.style.height = ROWS * cell + 'px';
    const sw = Math.round(window.innerWidth * dpr), sh = Math.round(window.innerHeight * dpr);
    if (scene.width !== sw || scene.height !== sh) { scene.width = sw; scene.height = sh; }
    renderScene();
    drawNext();
  }

  // ---------- pieces ----------
  function rotate(m) {
    const n = m.length, r = [];
    for (let y = 0; y < n; y++) r.push(new Array(n).fill(0));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) r[x][n - 1 - y] = m[y][x];
    return r;
  }
  function collides(m, px, py) {
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m.length; x++) {
        if (!m[y][x]) continue;
        const gx = px + x, gy = py + y;
        if (gx < 0 || gx >= COLS || gy >= ROWS) return true;
        if (gy >= 0 && grid[gy][gx]) return true;
      }
    }
    return false;
  }
  function pickKey() {
    for (;;) {
      let r = Math.random() * TOTAL_W, key = SHAPE_KEYS[0];
      for (const k of SHAPE_KEYS) { r -= SHAPES[k].w; if (r <= 0) { key = k; break; } }
      if (key === lastKey && ++sameCount >= 2) continue; // never three of the same in a row
      if (key !== lastKey) sameCount = 0;
      lastKey = key;
      return key;
    }
  }
  function makeNext() {
    const key = pickKey();
    const cheap = key !== 'boda' && Math.random() < D().cheap;
    let shown = key;
    if (has('liar') && Math.random() < (D().endless ? 0.18 : 0.28)) {
      do { shown = SHAPE_KEYS[(Math.random() * SHAPE_KEYS.length) | 0]; } while (shown === key);
    }
    next = { key, cheap, shown };
    drawNext();
  }
  function drawNext() {
    const N = nextCanvas.width;
    nctx.clearRect(0, 0, N, N);
    if (!next || !sprites.length) return;
    const sh = SHAPES[next.shown], n = sh.m.length;
    let minX = n, maxX = -1, minY = n, maxY = -1;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (sh.m[y][x]) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    }
    const w = maxX - minX + 1, h = maxY - minY + 1, c = Math.floor(N / 4.3);
    const ox = (N - w * c) / 2, oy = (N - h * c) / 2;
    const spr = sprites[sh.mat][next.cheap && next.shown === next.key ? 1 : 0];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (sh.m[y][x]) {
      nctx.drawImage(spr, ox + (x - minX) * c, oy + (y - minY) * c, c, c);
    }
    nextCanvas.classList.toggle('lying', next.shown !== next.key);
  }
  function spawn() {
    const lied = next.shown !== next.key;
    const sh = SHAPES[next.key];
    const m = sh.m.map((r) => r.slice());
    let top = 0;
    while (top < m.length && m[top].every((v) => !v)) top++;
    piece = { key: next.key, m, x: ((COLS - m.length) / 2) | 0, y: -top, mat: sh.mat, cheap: next.cheap };
    makeNext();
    dropAcc = 0; lockT = 0; lockMoves = 0;
    if (lied) toast('Fundi brought the wrong material!', true);
    if (collides(piece.m, piece.x, piece.y)) gameOver('The site is full.');
  }

  // ---------- core rules ----------
  function dropInterval() {
    const pace = relaxed() ? 1.45 : 1;
    if (D().endless) return Math.max(110, D().drop - totalFloors * 9) * pace;
    return D().drop * pace;
  }
  function move(dx) {
    if (state !== 'play') return false;
    if (reversed()) dx = -dx;
    if (collides(piece.m, piece.x + dx, piece.y)) return false;
    piece.x += dx;
    nudged();
    return true;
  }
  // a landed piece that is moved or turned gets a little more time before it sets
  function nudged() {
    if (lockT > 0 && lockMoves < LOCK_MOVES) { lockT = 0; lockMoves++; }
  }
  function turn() {
    if (state !== 'play') return;
    let r = rotate(piece.m);
    if (reversed()) r = rotate(rotate(r));
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]]) {
      if (!collides(r, piece.x + dx, piece.y + dy)) {
        piece.m = r; piece.x += dx; piece.y += dy;
        nudged();
        return;
      }
    }
  }
  // Moves the piece down one row if it can. A piece that has landed is not set
  // here: it sets when the lock timer in update() runs out, or on a hard drop.
  function stepDown(soft) {
    if (state !== 'play') return false;
    if (collides(piece.m, piece.x, piece.y + 1)) return false;
    piece.y++;
    if (soft) { score += 1; dropAcc = 0; }
    return true;
  }
  function hardDrop() {
    if (state !== 'play') return;
    let d = 0;
    while (!collides(piece.m, piece.x, piece.y + 1)) { piece.y++; d++; }
    score += d * 2;
    if (d > 2) addShake(70);
    buzz(22);
    lock();
  }
  function lock() {
    const m = piece.m;
    let above = false;
    for (let y = 0; y < m.length; y++) {
      for (let x = 0; x < m.length; x++) {
        if (!m[y][x]) continue;
        const gx = piece.x + x, gy = piece.y + y;
        if (gy < 0) { above = true; continue; }
        grid[gy][gx] = {
          mat: piece.mat,
          cheap: piece.cheap,
          illegal: T.kanjo.phase === 'active' && T.kanjo.col === gx,
          loose: false,
        };
      }
    }
    sfx.lock();
    buzz(14);
    piece = null;
    if (above) { gameOver('You built past the top.'); return; }
    chain = 0;
    checkFloors();
  }
  function checkFloors() {
    fullRows = [];
    for (let y = 0; y < ROWS; y++) if (grid[y].every(Boolean)) fullRows.push(y);
    if (fullRows.length) {
      state = 'flash';
      phaseT = 200;
      sfx.floor(chain);
      return;
    }
    updateHud();
    if (!D().endless && floors >= D().target) { levelDone(); return; }
    state = 'play';
    spawn();
  }
  function collapseRows() {
    let rubbleLeft = false;
    for (const y of fullRows) {
      for (let x = 0; x < COLS; x++) {
        const c = grid[y][x];
        if (c.cheap) {
          grid[y][x] = { mat: RUBBLE, cheap: false, illegal: false, loose: true };
          rubbleLeft = true;
        } else {
          grid[y][x] = null;
        }
      }
    }
    const lowest = fullRows[fullRows.length - 1];
    for (let y = 0; y < lowest; y++) for (let x = 0; x < COLS; x++) if (grid[y][x]) grid[y][x].loose = true;
    const n = fullRows.length;
    floors += n;
    totalFloors += n;
    score += 100 * n * n * (chain + 1);
    if (chain >= 1) {
      toast('Chain collapse x' + (chain + 1) + '!');
      if (kitu < 3) { kitu++; sfx.coin(); }
    } else if (rubbleLeft) {
      toast('Cheap cement! Rubble left behind', true);
    }
    addShake(160 + chain * 80);
    buzz(30 + chain * 20);
    sfx.rumble();
    renderScene();
    updateHud();
    state = 'collapse';
    phaseT = 0;
  }
  function collapseStep() {
    let moved = false;
    for (let y = ROWS - 2; y >= 0; y--) {
      for (let x = 0; x < COLS; x++) {
        const c = grid[y][x];
        if (c && c.loose && !grid[y + 1][x]) {
          grid[y + 1][x] = c;
          grid[y][x] = null;
          moved = true;
        }
      }
    }
    if (!moved) {
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (grid[y][x]) grid[y][x].loose = false;
      chain++;
      checkFloors();
    }
  }

  // ---------- tricks ----------
  function resetTricks() {
    T = {};
    let stagger = 0;
    for (const k of TIMED) {
      const first = has(k) ? rnd(7, 11) + stagger : 1e9;
      if (has(k)) stagger += rnd(4, 7);
      T[k] = { phase: 'idle', t: first * 1000, col: 0, dir: 1, row: 0, x: 0, y: 0, mat: 0 };
    }
  }
  function busy(except) {
    for (const k of TIMED) if (k !== except && T[k].phase === 'warn') return true;
    return false;
  }
  function idleTime(k) {
    const [a, b] = TRICKS[k].idle;
    return rnd(a, b) * 1000 * (D().endless ? 1.9 : 1) * (relaxed() ? 1.35 : 1);
  }
  function occupiedColumns() {
    const cols = [];
    for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) if (grid[y][x]) { cols.push(x); break; }
    return cols;
  }
  function tickTricks(dt) {
    for (const k of D().tricks) {
      const def = TRICKS[k], t = T[k];
      if (!def.idle) continue;
      t.t -= dt;
      if (t.t > 0) continue;
      if (t.phase === 'idle') {
        if (busy(k)) { t.t = 1200; continue; } // one warning at a time keeps it fair
        if (trickWarn(k, t) === false) { t.t = 4000; continue; }
        t.phase = 'warn'; t.t = def.warn;
      } else if (t.phase === 'warn') {
        t.phase = 'active'; t.t = def.active;
        trickStart(k, t);
      } else {
        trickEnd(k);
        t.phase = 'idle'; t.t = idleTime(k);
      }
    }
  }
  function trickWarn(k, t) {
    switch (k) {
      case 'kanjo':
        t.col = (Math.random() * COLS) | 0;
        sfx.whistle();
        toast('Kanjo is coming! Column ' + (t.col + 1), true);
        break;
      case 'matatu':
        t.dir = Math.random() < 0.5 ? -1 : 1;
        sfx.hoot();
        toast(t.dir > 0 ? 'Matatu! Shoving right  →' : '←  Matatu! Shoving left', true);
        break;
      case 'blackout':
        sfx.zap();
        toast('Lights are flickering…', true);
        break;
      case 'flood':
        sfx.thunder();
        toast('Heavy rain! Flood rising', true);
        break;
      case 'roundabout':
        sfx.spin();
        toast('Roundabout ahead! Controls will flip', true);
        break;
      case 'stork': {
        const spots = [], tops = [];
        for (let x = 0; x < COLS; x++) {
          let y = 0;
          while (y < ROWS && !grid[y][x]) y++;
          if (y >= ROWS) continue;
          tops.push([x, y]);
          if (y + 1 < ROWS && grid[y + 1][x]) spots.push([x, y + 1]);
        }
        const pool = spots.length ? spots : tops;
        if (!pool.length) return false;
        const pick = pool[(Math.random() * pool.length) | 0];
        t.x = pick[0]; t.y = pick[1];
        sfx.squawk();
        toast('A marabou stork is eyeing your site!', true);
        break;
      }
      case 'sinkhole': {
        const cols = occupiedColumns();
        if (!cols.length) return false;
        t.col = cols[(Math.random() * cols.length) | 0];
        sfx.crack();
        toast('Ground cracking under column ' + (t.col + 1), true);
        break;
      }
      default: break;
    }
    buzz(15);
    return true;
  }
  function trickStart(k, t) {
    switch (k) {
      case 'matatu':
        t.row = piece ? piece.y + 1 : 3;
        if (piece && !collides(piece.m, piece.x + t.dir, piece.y)) piece.x += t.dir;
        addShake(120);
        buzz(25);
        break;
      case 'blackout':
        toast('KPLC blackout!', true);
        break;
      case 'flood': {
        if (grid[0].some(Boolean)) { gameOver('The flood pushed the site over the top.'); return; }
        grid.shift();
        const gap = (Math.random() * COLS) | 0, row = [];
        for (let x = 0; x < COLS; x++) row.push(x === gap ? null : { mat: MUD, cheap: false, illegal: false, loose: false });
        grid.push(row);
        for (let i = 0; i < 3 && piece && collides(piece.m, piece.x, piece.y); i++) piece.y--;
        if (T.stork.phase === 'warn') T.stork.y--;
        addShake(180);
        buzz(40);
        break;
      }
      case 'roundabout':
        toast('Controls reversed!', true);
        break;
      case 'stork': {
        let y = Math.max(0, t.y);
        if (!grid[y][t.x]) { y = 0; while (y < ROWS && !grid[y][t.x]) y++; }
        if (y >= ROWS) { t.mat = -1; break; }
        t.y = y;
        t.mat = grid[y][t.x].mat;
        grid[y][t.x] = null;
        sfx.squawk();
        toast('The stork stole a block!', true);
        break;
      }
      case 'sinkhole': {
        for (let y = ROWS - 1; y > 0; y--) grid[y][t.col] = grid[y - 1][t.col];
        grid[0][t.col] = null;
        sfx.demolish();
        addShake(220);
        buzz(50);
        toast('Sinkhole! Column ' + (t.col + 1) + ' dropped', true);
        break;
      }
      default: break;
    }
  }
  function trickEnd(k) {
    if (k === 'kanjo') demolish();
    else if (k === 'blackout') toast('Stima imerudi! Power is back');
    else if (k === 'roundabout') toast('Out of the roundabout');
  }
  function demolish() {
    let n = 0;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const c = grid[y][x];
      if (c && c.illegal) { grid[y][x] = null; n++; }
    }
    if (n) { sfx.demolish(); addShake(200); buzz(50); toast('Kanjo demolished ' + n + ' block' + (n > 1 ? 's' : '') + '!', true); }
  }
  function bribe() {
    if (state !== 'play') return;
    const k = T.kanjo;
    if (k.phase === 'idle') { toast('Nobody to bribe right now'); return; }
    if (kitu <= 0) { toast('No kitu kidogo left!', true); return; }
    kitu--;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (grid[y][x]) grid[y][x].illegal = false;
    k.phase = 'idle'; k.t = idleTime('kanjo') + 4000;
    sfx.coin();
    toast('Kitu kidogo paid. Kanjo has left');
    updateHud();
  }

  // ---------- flow ----------
  function hideOverlay() {
    overlay.classList.add('hidden');
    document.body.classList.remove('overlay-open');
  }
  function showOverlay(o) {
    overlay.dataset.kind = o.kind || '';
    el('ov-logo').hidden = !o.logo;
    el('ov-eyebrow').textContent = o.eyebrow || '';
    el('ov-title').textContent = o.title;
    el('ov-text').textContent = o.text || '';
    el('ov-list').innerHTML = (o.list || []).map((row) => '<li><b>' + row[0] + '</b><span>' + row[1] + '</span></li>').join('');
    el('ov-btn').textContent = o.btn;
    el('ov-btn2').hidden = !o.btn2;
    el('ov-btn2').textContent = o.btn2 || '';
    const route = el('ov-route');
    route.innerHTML = '';
    if (o.route) {
      DISTRICTS.forEach((d, i) => {
        const li = document.createElement('li'), b = document.createElement('button');
        li.className = i < unlocked ? 'done' : i === unlocked ? 'current' : 'locked';
        b.disabled = i > unlocked;
        b.innerHTML = '<span class="rn">' + d.name + '</span><span class="rm">' + (d.endless ? 'Endless' : d.target + ' floors') + '</span>';
        b.addEventListener('click', () => { initAudio(); score = 0; totalFloors = 0; kitu = 1; level = i; showIntro(); });
        li.appendChild(b);
        route.appendChild(li);
      });
    }
    overlay.classList.remove('hidden');
    document.body.classList.add('overlay-open');
    overlay.scrollTop = 0;
    const cur = route.querySelector('.current');
    if (cur) route.scrollTop = Math.max(0, cur.offsetTop - route.offsetTop - 60);
    refreshInstall();
  }
  function showMenu() {
    state = 'menu';
    piece = null;
    showOverlay({
      kind: 'menu',
      logo: true,
      eyebrow: best ? 'Best score ' + best.toLocaleString() : 'Build Nairobi, one floor at a time',
      title: 'Ghorofa',
      text: unlocked > 0 ? '' : 'Stack materials, finish floors, and watch them collapse into place. Nairobi will not make it easy.',
      route: true,
      btn: unlocked > 0 ? 'Continue in ' + DISTRICTS[Math.min(unlocked, DISTRICTS.length - 1)].name : 'Start building',
    });
  }
  function showIntro() {
    state = 'intro';
    piece = null;
    grid = null;
    floors = 0;
    resetTricks();
    updateHud();
    updateHazards();
    renderScene();
    showOverlay({
      eyebrow: D().endless ? 'Endless mode' : 'District ' + (level + 1) + ' of ' + (DISTRICTS.length - 1),
      title: D().name,
      text: D().intro,
      list: D().endless ? [] : D().tricks.map((t) => [TRICKS[t].name, TRICKS[t].desc]),
      btn: 'Start building',
      btn2: 'Back to menu',
    });
  }
  function startLevel() {
    floors = 0;
    grid = [];
    for (let y = 0; y < ROWS; y++) grid.push(new Array(COLS).fill(null));
    kitu = Math.max(kitu, 1);
    lastKey = null; sameCount = 0;
    resetTricks();
    renderScene();
    makeNext();
    updateHud();
    hideOverlay();
    state = 'play';
    spawn();
  }
  function saveBest() {
    if (score > best) { best = score; store.set('best', best); }
  }
  function levelDone() {
    state = 'levelup';
    const bonus = 500 * (level + 1);
    score += bonus;
    if (level + 1 > unlocked) { unlocked = level + 1; store.set('unlocked', unlocked); }
    saveBest();
    updateHud();
    renderScene();
    sfx.win();
    buzz(80);
    showOverlay({
      eyebrow: 'Handed over to Jwincott',
      title: D().name + ' done',
      list: [['Handover bonus', '+' + bonus], ['Score', score.toLocaleString()], ['Next plot', DISTRICTS[level + 1].name]],
      btn: 'Next plot',
      btn2: 'Back to menu',
    });
  }
  function gameOver(reason) {
    state = 'over';
    piece = null;
    sfx.over();
    buzz(120);
    addShake(320);
    saveBest();
    updateHud();
    showOverlay({
      eyebrow: reason,
      title: 'Jengo limeanguka!',
      list: [['District', D().name], ['Floors built', totalFloors], ['Score', score.toLocaleString()], ['Best', best.toLocaleString()]],
      btn: 'Try ' + D().name + ' again',
      btn2: 'Back to menu',
    });
  }
  function pause() {
    if (state !== 'play') return;
    state = 'paused';
    showOverlay({ eyebrow: D().name, title: 'Paused', text: 'Tea break.', btn: 'Resume', btn2: 'Quit to menu' });
  }
  function resume() {
    if (state !== 'paused') return;
    hideOverlay();
    state = 'play';
  }
  el('ov-btn').addEventListener('click', () => {
    initAudio();
    if (state === 'menu') { score = 0; totalFloors = 0; kitu = 1; level = Math.min(unlocked, DISTRICTS.length - 1); showIntro(); }
    else if (state === 'over') { score = 0; totalFloors = 0; kitu = 1; showIntro(); }
    else if (state === 'intro') startLevel();
    else if (state === 'levelup') { level++; showIntro(); }
    else if (state === 'paused') resume();
  });
  el('ov-btn2').addEventListener('click', () => { saveBest(); showMenu(); });
  el('btn-pause').addEventListener('click', () => { if (state === 'paused') resume(); else pause(); });

  // ---------- settings ----------
  const modal = el('settings');
  function saveSettings() { store.set('settings', settings); }
  function syncSettingsUi() {
    el('set-sfx').value = Math.round(settings.sfx * 100);
    el('set-music').value = Math.round(settings.music * 100);
    el('set-muted').checked = settings.muted;
    el('set-ghost').checked = settings.ghost;
    el('set-shake').checked = settings.shake;
    el('set-vibrate').checked = settings.vibrate;
    el('set-buttons').value = settings.buttons;
    el('set-pace').value = settings.pace;
    el('vibrate-note').hidden = canVibrate || IOS;
  }
  function openSettings() { pause(); syncSettingsUi(); refreshInstall(); modal.classList.remove('hidden'); }
  function closeSettings() { modal.classList.add('hidden'); }
  function toggleMute() {
    settings.muted = !settings.muted;
    initAudio(); applyVolumes(); saveSettings(); syncSettingsUi();
  }
  el('btn-settings').addEventListener('click', openSettings);
  el('set-close').addEventListener('click', closeSettings);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeSettings(); });
  el('ov-settings').addEventListener('click', openSettings);
  el('set-sfx').addEventListener('input', (e) => { settings.sfx = e.target.value / 100; initAudio(); applyVolumes(); saveSettings(); });
  el('set-sfx').addEventListener('change', () => sfx.coin());
  el('set-music').addEventListener('input', (e) => { settings.music = e.target.value / 100; initAudio(); applyVolumes(); saveSettings(); });
  el('set-muted').addEventListener('change', (e) => { settings.muted = e.target.checked; initAudio(); applyVolumes(); saveSettings(); syncSettingsUi(); });
  el('set-ghost').addEventListener('change', (e) => { settings.ghost = e.target.checked; saveSettings(); });
  el('set-shake').addEventListener('change', (e) => { settings.shake = e.target.checked; saveSettings(); addShake(260); });
  el('set-pace').addEventListener('change', (e) => { settings.pace = e.target.value; saveSettings(); });
  el('set-vibrate').addEventListener('change', (e) => { settings.vibrate = e.target.checked; saveSettings(); buzz(30); });
  el('set-buttons').addEventListener('change', (e) => { settings.buttons = e.target.value; saveSettings(); resize(); });
  el('set-reset').addEventListener('click', () => {
    if (!window.confirm('Reset unlocked districts and best score?')) return;
    best = 0; unlocked = 0;
    store.set('best', 0); store.set('unlocked', 0);
    closeSettings();
    showMenu();
    updateHud();
  });

  // ---------- install ----------
  // The Android app on Google Play (package com.jwincott.games.ghorofa).
  // Set PLAY_LIVE to true once the store listing is public, so the button never leads to a missing page.
  const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.jwincott.games.ghorofa';
  const PLAY_LIVE = false;
  let installEvent = null;
  function refreshInstall() {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const playShown = PLAY_LIVE && !ios && !standalone; // iPhones cannot use it; installed copies do not need it
    el('ov-play').hidden = !playShown || state !== 'menu';
    el('set-play-row').hidden = !playShown;
    // on Android, point people at the real app rather than the browser install
    el('ov-install').hidden = !installEvent || state !== 'menu' || (playShown && /android/i.test(navigator.userAgent));
    el('set-install').hidden = standalone || (ios && !installEvent);
    el('set-install').disabled = !installEvent;
    el('install-text').textContent = standalone ? 'Ghorofa is installed on this device'
      : installEvent ? 'Install Ghorofa on this device'
      : ios ? 'To install on iPhone: tap Share, then "Add to Home Screen"'
      : 'To install: open the browser menu and choose "Add to Home screen"';
  }
  async function doInstall() {
    if (!installEvent) return;
    installEvent.prompt();
    try { await installEvent.userChoice; } catch (e) { /* dismissed */ }
    installEvent = null;
    refreshInstall();
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; refreshInstall(); });
  window.addEventListener('appinstalled', () => { installEvent = null; refreshInstall(); toast('Ghorofa installed'); });
  el('ov-install').addEventListener('click', doInstall);
  el('set-install').addEventListener('click', doInstall);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
  }

  // ---------- input ----------
  const actions = {
    left: () => move(-1),
    right: () => move(1),
    rotate: turn,
    down: () => stepDown(true),
    drop: hardDrop,
    bribe,
  };
  const KEYS = {
    ArrowLeft: 'left', a: 'left', A: 'left',
    ArrowRight: 'right', d: 'right', D: 'right',
    ArrowUp: 'rotate', w: 'rotate', W: 'rotate',
    ArrowDown: 'down', s: 'down', S: 'down',
    ' ': 'drop', b: 'bribe', B: 'bribe',
  };
  window.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('hidden')) { if (e.key === 'Escape') closeSettings(); return; }
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') { if (state === 'paused') resume(); else pause(); return; }
    if (e.key === 'm' || e.key === 'M') { toggleMute(); return; }
    if (e.key === 'Enter' && !overlay.classList.contains('hidden')) { el('ov-btn').click(); return; }
    const act = KEYS[e.key];
    if (!act) return;
    e.preventDefault();
    if (e.repeat && (act === 'rotate' || act === 'drop' || act === 'bribe')) return;
    initAudio();
    actions[act]();
  });
  // on-screen buttons, with hold-to-repeat for movement
  let holdTimer = 0, holdInterval = 0;
  const stopHold = () => { clearTimeout(holdTimer); clearInterval(holdInterval); };
  controls.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    e.preventDefault();
    initAudio();
    const act = btn.dataset.act;
    actions[act]();
    stopHold();
    if (act === 'left' || act === 'right' || act === 'down') {
      holdTimer = setTimeout(() => { holdInterval = setInterval(actions[act], 70); }, 190);
    }
  });
  // Gestures work anywhere on the screen, not only on the board:
  //   drag sideways  the piece follows your finger
  //   tap            rotate
  //   drag down      lower the piece (it does not set until you let it rest)
  //   flick down     drop
  //   swipe up       rotate
  // A drag is locked to the direction it starts in, so sliding a piece into
  // place can never turn into an accidental drop.
  let gp = null;
  const gestureArea = el('app');
  gestureArea.addEventListener('pointerdown', (e) => {
    if (state !== 'play' || e.target.closest('button, a, input, select')) return;
    initAudio();
    gp = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), axis: null, trail: [] };
    try { gestureArea.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
  });
  gestureArea.addEventListener('pointermove', (e) => {
    if (!gp || e.pointerId !== gp.id) return;
    const cw = canvas.clientWidth / COLS;
    const now = performance.now();
    gp.trail.push({ t: now, y: e.clientY });
    if (gp.trail.length > 12) gp.trail.shift();
    if (!gp.axis) {
      const dx = e.clientX - gp.x0, dy = e.clientY - gp.y0;
      if (Math.hypot(dx, dy) < 10) return;
      gp.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (gp.axis === 'x') {
      const step = cw * 0.8;   // a little less finger travel than one column
      while (e.clientX - gp.lx >= step) { actions.right(); gp.lx += step; }
      while (gp.lx - e.clientX >= step) { actions.left(); gp.lx -= step; }
    } else {
      while (e.clientY - gp.ly >= cw) { actions.down(); gp.ly += cw; }
    }
  });
  gestureArea.addEventListener('pointerup', (e) => {
    if (!gp || e.pointerId !== gp.id) return;
    const now = performance.now();
    const dy = e.clientY - gp.y0, dt = now - gp.t;
    const cw = canvas.clientWidth / COLS;
    // speed over the last tenth of a second; a finger that paused before lifting counts as zero
    const from = gp.trail.find((p) => p.t >= now - 110);
    const vy = from ? (e.clientY - from.y) / Math.max(16, now - from.t) : 0;
    if (!gp.axis) actions.rotate();
    else if (gp.axis === 'y' && dy < -cw * 1.2) actions.rotate();
    else if (gp.axis === 'y' && dy > cw * 1.5 && (dt < 280 || vy > 1.1)) actions.drop();
    gp = null;
  });
  gestureArea.addEventListener('pointercancel', () => { gp = null; });
  window.addEventListener('pointerup', stopHold);
  window.addEventListener('pointercancel', stopHold);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopHold(); pause(); } });
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);

  // ---------- loop ----------
  function update(dt) {
    if (shake > 0) shake -= dt;
    if (state === 'play') {
      tickTricks(dt);
      if (state !== 'play') return;
      dropAcc += dt;
      const iv = dropInterval();
      while (dropAcc >= iv && state === 'play') { dropAcc -= iv; stepDown(false); }
      if (state === 'play' && piece) {
        if (collides(piece.m, piece.x, piece.y + 1)) {
          lockT += dt;
          if (lockT >= LOCK_DELAY) lock();
        } else {
          lockT = 0;
        }
      }
    } else if (state === 'flash') {
      phaseT -= dt;
      if (phaseT <= 0) collapseRows();
    } else if (state === 'collapse') {
      phaseT += dt;
      while (phaseT >= 42 && state === 'collapse') { phaseT -= 42; collapseStep(); }
    }
    updateBanner();
  }

  function drawCell(c, x, y) {
    ctx.drawImage(sprites[c.mat][c.cheap ? 1 : 0], x * S, y * S);
    if (c.illegal) {
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = Math.max(2, S * 0.1);
      ctx.beginPath();
      ctx.moveTo(x * S + S * 0.2, y * S + S * 0.2); ctx.lineTo(x * S + S * 0.8, y * S + S * 0.8);
      ctx.moveTo(x * S + S * 0.8, y * S + S * 0.2); ctx.lineTo(x * S + S * 0.2, y * S + S * 0.8);
      ctx.stroke();
    }
  }
  function drawStork(x, y, flap) {
    const u = S * 0.5;
    ctx.fillStyle = '#23262d';
    ctx.beginPath();
    ctx.moveTo(x - u * 2.4, y - u * flap); ctx.lineTo(x, y - u * 0.2); ctx.lineTo(x + u * 2.4, y - u * flap); ctx.lineTo(x, y + u * 0.5);
    ctx.fill();
    ctx.fillStyle = '#e9e6df';
    ctx.beginPath(); ctx.ellipse(x, y + u * 0.2, u * 0.7, u * 0.45, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#d98a8a';
    ctx.beginPath(); ctx.arc(x + u * 0.8, y - u * 0.3, u * 0.3, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#c9b68a';
    ctx.beginPath(); ctx.moveTo(x + u, y - u * 0.4); ctx.lineTo(x + u * 2.1, y); ctx.lineTo(x + u, y - u * 0.1); ctx.fill();
  }
  function draw(now) {
    const W = COLS * S, H = ROWS * S;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // shake the whole board element, easing out, so it reads on a small screen
    if (shake > 0) {
      const amp = Math.min(12, 3 + shakeFor / 28) * (shake / shakeFor);
      boardwrap.style.transform = 'translate(' + ((Math.random() - 0.5) * 2 * amp).toFixed(1) + 'px,' + ((Math.random() - 0.5) * 2 * amp).toFixed(1) + 'px)';
      shaking = true;
    } else if (shaking) {
      boardwrap.style.transform = '';
      shaking = false;
    }
    ctx.drawImage(bg, 0, 0);
    if (!grid) return;
    const blink = ((now / 130) | 0) % 2;

    // kanjo column
    const kj = T.kanjo;
    if (kj.phase !== 'idle') {
      const x = kj.col * S;
      if (kj.phase === 'warn') {
        if (blink) { ctx.fillStyle = 'rgba(255,214,74,.28)'; ctx.fillRect(x, 0, S, H); }
      } else {
        ctx.fillStyle = 'rgba(255,59,48,.2)';
        ctx.fillRect(x, 0, S, H);
        ctx.strokeStyle = 'rgba(255,59,48,.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let y = -S; y < H; y += S) { ctx.moveTo(x, y + S); ctx.lineTo(x + S, y); }
        ctx.stroke();
        ctx.fillStyle = '#ff3b30';
        ctx.fillRect(x, 0, S, Math.max(3, S * 0.18));
        ctx.fillStyle = '#ffd64a';
        ctx.fillRect(x, 0, S * (kj.t / TRICKS.kanjo.active), Math.max(3, S * 0.18));
      }
    }
    // sinkhole warning
    const sk = T.sinkhole;
    if (sk.phase === 'warn') {
      const x = sk.col * S;
      if (blink) { ctx.fillStyle = 'rgba(150,95,50,.35)'; ctx.fillRect(x, 0, S, H); }
      ctx.strokeStyle = '#1a120c';
      ctx.lineWidth = Math.max(2, S * 0.08);
      ctx.beginPath();
      ctx.moveTo(x + S * 0.1, H); ctx.lineTo(x + S * 0.35, H - S * 0.5); ctx.lineTo(x + S * 0.25, H - S * 0.9); ctx.lineTo(x + S * 0.6, H - S * 1.5);
      ctx.moveTo(x + S * 0.35, H - S * 0.5); ctx.lineTo(x + S * 0.8, H - S * 0.8);
      ctx.stroke();
    }

    for (let y = 0; y < ROWS; y++) {
      const row = grid[y];
      for (let x = 0; x < COLS; x++) if (row[x]) drawCell(row[x], x, y);
    }

    if (state === 'flash') {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.45 * Math.abs(Math.sin(now / 40))) + ')';
      for (const y of fullRows) ctx.fillRect(0, y * S, W, S);
    }

    if (piece) {
      const m = piece.m, spr = sprites[piece.mat][piece.cheap ? 1 : 0];
      let gy = piece.y;
      if (settings.ghost) while (!collides(m, piece.x, gy + 1)) gy++;
      ctx.strokeStyle = 'rgba(255,255,255,.42)';
      ctx.lineWidth = Math.max(1, S * 0.06);
      for (let y = 0; y < m.length; y++) for (let x = 0; x < m.length; x++) {
        if (!m[y][x]) continue;
        if (gy !== piece.y && gy + y >= 0) ctx.strokeRect((piece.x + x) * S + 2, (gy + y) * S + 2, S - 4, S - 4);
        if (piece.y + y >= 0) ctx.drawImage(spr, (piece.x + x) * S, (piece.y + y) * S);
      }
    }

    // stork
    const st = T.stork;
    if (st.phase === 'warn') {
      const p = 1 - st.t / TRICKS.stork.warn;
      if (blink) {
        ctx.strokeStyle = '#ffd64a';
        ctx.lineWidth = Math.max(2, S * 0.1);
        ctx.strokeRect(st.x * S + 1, st.y * S + 1, S - 2, S - 2);
      }
      drawStork(-S * 2 + p * (st.x * S + S * 2.5), -S + p * (st.y * S + S * 0.2), Math.sin(now / 70));
    } else if (st.phase === 'active' && st.mat >= 0) {
      const p = 1 - st.t / TRICKS.stork.active;
      const bx = st.x * S + p * (W + S * 2 - st.x * S), by = st.y * S - p * (st.y * S + S * 2);
      ctx.drawImage(sprites[st.mat][0], bx, by + S * 0.5, S * 0.8, S * 0.8);
      drawStork(bx + S * 0.5, by, Math.sin(now / 70));
    }

    // matatu
    const mt = T.matatu;
    if (mt.phase === 'active') {
      const p = 1 - mt.t / TRICKS.matatu.active, len = S * 2.8;
      const x = mt.dir > 0 ? -len + p * (W + len) : W - p * (W + len);
      const y = Math.max(0, Math.min(ROWS - 1, mt.row)) * S + S * 0.1;
      ctx.fillStyle = '#f4f1e8';
      ctx.fillRect(x, y, len, S * 0.8);
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(x, y + S * 0.42, len, S * 0.16);
      ctx.fillStyle = '#26324a';
      for (let i = 0; i < 4; i++) ctx.fillRect(x + len * (0.08 + i * 0.23), y + S * 0.1, len * 0.17, S * 0.26);
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(x + len * 0.22, y + S * 0.82, S * 0.15, 0, 6.3);
      ctx.arc(x + len * 0.78, y + S * 0.82, S * 0.15, 0, 6.3);
      ctx.fill();
    } else if (mt.phase === 'warn' && blink) {
      ctx.fillStyle = '#ffd64a';
      const ax = mt.dir > 0 ? S * 0.2 : W - S * 0.2, d = mt.dir;
      const ay = (piece ? Math.max(1, piece.y + 1) : 3) * S + S / 2;
      ctx.beginPath();
      ctx.moveTo(ax, ay - S * 0.5); ctx.lineTo(ax + d * S * 0.7, ay); ctx.lineTo(ax, ay + S * 0.5);
      ctx.fill();
    }

    // flood: rain while it builds, water lapping at the bottom
    if (has('flood')) {
      const fl = T.flood, raining = fl.phase !== 'idle';
      const rise = fl.phase === 'warn' ? 1 - fl.t / TRICKS.flood.warn : 0;
      const wh = S * (0.35 + rise * 0.65) + Math.sin(now / 300) * S * 0.06;
      ctx.fillStyle = 'rgba(70,130,200,.38)';
      ctx.fillRect(0, H - wh, W, wh);
      ctx.fillStyle = 'rgba(200,225,255,.5)';
      ctx.fillRect(0, H - wh, W, Math.max(1, S * 0.05));
      if (raining) {
        ctx.strokeStyle = 'rgba(190,215,255,.45)';
        ctx.lineWidth = Math.max(1, S * 0.04);
        ctx.beginPath();
        for (let i = 0; i < 36; i++) {
          const rx = Math.random() * W, ry = Math.random() * H;
          ctx.moveTo(rx, ry); ctx.lineTo(rx - S * 0.15, ry + S * 0.7);
        }
        ctx.stroke();
      }
    }

    // blackout: only the area around the piece stays visible
    const bo = T.blackout;
    if (bo.phase === 'active') {
      const n = piece ? piece.m.length : 0;
      const cx = piece ? (piece.x + n / 2) * S : W / 2, cy = piece ? (piece.y + n / 2) * S : H / 3;
      const fade = Math.min(1, (TRICKS.blackout.active - bo.t) / 300, bo.t / 300);
      const grad = ctx.createRadialGradient(cx, cy, S * 1.2, cx, cy, S * 4.2);
      grad.addColorStop(0, 'rgba(4,5,12,0)');
      grad.addColorStop(1, 'rgba(4,5,12,' + 0.97 * fade + ')');
      ctx.fillStyle = grad;
      ctx.fillRect(-S, -S, W + S * 2, H + S * 2);
    } else if (bo.phase === 'warn' && ((now / 90) | 0) % 3 === 0) {
      ctx.fillStyle = 'rgba(4,5,12,.55)';
      ctx.fillRect(-S, -S, W + S * 2, H + S * 2);
    }

    // roundabout: spinning sign and a tinted frame
    const rb = T.roundabout;
    if (rb.phase !== 'idle' && (rb.phase === 'active' || blink)) {
      ctx.strokeStyle = 'rgba(190,110,255,.75)';
      ctx.lineWidth = S * 0.22;
      ctx.strokeRect(0, 0, W, H);
      const cx = W - S * 1.1, cy = S * 1.1, r = S * 0.6, a = now / 220;
      ctx.fillStyle = 'rgba(60,30,110,.85)';
      ctx.beginPath(); ctx.arc(cx, cy, r * 1.35, 0, 6.3); ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = Math.max(2, S * 0.1);
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        const a0 = a + i * 2.094;
        ctx.beginPath(); ctx.arc(cx, cy, r, a0, a0 + 1.4); ctx.stroke();
        const ex = cx + Math.cos(a0 + 1.4) * r, ey = cy + Math.sin(a0 + 1.4) * r;
        ctx.beginPath(); ctx.arc(ex, ey, S * 0.11, 0, 6.3); ctx.fill();
      }
    }
  }

  let last = 0;
  function frame(now) {
    const dt = Math.min(50, now - last);
    last = now;
    update(dt);
    draw(now);
    requestAnimationFrame(frame);
  }

  // ---------- boot ----------
  resetTricks();
  syncSettingsUi();
  resize();
  updateHud();
  updateHazards();
  showMenu();
  requestAnimationFrame((t) => { last = t; frame(t); });

  // small hook for testing from the console
  window.__ghorofa = {
    get state() { return state; },
    get grid() { return grid; },
    get piece() { return piece; },
    get tricks() { return T; },
    get info() { return { level, floors, totalFloors, score, kitu, unlocked, S }; },
    setLevel(i) { score = 0; totalFloors = 0; kitu = 1; level = i; showIntro(); },
    setFloors(n) { floors = n; totalFloors = n; buildBg(); renderScene(); updateHud(); },
    actions, update, settings, DISTRICTS,
  };
})();
