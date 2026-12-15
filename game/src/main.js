// Twinlight Harbor — a spot-the-difference game in four painted scenes.
// Click a difference in either picture. Find all seven before your three
// hearts run out; hints, a magnifier, streaks and a par timer keep it tense.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const W = 1280, H = 720;
const PANELS = [
  { x: 36, y: 118 },
  { x: 664, y: 118 },
];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

export const game = {
  mode: 'title',           // title | play | clear | win | over
  level: 0,
  found: new Set(),
  hearts: 3,
  hints: 3,
  score: 0,
  streak: 0,
  bestStreak: 0,
  elapsed: 0,
  levelTime: 0,
  message: '',
  messageUntil: 0,
  hintIdx: -1,
  hintUntil: 0,
  particles: [],
  ripples: [],
  cursor: { x: 290, y: 250, panel: 0, show: false },
  mouse: { x: -99, y: -99 },
  magnifier: false,
  shakeUntil: 0,
  startedAt: 0,
  totalFound: 0,
  totalMiss: 0,
  frozen: false,
};

const PAR = 150; // seconds per scene for the time bonus

function scene() { return SCENES[game.level]; }
function remaining() { return scene().diffs.length - game.found.size; }

export function startLevel(i, keepScore = true) {
  game.level = i;
  game.found = new Set();
  game.hearts = 3;
  game.hints = 3;
  game.streak = 0;
  game.levelTime = 0;
  game.hintIdx = -1;
  game.particles = [];
  game.ripples = [];
  if (!keepScore) { game.score = 0; game.elapsed = 0; game.totalFound = 0; game.totalMiss = 0; }
  game.mode = 'play';
  say(`${scene().name} — find ${scene().diffs.length} differences.`);
  announce(`${scene().name}. Find ${scene().diffs.length} differences.`);
}

function say(text, secs = 3.2) {
  game.message = text;
  game.messageUntil = performance.now() / 1000 + secs;
}
function announce(text) { if (statusEl) statusEl.textContent = text; }

function burst(x, y, col = '#ffd166') {
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 170;
    game.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.9 + Math.random() * 0.5, age: 0, col,
      r: 2 + Math.random() * 3.4,
    });
  }
}

function pick(panel, lx, ly) {
  if (game.mode !== 'play') return;
  const diffs = scene().diffs;
  let best = -1, bestDist = 1e9;
  diffs.forEach((df, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(lx - df.x, ly - df.y);
    if (dist < df.r + 14 && dist < bestDist) { best = i; bestDist = dist; }
  });
  const px = PANELS[panel].x + lx, py = PANELS[panel].y + ly;
  if (best >= 0) {
    game.found.add(best);
    game.totalFound++;
    game.streak++;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const pts = 100 + (game.streak - 1) * 25;
    game.score += pts;
    sfx.found(game.streak);
    burst(PANELS[0].x + diffs[best].x, PANELS[0].y + diffs[best].y);
    burst(PANELS[1].x + diffs[best].x, PANELS[1].y + diffs[best].y, '#7bd3c9');
    say(`+${pts}  ${diffs[best].label}. ${remaining()} to go.`);
    announce(`${diffs[best].label}. ${remaining()} differences remain.`);
    if (remaining() === 0) levelClear();
  } else {
    // clicking an already-found difference is free
    const already = diffs.some((df, i) => game.found.has(i) && Math.hypot(lx - df.x, ly - df.y) < df.r + 14);
    if (already) { say('Already found that one.'); return; }
    game.hearts--;
    game.totalMiss++;
    game.streak = 0;
    game.shakeUntil = performance.now() / 1000 + 0.35;
    game.ripples.push({ x: px, y: py, age: 0 });
    sfx.miss();
    if (game.hearts <= 0) {
      game.mode = 'over';
      say('Out of hearts — the twins keep their secrets this time.', 6);
      announce('Game over. Press R to retry the scene.');
    } else {
      say(`Nothing there. ${game.hearts} ${game.hearts === 1 ? 'heart' : 'hearts'} left.`);
    }
  }
}

function levelClear() {
  const timeBonus = Math.max(0, Math.round((PAR - game.levelTime) * 2));
  const heartBonus = game.hearts * 50;
  game.score += timeBonus + heartBonus;
  if (game.level === SCENES.length - 1) {
    game.mode = 'win';
    sfx.win();
    say(`Every twin unmasked! Final score ${game.score}.`, 8);
  } else {
    game.mode = 'clear';
    sfx.clear();
    say(`${scene().name} solved! Time bonus +${timeBonus}, hearts +${heartBonus}.`, 8);
  }
  for (let i = 0; i < 5; i++) {
    burst(180 + i * 230, 200 + (i % 2) * 120, ['#ffd166', '#ef6f8c', '#7bd3c9', '#f4a259', '#c3a6e8'][i]);
  }
  announce(game.message);
}

