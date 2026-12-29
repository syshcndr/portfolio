/**
 * OVER-9000 FULL-SCREEN DBZ × PUNISHER CQC COMBAT ENGINE ("Show me a real Fight!")
 * Pure Dragon Ball Z × Punisher Brutal Tactical CQC Chaos:
 *   1. SHATTER  — Resume UI blasts apart into labeled debris shards ("NEXT.JS", "DOCKER", etc.)
 *   2. WEAPONS  — Hyper-speed clashes snapping both weapons in half
 *   3. SAIYAN   — Super Saiyan Gold & SSJ Blue transformation with manga speed-lines & aura lightning
 *   4. MAXIMUM DBZ × PUNISHER CHAOS — Non-stop full-screen 2.35x combat destruction:
 *        • Punisher Dual-Wield Gun-Fu: tracer rounds, muzzle flashes & bouncing brass shell casings
 *        • 12-Gauge Tactical Shotgun Breach & Wall-Slam Knockback
 *        • Brutal CQC Brawling: tactical combat knife slashes, clinch knee strikes & ground-and-pound
 *        • Frag Out! Bouncing tactical grenade chain-reaction explosions
 *        • Rapid-fire fist flurries, roundhouse kicks, sky uppercuts & floor-cracking slams
 *        • Final Flash vs. Kamehameha Beam Struggle & Spirit Bomb
 *        • Destructo Disc (Kienzan), Big Bang Volley, Shadow Clone Blitz, Ultra Instinct & Kaioken x20
 * Click anywhere during the fight to drop a Ki lightning shockwave!
 */
