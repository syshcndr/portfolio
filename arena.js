/**
 * NieR Parchment Marginalia — Conversational Comedy Stickman Duel & Living Medieval Strip
 *
 * Smart Comedy Loop:
 * - Two stickmen fiercely duel in the center (longsword, halberd, axe, staff).
 * - Whenever a chase, peaceful monk, bard, dragon, UFO, or cheese wheel enters:
 *     1. Both duelists STOP fighting, lower weapons, and turn to OBSERVE the scene pass by!
 *     2. They hold a deadpan back-and-forth conversation about what they're watching!
 *     3. Once the scene passes off-screen, they say "ANYWAY..." / "WHERE WERE WE?" and RESUME FIGHTING!
 * - Meanwhile, "NOPE!" passersby (villager, wizard, coffee-holding dev) stroll in, spot the fight,
 *   freeze in horror ("NOPE.", "NOT MY TICKET."), spin 180°, and sprint back — prompting the
 *   duelists to comment ("WHY DOES EVERYONE LEAVE?" / "PROBABLY THE HALBERD.").
 * - Click/tap anywhere in the strip to trigger a clash + weapon swap + summon the next scene!
 */
export function initStickmanArena(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WEAPONS = ['longsword', 'halberd', 'axe', 'staff'];
  const NOPE_LINES = ['NOPE.', 'NOT TODAY!', "I'M OUT!", 'HARD PASS.', 'WRONG CENTURY!'];

  // Scripted deadpan conversations between Fighter 0 (left) and Fighter 1 (right)
  // Format: [speakerIndex (0|1), text, durationFrames]
  const DIALOGUES = {
    elephant_chase: [
      [0, 'HOLD ON...', 100],
      [1, 'IS THAT AN ELEPHANT?!', 125],
      [0, 'SHOULD WE HELP HIM?', 120],
      [1, 'NAH. NOT OUR PROBLEM.', 130],
    ],
    goose_chase: [
      [0, 'WAIT A SECOND...', 100],
      [1, 'A KNIGHT RUNNING FROM A GOOSE?!', 140],
      [0, 'TO BE FAIR, GEESE ARE EVIL.', 130],
      [1, 'FAIR POINT.', 105],
    ],
    monk_walk: [
      [0, 'PAUSE. MONK COMING.', 110],
      [1, 'AFTER YOU, FATHER.', 125],
      [0, 'VERY PEACEFUL GUY.', 120],
      [1, 'OKAY HE LEFT. FIGHT!', 115],
    ],
    dragon_sneeze: [
      [0, 'DID IT JUST SNEEZE FIRE?!', 130],
      [1, 'BLESS YOU??', 110],
      [0, 'ROUGH POLLEN SEASON.', 125],
    ],
    ufo_lost: [
      [0, 'PAUSE. WHAT IS THAT?', 120],
      [1, 'FLYING METAL SKY-BOWL?', 125],
      [0, 'DEFINITELY NOT MEDIEVAL.', 130],
    ],
    cheese_wheel: [
      [0, 'JUMP!! CHEESE!!', 100],
      [1, 'WAS THAT CHEDDAR?', 120],
      [0, 'LOOKED LIKE GOUDA.', 120],
    ],
    bard: [
      [0, 'WAIT, WE HAVE THEME MUSIC?', 130],
      [1, 'FINALLY, SOME BUDGET.', 120],
    ],
    nope_reaction: [
      [0, 'WHY DOES EVERYONE LEAVE?', 125],
      [1, 'PROBABLY THE HALBERD.', 125],
    ],
  };

  const RESUME_LINES = ['ANYWAY...', 'WHERE WERE WE?', 'BACK TO BUSINESS.', 'EN GARDE!'];

  let W = 0;
  let H = 0;
  let groundY = 0;
  let dpr = 1;
  let time = 0;
  let hitStop = 0;
  let shake = 0;
  let sparks = [];
  let slashes = [];
  let dusts = [];
  let popups = [];
  let actors = [];
  let spawnCooldown = 55;
  let cycleIdx = 0;

  // Active conversation queue between the two duelists
  let convoQueue = [];
  let convoTimer = 0;
  let wasObserving = false;
  let resumeHoldTimer = 0; // Comedic pause after a scene passes before resuming the duel!

  const fighters = [
    {
      x: 0, vx: 0, y: 0, vy: 0, facing: 1, state: 'idle', timer: 18,
      weapon: 'longsword', color: '#2c2923', scarfColor: '#9e3b33',
      attackType: 0, dizzy: 0, scarf: [], speech: '', speechTimer: 0,
    },
    {
      x: 0, vx: 0, y: 0, vy: 0, facing: -1, state: 'idle', timer: 24,
      weapon: 'halberd', color: '#454138', scarfColor: '#787262',
      attackType: 0, dizzy: 0, scarf: [], speech: '', speechTimer: 0,
    },
  ];

  function resetPositions() {
    fighters[0].x = W * 0.43;
    fighters[1].x = W * 0.57;
    fighters[0].y = 0; fighters[1].y = 0;
    fighters[0].vx = 0; fighters[1].vx = 0;
    fighters[0].scarf = Array.from({ length: 5 }, () => ({ x: fighters[0].x, y: groundY - 36 }));
    fighters[1].scarf = Array.from({ length: 5 }, () => ({ x: fighters[1].x, y: groundY - 36 }));
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    W = Math.max(220, Math.floor(rect.width));
    H = Math.max(72, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    groundY = H - 3;
    if (fighters[0].x === 0 || fighters[0].x > W || fighters[1].x > W) resetPositions();
  }

  function queueConversation(lines) {
    if (!lines || !lines.length) return;
    convoQueue = lines.map(([speaker, text, dur]) => ({ speaker, text, dur }));
    convoTimer = 0;
  }

  function tickConversation() {
    if (convoTimer > 0) {
      convoTimer -= 1;
      return;
    }
    if (convoQueue.length > 0) {
      const next = convoQueue.shift();
      const f = fighters[next.speaker];
      // Clear other fighter's bubble so lines read cleanly one after another!
      fighters[1 - next.speaker].speechTimer = 0;
      f.speech = next.text;
      f.speechTimer = next.dur;
      convoTimer = next.dur + 22;
    }
  }

  function spawnPopup(x, y, text, isCrimson = true) {
    popups.push({
      x, y, text, vy: -0.24, life: 1, decay: 0.009,
      color: isCrimson ? '#9e3b33' : '#2c2923',
    });
  }

  function drawSpeechTag(x, y, text, isCrimson = false) {
    ctx.save();
    ctx.font = '700 10px "IBM Plex Mono", monospace';
    const w = ctx.measureText(text).width + 10;
    const h = 16;
    const bx = Math.max(6, Math.min(W - w - 6, x - w / 2));
    const by = Math.max(4, y - h);

    ctx.fillStyle = '#f2eedf';
    ctx.strokeStyle = isCrimson ? '#9e3b33' : '#454138';
    ctx.lineWidth = 1.15;
    ctx.fillRect(bx, by, w, h);
    ctx.strokeRect(bx, by, w, h);

    const tipX = Math.max(bx + 6, Math.min(bx + w - 6, x));
    ctx.beginPath();
    ctx.moveTo(tipX - 3, by + h);
    ctx.lineTo(tipX, by + h + 4);
    ctx.lineTo(tipX + 3, by + h);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isCrimson ? '#9e3b33' : '#2c2923';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + w / 2, by + h / 2 + 0.5);
    ctx.restore();
  }

  function spawnSparks(x, y, count = 10, crimsonRatio = 0.65) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.2 + Math.random() * 3;
      sparks.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.9,
        life: 1, decay: 0.03 + Math.random() * 0.03,
        size: 2 + Math.random() * 2.2,
        color: Math.random() < crimsonRatio ? '#9e3b33' : '#2c2923',
      });
    }
  }

  function spawnDust(x, dir, count = 3) {
    for (let i = 0; i < count; i++) {
      dusts.push({
        x: x + (Math.random() - 0.5) * 8,
        y: groundY - 2,
        vx: -dir * (0.4 + Math.random() * 1),
        vy: -0.3 - Math.random() * 0.6,
        life: 1,
        r: 2 + Math.random() * 2.4,
      });
    }
  }

  function spawnSlash(x, y, facing, type) {
    slashes.push({ x, y, facing, type, life: 1, radius: type === 1 ? 28 : 24 });
  }

  /* ========================================================================
     Multi-Actor Spawner (Chases, Peaceful Monk, Passersby, Out-of-Box Cameos)
     ======================================================================== */
  const POOL = [
    'elephant_chase',
    'nope_villager',
    'monk_walk',
    'goose_chase',
    'nope_dev',
    'cheese_wheel',
    'ufo_lost',
    'bard',
    'dragon_sneeze',
    'nope_wizard',
  ];

  const SKY_TYPES = new Set(['dragon_sneeze', 'ufo_lost']);

  function spawnActor(forcedType = null) {
    // Prevent encounters & conversations from colliding or overlapping!
    if (!forcedType && (actors.length > 0 || convoQueue.length > 0 || resumeHoldTimer > 0)) {
      return;
    }

    const type = forcedType || POOL[cycleIdx % POOL.length];
    cycleIdx += 1;

    const isSky = SKY_TYPES.has(type);
    // Even on manual click, never overlap two ground actors or two sky actors
    if (isSky && actors.some((a) => SKY_TYPES.has(a.type))) return;
    if (!isSky && actors.some((a) => !SKY_TYPES.has(a.type))) return;

    const fightMid = (fighters[0].x + fighters[1].x) * 0.5;
    const leftCount = actors.filter((a) => a.x < W * 0.5).length;
    const dir = leftCount <= actors.length - leftCount ? 1 : -1;

    if (type.startsWith('nope_')) {
      const entryDir = fightMid > W * 0.52 ? 1 : -1;
      const customLine = type === 'nope_dev' ? 'NOT MY TICKET.' : NOPE_LINES[Math.floor(Math.random() * NOPE_LINES.length)];
      actors.push({
        type, entryDir, dir: entryDir, x: entryDir > 0 ? -22 : W + 22,
        mode: 'approach', shockTimer: 0, phase: 0, line: customLine,
        hatY: 0, hatVy: 0, pausesDuel: false, commented: false,
      });
    } else if (type === 'monk_walk') {
      actors.push({
        type, dir, x: dir > 0 ? -30 : W + 30, speed: 1.05, phase: 0,
        pausesDuel: true, convoStarted: false,
      });
    } else if (type === 'elephant_chase') {
      actors.push({
        type, dir, x: dir > 0 ? -115 : W + 115, speed: 1.15, phase: 0,
        pausesDuel: true, convoStarted: false,
      });
    } else if (type === 'goose_chase') {
      actors.push({
        type, dir, x: dir > 0 ? -85 : W + 85, speed: 1.5, phase: 0,
        pausesDuel: true, convoStarted: false,
      });
    } else if (type === 'cheese_wheel') {
      actors.push({
        type, dir, x: dir > 0 ? -30 : W + 30, speed: 2.0, rot: 0, phase: 0,
        pausesDuel: true, convoStarted: false,
      });
    } else if (type === 'bard') {
      const targetX = dir > 0 ? W * 0.14 : W * 0.86;
      actors.push({
        type, dir, entryDir: dir, x: dir > 0 ? -24 : W + 24, targetX,
        mode: 'walk', playTimer: 260, phase: 0, pausesDuel: false, convoStarted: false,
      });
    } else if (type === 'ufo_lost') {
      actors.push({
        type, dir, x: dir > 0 ? -65 : W + 65, y: Math.max(20, H * 0.24),
        speed: 0.95, phase: 0, pausesDuel: true, convoStarted: false,
      });
    } else {
      actors.push({
        type: 'dragon_sneeze', dir, x: dir > 0 ? -90 : W + 90, y: Math.max(22, H * 0.26),
        speed: 1.45, phase: 0, pausesDuel: true, convoStarted: false,
      });
    }
  }

  /* ========================================================================
     Smart Observer & Conversation Controller
     Returns the active spectacle actor if the duelists should pause & watch it!
     ======================================================================== */
  function getObservedActor() {
    for (const a of actors) {
      if (a.pausesDuel && a.x > 24 && a.x < W - 24) {
        if (!a.convoStarted && DIALOGUES[a.type]) {
          a.convoStarted = true;
          queueConversation(DIALOGUES[a.type]);
        }
        return a;
      }
      // Also react with conversation when bard starts playing or a passerby flees!
      if (a.type === 'bard' && a.mode === 'play' && !a.convoStarted && convoQueue.length === 0) {
        a.convoStarted = true;
        queueConversation(DIALOGUES.bard);
      }
      if (a.type.startsWith('nope_') && a.mode === 'flee' && !a.commented && convoQueue.length === 0) {
        a.commented = true;
        queueConversation(DIALOGUES.nope_reaction);
      }
    }
    return null;
  }

  /* ========================================================================
     Update & Draw All Active Actors
     ======================================================================== */
  function updateAndDrawActors() {
    const scale = Math.min(1, Math.max(0.7, (H - 12) / 86));

    for (let i = actors.length - 1; i >= 0; i--) {
      const c = actors[i];
      c.phase += 1;

      // 1. PEACEFUL MONK (calmly walks right through the duel while fighters politely pause!)
      if (c.type === 'monk_walk') {
        c.x += c.dir * c.speed;
        ctx.save();
        ctx.translate(c.x, groundY);
        ctx.scale(c.dir * scale, scale);
        const step = Math.sin(c.phase * 0.16) * 4;
        // Brown/olive monk robe
        ctx.fillStyle = '#5c574b';
        ctx.beginPath();
        ctx.moveTo(0, -33); ctx.lineTo(-8, -3); ctx.lineTo(8, -3); ctx.closePath(); ctx.fill();
        // Rope belt
        ctx.strokeStyle = '#dad4bb'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-5, -17); ctx.lineTo(5, -17); ctx.stroke();
        // Feet
        ctx.strokeStyle = '#2c2923'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(-3 + step, 0); ctx.moveTo(3, -3); ctx.lineTo(3 - step, 0); ctx.stroke();
        // Head + subtle tonsure halo/bald spot
        ctx.fillStyle = '#2c2923';
        ctx.beginPath(); ctx.arc(0, -37, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dad4bb';
        ctx.beginPath(); ctx.arc(0, -40, 2.2, 0, Math.PI * 2); ctx.fill();
        // Prayer beads / walking stick
        ctx.strokeStyle = '#2c2923'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(10, -34); ctx.stroke();
        ctx.restore();

        if (c.x > W * 0.2 && c.x < W * 0.8 && c.phase % 110 < 65) {
          drawSpeechTag(c.x, groundY - 50 * scale, 'PEACE BE WITH YOU.', false);
        }
        if ((c.dir > 0 && c.x > W + 45) || (c.dir < 0 && c.x < -45)) actors.splice(i, 1);
        continue;
      }

      // 2. "NOPE!" PASSERSBY (Villager, Wizard, Coffee Dev)
      if (c.type.startsWith('nope_')) {
        const fightMid = (fighters[0].x + fighters[1].x) * 0.5;
        const distToFight = Math.abs(fightMid - c.x);

        if (c.mode === 'approach') {
          c.x += c.entryDir * 0.9;
          const triggerDist = Math.min(175, W * 0.25);
          if (distToFight < triggerDist || (c.entryDir > 0 && c.x > W * 0.26) || (c.entryDir < 0 && c.x < W * 0.74)) {
            c.mode = 'shock';
            c.shockTimer = 88;
            c.hatVy = -3.8;
            spawnDust(c.x, c.entryDir, 4);
          }
        } else if (c.mode === 'shock') {
          c.shockTimer -= 1;
          c.hatY += c.hatVy; c.hatVy += 0.25;
          if (c.hatY > 0) { c.hatY = 0; c.hatVy = 0; }
          if (c.shockTimer <= 0) {
            c.mode = 'flee';
            c.dir = -c.entryDir;
            spawnDust(c.x, c.dir, 6);
          }
        } else {
          c.x += c.dir * 2.55;
          if (c.phase % 10 === 0) spawnDust(c.x, c.dir, 2);
        }

        ctx.save();
        ctx.translate(c.x, groundY);
        ctx.scale(c.dir * scale, scale);
        ctx.strokeStyle = '#2c2923'; ctx.fillStyle = '#2c2923'; ctx.lineWidth = 2.3; ctx.lineCap = 'round';
        const stride = c.mode === 'shock' ? 2 : c.mode === 'flee' ? Math.sin(c.phase * 0.48) * 10 : Math.sin(c.phase * 0.16) * 5;
        const lean = c.mode === 'flee' ? 5 : c.mode === 'shock' ? -4 : 1;

        if (c.type === 'nope_wizard') {
          ctx.fillStyle = '#454138';
          ctx.beginPath(); ctx.moveTo(lean, -32); ctx.lineTo(-8, -3); ctx.lineTo(8, -3); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(-3 + stride, 0); ctx.moveTo(3, -3); ctx.lineTo(3 - stride, 0); ctx.stroke();
          ctx.fillStyle = '#2c2923'; ctx.beginPath(); ctx.arc(lean, -36, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(lean - 8, -39 + c.hatY); ctx.lineTo(lean + 8, -39 + c.hatY); ctx.lineTo(lean + 1, -55 + c.hatY); ctx.closePath(); ctx.fill();
          ctx.beginPath();
          if (c.mode === 'flee') { ctx.moveTo(lean + 5, -24); ctx.lineTo(lean - 18, -34); }
          else { ctx.moveTo(lean + 10, 0); ctx.lineTo(lean + 12, -40); }
          ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(lean, -36, 4.6, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, -17); ctx.lineTo(lean, -31);
          ctx.moveTo(0, -17); ctx.lineTo(stride, -7); ctx.lineTo(stride * 1.15, 0);
          ctx.moveTo(0, -17); ctx.lineTo(-stride, -7); ctx.lineTo(-stride * 1.15, 0);
          if (c.mode === 'approach') {
            ctx.moveTo(lean, -28); ctx.lineTo(lean + 8, -22);
            ctx.moveTo(lean, -28); ctx.lineTo(lean - stride * 0.5, -18);
          } else {
            ctx.moveTo(lean, -29); ctx.lineTo(lean - 7, -39 + Math.sin(c.phase * 0.55) * 3);
            ctx.moveTo(lean, -29); ctx.lineTo(lean + 9, -39 - Math.sin(c.phase * 0.55) * 3);
          }
          ctx.stroke();
          if (c.type === 'nope_dev' && c.mode === 'approach') {
            ctx.fillStyle = '#9e3b33'; ctx.fillRect(lean + 7, -26, 5, 6);
          }
        }
        ctx.restore();

        if (c.mode === 'approach' && c.phase % 65 < 34) {
          drawSpeechTag(c.x, groundY - 52 * scale, c.type === 'nope_dev' ? '☕' : '♪', false);
        } else if (c.mode === 'shock') {
          drawSpeechTag(c.x, groundY - 56 * scale, c.shockTimer > 36 ? '?!' : c.line, true);
        } else if (c.mode === 'flee') {
          drawSpeechTag(c.x, groundY - 54 * scale, c.line, true);
        }

        if (c.mode === 'flee' && ((c.dir > 0 && c.x > W + 45) || (c.dir < 0 && c.x < -45))) actors.splice(i, 1);
        continue;
      }

      // 3. WAR ELEPHANT CHASING HUMAN
      if (c.type === 'elephant_chase') {
        c.x += c.dir * c.speed;
        if (c.phase % 16 === 0) spawnDust(c.x - c.dir * 16, c.dir, 3);

        const humanX = c.x + c.dir * 74 * scale;
        ctx.save();
        ctx.translate(humanX, groundY);
        ctx.scale(c.dir * scale, scale);
        ctx.strokeStyle = '#2c2923'; ctx.fillStyle = '#2c2923'; ctx.lineWidth = 2.3; ctx.lineCap = 'round';
        const run = Math.sin(c.phase * 0.42) * 10;
        ctx.beginPath(); ctx.arc(4, -36, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, -17); ctx.lineTo(4, -31);
        ctx.moveTo(3, -29); ctx.lineTo(-5, -39 + Math.sin(c.phase * 0.55) * 3);
        ctx.moveTo(4, -29); ctx.lineTo(12, -38 - Math.sin(c.phase * 0.55) * 3);
        ctx.moveTo(0, -17); ctx.lineTo(run, -7); ctx.lineTo(run * 1.15, 0);
        ctx.moveTo(0, -17); ctx.lineTo(-run, -7); ctx.lineTo(-run * 1.15, 0);
        ctx.stroke();
        ctx.restore();
        if (c.phase % 90 < 55) drawSpeechTag(humanX, groundY - 50 * scale, 'HEEEELP!', true);

        ctx.save();
        ctx.translate(c.x, groundY);
        ctx.scale(c.dir * scale, scale);
        const stomp = Math.sin(c.phase * 0.19) * 5;
        const bob = Math.abs(Math.sin(c.phase * 0.19)) * 2.2;
        ctx.strokeStyle = '#454138'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-16, -20 - bob); ctx.lineTo(-16 + stomp, -2);
        ctx.moveTo(-6, -20 - bob); ctx.lineTo(-6 - stomp, -2);
        ctx.moveTo(10, -20 - bob); ctx.lineTo(10 - stomp, -2);
        ctx.moveTo(19, -20 - bob); ctx.lineTo(19 + stomp, -2);
        ctx.stroke();
        ctx.fillStyle = '#454138'; ctx.beginPath(); ctx.ellipse(2, -30 - bob, 26, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9e3b33'; ctx.fillRect(-12, -45 - bob, 24, 16);
        ctx.strokeStyle = '#dad4bb'; ctx.lineWidth = 1.5; ctx.strokeRect(-10, -43 - bob, 20, 12);
        ctx.fillStyle = '#454138'; ctx.beginPath(); ctx.arc(25, -35 - bob, 12.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2c2923'; ctx.beginPath(); ctx.ellipse(18, -35 - bob, 6.5, 9.5, Math.sin(c.phase * 0.18) * 0.22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#454138'; ctx.lineWidth = 4.6;
        ctx.beginPath(); ctx.moveTo(35, -33 - bob); ctx.quadraticCurveTo(46, -34 - bob, 48, -46 - bob + Math.sin(c.phase * 0.22) * 3); ctx.stroke();
        ctx.strokeStyle = '#f2eedf'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(32, -29 - bob); ctx.quadraticCurveTo(41, -27 - bob, 45, -33 - bob); ctx.stroke();
        ctx.restore();

        if ((c.dir > 0 && c.x > W + 130) || (c.dir < 0 && c.x < -130)) actors.splice(i, 1);
        continue;
      }

      // 4. ANGRY GOOSE CHASING KNIGHT
      if (c.type === 'goose_chase') {
        c.x += c.dir * c.speed;
        const knightX = c.x + c.dir * 54 * scale;
        ctx.save();
        ctx.translate(knightX, groundY);
        ctx.scale(c.dir * scale, scale);
        ctx.strokeStyle = '#2c2923'; ctx.fillStyle = '#2c2923'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        const run = Math.sin(c.phase * 0.45) * 10;
        ctx.beginPath(); ctx.arc(4, -37, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#9e3b33'; ctx.beginPath(); ctx.moveTo(2, -42); ctx.lineTo(-8, -46); ctx.stroke();
        ctx.strokeStyle = '#2c2923';
        ctx.beginPath();
        ctx.moveTo(0, -17); ctx.lineTo(4, -32);
        ctx.moveTo(4, -29); ctx.lineTo(-4, -38); ctx.moveTo(4, -29); ctx.lineTo(13, -37);
        ctx.moveTo(0, -17); ctx.lineTo(run, -7); ctx.lineTo(run * 1.15, 0);
        ctx.moveTo(0, -17); ctx.lineTo(-run, -7); ctx.lineTo(-run * 1.15, 0);
        ctx.stroke();
        ctx.restore();
        drawSpeechTag(knightX, groundY - 52 * scale, 'RUN AWAY!!', true);

        ctx.save();
        ctx.translate(c.x, groundY);
        ctx.scale(c.dir * scale, scale);
        const waddle = Math.sin(c.phase * 0.5) * 4;
        ctx.fillStyle = '#f2eedf'; ctx.strokeStyle = '#2c2923'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(0, -10, 9, 5.5, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(7, -12); ctx.lineTo(16, -18); ctx.stroke();
        ctx.beginPath(); ctx.arc(17, -18, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9e3b33';
        ctx.beginPath(); ctx.moveTo(20, -19); ctx.lineTo(25, -18); ctx.lineTo(20, -16.5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#9e3b33'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-2, -5); ctx.lineTo(-2 + waddle, 0); ctx.moveTo(2, -5); ctx.lineTo(2 - waddle, 0); ctx.stroke();
        ctx.restore();
        if (c.phase % 60 < 34) drawSpeechTag(c.x, groundY - 28 * scale, 'HONK!', false);

        if ((c.dir > 0 && c.x > W + 100) || (c.dir < 0 && c.x < -100)) actors.splice(i, 1);
        continue;
      }

      // 5. GIANT ROLLING CHEESE WHEEL
      if (c.type === 'cheese_wheel') {
        c.x += c.dir * c.speed;
        c.rot += c.dir * 0.12;
        if (c.phase % 10 === 0) spawnDust(c.x, c.dir, 2);
        const r = 13 * scale;
        ctx.save();
        ctx.translate(c.x, groundY - r);
        ctx.rotate(c.rot);
        ctx.fillStyle = '#d4af6a'; ctx.strokeStyle = '#454138'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9e7426';
        ctx.beginPath(); ctx.arc(-4, -3, 2.2, 0, Math.PI * 2); ctx.arc(4, 3, 2.6, 0, Math.PI * 2); ctx.arc(3, -5, 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // Fighters smartly jump over the rolling cheese!
        for (const f of fighters) {
          if (Math.abs(f.x - c.x) < 44 && f.y === 0) {
            f.vy = -5.6;
            spawnDust(f.x, f.facing, 4);
          }
        }
        if ((c.dir > 0 && c.x > W + 40) || (c.dir < 0 && c.x < -40)) actors.splice(i, 1);
        continue;
      }

      // 6. BARD
      if (c.type === 'bard') {
        const fightNear = Math.min(Math.abs(fighters[0].x - c.x), Math.abs(fighters[1].x - c.x)) < 72;
        if (c.mode === 'walk') {
          c.x += c.entryDir * 0.95;
          if ((c.entryDir > 0 && c.x >= c.targetX) || (c.entryDir < 0 && c.x <= c.targetX)) c.mode = 'play';
        } else if (c.mode === 'play') {
          c.playTimer -= 1;
          if (fightNear || c.playTimer <= 0) { c.mode = 'flee'; c.dir = -c.entryDir; c.panicked = fightNear; }
        } else {
          c.x += c.dir * (c.panicked ? 2.6 : 1.15);
        }

        ctx.save();
        ctx.translate(c.x, groundY);
        ctx.scale((c.mode === 'play' ? c.entryDir : c.dir) * scale, scale);
        ctx.strokeStyle = '#454138'; ctx.fillStyle = '#454138'; ctx.lineWidth = 2.3; ctx.lineCap = 'round';
        const step = c.mode === 'play' ? 0 : Math.sin(c.phase * 0.35) * 7;
        ctx.beginPath(); ctx.arc(0, -36, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#9e3b33'; ctx.beginPath(); ctx.moveTo(-2, -40); ctx.lineTo(-10, -47); ctx.stroke();
        ctx.strokeStyle = '#454138';
        ctx.beginPath();
        ctx.moveTo(0, -17); ctx.lineTo(0, -31);
        ctx.moveTo(0, -17); ctx.lineTo(4 + step, 0); ctx.moveTo(0, -17); ctx.lineTo(-4 - step, 0);
        ctx.moveTo(0, -27); ctx.lineTo(9, -23);
        ctx.stroke();
        ctx.fillStyle = '#9e7426'; ctx.beginPath(); ctx.ellipse(9, -22, 5.5, 4, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        if (c.mode === 'play') drawSpeechTag(c.x, groundY - 52 * scale, c.phase % 90 < 45 ? '♪ EPIC DUEL ♪' : '♪ TOSS A COIN ♪', false);
        else if (c.mode === 'flee' && c.panicked) drawSpeechTag(c.x, groundY - 52 * scale, 'NOT THE LUTE!', true);
        if (c.mode === 'flee' && ((c.dir > 0 && c.x > W + 45) || (c.dir < 0 && c.x < -45))) actors.splice(i, 1);
        continue;
      }

      // 7. LOST UFO
      if (c.type === 'ufo_lost') {
        c.x += c.dir * c.speed;
        const y = c.y + Math.sin(c.phase * 0.08) * 5;
        ctx.save();
        ctx.translate(c.x, y);
        ctx.scale(scale, scale);
        if (c.phase % 80 < 35) {
          ctx.fillStyle = 'rgba(158, 59, 51, 0.14)';
          ctx.beginPath(); ctx.moveTo(-7, 4); ctx.lineTo(7, 4); ctx.lineTo(18, 42); ctx.lineTo(-18, 42); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#f2eedf'; ctx.strokeStyle = '#454138'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, -3, 7, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#454138'; ctx.beginPath(); ctx.ellipse(0, 1, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9e3b33'; ctx.fillRect(-9, 0, 2.5, 2); ctx.fillRect(-1, 0, 2.5, 2); ctx.fillRect(7, 0, 2.5, 2);
        ctx.restore();
        if (Math.abs(c.x - W * 0.5) < 120) drawSpeechTag(c.x, y - 14 * scale, 'WRONG ERA...', false);
        if ((c.dir > 0 && c.x > W + 70) || (c.dir < 0 && c.x < -70)) actors.splice(i, 1);
        continue;
      }

      // 8. SNEEZING DRAGON
      if (c.type === 'dragon_sneeze') {
        c.x += c.dir * c.speed;
        const y = c.y + Math.sin(c.phase * 0.08) * 7;
        const flap = Math.sin(c.phase * 0.24) * 14;
        const sneezing = Math.abs(c.x - W * 0.5) < 80;
        ctx.save();
        ctx.translate(c.x, y);
        ctx.scale(c.dir * scale, scale);
        ctx.strokeStyle = '#2c2923'; ctx.fillStyle = '#2c2923'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-32, 4); ctx.quadraticCurveTo(-15, -2, 0, 0); ctx.quadraticCurveTo(14, -4, 24, -6); ctx.stroke();
        ctx.fillStyle = 'rgba(69, 65, 56, 0.85)';
        ctx.beginPath(); ctx.moveTo(-4, -1); ctx.lineTo(-14, -14 + flap); ctx.lineTo(8, -10 + flap * 0.7); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2c2923';
        ctx.beginPath(); ctx.moveTo(22, -9); ctx.lineTo(32, -6); ctx.lineTo(24, -2); ctx.closePath(); ctx.fill();
        if (sneezing) {
          ctx.fillStyle = '#9e3b33';
          ctx.beginPath(); ctx.moveTo(32, -6); ctx.lineTo(50 + Math.random() * 8, -10); ctx.lineTo(46 + Math.random() * 8, 1); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        if (sneezing) drawSpeechTag(c.x, y - 16 * scale, 'ACHOO!!', true);
        if ((c.dir > 0 && c.x > W + 100) || (c.dir < 0 && c.x < -100)) actors.splice(i, 1);
      }
    }

    if (!reduced) {
      spawnCooldown -= 1;
      if (spawnCooldown <= 0) {
        spawnActor();
        spawnCooldown = 300 + Math.floor(Math.random() * 140);
      }
    }
  }

  function triggerInteraction() {
    const midX = (fighters[0].x + fighters[1].x) * 0.5;
    spawnSparks(midX, groundY - 30, 14, 0.8);
    spawnPopup(midX, groundY - 52, 'BONK!', true);
    shake = 4;
    hitStop = 3;
    fighters[0].weapon = WEAPONS[(WEAPONS.indexOf(fighters[0].weapon) + 1) % WEAPONS.length];
    fighters[1].weapon = WEAPONS[(WEAPONS.indexOf(fighters[1].weapon) + 2) % WEAPONS.length];
    spawnActor();
  }

  canvas.addEventListener('click', triggerInteraction);

  /* ========================================================================
     Observant Stickman Duelists (Pause & Watch -> Converse -> Resume Fighting!)
     ======================================================================== */
  function updateFighter(f, opp, observed, dt) {
    if (f.dizzy > 0) f.dizzy -= dt;
    if (f.speechTimer > 0) f.speechTimer -= dt;

    // Gravity
    if (f.y < 0 || f.vy < 0) {
      f.y += f.vy * dt;
      f.vy += 0.34 * dt;
      if (f.y >= 0) { f.y = 0; f.vy = 0; spawnDust(f.x, f.facing); }
    }

    // OBSERVING MODE: Stop fighting, lower weapon, and turn to watch whoever is passing!
    if (observed) {
      f.state = 'observe';
      f.vx *= 0.8;
      f.x += f.vx * dt;
      f.facing = observed.x >= f.x ? 1 : -1;
      updateScarf(f);
      return;
    }

    const dx = opp.x - f.x;
    const dist = Math.abs(dx);
    f.facing = dx >= 0 ? 1 : -1;
    f.timer = Math.max(0, f.timer - dt);

    f.x += f.vx * dt;
    f.vx *= Math.pow(0.87, dt);

    const minX = Math.max(58, W * 0.28);
    const maxX = Math.min(W - 58, W * 0.72);
    if (f.x < minX) { f.x = minX; f.vx = Math.abs(f.vx) * 0.4; }
    else if (f.x > maxX) { f.x = maxX; f.vx = -Math.abs(f.vx) * 0.4; }

    if (f.timer <= 0) {
      const r = Math.random();
      if (dist > 82) {
        f.state = 'dash';
        f.vx = f.facing * (3.1 + Math.random() * 1.1);
        f.timer = 22 + Math.random() * 10;
        spawnDust(f.x, f.facing);
      } else if (dist < 28) {
        f.state = 'retreat';
        f.vx = -f.facing * 3;
        f.vy = -3.2;
        f.timer = 24;
      } else if (opp.state === 'attack' && r < 0.62) {
        f.state = 'block';
        f.vx = -f.facing * 1.8;
        f.timer = 26;
        const cx = (f.x + opp.x) * 0.5;
        spawnSparks(cx, groundY - 30 + f.y, 10, 0.72);
        if (Math.random() < 0.35) spawnPopup(cx, groundY - 52, 'CLANG!', false);
        hitStop = 3;
        shake = 2.5;
      } else if (r < 0.64) {
        f.state = 'attack';
        f.attackType = Math.floor(Math.random() * 3);
        f.vx = f.facing * (f.attackType === 1 ? 3.5 : 2.1);
        if (f.attackType === 2 && f.y === 0) f.vy = -4.5;
        f.timer = 28 + Math.random() * 8;
        spawnSlash(f.x + f.facing * 18, groundY - 28 + f.y, f.facing, f.attackType);
        if (dist < 64 && opp.state !== 'block') {
          opp.state = 'hit';
          opp.vx = f.facing * 3.3;
          opp.timer = 24;
          opp.dizzy = 38;
          spawnSparks(opp.x - f.facing * 8, groundY - 30 + opp.y, 7, 0.85);
          if (Math.random() < 0.45) {
            const words = ['BONK!', 'OW!', 'WAIT—', 'MY HAT!'];
            spawnPopup(opp.x, groundY - 52, words[Math.floor(Math.random() * words.length)], true);
          }
          hitStop = 2;
          shake = 2;
        }
      } else if (r < 0.82) {
        f.state = 'jump';
        f.vy = -4.7;
        f.vx = f.facing * (Math.random() > 0.4 ? 2.3 : -2.1);
        f.timer = 30;
        spawnDust(f.x, f.facing);
      } else {
        f.state = 'idle';
        f.timer = 24 + Math.random() * 18;
      }
    }

    updateScarf(f);
  }

  function updateScarf(f) {
    const neckX = f.x;
    const neckY = groundY - 35 + f.y;
    if (f.scarf.length) {
      f.scarf[0].x = neckX;
      f.scarf[0].y = neckY;
      for (let i = 1; i < f.scarf.length; i++) {
        const prev = f.scarf[i - 1];
        const cur = f.scarf[i];
        cur.x += (prev.x - f.facing * 5 - cur.x) * 0.35;
        cur.y += (prev.y + Math.sin(time * 0.11 + i * 0.9) * 1.3 + 0.6 - cur.y) * 0.35;
      }
    }
  }

  function drawWeapon(handX, handY, angle, weapon, facing, color) {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    if (weapon === 'longsword') {
      ctx.strokeStyle = color; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(3, 0); ctx.stroke();
      ctx.strokeStyle = '#9e3b33'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(3, -5); ctx.lineTo(3, 5); ctx.stroke();
      ctx.strokeStyle = '#2c2923'; ctx.lineWidth = 2.3;
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(33, 0); ctx.stroke();
    } else if (weapon === 'halberd') {
      ctx.strokeStyle = color; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(31, 0); ctx.stroke();
      ctx.fillStyle = '#9e3b33';
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(39, 0); ctx.lineTo(30, -4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2c2923';
      ctx.beginPath(); ctx.arc(27, 4 * facing, 6, 0, Math.PI, facing < 0); ctx.fill();
    } else if (weapon === 'axe') {
      ctx.strokeStyle = color; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(26, 0); ctx.stroke();
      ctx.fillStyle = '#2c2923';
      ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(28, -9); ctx.quadraticCurveTo(32, 0, 28, 9); ctx.closePath(); ctx.fill();
    } else {
      ctx.strokeStyle = color; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(28, 0); ctx.stroke();
      ctx.strokeStyle = '#9e3b33'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(5, 0); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFighter(f) {
    const scale = Math.min(1, Math.max(0.72, (H - 12) / 80));
    const baseX = f.x;
    const baseY = groundY + f.y;
    const dir = f.facing;
    const bob = (f.state === 'idle' || f.state === 'observe') ? Math.sin(time * 0.08 + (dir > 0 ? 0 : 2)) * 1.2 : 0;

    if (f.scarf.length > 1) {
      ctx.strokeStyle = f.scarfColor; ctx.lineWidth = 2.5 * scale; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(f.scarf[0].x, f.scarf[0].y);
      for (let i = 1; i < f.scarf.length; i++) ctx.lineTo(f.scarf[i].x, f.scarf[i].y);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(scale, scale);

    let lean = dir * 3;
    let hipY = -20 + bob;
    let stride = 6;
    let frontArmAngle = dir > 0 ? -0.35 : Math.PI + 0.35;
    let weaponAngle = dir > 0 ? -0.75 : Math.PI + 0.75;

    if (f.state === 'observe') {
      // Relaxed, lowered-weapon observer stance!
      lean = dir * 1;
      stride = 4;
      frontArmAngle = dir > 0 ? 0.85 : Math.PI - 0.85;
      weaponAngle = dir > 0 ? 1.15 : Math.PI - 1.15;
    } else if (f.state === 'dash') {
      lean = dir * 9; stride = Math.sin(time * 0.45) * 10;
      frontArmAngle = dir > 0 ? 0.35 : Math.PI - 0.35; weaponAngle = dir > 0 ? 2.6 : 0.54;
    } else if (f.state === 'attack') {
      const p = 1 - Math.min(1, f.timer / 28);
      lean = dir * 10; stride = 9;
      if (f.attackType === 0) {
        const swing = -1.7 + p * 2.5;
        frontArmAngle = dir > 0 ? swing : Math.PI - swing;
        weaponAngle = frontArmAngle + (dir > 0 ? 0.35 : -0.35);
      } else if (f.attackType === 1) {
        frontArmAngle = dir > 0 ? -0.06 : Math.PI + 0.06; weaponAngle = frontArmAngle;
      } else {
        const spin = -2.2 + p * 4.4;
        frontArmAngle = dir > 0 ? spin : Math.PI - spin; weaponAngle = frontArmAngle;
      }
    } else if (f.state === 'block') {
      lean = -dir * 4; stride = 7;
      frontArmAngle = dir > 0 ? -0.65 : Math.PI + 0.65; weaponAngle = dir > 0 ? -1.45 : Math.PI + 1.45;
    } else if (f.state === 'hit') {
      lean = -dir * 9; stride = -5;
      frontArmAngle = dir > 0 ? -1.2 : Math.PI + 1.2; weaponAngle = frontArmAngle - dir * 0.5;
    } else if (f.state === 'jump' || f.state === 'retreat') {
      hipY = -22; frontArmAngle = dir > 0 ? -0.9 : Math.PI + 0.9; weaponAngle = dir > 0 ? -1.2 : Math.PI + 1.2;
    }

    const shoulderX = lean;
    const shoulderY = hipY - 17;
    const headX = lean + dir * 1.5;
    const headY = shoulderY - 8;

    ctx.strokeStyle = f.color; ctx.fillStyle = f.color; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(headX, headY, 5.5, 0, Math.PI * 2); ctx.fill();

    if (f.dizzy > 0) {
      ctx.fillStyle = '#9e3b33';
      for (let i = 0; i < 3; i++) {
        const a = time * 0.16 + i * 2.1;
        ctx.fillRect(headX + Math.cos(a) * 9 - 1, headY - 9 + Math.sin(a) * 3, 2.2, 2.2);
      }
    }

    ctx.beginPath();
    ctx.moveTo(0, hipY); ctx.lineTo(shoulderX, shoulderY);
    ctx.moveTo(0, hipY); ctx.lineTo(dir * (stride * 0.55 + 3), hipY * 0.52); ctx.lineTo(dir * (stride + 2), f.y < 0 ? -4 : 0);
    ctx.moveTo(0, hipY); ctx.lineTo(-dir * (stride * 0.45 + 2), hipY * 0.5); ctx.lineTo(-dir * (stride * 0.85 + 3), f.y < 0 ? -2 : 0);
    ctx.moveTo(shoulderX, shoulderY); ctx.lineTo(shoulderX - dir * 6, shoulderY + 5); ctx.lineTo(shoulderX - dir * 10, shoulderY + 10);
    const handX = shoulderX + Math.cos(frontArmAngle) * 14;
    const handY = shoulderY + Math.sin(frontArmAngle) * 14;
    ctx.moveTo(shoulderX, shoulderY); ctx.lineTo(handX, handY);
    ctx.stroke();

    drawWeapon(handX, handY, weaponAngle, f.weapon, dir, f.color);
    ctx.restore();

    if (f.speechTimer > 0 && f.speech) {
      drawSpeechTag(baseX, baseY - 54 * scale, f.speech, f === fighters[0]);
    }
  }

  function drawFX() {
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      ctx.save(); ctx.translate(s.x, s.y); ctx.globalAlpha = s.life * 0.65;
      ctx.strokeStyle = s.type === 1 ? '#2c2923' : '#9e3b33'; ctx.lineWidth = 2.8 * s.life;
      ctx.beginPath();
      if (s.facing > 0) ctx.arc(0, 0, s.radius, -1.1, 0.9);
      else ctx.arc(0, 0, s.radius, Math.PI - 0.9, Math.PI + 1.1);
      ctx.stroke(); ctx.restore();
      s.life -= 0.065;
      if (s.life <= 0) slashes.splice(i, 1);
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.11; sp.life -= sp.decay;
      if (sp.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = sp.life; ctx.fillStyle = sp.color;
      ctx.fillRect(sp.x, sp.y, sp.size, sp.size); ctx.restore();
    }

    for (let i = dusts.length - 1; i >= 0; i--) {
      const d = dusts[i];
      d.x += d.vx; d.y += d.vy; d.life -= 0.045;
      if (d.life <= 0) { dusts.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = d.life * 0.35; ctx.fillStyle = '#6b6556';
      ctx.fillRect(d.x, d.y, d.r, d.r); ctx.restore();
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      p.y += p.vy; p.life -= p.decay;
      if (p.life <= 0) { popups.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 1.4);
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.fillStyle = p.color;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }
  }

  function frame() {
    if (!reduced) requestAnimationFrame(frame);
    time += 1;
    if (hitStop > 0) { hitStop -= 1; return; }

    const observed = reduced ? null : getObservedActor();

    // When the spectacle finishes passing, hold a longer comedic pause & let them finish talking before resuming!
    if (wasObserving && !observed) {
      resumeHoldTimer = 210; // ~3.5 seconds pause after the scene exits
      const line = RESUME_LINES[Math.floor(Math.random() * RESUME_LINES.length)];
      convoQueue.push({ speaker: Math.random() > 0.5 ? 0 : 1, text: line, dur: 130 });
    }
    wasObserving = Boolean(observed);

    if (resumeHoldTimer > 0 && !observed) {
      resumeHoldTimer -= 1;
    }

    // Keep fighters in relaxed pause stance while observing, finishing dialogue, or holding the post-scene beat
    const holdingForScene = Boolean(observed) || resumeHoldTimer > 0 || convoQueue.length > 0 || convoTimer > 25;
    const observeTarget = observed || (holdingForScene ? { x: (fighters[0].x + fighters[1].x) * 0.5 } : null);

    if (!reduced) {
      tickConversation();
      updateFighter(fighters[0], fighters[1], observeTarget, 1);
      updateFighter(fighters[1], fighters[0], observeTarget, 1);
    }

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      shake *= 0.8;
    } else {
      shake = 0;
    }

    updateAndDrawActors();
    drawFighter(fighters[0]);
    drawFighter(fighters[1]);
    drawFX();
    ctx.restore();
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  frame();
}