function useHint() {
  if (game.mode !== 'play' || game.hints <= 0) return;
  const left = scene().diffs.map((_, i) => i).filter((i) => !game.found.has(i));
  if (!left.length) return;
  game.hints--;
  game.score = Math.max(0, game.score - 40);
  game.hintIdx = left[Math.floor(Math.random() * left.length)];
  game.hintUntil = performance.now() / 1000 + 2.4;
  sfx.hint();
  say(`Hint: watch the pulsing ring. (-40, ${game.hints} hints left)`);
}

/* ---------------- rendering ---------------- */
function rr(x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function text(str, x, y, size, col, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = col;
  ctx.fillText(str, x, y);
}
function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${String(ss).padStart(2, '0')}`;
}

function drawPanel(panelIdx, now) {
  const p = PANELS[panelIdx];
  // frame + shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  rr(p.x - 7, p.y - 7, PANEL_W + 14, PANEL_H + 14, 16, '#f2e4c4');
  ctx.restore();
  rr(p.x - 7, p.y - 7, PANEL_W + 14, PANEL_H + 14, 16, null);
  ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 3; ctx.stroke();

  ctx.save();
  ctx.beginPath(); ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 10); ctx.clip();
  ctx.translate(p.x, p.y);
  const variant = scene().diffs.map(() => panelIdx === 1);
  scene().paint(ctx, variant);
  ctx.restore();

  // found markers on both copies
  for (const i of game.found) {
    const df = scene().diffs[i];
    const x = p.x + df.x, y = p.y + df.y;
    ctx.beginPath(); ctx.arc(x, y, df.r * 0.72, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,209,102,0.95)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, df.r * 0.72 + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(201,79,79,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    // check badge
    ctx.beginPath(); ctx.arc(x + df.r * 0.55, y - df.r * 0.55, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#2e9e6b'; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + df.r * 0.55 - 5, y - df.r * 0.55);
    ctx.lineTo(x + df.r * 0.55 - 1, y - df.r * 0.55 + 4);
    ctx.lineTo(x + df.r * 0.55 + 6, y - df.r * 0.55 - 4);
    ctx.stroke();
  }
  // hint ring
  if (game.hintIdx >= 0 && now < game.hintUntil && !game.found.has(game.hintIdx)) {
    const df = scene().diffs[game.hintIdx];
    const pulse = 1 + Math.sin(now * 7) * 0.16;
    ctx.beginPath(); ctx.arc(p.x + df.x, p.y + df.y, df.r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(123,211,201,0.95)'; ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
  }
  // keyboard cursor
  if (game.cursor.show && game.cursor.panel === panelIdx && game.mode === 'play') {
    const x = p.x + game.cursor.x, y = p.y + game.cursor.y;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 26);
    ctx.stroke();
  }
  text(panelIdx === 0 ? 'ORIGINAL' : 'THE TWIN', p.x + 14, p.y + PANEL_H - 16, 13,
    'rgba(255,255,255,0.92)', 'left', 800, 'Verdana, sans-serif');
}

function drawHeader(now) {
  text('TWINLIGHT HARBOR', 36, 38, 30, '#f7ead0', 'left', 800);
  text(`${scene().name}  ·  Scene ${game.level + 1} of ${SCENES.length}`, 38, 72, 17, '#b9c8e8', 'left', 600, 'Verdana, sans-serif');
  // remaining counter — big and unmissable
  rr(500, 16, 280, 72, 14, 'rgba(255,255,255,0.08)');
  ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  text(`${remaining()}`, 566, 52, 46, '#ffd166', 'center', 800, 'Verdana, sans-serif');
  text(remaining() === 1 ? 'difference' : 'differences', 642, 40, 16, '#e8eefc', 'left', 700, 'Verdana, sans-serif');
  text(remaining() === 1 ? 'remains' : 'remain', 642, 64, 16, '#e8eefc', 'left', 700, 'Verdana, sans-serif');
  // found pips
  scene().diffs.forEach((_, i) => {
    const x = 540 + i * 34, y = 100;
    ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = game.found.has(i) ? '#2e9e6b' : 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (game.found.has(i)) text('✓', x, y + 1, 12, '#fff', 'center', 800, 'Verdana, sans-serif');
  });
  // hearts, score, time, hints
  for (let i = 0; i < 3; i++) {
    text(i < game.hearts ? '♥' : '♡', 1010 + i * 34, 36, 30, i < game.hearts ? '#ef6f8c' : '#5a6a8c', 'center');
  }
  text(`Score ${game.score}`, 1244, 36, 22, '#f7ead0', 'right', 800, 'Verdana, sans-serif');
  text(`Time ${fmtTime(game.elapsed)}   ·   Scene ${fmtTime(game.levelTime)} / par ${fmtTime(PAR)}`, 1244, 70, 15, '#b9c8e8', 'right', 600, 'Verdana, sans-serif');
  // hint button
  const hb = hintButton();
  rr(hb.x, hb.y, hb.w, hb.h, 10, game.hints > 0 ? '#2a9d8f' : 'rgba(255,255,255,0.12)');
  text(`Hint (H) · ${game.hints}`, hb.x + hb.w / 2, hb.y + hb.h / 2 + 1, 16, '#fff', 'center', 800, 'Verdana, sans-serif');
  if (game.streak >= 2 && game.mode === 'play') {
    text(`Streak ×${game.streak}`, 880, 100, 16, '#ffb35c', 'center', 800, 'Verdana, sans-serif');
  }
  void now;
}
function hintButton() { return { x: 856, y: 24, w: 128, h: 40 }; }

function drawFooter(now) {
  if (game.message && now < game.messageUntil) {
    rr(240, 640, 800, 42, 12, 'rgba(10,16,34,0.78)');
    ctx.strokeStyle = 'rgba(255,209,102,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    text(game.message, 640, 662, 19, '#fdf3dd', 'center', 600, 'Verdana, sans-serif');
  } else {
    text('Click a difference in either picture  ·  H hint  ·  hold M / right mouse for magnifier  ·  arrows + Enter  ·  R restart  ·  sound: S',
      640, 664, 15, 'rgba(200,214,240,0.75)', 'center', 600, 'Verdana, sans-serif');
  }
  text('Four scenes · seven differences each · three hearts', 640, 700, 13, 'rgba(160,178,214,0.6)', 'center', 600, 'Verdana, sans-serif');
}

function drawMagnifier() {
  if (!game.magnifier || game.mode !== 'play') return;
  const { x, y } = game.mouse;
  const panel = PANELS.findIndex((p) => x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H);
  if (panel < 0) return;
  const R = 92, zoom = 2.1;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#0d1526'; ctx.fillRect(x - R, y - R, R * 2, R * 2);
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
  // repaint just this panel, zoomed
  const p = PANELS[panel];
  ctx.save();
  ctx.beginPath(); ctx.roundRect(p.x, p.y, PANEL_W, PANEL_H, 10); ctx.clip();
  ctx.translate(p.x, p.y);
  scene().paint(ctx, scene().diffs.map(() => panel === 1));
  ctx.restore();
  ctx.restore();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#f4c542'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#8a6844'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.72, y + R * 0.72);
  ctx.lineTo(x + R * 1.18, y + R * 1.18);
  ctx.stroke();
}

function drawOverlay(now) {
  if (game.mode === 'play') return;
  ctx.fillStyle = 'rgba(8,12,26,0.52)';
  ctx.fillRect(0, 0, W, H);
  const bw = 620, bh = game.mode === 'title' ? 430 : 330;
  const bx = (W - bw) / 2, by = (H - bh) / 2 - 16;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 12;
  rr(bx, by, bw, bh, 22, 'rgba(20,28,52,0.96)');
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  const cx = W / 2;
  if (game.mode === 'title') {
    text('TWINLIGHT', cx, by + 66, 58, '#f7ead0', 'center', 800);
    text('HARBOR', cx, by + 122, 58, '#ffd166', 'center', 800);
    text('Every picture has a twin — and the twin is lying.', cx, by + 168, 19, '#cfe0f8', 'center', 600, 'Verdana, sans-serif');
    text('Find the 7 differences in each of 4 painted scenes:', cx, by + 206, 16, '#aebfe0', 'center', 600, 'Verdana, sans-serif');
    text('Harbor at Dawn · Night Market · Alpine Cabin · Coral Reef', cx, by + 232, 16, '#f2e4c4', 'center', 700, 'Verdana, sans-serif');
    text('Click either picture. Wrong clicks cost a heart (you have 3).', cx, by + 266, 15, '#aebfe0', 'center', 600, 'Verdana, sans-serif');
    text('Hints pulse a ring · hold M for the magnifier · streaks pay extra.', cx, by + 290, 15, '#aebfe0', 'center', 600, 'Verdana, sans-serif');
    const pulse = 1 + Math.sin(now * 3.4) * 0.03;
    ctx.save(); ctx.translate(cx, by + 352); ctx.scale(pulse, pulse);
    rr(-150, -30, 300, 60, 16, '#c94f4f');
    text('▶  START SPOTTING', 0, 2, 23, '#fff', 'center', 800, 'Verdana, sans-serif');
    ctx.restore();
    text('or press Enter · keys 1–4 jump to a scene', cx, by + 402, 13, '#8fa3cc', 'center', 600, 'Verdana, sans-serif');
  } else if (game.mode === 'clear') {
    text('SCENE SOLVED!', cx, by + 70, 44, '#ffd166', 'center', 800);
    text(`${scene().name} — all 7 differences found in ${fmtTime(game.levelTime)}.`, cx, by + 124, 18, '#e8eefc', 'center', 600, 'Verdana, sans-serif');
    text(`Score ${game.score}   ·   Best streak ×${Math.max(game.bestStreak, 1)}   ·   Hearts left ${game.hearts}`, cx, by + 162, 17, '#b9c8e8', 'center', 700, 'Verdana, sans-serif');
    rr(cx - 160, by + 206, 320, 58, 16, '#2a9d8f');
    text(`NEXT: ${SCENES[game.level + 1].name.toUpperCase()}  ▶`, cx, by + 236, 20, '#fff', 'center', 800, 'Verdana, sans-serif');
    text('click or press Enter', cx, by + 296, 13, '#8fa3cc', 'center', 600, 'Verdana, sans-serif');
  } else if (game.mode === 'win') {
    text('EVERY TWIN UNMASKED!', cx, by + 66, 40, '#ffd166', 'center', 800);
    text(`All four scenes solved — ${game.totalFound} differences, ${game.totalMiss} wrong clicks.`, cx, by + 118, 17, '#e8eefc', 'center', 600, 'Verdana, sans-serif');
    text(`FINAL SCORE  ${game.score}`, cx, by + 164, 34, '#f7ead0', 'center', 800, 'Verdana, sans-serif');
    text(`Total time ${fmtTime(game.elapsed)}   ·   Best streak ×${Math.max(game.bestStreak, 1)}`, cx, by + 204, 16, '#b9c8e8', 'center', 700, 'Verdana, sans-serif');
    rr(cx - 150, by + 238, 300, 54, 16, '#c94f4f');
    text('↻  PLAY AGAIN', cx, by + 266, 21, '#fff', 'center', 800, 'Verdana, sans-serif');
  } else if (game.mode === 'over') {
    text('THE TWIN KEEPS ITS SECRET', cx, by + 70, 36, '#ef6f8c', 'center', 800);
    text(`${remaining()} ${remaining() === 1 ? 'difference' : 'differences'} in ${scene().name} stayed hidden.`, cx, by + 122, 18, '#e8eefc', 'center', 600, 'Verdana, sans-serif');
    text(`Score ${game.score} — the unfound rings are shown in teal.`, cx, by + 156, 16, '#b9c8e8', 'center', 600, 'Verdana, sans-serif');
    // reveal the missed ones behind the panel edges
    rr(cx - 150, by + 196, 300, 56, 16, '#c94f4f');
    text('↻  RETRY SCENE', cx, by + 225, 21, '#fff', 'center', 800, 'Verdana, sans-serif');
    text('click or press R', cx, by + 288, 13, '#8fa3cc', 'center', 600, 'Verdana, sans-serif');
  }
}

function drawReveal() {
  if (game.mode !== 'over') return;
  scene().diffs.forEach((df, i) => {
    if (game.found.has(i)) return;
    for (const p of PANELS) {
      ctx.beginPath(); ctx.arc(p.x + df.x, p.y + df.y, df.r * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(123,211,201,0.95)'; ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
    }
  });
}

let lastT = performance.now() / 1000;
function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - lastT);
  lastT = now;
  if (game.mode === 'play' && !game.frozen) {
    game.elapsed += dt;
    game.levelTime += dt;
  }
  // particles + ripples
  game.particles = game.particles.filter((pt) => (pt.age += dt) < pt.life);
  for (const pt of game.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt;
  }
  game.ripples = game.ripples.filter((r) => (r.age += dt) < 0.55);

  // fit canvas
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  const cw = Math.round(W * scale * dpr), ch = Math.round(H * scale * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  ctx.setTransform(cw / W, 0, 0, ch / H, 0, 0);
  if (now < game.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7);
  }
  // backdrop: deep harbor night with a soft vignette
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#16203c'); bg.addColorStop(0.6, '#101830'); bg.addColorStop(1, '#0b1122');
  ctx.fillStyle = bg; ctx.fillRect(-14, -14, W + 28, H + 28);
  const vg = ctx.createRadialGradient(640, 350, 240, 640, 350, 820);
  vg.addColorStop(0, 'rgba(255,214,150,0.07)'); vg.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(-14, -14, W + 28, H + 28);

  drawHeader(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawReveal();
  // ripples for misses
  for (const r of game.ripples) {
    const f = r.age / 0.55;
    ctx.beginPath(); ctx.arc(r.x, r.y, 8 + f * 34, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(239,111,140,${0.9 * (1 - f)})`; ctx.lineWidth = 3.5; ctx.stroke();
    text('✕', r.x, r.y, 24, `rgba(239,111,140,${1 - f})`, 'center', 800, 'Verdana, sans-serif');
  }
  for (const pt of game.particles) {
    ctx.globalAlpha = 1 - pt.age / pt.life;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fillStyle = pt.col; ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawMagnifier();
  drawFooter(now);
  drawOverlay(now);
  requestAnimationFrame(frame);
}