export function startEpicFight({ canvas, onExit }) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { toggleMute: () => false, stop() {} };

  let W = window.innerWidth;
  let H = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let stopped = false;
  let muted = false;
  let t = 0;
  let phase = 'shatter';
  let phaseT = 0;
  let shake = 0;
  let flashAlpha = 0;
  let flashColor = '#ffffff';
  let speedLinesAlpha = 0;
  let hitStop = 0;

  /* ========================================================================
     Zero-Dependency Web Audio Combat SFX Synthesizer
     ======================================================================== */
  let audioCtx = null;
  function getAudio() {
    if (muted) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function makeNoiseBuffer(ctxAudio, dur = 0.25) {
    const len = Math.floor(ctxAudio.sampleRate * dur);
    const buf = ctxAudio.createBuffer(1, len, ctxAudio.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  function sfxBoom(vol = 0.22, dur = 0.45) {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(22, now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + dur);

    const n = ac.createBufferSource();
    n.buffer = makeNoiseBuffer(ac, dur * 0.72);
    const flt = ac.createBiquadFilter();
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(720, now);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(vol * 0.65, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.72);
    n.connect(flt); flt.connect(ng); ng.connect(ac.destination);
    n.start(now);
  }

  function sfxClash() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    for (const freq of [1180, 1890, 2740]) {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq + Math.random() * 180, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.7, now + 0.13);
      g.gain.setValueAtTime(0.065, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.13);
    }
  }

  function sfxPowerUp() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.85);
    const flt = ac.createBiquadFilter();
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(1000, now);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    osc.connect(flt); flt.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + 0.9);
  }

  function sfxThunder() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const n = ac.createBufferSource();
    n.buffer = makeNoiseBuffer(ac, 0.55);
    const flt = ac.createBiquadFilter();
    flt.type = 'bandpass'; flt.frequency.setValueAtTime(1350, now);
    flt.frequency.exponentialRampToValueAtTime(160, now + 0.52);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    n.connect(flt); flt.connect(g); g.connect(ac.destination);
    n.start(now);
  }

  function sfxTeleport() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(2900, now + 0.032);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.085);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + 0.09);
  }

  function sfxPing() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(940, now);
    osc.frequency.exponentialRampToValueAtTime(1280, now + 0.14);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + 0.17);
  }

  function sfxBeam() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    for (const freq of [105, 210]) {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 1.45, now + 1.1);
      const flt = ac.createBiquadFilter();
      flt.type = 'lowpass'; flt.frequency.setValueAtTime(680, now);
      g.gain.setValueAtTime(0.065, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      osc.connect(flt); flt.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 1.15);
    }
  }

  function sfxBlast() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + 0.11);
  }

  function sfxGunshot() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const n = ac.createBufferSource();
    n.buffer = makeNoiseBuffer(ac, 0.085);
    const hp = ac.createBiquadFilter();
    hp.type = 'bandpass'; hp.frequency.setValueAtTime(1600 + Math.random() * 500, now);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    n.connect(hp); hp.connect(ng); ng.connect(ac.destination);
    n.start(now);

    const osc = ac.createOscillator();
    const og = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.06);
    og.gain.setValueAtTime(0.16, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(og); og.connect(ac.destination);
    osc.start(now); osc.stop(now + 0.06);
  }

  function sfxShotgun() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const n = ac.createBufferSource();
    n.buffer = makeNoiseBuffer(ac, 0.24);
    const flt = ac.createBiquadFilter();
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(1900, now);
    flt.frequency.exponentialRampToValueAtTime(240, now + 0.22);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.32, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    n.connect(flt); flt.connect(ng); ng.connect(ac.destination);
    n.start(now);

    const osc = ac.createOscillator();
    const og = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.2);
    og.gain.setValueAtTime(0.28, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(og); og.connect(ac.destination);
    osc.start(now); osc.stop(now + 0.2);
  }

  function sfxCrunch() {
    const ac = getAudio(); if (!ac) return;
    const now = ac.currentTime;
    const n = ac.createBufferSource();
    n.buffer = makeNoiseBuffer(ac, 0.12);
    const flt = ac.createBiquadFilter();
    flt.type = 'bandpass'; flt.frequency.setValueAtTime(520, now);
    const ng = ac.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    n.connect(flt); flt.connect(ng); ng.connect(ac.destination);
    n.start(now);

    const osc = ac.createOscillator();
    const og = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);
    og.gain.setValueAtTime(0.18, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(og); og.connect(ac.destination);
    osc.start(now); osc.stop(now + 0.11);
  }

  /* ========================================================================
     Chaos World State
     ======================================================================== */
  const SHARD_LABELS = ['NEXT.JS', 'REACT', 'DOCKER', 'AZURE', 'SAPIENS', 'K8S', 'GRAPHQL', 'TS'];
  const cracks = [];
  const debris = [];
  const sparks = [];
  const bolts = [];
  const rings = [];
  const projectiles = [];
  const meteors = [];
  const clones = [];
  const afterimages = [];
  const discs = [];
  const tracers = [];
  const casings = [];
  const grenades = [];
  const slashes = [];
  const stamps = [];
  let beamClash = null;
  let spiritBomb = null;
  let sniperLock = null;
  let gunfuTimer = 0;
  let minigunTimer = 0;
  let comboCount = 0;
  let comboTimer = 0;
  let siteIntegrity = 100;

  const f1 = {
    x: W * 0.34, y: H * 0.78, vx: 0, vy: 0, facing: 1,
    mode: 'normal', auraColor: '#f5b82e', auraCore: '#fff3b0',
    hasWeapon: true, speech: 'NO MORE HOLDING BACK!', speechT: 85,
    pose: 'guard', poseT: 0, tacticalT: 0, muzzleT: 0,
  };
  const f2 = {
    x: W * 0.66, y: H * 0.78, vx: 0, vy: 0, facing: -1,
    mode: 'normal', auraColor: '#00c8ff', auraCore: '#d8f8ff',
    hasWeapon: true, speech: 'DESTROY EVERYTHING!!', speechT: 85,
    pose: 'guard', poseT: 0, tacticalT: 0, muzzleT: 0,
  };

  function getScale() {
    return W < 640 ? 1.55 : 2.35;
  }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function addCrack(x, y, radius = 75) {
    if (cracks.length > 42) cracks.shift();
    const branches = [];
    const count = 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const pts = [{ x, y }];
      let cx = x, cy = y;
      const segs = 3 + Math.floor(Math.random() * 3);
      for (let s = 0; s < segs; s++) {
        const len = (radius / segs) * (0.65 + Math.random() * 0.75);
        const a = ang + (Math.random() - 0.5) * 0.55;
        cx += Math.cos(a) * len; cy += Math.sin(a) * len;
        pts.push({ x: cx, y: cy });
      }
      branches.push(pts);
    }
    cracks.push({ x, y, branches });
  }

  function spawnRing(x, y, color = '#ffd166', maxR = 120) {
    rings.push({ x, y, r: 8, maxR, color, life: 1 });
  }

  function spawnDebris(x, y, count = 16, labeledCards = false) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3.5 + Math.random() * 11;
      debris.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - (labeledCards ? 5 : 2.5),
        rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 0.32,
        w: labeledCards ? 42 + Math.random() * 34 : 5 + Math.random() * 10,
        h: labeledCards ? 18 + Math.random() * 14 : 4 + Math.random() * 8,
        life: 1, decay: labeledCards ? 0.007 : 0.015,
        color: labeledCards ? '#eae5d1' : (Math.random() > 0.35 ? '#454138' : '#9e3b33'),
        border: labeledCards,
        label: labeledCards ? SHARD_LABELS[Math.floor(Math.random() * SHARD_LABELS.length)] : '',
      });
    }
  }

  function spawnSparks(x, y, count = 22, color = '#ffd166') {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3 + Math.random() * 10;
      sparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        life: 1, decay: 0.028 + Math.random() * 0.03,
        size: 2.5 + Math.random() * 4, color,
      });
    }
  }

  function spawnLightning(x1, y1, x2, y2, color = '#7dd3fc', width = 3.2) {
    const pts = [{ x: x1, y: y1 }];
    const steps = 9;
    for (let i = 1; i < steps; i++) {
      const p = i / steps;
      pts.push({
        x: x1 + (x2 - x1) * p + (Math.random() - 0.5) * 52,
        y: y1 + (y2 - y1) * p + (Math.random() - 0.5) * 32,
      });
    }
    pts.push({ x: x2, y: y2 });
    bolts.push({ pts, color, width, life: 1 });
  }

  function spawnBrokenWeapon(x, y, vx, vy) {
    for (const side of [-1, 1]) {
      debris.push({
        x, y, vx: vx + side * (6 + Math.random() * 4), vy: vy - 7 - Math.random() * 3,
        rot: Math.random() * Math.PI, vrot: side * 0.38,
        w: 26, h: 4.5, life: 1, decay: 0.006, color: '#2c2923', border: false, label: '',
      });
    }
  }

  function spawnCasing(x, y, dir) {
    casings.push({
      x, y,
      vx: -dir * (2.5 + Math.random() * 3.5),
      vy: -5 - Math.random() * 3.5,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.5,
      life: 1,
    });
  }

  function fireTracer(shooter, targetX, targetY, spread = 0.14, speed = 34) {
    const sc = getScale();
    const sx = shooter.x + shooter.facing * 24 * sc;
    const sy = shooter.y - 42 * sc + (Math.random() - 0.5) * 8 * sc;
    const ang = Math.atan2(targetY - sy, targetX - sx) + (Math.random() - 0.5) * spread;
    tracers.push({
      x: sx, y: sy,
      vx: Math.cos(ang) * speed,
      vy: Math.sin(ang) * speed,
      life: 24,
    });
    shooter.muzzleT = 4;
    spawnCasing(shooter.x + shooter.facing * 12 * sc, shooter.y - 44 * sc, shooter.facing);
  }

  function spawnKnifeSlash(x, y, dir) {
    slashes.push({
      x, y, dir,
      r: 34 * getScale(),
      angle: dir > 0 ? -0.9 : Math.PI - 0.9,
      life: 1,
    });
  }

  function spawnStamp(x, y, text, color = '#9e3b33') {
    if (stamps.length > 14) stamps.shift();
    stamps.push({
      x: Math.max(70, Math.min(W - 70, x + (Math.random() - 0.5) * 40)),
      y: Math.max(70, Math.min(H - 60, y + (Math.random() - 0.5) * 30)),
      text,
      color,
      rot: (Math.random() - 0.5) * 0.34,
      scale: 0.4,
      life: 1,
    });
  }

  function registerHit(x, y, label = '', color = '#9e3b33', dmg = 2) {
    comboCount += 1;
    comboTimer = 95;
    siteIntegrity = Math.max(0, siteIntegrity - dmg);
    if (label) spawnStamp(x, y, label, color);
    // Crumbling ceiling shards on heavy impacts!
    if (dmg >= 4 && Math.random() > 0.35) {
      spawnDebris(W * (0.1 + Math.random() * 0.8), -8, 4, true);
    }
  }

  function say(f, text, dur = 75) {
    f.speech = text;
    f.speechT = dur;
  }

  // Click anywhere -> MULTI-BOLT LIGHTNING + FRAG SHOCKWAVE + KNOCKBACK!
  function onCanvasClick(e) {
    const x = e.clientX, y = e.clientY;
    for (let i = 0; i < 3; i++) {
      spawnLightning(x + (Math.random() - 0.5) * 140, 0, x + (Math.random() - 0.5) * 20, y, i === 0 ? '#ffd166' : '#7dd3fc', 4.5);
    }
    spawnRing(x, y, '#ffd166', 160);
    spawnRing(x, y, '#9e3b33', 110);
    spawnSparks(x, y, 36, '#ffd166');
    spawnDebris(x, y, 12, true);
    addCrack(x, y, 95);
    registerHit(x, y - 20, 'KRAK!!', '#9e3b33', 4);
    for (const f of [f1, f2]) {
      const dx = f.x - x, dy = (f.y - 30) - y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < 280) {
        f.vx += (dx / dist) * 20;
        f.vy += (dy / dist) * 16 - 6;
        f.pose = 'hit'; f.poseT = 18;
      }
    }
    shake = 20; flashAlpha = 0.32; flashColor = '#fff3b0'; speedLinesAlpha = 0.6;
    sfxThunder(); sfxBoom(0.22, 0.4);
  }
  canvas.addEventListener('click', onCanvasClick);

  // Press SPACE during mayhem -> Instant Overdrive Finisher!
  function onKeyDown(e) {
    if (e.code === 'Space' && phase === 'mayhem' && !beamClash && !spiritBomb && !sniperLock) {
      e.preventDefault();
      gunfuTimer = 0;
      minigunTimer = 0;
      triggerChaosCombo();
    }
  }
  window.addEventListener('keydown', onKeyDown);

  // Initial explosive shatter of the resume UI!
  spawnDebris(W * 0.5, H * 0.34, 32, true);
  spawnRing(W * 0.5, H * 0.4, '#9e3b33', 260);
  addCrack(W * 0.5, H * 0.42, 120);
  shake = 20; flashAlpha = 0.4; speedLinesAlpha = 0.7;
  sfxBoom(0.26, 0.55);

  /* ========================================================================
     OVER-9000 CHAOS DIRECTOR (15 Escalating DBZ × Punisher Tactical Combos!)
     ======================================================================== */
  let moveCooldown = 26;
  let moveCycle = 0;

  function triggerChaosCombo() {
    const move = moveCycle % 15;
    moveCycle += 1;

    if (move === 0) {
      // 1. PUNISHER DUAL-WIELD GUN-FU BARRAGE!
      f1.x = W * 0.18; f1.y = H * 0.62; f1.vx = 5; f1.vy = -8; f1.facing = 1;
      f2.x = W * 0.82; f2.y = H * 0.62; f2.vx = -5; f2.vy = -8; f2.facing = -1;
      f1.pose = 'dual_guns'; f1.poseT = 72; f1.tacticalT = 180;
      f2.pose = 'dual_guns'; f2.poseT = 72; f2.tacticalT = 180;
      say(f1, 'ONE BATCH, TWO BATCH...', 85);
      say(f2, 'PENNY AND DIME!!', 85);
      gunfuTimer = 64;
      speedLinesAlpha = 0.7; shake = 12;
      sfxGunshot();
      moveCooldown = 76;
    } else if (move === 1) {
      // 2. KAMEHAMEHA vs FINAL FLASH BEAM STRUGGLE + SPEED LINES!
      f1.x = W * 0.14; f1.y = H * 0.52; f1.vx = 0; f1.vy = 0; f1.facing = 1;
      f2.x = W * 0.86; f2.y = H * 0.52; f2.vx = 0; f2.vy = 0; f2.facing = -1;
      say(f1, 'FINAL FLASH!!', 105);
      say(f2, 'KAMEHAMEHA!!', 105);
      beamClash = { life: 105, balance: 0.5 };
      speedLinesAlpha = 0.85; shake = 15;
      sfxBeam();
      moveCooldown = 116;
    } else if (move === 2) {
      // 3. PUNISHER 12-GAUGE SHOTGUN BREACH + WALL-SLAM!
      const sc = getScale();
      f1.x = W * 0.36; f1.y = H * 0.64; f1.facing = 1; f1.pose = 'shotgun'; f1.poseT = 44; f1.tacticalT = 160;
      f2.x = W * 0.58; f2.y = H * 0.64; f2.facing = -1; f2.pose = 'hit'; f2.poseT = 34;
      say(f1, 'STAY DOWN.', 80);
      say(f2, 'NOT A CHANCE!!', 80);
      for (let p = 0; p < 8; p++) {
        fireTracer(f1, f2.x, f2.y - 36 * sc, 0.34, 38 + Math.random() * 6);
      }
      f1.vx = -11; f2.vx = 30; f2.vy = -7;
      spawnSparks(f2.x - 12 * sc, f2.y - 36 * sc, 36, '#9e3b33');
      spawnRing(f1.x + 28 * sc, f1.y - 40 * sc, '#ffd166', 150);
      addCrack(f2.x, f2.y - 36 * sc, 105);
      registerHit(f2.x, f2.y - 48 * sc, 'BLAM!!', '#9e3b33', 5);
      shake = 24; flashAlpha = 0.4; flashColor = '#fff3b0'; hitStop = 4;
      sfxShotgun(); sfxCrunch();
      moveCooldown = 54;
    } else if (move === 3) {
      // 4. PUNISHER TACTICAL SNIPER LASER LOCK-ON -> RAIL PUNCH-THROUGH!
      f1.x = W * 0.12; f1.y = H * 0.42; f1.vx = 0; f1.vy = 0; f1.facing = 1;
      f1.pose = 'shotgun'; f1.poseT = 60; f1.tacticalT = 160;
      f2.x = W * 0.78; f2.y = H * 0.58; f2.vx = 0; f2.vy = -5; f2.facing = -1;
      say(f1, 'TARGET ACQUIRED.', 70);
      say(f2, 'IS THAT A LASER?!', 70);
      sniperLock = { life: 42, shooter: f1, target: f2 };
      sfxPing();
      moveCooldown = 62;
    } else if (move === 4) {
      // 5. SPIRIT BOMB (Pulls glowing orbs from all 4 corners -> MEGA CRATER!)
      f1.x = W * 0.5; f1.y = H * 0.34; f1.vx = 0; f1.vy = 0;
      say(f1, 'SPIRIT BOMB!!', 95);
      say(f2, 'OH NO NOT THAT!!', 90);
      spiritBomb = { x: W * 0.5, y: H * 0.18, r: 12, life: 92, targetX: f2.x, targetY: H - 28 };
      sfxPowerUp();
      moveCooldown = 102;
    } else if (move === 5) {
      // 6. PUNISHER FRAG OUT! BOUNCING TACTICAL GRENADE SALVO!
      f1.tacticalT = 160; f2.tacticalT = 160;
      say(f1, 'FRAG OUT!!', 80);
      say(f2, 'TAKE COVER!!', 80);
      for (let i = 0; i < 4; i++) {
        const fromLeft = i % 2 === 0;
        const src = fromLeft ? f1 : f2;
        grenades.push({
          x: src.x,
          y: src.y - 44 * getScale(),
          vx: (fromLeft ? 1 : -1) * (7 + i * 3.2),
          vy: -11 - i * 2.2,
          fuse: 36 + i * 14,
          rot: 0,
        });
      }
      sfxPing();
      moveCooldown = 74;
    } else if (move === 6) {
      // 7. PUNISHER MINIGUN SUPPRESSION vs DBZ BULLET-DEFLECT FLURRY!
      f1.x = W * 0.16; f1.y = H * 0.68; f1.vx = -2; f1.vy = 0; f1.facing = 1;
      f2.x = W * 0.78; f2.y = H * 0.68; f2.vx = 0; f2.vy = 0; f2.facing = -1;
      f1.pose = 'shotgun'; f1.poseT = 68; f1.tacticalT = 170;
      f2.pose = 'flurry'; f2.poseT = 68;
      say(f1, 'EAT LEAD!!', 80);
      say(f2, 'DEFLECTING ALL OF IT!!', 80);
      minigunTimer = 60;
      speedLinesAlpha = 0.75;
      moveCooldown = 72;
    } else if (move === 7) {
      // 8. FLASHBANG STUN + 4x CRIMSON KNIFE X-SLASH BLITZ!
      const sc = getScale();
      f1.tacticalT = 160;
      say(f1, 'FLASH OUT!!', 75);
      say(f2, 'MY EYES!!', 75);
      flashAlpha = 0.82; flashColor = '#ffffff';
      spawnRing(f2.x, f2.y - 36 * sc, '#ffffff', 260);
      f1.x = f2.x - 42 * sc; f1.y = f2.y; f1.pose = 'knife'; f1.poseT = 36;
      f2.pose = 'hit'; f2.poseT = 36; f2.vx = 22; f2.vy = -12;
      for (let s = 0; s < 4; s++) {
        spawnKnifeSlash(f2.x + (Math.random() - 0.5) * 30 * sc, f2.y - (22 + s * 10) * sc, s % 2 === 0 ? 1 : -1);
      }
      spawnSparks(f2.x, f2.y - 34 * sc, 42, '#9e3b33');
      addCrack(f2.x, f2.y - 34 * sc, 110);
      registerHit(f2.x, f2.y - 54 * sc, 'SLASH!!', '#9e3b33', 6);
      shake = 22; hitStop = 4; speedLinesAlpha = 0.9;
      sfxPing(); sfxCrunch(); sfxClash();
      moveCooldown = 54;
    } else if (move === 8) {
      // 9. METEOR SHOWER RAINING ACROSS THE WHOLE SCREEN!
      say(f2, 'METEOR STORM!!', 85);
      say(f1, 'THE WHOLE SITE IS BREAKING!!', 85);
      for (let i = 0; i < 9; i++) {
        meteors.push({
          x: W * (0.1 + Math.random() * 0.9),
          y: -40 - i * 36,
          vx: -4 - Math.random() * 4,
          vy: 9.5 + Math.random() * 5,
          r: 12 + Math.random() * 10,
        });
      }
      sfxBoom(0.22, 0.45);
      moveCooldown = 72;
    } else if (move === 9) {
      // 10. SHADOW CLONE BLITZ (5 Clones attacking from every angle!)
      say(f1, 'SHADOW CLONE BLITZ!!', 80);
      say(f2, 'THERE ARE SIX OF YOU?!', 80);
      for (let i = 0; i < 5; i++) {
        const ang = (Math.PI * 2 * i) / 5;
        clones.push({
          x: f2.x + Math.cos(ang) * 160,
          y: f2.y + Math.sin(ang) * 110,
          vx: -Math.cos(ang) * 9.5,
          vy: -Math.sin(ang) * 7.5,
          color: i % 2 === 0 ? f1.auraColor : '#ff3b7f',
          life: 52,
        });
      }
      sfxTeleport(); sfxClash();
      moveCooldown = 58;
    } else if (move === 10) {
      // 11. DESTRUCTO DISC (KIENZAN) RAZOR KI DISC BARRAGE!
      say(f1, 'DESTRUCTO DISC!!', 85);
      say(f2, 'WATCH THE HAIR!!', 85);
      for (let i = 0; i < 3; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        discs.push({
          x: dir > 0 ? f1.x : f2.x,
          y: H * (0.28 + i * 0.22),
          vx: dir * (16 + i * 2),
          vy: (Math.random() - 0.5) * 6,
          r: 22,
          color: i % 2 === 0 ? '#ffd166' : '#ff3b7f',
          life: 105,
        });
      }
      sfxPing(); sfxBlast();
      moveCooldown = 68;
    } else if (move === 11) {
      // 12. ULTRA INSTINCT SILVER + KAIOKEN x20 OVERDRIVE!
      f1.auraColor = '#e2e8f0'; f1.auraCore = '#ffffff';
      f2.auraColor = '#e03142'; f2.auraCore = '#ffccd5';
      say(f1, 'ULTRA INSTINCT!!', 85);
      say(f2, 'KAIOKEN x20!!', 85);
      spawnRing(f1.x, f1.y - 40, '#ffffff', 240);
      spawnRing(f2.x, f2.y - 40, '#e03142', 240);
      registerHit(W * 0.5, H * 0.42, 'OVER 9000!!', '#e03142', 4);
      speedLinesAlpha = 0.95; shake = 24; flashAlpha = 0.52;
      sfxPowerUp(); sfxThunder();
      moveCooldown = 58;
    } else if (move === 12) {
      // 13. CQC GRAPPLE WALL-BOUNCE PINBALL!
      f2.tacticalT = 160;
      say(f2, 'GET OVER HERE!!', 75);
      say(f1, 'STOP THROWING ME!!', 75);
      f1.vx = -34; f1.vy = -18; f1.pose = 'hit'; f1.poseT = 40;
      f2.pose = 'ground_pound'; f2.poseT = 30;
      registerHit(f1.x, f1.y - 40, 'SMASH!!', '#9e3b33', 5);
      shake = 22; speedLinesAlpha = 0.85;
      sfxCrunch(); sfxBoom(0.22, 0.38);
      moveCooldown = 54;
    } else if (move === 13) {
      // 14. GALICK GUN & BIG BANG KI VOLLEY!
      say(f1, 'GALICK GUN!!', 85);
      say(f2, 'BIG BANG BARRAGE!!', 85);
      for (let i = 0; i < 16; i++) {
        const fromLeft = i % 2 === 0;
        const sx = fromLeft ? f1.x : f2.x;
        const sy = (fromLeft ? f1.y : f2.y) - 44;
        const ang = Math.atan2((fromLeft ? f2.y : f1.y) - sy, (fromLeft ? f2.x : f1.x) - sx) + (Math.random() - 0.5) * 0.55;
        projectiles.push({
          x: sx, y: sy, vx: Math.cos(ang) * 15, vy: Math.sin(ang) * 15,
          color: fromLeft ? '#c084fc' : '#00d4ff', r: 9 + Math.random() * 4, life: 65,
        });
      }
      shake = 16; sfxBlast(); sfxBoom(0.18, 0.3);
      moveCooldown = 64;
    } else {
      // 15. RESET TO GOLDEN SSJ & SSJ BLUE + DRAGON FIST EXPLOSION!
      f1.auraColor = '#f5b82e'; f1.auraCore = '#fff3b0';
      f2.auraColor = '#00c8ff'; f2.auraCore = '#d8f8ff';
      say(f1, 'DRAGON FIST!!', 85);
      say(f2, 'FINAL KAMEHAMEHA!!', 85);
      for (let i = 0; i < 18; i++) {
        const ang = (Math.PI * 2 * i) / 18;
        projectiles.push({
          x: f2.x, y: f2.y - 44,
          vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14,
          color: i % 2 === 0 ? '#00d4ff' : '#ffd166', r: 9.5, life: 65,
        });
      }
      spawnRing(f2.x, f2.y - 44, '#00d4ff', 250);
      registerHit(f2.x, f2.y - 60, 'BOOM!!', '#ffd166', 5);
      shake = 22; sfxBlast(); sfxBoom(0.24, 0.42);
      moveCooldown = 62;
    }
  }

  /* ========================================================================
     Drawing Helpers
     ======================================================================== */
  function drawSpeedLines() {
    if (speedLinesAlpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = speedLinesAlpha * 0.28;
    ctx.strokeStyle = '#2c2923';
    ctx.lineWidth = 2;
    const cx = W * 0.5, cy = H * 0.5;
    const maxD = Math.hypot(W, H) * 0.65;
    for (let i = 0; i < 36; i++) {
      const ang = (Math.PI * 2 * i) / 36 + (t % 3) * 0.04;
      const inner = maxD * (0.45 + ((i * 19) % 10) * 0.025);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
      ctx.lineTo(cx + Math.cos(ang) * maxD, cy + Math.sin(ang) * maxD);
      ctx.stroke();
    }
    ctx.restore();
    speedLinesAlpha *= 0.94;
  }

  function drawAura(f) {
    if (f.mode === 'normal') return;
    const sc = getScale();
    ctx.save();
    ctx.translate(f.x, f.y - 30 * sc);
    ctx.scale(sc, sc);
    const pulse = 1 + Math.sin(t * 0.42) * 0.18;
    const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 58 * pulse);
    grad.addColorStop(0, f.auraCore);
    grad.addColorStop(0.45, f.auraColor + '99');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.ellipse(0, -4, 44 * pulse, 62 * pulse, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = f.auraColor;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 7; i++) {
      const ox = (i - 3) * 11 + Math.sin(t * 0.45 + i) * 3;
      const h = 28 + Math.abs(Math.sin(t * 0.35 + i * 1.7)) * 38;
      ctx.beginPath(); ctx.moveTo(ox, 24); ctx.lineTo(ox + Math.sin(t * 0.5 + i) * 6, 24 - h); ctx.stroke();
    }
    if (t % 5 === 0) {
      spawnLightning(f.x + (Math.random() - 0.5) * 65 * sc, f.y - 75 * sc, f.x + (Math.random() - 0.5) * 65 * sc, f.y + 6, f.auraCore, 2.2);
    }
    ctx.restore();
  }

  function drawFighter(f) {
    drawAura(f);
    const sc = getScale();
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(sc, sc);

    const dir = f.facing;
    const speed = Math.hypot(f.vx, f.vy);
    let lean = dir * Math.min(16, 5 + speed * 0.85);
    let hipY = -24;
    let shY = -44;
    let headY = -54;

    if (f.pose === 'hit') lean = -dir * 13;
    else if (f.pose === 'kick') lean = -dir * 6;
    else if (f.pose === 'knee') lean = dir * 12;
    else if (f.pose === 'uppercut') { lean = dir * 10; hipY = -27; shY = -48; headY = -58; }
    else if (f.pose === 'flurry' || f.pose === 'knife' || f.pose === 'ground_pound') lean = dir * 13;
    else if (f.pose === 'shotgun') lean = -dir * 5;
    else if (f.pose === 'dual_guns') lean = dir * 8;

    const shX = lean;
    const headX = lean + dir * 2;

    ctx.strokeStyle = '#1f1d18'; ctx.fillStyle = '#1f1d18'; ctx.lineWidth = 3.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    // Head
    ctx.beginPath(); ctx.arc(headX, headY, 7, 0, Math.PI * 2); ctx.fill();

    // SUPER SAIYAN SPIKY HAIR!
    if (f.mode !== 'normal') {
      ctx.fillStyle = f.auraColor; ctx.strokeStyle = '#2c2923'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(headX - 8, headY - 3); ctx.lineTo(headX - 14, headY - 16);
      ctx.lineTo(headX - 4, headY - 11); ctx.lineTo(headX - 2, headY - 25);
      ctx.lineTo(headX + 3, headY - 12); ctx.lineTo(headX + 13, headY - 20);
      ctx.lineTo(headX + 8, headY - 4); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#1f1d18'; ctx.lineWidth = 3.8;
    }

    // Torso
    ctx.beginPath();
    ctx.moveTo(0, hipY); ctx.lineTo(shX, shY);

    // Pure Martial-Arts & Punisher CQC Legs (Roundhouse Kick / Clinch Knee / Combat Stance)
    if (f.pose === 'kick') {
      // Planted leg + full-extension high roundhouse kick!
      ctx.moveTo(0, hipY); ctx.lineTo(-dir * 8, -11); ctx.lineTo(-dir * 10, 0);
      ctx.moveTo(0, hipY); ctx.lineTo(dir * 15, -26); ctx.lineTo(dir * 30, -34);
    } else if (f.pose === 'knee') {
      // Brutal Punisher clinch knee-to-face strike!
      ctx.moveTo(0, hipY); ctx.lineTo(-dir * 6, -12); ctx.lineTo(-dir * 8, 0);
      ctx.moveTo(0, hipY); ctx.lineTo(dir * 16, -30); ctx.lineTo(dir * 8, -18);
    } else if (f.pose === 'slam' || f.pose === 'ground_pound') {
      ctx.moveTo(0, hipY); ctx.lineTo(dir * 10, -14); ctx.lineTo(dir * 4, -2);
      ctx.moveTo(0, hipY); ctx.lineTo(-dir * 12, -16); ctx.lineTo(-dir * 18, -6);
    } else {
      const stride = Math.sin(t * 0.55) * 8;
      ctx.moveTo(0, hipY); ctx.lineTo(dir * 10, -12); ctx.lineTo(dir * (14 + stride * 0.4), 0);
      ctx.moveTo(0, hipY); ctx.lineTo(-dir * 9, -11); ctx.lineTo(-dir * (13 - stride * 0.4), 0);
    }

    // Pure Martial-Arts & Punisher CQC Arms
    let hx = shX + dir * 18, hy = shY;
    if (beamClash) {
      hx = shX + dir * 20; hy = shY + 2;
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy + 5);
    } else if (f.pose === 'dual_guns') {
      // Dual-wielding tactical pistols/SMGs with muzzle flashes!
      hx = shX + dir * 19; hy = shY - 2;
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dir * 15, shY + 5);
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = '#1f1d18'; ctx.lineWidth = 3;
      // Top pistol
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dir * 9, hy - 1); ctx.stroke();
      // Lower pistol
      ctx.beginPath(); ctx.moveTo(shX + dir * 15, shY + 5); ctx.lineTo(shX + dir * 24, shY + 4); ctx.stroke();
      if (f.muzzleT > 0) {
        ctx.fillStyle = '#ffd166';
        ctx.beginPath(); ctx.arc(hx + dir * 11, hy - 1, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(hx + dir * 11, hy - 1, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff9f1c';
        ctx.beginPath(); ctx.arc(shX + dir * 26, shY + 4, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.beginPath();
    } else if (f.pose === 'shotgun') {
      // Two-handed 12-gauge tactical pump shotgun!
      hx = shX + dir * 16; hy = shY + 3;
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dir * 8, shY + 5); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dir * 22, shY + 2);
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = '#1f1d18'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(shX + dir * 6, shY + 4); ctx.lineTo(shX + dir * 31, shY); ctx.stroke();
      if (f.muzzleT > 0) {
        ctx.fillStyle = '#ff7b00';
        ctx.beginPath();
        ctx.moveTo(shX + dir * 31, shY);
        ctx.lineTo(shX + dir * 48, shY - 10);
        ctx.lineTo(shX + dir * 44, shY);
        ctx.lineTo(shX + dir * 48, shY + 10);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff8d6';
        ctx.beginPath(); ctx.arc(shX + dir * 35, shY, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.beginPath();
    } else if (f.pose === 'knife') {
      // Reverse-grip Punisher tactical combat knife CQC slash!
      hx = shX + dir * 21; hy = shY - 5;
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(shX - dir * 10, shY + 8);
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = '#9e3b33'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dir * 13, hy - 7); ctx.stroke();
      ctx.restore();
      ctx.beginPath();
    } else if (f.pose === 'knee') {
      // Clinch hands pulling opponent's head into the knee!
      hx = shX + dir * 16; hy = shY - 6;
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(hx + dir * 2, hy + 4);
    } else if (f.pose === 'flurry') {
      // Rapid-fire DBZ fist flurry blur!
      const p1 = Math.sin(t * 1.4) * 8;
      const p2 = Math.cos(t * 1.4) * 8;
      hx = shX + dir * (20 + p1 * 0.4); hy = shY - 3 + p2 * 0.5;
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dir * (18 - p1 * 0.4), shY + 5 - p2 * 0.5);
      // Extra anime fist-blur afterimage streaks!
      ctx.stroke();
      ctx.save();
      ctx.strokeStyle = f.auraColor; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.72;
      ctx.beginPath();
      for (let b = 0; b < 4; b++) {
        const bx = shX + dir * (16 + Math.random() * 14);
        const by = shY - 10 + Math.random() * 20;
        ctx.moveTo(bx - dir * 10, by); ctx.lineTo(bx + dir * 4, by);
      }
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
    } else if (f.pose === 'uppercut') {
      hx = shX + dir * 14; hy = shY - 22;
      ctx.moveTo(shX, shY); ctx.lineTo(shX + dir * 10, shY - 10); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(shX - dir * 12, shY + 8);
    } else if (f.pose === 'slam' || f.pose === 'ground_pound') {
      hx = shX + dir * 16; hy = shY + 18;
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(hx - dir * 4, hy + 2);
    } else {
      const armAng = dir > 0 ? -0.35 + Math.sin(t * 0.55) * 0.6 : Math.PI + 0.35 - Math.sin(t * 0.55) * 0.6;
      hx = shX + Math.cos(armAng) * 19; hy = shY + Math.sin(armAng) * 19;
      ctx.moveTo(shX, shY); ctx.lineTo(hx, hy);
      ctx.moveTo(shX, shY); ctx.lineTo(shX - dir * 11, shY + 8);
    }
    ctx.stroke();

    // Subtle Punisher tactical vest skull emblem during CQC / Gun-Fu overdrive
    if (f.tacticalT > 0) {
      const cx = shX * 0.55, cy = (hipY + shY) * 0.5;
      ctx.fillStyle = '#f2eedf';
      ctx.beginPath(); ctx.arc(cx, cy - 1, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 2.2, cy + 1.5, 4.4, 3);
      ctx.fillStyle = '#1f1d18';
      ctx.fillRect(cx - 1.8, cy - 2, 1.3, 1.3);
      ctx.fillRect(cx + 0.5, cy - 2, 1.3, 1.3);
    }

    if (f.hasWeapon) {
      ctx.strokeStyle = '#9e3b33'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dir * 34, hy - 14); ctx.stroke();
    }
    ctx.restore();

    if (f.speechT > 0 && f.speech) drawBubble(f.x, f.y - 82 * sc, f.speech, f.auraColor);
  }

  function drawBubble(x, y, text, accent) {
    ctx.save();
    ctx.font = '700 12px "IBM Plex Mono", monospace';
    const w = ctx.measureText(text).width + 16, h = 22;
    const bx = Math.max(10, Math.min(W - w - 10, x - w / 2));
    const by = Math.max(10, y - h);
    ctx.fillStyle = '#f2eedf'; ctx.strokeStyle = '#2c2923'; ctx.lineWidth = 2;
    ctx.fillRect(bx, by, w, h); ctx.strokeRect(bx, by, w, h);
    ctx.fillStyle = accent === '#00c8ff' ? '#0077a8' : '#9e3b33';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + w / 2, by + h / 2 + 0.5);
    ctx.restore();
  }

  /* ========================================================================
     Physics & Phase Loop
     ======================================================================== */
  function stepFighters() {
    for (const f of [f1, f2]) {
      if (f.speechT > 0) f.speechT -= 1;
      if (f.tacticalT > 0) f.tacticalT -= 1;
      if (f.muzzleT > 0) f.muzzleT -= 1;
      if (t % 2 === 0 && f.mode !== 'normal' && Math.hypot(f.vx, f.vy) > 4.5) {
        afterimages.push({ x: f.x, y: f.y, color: f.auraColor, life: 0.75 });
      }
      f.x += f.vx; f.y += f.vy;
      f.vx *= 0.93; f.vy *= 0.93;

      const sc = getScale();
      const margin = Math.round(34 * sc);
      const topLimit = Math.round(68 * sc);
      if (f.x < margin) {
        f.x = margin;
        if (Math.abs(f.vx) > 4.5) { addCrack(10, f.y - 24 * sc, 90); spawnRing(14, f.y - 24 * sc, f.auraColor, 110); spawnSparks(14, f.y - 24 * sc, 18, f.auraColor); shake = 14; sfxBoom(0.14, 0.25); }
        f.vx = Math.abs(f.vx) * 0.78;
      } else if (f.x > W - margin) {
        f.x = W - margin;
        if (Math.abs(f.vx) > 4.5) { addCrack(W - 10, f.y - 24 * sc, 90); spawnRing(W - 14, f.y - 24 * sc, f.auraColor, 110); spawnSparks(W - 14, f.y - 24 * sc, 18, f.auraColor); shake = 14; sfxBoom(0.14, 0.25); }
        f.vx = -Math.abs(f.vx) * 0.78;
      }
      if (f.y < topLimit) {
        f.y = topLimit;
        if (Math.abs(f.vy) > 4.5) { addCrack(f.x, 12, 90); spawnRing(f.x, 16, f.auraColor, 110); spawnSparks(f.x, 18, 18, f.auraColor); shake = 14; }
        f.vy = Math.abs(f.vy) * 0.75;
      } else if (f.y > H - 22) {
        f.y = H - 22;
        if (Math.abs(f.vy) > 4.5) { addCrack(f.x, H - 8, 85); spawnDebris(f.x, H - 12, 10, false); shake = 12; }
        f.vy = -Math.abs(f.vy) * 0.6;
      }
    }
    f1.facing = f2.x >= f1.x ? 1 : -1;
    f2.facing = f1.x >= f2.x ? 1 : -1;
  }

  function updatePhase() {
    phaseT += 1;

    if (phase === 'shatter') {
      if (phaseT === 8) { f1.vx = 8; f1.vy = -9; f2.vx = -8; f2.vy = -9; }
      if (phaseT > 55) { phase = 'weapons'; phaseT = 0; }
    } else if (phase === 'weapons') {
      if (phaseT % 18 === 0 && phaseT < 105) {
        const cx = W * (0.2 + Math.random() * 0.6), cy = H * (0.22 + Math.random() * 0.52);
        f1.x = cx - 26; f1.y = cy; f1.vx = 6; f1.vy = (Math.random() - 0.5) * 7;
        f2.x = cx + 26; f2.y = cy; f2.vx = -6; f2.vy = (Math.random() - 0.5) * 7;
        spawnSparks(cx, cy - 24, 26, '#9e3b33');
        spawnRing(cx, cy - 24, '#9e3b33', 90);
        addCrack(cx, cy - 20, 75);
        shake = 14; hitStop = 3; sfxClash();
      }
      if (phaseT === 112) {
        const cx = W * 0.5, cy = H * 0.46;
        f1.x = cx - 32; f1.y = cy; f2.x = cx + 32; f2.y = cy;
        f1.hasWeapon = false; f2.hasWeapon = false;
        spawnBrokenWeapon(cx, cy - 24, -5, -4);
        spawnBrokenWeapon(cx, cy - 24, 5, -4);
        spawnSparks(cx, cy - 24, 44, '#ffd166');
        spawnRing(cx, cy - 24, '#ffd166', 210);
        addCrack(cx, cy - 24, 130);
        f1.vx = -14; f2.vx = 14;
        say(f1, 'OUR WEAPONS BROKE!!', 75);
        say(f2, 'GOOD. FULL POWER!!', 75);
        shake = 22; flashAlpha = 0.5; hitStop = 4; speedLinesAlpha = 0.8;
        sfxClash(); sfxBoom(0.25, 0.5);
      }
      if (phaseT > 165) { phase = 'transform'; phaseT = 0; }
    } else if (phase === 'transform') {
      f1.x += (W * 0.28 - f1.x) * 0.09; f1.y += (H * 0.6 - f1.y) * 0.09;
      f2.x += (W * 0.72 - f2.x) * 0.09; f2.y += (H * 0.6 - f2.y) * 0.09;
      shake = 8 + (phaseT / 75) * 14;
      speedLinesAlpha = 0.7;
      if (phaseT === 10) {
        say(f1, 'HAAAAAAAAAA!!', 80);
        say(f2, 'OVER 9000!!', 80);
        sfxPowerUp();
      }
      if (phaseT % 7 === 0) {
        spawnLightning(f1.x + (Math.random() - 0.5) * 80, 0, f1.x, f1.y - 30, '#ffd166', 3.5);
        spawnLightning(f2.x + (Math.random() - 0.5) * 80, 0, f2.x, f2.y - 30, '#00c8ff', 3.5);
      }
      if (phaseT === 78) {
        f1.mode = 'ssj'; f2.mode = 'ssjb';
        say(f1, 'SUPER SAIYAN!!', 70);
        say(f2, 'SUPER SAIYAN BLUE!!', 70);
        spawnRing(f1.x, f1.y - 24, '#ffd166', 220);
        spawnRing(f2.x, f2.y - 24, '#00c8ff', 220);
        spawnDebris(f1.x, f1.y, 18, true);
        spawnDebris(f2.x, f2.y, 18, true);
        addCrack(f1.x, f1.y, 100); addCrack(f2.x, f2.y, 100);
        flashAlpha = 0.7; flashColor = '#fff3b0'; shake = 26;
        sfxThunder(); sfxBoom(0.28, 0.55);
      }
      if (phaseT > 120) { phase = 'mayhem'; phaseT = 0; }
    } else {
      if (comboTimer > 0) {
        comboTimer -= 1;
        if (comboTimer === 0) comboCount = 0;
      }

      if (minigunTimer > 0) {
        minigunTimer -= 1;
        f1.pose = 'shotgun'; f2.pose = 'flurry';
        if (minigunTimer % 2 === 0) {
          const sc = getScale();
          fireTracer(f1, f2.x, f2.y - 36 * sc, 0.16, 42);
          spawnSparks(f2.x - 22 * sc, f2.y - 36 * sc + (Math.random() - 0.5) * 32, 7, '#ffd166');
          f1.vx = -2.2;
          shake = 11;
          if (minigunTimer % 4 === 0) {
            sfxGunshot();
            registerHit(f2.x - 20 * sc, f2.y - 50 * sc, minigunTimer % 12 === 0 ? 'BRRRT!!' : '', '#ffd166', 1);
          }
        }
      } else if (gunfuTimer > 0) {
        gunfuTimer -= 1;
        f1.pose = 'dual_guns'; f2.pose = 'dual_guns';
        if (gunfuTimer % 4 === 0) {
          const sc = getScale();
          fireTracer(f1, f2.x, f2.y - 36 * sc, 0.22, 36);
          fireTracer(f2, f1.x, f1.y - 36 * sc, 0.22, 36);
          shake = 9;
          sfxGunshot();
          registerHit((f1.x + f2.x) * 0.5, (f1.y + f2.y) * 0.5 - 50, gunfuTimer % 16 === 0 ? 'POW!!' : '', '#ffd166', 1);
        }
        // Tactical acrobatic dive-strafing across the arena!
        if (gunfuTimer % 18 === 0) {
          f1.vx = (Math.random() > 0.5 ? 1 : -1) * 10; f1.vy = (Math.random() - 0.5) * 12;
          f2.vx = (Math.random() > 0.5 ? 1 : -1) * 10; f2.vy = (Math.random() - 0.5) * 12;
        }
      } else if (!beamClash && !sniperLock) {
        const dx = f2.x - f1.x, dy = f2.y - f1.y;
        const dist = Math.hypot(dx, dy) || 1;
        const strikeRange = 64 * getScale();
        if (dist > strikeRange) {
          f1.vx += (dx / dist) * 1.45; f1.vy += (dy / dist) * 1.45;
          f2.vx -= (dx / dist) * 1.45; f2.vy -= (dy / dist) * 1.45;
          if (f1.poseT <= 0) f1.pose = 'guard';
          if (f2.poseT <= 0) f2.pose = 'guard';
        } else {
          // Pure High-Impact DBZ × Punisher Brutal CQC Exchange!
          const poses = ['flurry', 'kick', 'uppercut', 'slam', 'knife', 'knee', 'ground_pound'];
          const atkPose = poses[Math.floor(Math.random() * poses.length)];
          const attacker = Math.random() > 0.5 ? f1 : f2;
          const defender = attacker === f1 ? f2 : f1;
          attacker.pose = atkPose; attacker.poseT = 24;
          defender.pose = Math.random() > 0.45 ? 'flurry' : 'hit'; defender.poseT = 20;

          const isPunisherMove = atkPose === 'knife' || atkPose === 'knee' || atkPose === 'ground_pound';
          if (isPunisherMove) attacker.tacticalT = Math.max(attacker.tacticalT, 95);

          const mx = (f1.x + f2.x) * 0.5, my = (f1.y + f2.y) * 0.5 - 32 * getScale();
          const hitColor = isPunisherMove ? '#9e3b33' : attacker.auraColor;
          spawnSparks(mx, my, 28, hitColor);
          spawnRing(mx, my, hitColor, 135);
          addCrack(mx, my, 85);

          if (atkPose === 'knife') {
            spawnKnifeSlash(mx, my, attacker.facing);
            defender.vx = attacker.facing * 18; defender.vy = -5;
            registerHit(mx, my - 24, 'SLASH!!', '#9e3b33', 3);
            sfxClash(); sfxCrunch();
          } else if (atkPose === 'knee') {
            defender.vx = attacker.facing * 15; defender.vy = -16;
            registerHit(mx, my - 24, 'CRACK!!', '#9e3b33', 3);
            sfxCrunch(); sfxBoom(0.16, 0.24);
          } else if (atkPose === 'ground_pound') {
            defender.vy = 24; defender.vx = attacker.facing * 8;
            registerHit(mx, my - 24, 'BRUTAL!!', '#9e3b33', 4);
            sfxCrunch(); sfxBoom(0.22, 0.32);
          } else if (atkPose === 'uppercut') {
            defender.vy = -19; defender.vx = attacker.facing * 9;
            registerHit(mx, my - 24, 'UPPERCUT!', attacker.auraColor, 2);
            sfxClash(); sfxBoom(0.16, 0.25);
          } else if (atkPose === 'slam') {
            defender.vy = 20; defender.vx = attacker.facing * 10;
            registerHit(mx, my - 24, 'SLAM!!', attacker.auraColor, 3);
            sfxClash(); sfxBoom(0.16, 0.25);
          } else if (atkPose === 'kick') {
            defender.vx = attacker.facing * 22; defender.vy = -6;
            registerHit(mx, my - 24, 'WHAM!!', attacker.auraColor, 2);
            sfxClash(); sfxBoom(0.16, 0.25);
          } else {
            // Fist flurry clash!
            f1.vx = -(dx / dist) * 12; f2.vx = (dx / dist) * 12;
            f1.vy = (Math.random() - 0.5) * 10; f2.vy = (Math.random() - 0.5) * 10;
            registerHit(mx, my - 24, '', attacker.auraColor, 1);
            sfxClash();
          }
          shake = isPunisherMove ? 19 : 16; hitStop = 3;
        }
      }
      if (f1.poseT > 0) f1.poseT -= 1;
      if (f2.poseT > 0) f2.poseT -= 1;
      moveCooldown -= 1;
      if (moveCooldown <= 0) {
        triggerChaosCombo();
      }
    }
  }

  function renderFrame() {
    if (stopped) return;
    rafId = requestAnimationFrame(renderFrame);
    t += 1;
    if (hitStop > 0) { hitStop -= 1; return; }

    updatePhase();
    stepFighters();

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shake > 0.3) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake *= 0.85;
    } else {
      shake = 0;
    }

    drawSpeedLines();

    // 1. Cracks all over the website!
    ctx.strokeStyle = 'rgba(44, 41, 35, 0.54)';
    ctx.lineWidth = 1.7;
    for (const c of cracks) {
      for (const b of c.branches) {
        ctx.beginPath(); ctx.moveTo(b[0].x, b[0].y);
        for (let i = 1; i < b.length; i++) ctx.lineTo(b[i].x, b[i].y);
        ctx.stroke();
      }
    }

    // 2. Expanding Shockwave Rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.r += (r.maxR - r.r) * 0.16;
      r.life -= 0.055;
      if (r.life <= 0) { rings.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = r.life * 0.7; ctx.strokeStyle = r.color; ctx.lineWidth = 3.5 * r.life;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }

    // 3. Destructo Discs (Kienzan) slicing across the viewport!
    for (let i = discs.length - 1; i >= 0; i--) {
      const d = discs[i];
      d.x += d.vx; d.y += d.vy; d.life -= 1;
      if (d.x < 18 || d.x > W - 18) { d.vx *= -1; addCrack(d.x, d.y, 65); spawnRing(d.x, d.y, d.color, 85); spawnSparks(d.x, d.y, 16, d.color); shake = 10; sfxPing(); }
      if (d.y < 18 || d.y > H - 18) { d.vy *= -1; addCrack(d.x, d.y, 65); spawnSparks(d.x, d.y, 14, d.color); shake = 9; sfxPing(); }
      ctx.save(); ctx.translate(d.x, d.y);
      ctx.fillStyle = d.color; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(0, 0, d.r * 1.4, d.r * 0.36, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(0, 0, d.r * 0.9, d.r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (d.life <= 0) discs.splice(i, 1);
    }

    // 4. Spirit Bomb!
    if (spiritBomb) {
      spiritBomb.life -= 1;
      if (spiritBomb.life > 32) {
        spiritBomb.r = Math.min(54, spiritBomb.r + 0.75);
        // Pull energy motes inward
        if (t % 2 === 0) {
          const ang = Math.random() * Math.PI * 2;
          sparks.push({
            x: spiritBomb.x + Math.cos(ang) * 140, y: spiritBomb.y + Math.sin(ang) * 140,
            vx: -Math.cos(ang) * 6, vy: -Math.sin(ang) * 6,
            life: 0.7, decay: 0.035, size: 3.5, color: '#00d4ff',
          });
        }
      } else {
        spiritBomb.x += (spiritBomb.targetX - spiritBomb.x) * 0.18;
        spiritBomb.y += (spiritBomb.targetY - spiritBomb.y) * 0.18;
      }
      ctx.save();
      const g = ctx.createRadialGradient(spiritBomb.x, spiritBomb.y, 4, spiritBomb.x, spiritBomb.y, spiritBomb.r * 1.4);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, 'rgba(0, 200, 255, 0.85)'); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(spiritBomb.x, spiritBomb.y, spiritBomb.r * 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (spiritBomb.life <= 0) {
        addCrack(spiritBomb.x, spiritBomb.y, 160);
        spawnRing(spiritBomb.x, spiritBomb.y, '#00d4ff', 320);
        spawnSparks(spiritBomb.x, spiritBomb.y, 55, '#00d4ff');
        spawnDebris(spiritBomb.x, spiritBomb.y, 24, true);
        flashAlpha = 0.72; flashColor = '#e0faff'; shake = 28; speedLinesAlpha = 1;
        sfxBoom(0.3, 0.65); sfxThunder();
        spiritBomb = null;
      }
    }

    // 5. Meteors!
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx; m.y += m.vy;
      ctx.save();
      ctx.strokeStyle = '#ff5a1f'; ctx.lineWidth = m.r * 0.85; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 3.5, m.y - m.vy * 3.5); ctx.stroke();
      ctx.fillStyle = '#2c2923'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (m.y >= H - 16 || m.x < 10) {
        addCrack(m.x, Math.min(H - 10, m.y), 90);
        spawnRing(m.x, Math.min(H - 10, m.y), '#ff5a1f', 120);
        spawnSparks(m.x, Math.min(H - 10, m.y), 20, '#ff5a1f');
        spawnDebris(m.x, Math.min(H - 10, m.y), 8, false);
        shake = 16; sfxBoom(0.18, 0.32);
        meteors.splice(i, 1);
      }
    }

    // 6. Shadow Clones!
    for (let i = clones.length - 1; i >= 0; i--) {
      const cl = clones[i];
      cl.x += cl.vx; cl.y += cl.vy; cl.life -= 1;
      if (Math.hypot(cl.x - f2.x, cl.y - f2.y) < 34) {
        spawnSparks(cl.x, cl.y - 20, 10, cl.color);
        spawnRing(cl.x, cl.y - 20, cl.color, 60);
        shake = 8; sfxClash();
        cl.life = 0;
      }
      const clSc = getScale();
      ctx.save(); ctx.translate(cl.x, cl.y); ctx.scale(clSc, clSc); ctx.globalAlpha = 0.72; ctx.strokeStyle = cl.color; ctx.fillStyle = cl.color; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(0, -52, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -24); ctx.lineTo(-10, 0); ctx.moveTo(0, -24); ctx.lineTo(10, 0); ctx.moveTo(0, -40); ctx.lineTo(18, -36); ctx.stroke();
      ctx.restore();
      if (cl.life <= 0) clones.splice(i, 1);
    }

    // 7. Afterimages
    for (let i = afterimages.length - 1; i >= 0; i--) {
      const a = afterimages[i]; a.life -= 0.08;
      if (a.life <= 0) { afterimages.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = a.life * 0.36; ctx.fillStyle = a.color;
      ctx.beginPath(); ctx.ellipse(a.x, a.y - 28, 12, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    // 8. Beam Struggle
    if (beamClash) {
      beamClash.life -= 1;
      beamClash.balance = 0.5 + Math.sin(t * 0.28) * 0.18;
      const sc = getScale();
      const y = f1.y - 42 * sc, meetX = f1.x + (f2.x - f1.x) * beamClash.balance;
      ctx.fillStyle = 'rgba(245, 184, 46, 0.88)'; ctx.fillRect(f1.x + 24 * sc, y - 18, Math.max(0, meetX - f1.x - 24 * sc), 36);
      ctx.fillStyle = '#fff8d6'; ctx.fillRect(f1.x + 24 * sc, y - 8, Math.max(0, meetX - f1.x - 24 * sc), 16);
      ctx.fillStyle = 'rgba(0, 200, 255, 0.88)'; ctx.fillRect(meetX, y - 18, Math.max(0, f2.x - 24 * sc - meetX), 36);
      ctx.fillStyle = '#e0faff'; ctx.fillRect(meetX, y - 8, Math.max(0, f2.x - 24 * sc - meetX), 16);
      const coreR = 30 + Math.sin(t * 0.65) * 10;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(meetX, y, coreR, 0, Math.PI * 2); ctx.fill();
      if (t % 2 === 0) spawnSparks(meetX, y, 7, Math.random() > 0.5 ? '#ffd166' : '#00c8ff');
      shake = 10;
      if (beamClash.life <= 0) {
        addCrack(meetX, y, 150); spawnRing(meetX, y, '#ffd166', 280);
        spawnSparks(meetX, y, 55, '#ffd166'); spawnDebris(meetX, y, 22, true);
        flashAlpha = 0.65; shake = 26; sfxBoom(0.28, 0.55);
        beamClash = null;
      }
    }

    // 9. Punisher Tactical Tracers, Shell Casings, Frag Grenades & Knife Slashes!
    for (let i = tracers.length - 1; i >= 0; i--) {
      const tr = tracers[i];
      const px = tr.x, py = tr.y;
      tr.x += tr.vx; tr.y += tr.vy; tr.life -= 1;
      ctx.save();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tr.x, tr.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(px + tr.vx * 0.35, py + tr.vy * 0.35); ctx.lineTo(tr.x, tr.y); ctx.stroke();
      ctx.restore();
      if (tr.x < 8 || tr.x > W - 8 || tr.y < 8 || tr.y > H - 8 || tr.life <= 0) {
        const ix = Math.max(8, Math.min(W - 8, tr.x)), iy = Math.max(8, Math.min(H - 8, tr.y));
        addCrack(ix, iy, 36);
        spawnSparks(ix, iy, 9, '#ffd166');
        tracers.splice(i, 1);
      }
    }

    for (let i = casings.length - 1; i >= 0; i--) {
      const cs = casings[i];
      cs.x += cs.vx; cs.y += cs.vy; cs.vy += 0.36; cs.rot += cs.vrot; cs.life -= 0.014;
      if (cs.y > H - 10) { cs.y = H - 10; cs.vy *= -0.45; cs.vx *= 0.72; }
      if (cs.life <= 0) { casings.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, cs.life * 1.4);
      ctx.translate(cs.x, cs.y); ctx.rotate(cs.rot);
      ctx.fillStyle = '#d4a017'; ctx.strokeStyle = '#454138'; ctx.lineWidth = 0.8;
      ctx.fillRect(-4, -1.8, 8, 3.6); ctx.strokeRect(-4, -1.8, 8, 3.6);
      ctx.restore();
    }

    for (let i = grenades.length - 1; i >= 0; i--) {
      const gr = grenades[i];
      gr.x += gr.vx; gr.y += gr.vy; gr.vy += 0.42; gr.rot += 0.24; gr.fuse -= 1;
      if (gr.y > H - 16) { gr.y = H - 16; gr.vy *= -0.58; gr.vx *= 0.8; }
      if (gr.x < 16 || gr.x > W - 16) gr.vx *= -0.75;
      ctx.save();
      ctx.translate(gr.x, gr.y); ctx.rotate(gr.rot);
      ctx.fillStyle = '#2c2923'; ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = gr.fuse % 6 < 3 ? '#e03142' : '#ffd166';
      ctx.beginPath(); ctx.arc(0, -10, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (gr.fuse <= 0) {
        addCrack(gr.x, gr.y, 135);
        spawnRing(gr.x, gr.y, '#ff6b35', 220);
        spawnRing(gr.x, gr.y, '#9e3b33', 150);
        spawnSparks(gr.x, gr.y, 44, '#ff9f1c');
        spawnDebris(gr.x, gr.y, 16, true);
        shake = 24; flashAlpha = 0.45; flashColor = '#ffe8cc';
        sfxBoom(0.28, 0.55); sfxThunder();
        grenades.splice(i, 1);
      }
    }

    for (let i = slashes.length - 1; i >= 0; i--) {
      const sl = slashes[i];
      sl.life -= 0.085;
      if (sl.life <= 0) { slashes.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = sl.life;
      ctx.strokeStyle = '#9e3b33'; ctx.lineWidth = 7 * sl.life; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r, sl.angle, sl.angle + 1.8); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5 * sl.life;
      ctx.beginPath(); ctx.arc(sl.x, sl.y, sl.r, sl.angle + 0.15, sl.angle + 1.65); ctx.stroke();
      ctx.restore();
    }

    // 9b. Punisher Tactical Sniper Laser Lock-On!
    if (sniperLock) {
      sniperLock.life -= 1;
      const sc = getScale();
      const sx = sniperLock.shooter.x + 28 * sc, sy = sniperLock.shooter.y - 40 * sc;
      const tx = sniperLock.target.x, ty = sniperLock.target.y - 36 * sc;
      ctx.save();
      ctx.strokeStyle = sniperLock.life < 12 ? '#ffffff' : 'rgba(224, 49, 66, 0.85)';
      ctx.lineWidth = sniperLock.life < 12 ? 3.5 : 1.8;
      ctx.setLineDash([8, 4]);
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
      ctx.setLineDash([]);
      // Reticle locking onto target
      const retR = 14 + sniperLock.life * 0.9;
      ctx.strokeStyle = '#e03142'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(tx, ty, retR, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - retR - 6, ty); ctx.lineTo(tx + retR + 6, ty);
      ctx.moveTo(tx, ty - retR - 6); ctx.lineTo(tx, ty + retR + 6);
      ctx.stroke();
      ctx.restore();
      if (sniperLock.life <= 0) {
        sniperLock.shooter.muzzleT = 8;
        sniperLock.shooter.vx = -14;
        sniperLock.target.vx = 34; sniperLock.target.vy = -10;
        sniperLock.target.pose = 'hit'; sniperLock.target.poseT = 32;
        for (let b = 0; b < 3; b++) fireTracer(sniperLock.shooter, tx, ty, 0.03, 52);
        addCrack(tx, ty, 130);
        addCrack(W - 14, ty, 120);
        spawnRing(tx, ty, '#e03142', 200);
        spawnSparks(tx, ty, 46, '#ffd166');
        spawnDebris(tx, ty, 14, true);
        registerHit(tx, ty - 28, 'HEADSHOT!!', '#e03142', 7);
        shake = 26; flashAlpha = 0.55; flashColor = '#fff3b0'; hitStop = 5; speedLinesAlpha = 0.95;
        sfxShotgun(); sfxThunder();
        sniperLock = null;
      }
    }

    // 10. Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i]; p.x += p.vx; p.y += p.vy; p.life -= 1;
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2); ctx.fill();
      if (p.life <= 0 || p.x < 0 || p.x > W || p.y < 0 || p.y > H) {
        spawnSparks(Math.max(10, Math.min(W - 10, p.x)), Math.max(10, Math.min(H - 10, p.y)), 10, p.color);
        projectiles.splice(i, 1);
      }
    }

    // 11. Fighters
    drawFighter(f1);
    drawFighter(f2);

    // 12. Lightning Bolts
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i]; b.life -= 0.08;
      if (b.life <= 0) { bolts.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = b.life; ctx.strokeStyle = b.color; ctx.lineWidth = b.width;
      ctx.beginPath(); ctx.moveTo(b.pts[0].x, b.pts[0].y);
      for (let k = 1; k < b.pts.length; k++) ctx.lineTo(b.pts[k].x, b.pts[k].y);
      ctx.stroke(); ctx.restore();
    }

    // 13. Shattered Labeled Resume Debris & Sparks
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.x += d.vx; d.y += d.vy; d.vy += 0.26; d.rot += d.vrot; d.life -= d.decay;
      if (d.life <= 0 || d.y > H + 60) { debris.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, d.life * 1.4);
      ctx.translate(d.x, d.y); ctx.rotate(d.rot);
      ctx.fillStyle = d.color; ctx.fillRect(-d.w / 2, -d.h / 2, d.w, d.h);
      if (d.border) {
        ctx.strokeStyle = '#454138'; ctx.lineWidth = 1.5; ctx.strokeRect(-d.w / 2, -d.h / 2, d.w, d.h);
        if (d.label) {
          ctx.fillStyle = '#454138'; ctx.font = '700 8px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(d.label, 0, 0.5);
        }
      }
      ctx.restore();
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.14; s.life -= s.decay;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = s.life; ctx.fillStyle = s.color;
      ctx.fillRect(s.x, s.y, s.size, s.size); ctx.restore();
    }

    // 14. Manga / Comic Impact Stamps ("BLAM!!", "SLASH!!", "CRACK!!")
    for (let i = stamps.length - 1; i >= 0; i--) {
      const st = stamps[i];
      st.scale += (1.05 - st.scale) * 0.28;
      st.y -= 0.7;
      st.life -= 0.028;
      if (st.life <= 0) { stamps.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, st.life * 1.6);
      ctx.translate(st.x, st.y);
      ctx.rotate(st.rot);
      ctx.scale(st.scale, st.scale);
      ctx.font = '900 18px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 4; ctx.strokeStyle = '#f2eedf';
      ctx.strokeText(st.text, 0, 0);
      ctx.fillStyle = st.color;
      ctx.fillText(st.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();

    // 15. Minimalist NieR Tactical Fight HUD (Site Integrity + Live Combo Counter)
    ctx.save();
    const padX = W < 640 ? 12 : 22;
    const padY = W < 640 ? 12 : 18;
    const barW = W < 640 ? 128 : 178;
    ctx.fillStyle = 'rgba(242, 238, 223, 0.88)';
    ctx.strokeStyle = '#2c2923';
    ctx.lineWidth = 1.6;
    ctx.fillRect(padX, padY, barW, 38);
    ctx.strokeRect(padX, padY, barW, 38);

    ctx.font = '700 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = siteIntegrity <= 20 ? '#9e3b33' : '#2c2923';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    const statusLabel = siteIntegrity === 0 ? 'SITE: SHATTERED!!' : `SITE INTEGRITY: ${siteIntegrity}%`;
    ctx.fillText(statusLabel, padX + 8, padY + 6);

    ctx.fillStyle = 'rgba(44, 41, 35, 0.16)';
    ctx.fillRect(padX + 8, padY + 23, barW - 16, 7);
    ctx.fillStyle = siteIntegrity <= 25 ? '#e03142' : '#454138';
    ctx.fillRect(padX + 8, padY + 23, Math.max(0, ((barW - 16) * siteIntegrity) / 100), 7);

    if (comboCount >= 2) {
      const pulse = 1 + Math.min(0.22, (comboTimer % 8) * 0.02);
      ctx.save();
      ctx.translate(padX, padY + 56);
      ctx.scale(pulse, pulse);
      ctx.font = '900 20px "IBM Plex Mono", monospace';
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#f2eedf';
      const cText = `${comboCount} HIT COMBO!`;
      ctx.strokeText(cText, 0, 0);
      ctx.fillStyle = comboCount >= 10 ? '#e03142' : '#9e3b33';
      ctx.fillText(cText, 0, 0);
      ctx.restore();
    }

    if (W >= 640) {
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = 'rgba(44, 41, 35, 0.72)';
      ctx.textAlign = 'left';
      ctx.fillText('CLICK: LIGHTNING BLAST  ·  SPACE: OVERDRIVE', padX, H - 18);
    }
    ctx.restore();

    if (flashAlpha > 0.01) {
      ctx.save(); ctx.globalAlpha = flashAlpha; ctx.fillStyle = flashColor;
      ctx.fillRect(0, 0, W, H); ctx.restore();
      flashAlpha *= 0.84;
    }
  }

  renderFrame();

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('click', onCanvasClick);
      ctx.clearRect(0, 0, W, H);
      if (audioCtx) { try { audioCtx.close(); } catch {} audioCtx = null; }
      if (onExit) onExit();
    },
  };
}