/* ---------------- input ---------------- */
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2, oy = (rect.height - H * scale) / 2;
  return { x: (e.clientX - rect.left - ox) / scale, y: (e.clientY - rect.top - oy) / scale };
}
canvas.addEventListener('pointermove', (e) => { game.mouse = toGame(e); });
canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toGame(e);
  game.mouse = { x, y };
  if (e.button === 2) { game.magnifier = true; return; }
  if (game.mode === 'title') { sfx.click(); startLevel(0, false); return; }
  if (game.mode === 'clear') { sfx.click(); startLevel(game.level + 1, true); return; }
  if (game.mode === 'win') { sfx.click(); startLevel(0, false); return; }
  if (game.mode === 'over') { sfx.click(); startLevel(game.level, true); return; }
  const hb = hintButton();
  if (x >= hb.x && x <= hb.x + hb.w && y >= hb.y && y <= hb.y + hb.h) { useHint(); return; }
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      game.cursor = { x: x - p.x, y: y - p.y, panel: i, show: false };
      pick(i, x - p.x, y - p.y);
      return;
    }
  }
});
window.addEventListener('pointerup', () => { game.magnifier = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') game.magnifier = true;
  if (k === 's') { say(sfx.toggleMute() ? 'Sound off.' : 'Sound on.'); return; }
  if (k === 'h') { useHint(); return; }
  if (k === 'r' && game.mode !== 'title') { startLevel(game.level, game.mode !== 'win'); return; }
  if (['1', '2', '3', '4'].includes(k) && game.mode === 'title') {
    startLevel(Number(k) - 1, false); return;
  }
  if (k === 'enter' || k === ' ') {
    if (game.mode === 'title') { startLevel(0, false); return; }
    if (game.mode === 'clear') { startLevel(game.level + 1, true); return; }
    if (game.mode === 'win') { startLevel(0, false); return; }
    if (game.mode === 'over') { startLevel(game.level, true); return; }
    if (game.cursor.show) { pick(game.cursor.panel, game.cursor.x, game.cursor.y); return; }
  }
  const step = e.shiftKey ? 42 : 16;
  if (k.startsWith('arrow')) {
    e.preventDefault();
    game.cursor.show = true;
    if (k === 'arrowleft') game.cursor.x -= step;
    if (k === 'arrowright') game.cursor.x += step;
    if (k === 'arrowup') game.cursor.y -= step;
    if (k === 'arrowdown') game.cursor.y += step;
    if (game.cursor.x < 0 && game.cursor.panel === 1) { game.cursor.panel = 0; game.cursor.x += PANEL_W; }
    if (game.cursor.x > PANEL_W && game.cursor.panel === 0) { game.cursor.panel = 1; game.cursor.x -= PANEL_W; }
    game.cursor.x = Math.max(0, Math.min(PANEL_W, game.cursor.x));
    game.cursor.y = Math.max(0, Math.min(PANEL_H, game.cursor.y));
  }
  if (k === 'tab') {
    e.preventDefault();
    game.cursor.show = true;
    game.cursor.panel = 1 - game.cursor.panel;
  }
});
window.addEventListener('keyup', (e) => {
  if (e.key.toLowerCase() === 'm') game.magnifier = false;
});

applyShot(game, startLevel);
requestAnimationFrame(frame);
