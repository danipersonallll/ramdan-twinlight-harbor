// Twinlight Harbor — four hand-painted (in code) scenes.
// Each painter draws the same picture twice; on the right-hand copy the
// scene's seven differences are applied. Coordinates are panel-local:
// every picture is 580 x 500.

export const PANEL_W = 580;
export const PANEL_H = 500;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function rr(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x0, y0, x1, y1, col, w = 2) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function cloud(c, x, y, s, col) {
  ell(c, x, y, 42 * s, 15 * s, col);
  ell(c, x - 28 * s, y + 5 * s, 30 * s, 12 * s, col);
  ell(c, x + 30 * s, y + 5 * s, 32 * s, 12 * s, col);
  ell(c, x + 2 * s, y - 10 * s, 28 * s, 14 * s, col);
}
function stars(c, seed, n, ymax, col = 'rgba(255,244,214,0.85)') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * PANEL_W, y = r() * ymax, s = 0.8 + r() * 1.8;
    circ(c, x, y, s, col);
    if (r() > 0.82) { line(c, x - 5, y, x + 5, y, col, 1); line(c, x, y - 5, x, y + 5, col, 1); }
  }
}
function gull(c, x, y, s, col = '#33415e') {
  c.beginPath();
  c.moveTo(x - 13 * s, y);
  c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y - 1 * s);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function pine(c, x, y, s, dark = '#173d33', light = '#1f5747') {
  rr(c, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 2, '#5a3d28');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s, top = y - (96 - i * 26) * s;
    poly(c, [[x - w / 2, y - 14 * s - i * 24 * s], [x + w / 2, y - 14 * s - i * 24 * s], [x, top]], i % 2 ? light : dark);
  }
}
function lantern(c, x, y, r, col, glow = true) {
  if (glow) {
    const g = c.createRadialGradient(x, y, 2, x, y, r * 3.2);
    g.addColorStop(0, 'rgba(255,190,90,0.5)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    circ(c, x, y, r * 3.2, g);
  }
  ell(c, x, y, r * 0.82, r, col);
  c.strokeStyle = 'rgba(90,40,20,0.45)'; c.lineWidth = 1.4;
  for (const f of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(f) * r + 2, r, 0, 0, Math.PI * 2); c.stroke();
  }
  rr(c, x - r * 0.42, y - r - 4, r * 0.84, 6, 2, '#7a4a22');
  rr(c, x - r * 0.42, y + r - 2, r * 0.84, 6, 2, '#7a4a22');
  line(c, x, y + r + 4, x, y + r + 16, '#c94f4f', 2.5);
}
function cat(c, x, y, s, body = '#2b2b38', eye = '#ffd166') {
  ell(c, x, y, 20 * s, 13 * s, body);                       // body
  circ(c, x + 16 * s, y - 12 * s, 11 * s, body);            // head
  poly(c, [[x + 8 * s, y - 20 * s], [x + 11 * s, y - 30 * s], [x + 16 * s, y - 21 * s]], body);
  poly(c, [[x + 18 * s, y - 21 * s], [x + 24 * s, y - 30 * s], [x + 26 * s, y - 19 * s]], body);
  c.beginPath();                                            // tail curl
  c.moveTo(x - 18 * s, y + 2 * s);
  c.quadraticCurveTo(x - 34 * s, y - 4 * s, x - 30 * s, y - 20 * s);
  c.strokeStyle = body; c.lineWidth = 6 * s; c.lineCap = 'round'; c.stroke();
  circ(c, x + 13 * s, y - 13 * s, 1.9 * s, eye);
  circ(c, x + 20 * s, y - 13 * s, 1.9 * s, eye);
  line(c, x + 24 * s, y - 8 * s, x + 32 * s, y - 10 * s, 'rgba(255,255,255,0.55)', 1);
  line(c, x + 24 * s, y - 6 * s, x + 32 * s, y - 4 * s, 'rgba(255,255,255,0.55)', 1);
}
function clockFace(c, x, y, r, hourAngle, minAngle) {
  circ(c, x, y, r, '#fdf6e3');
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, x + Math.sin(a) * (r - 7), y - Math.cos(a) * (r - 7),
      x + Math.sin(a) * (r - 3), y - Math.cos(a) * (r - 3), '#6b4a2a', 2);
  }
  line(c, x, y, x + Math.sin(hourAngle) * r * 0.5, y - Math.cos(hourAngle) * r * 0.5, '#333', 4);
  line(c, x, y, x + Math.sin(minAngle) * r * 0.74, y - Math.cos(minAngle) * r * 0.74, '#333', 3);
  circ(c, x, y, 3.5, '#c94f4f');
}

/* ---------------- Scene 1: Harbor at Dawn ---------------- */
function paintHarbor(c, d) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#2b3a67'], [0.42, '#7a5a8c'], [0.62, '#e8907c'], [0.72, '#f7c08a']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  stars(c, 11, 46, 150);
  // sun low on the horizon, with a halo
  const sg = c.createRadialGradient(150, 318, 6, 150, 318, 130);
  sg.addColorStop(0, 'rgba(255,214,140,0.85)'); sg.addColorStop(1, 'rgba(255,214,140,0)');
  circ(c, 150, 318, 130, sg);
  circ(c, 150, 318, 34, '#ffd98c');
  circ(c, 150, 318, 27, '#ffe9b0');
  cloud(c, 90, 92, 1.05, 'rgba(240,200,205,0.75)');
  cloud(c, 330, 64, 0.8, 'rgba(226,190,215,0.65)');
  cloud(c, 492, 118, 0.95, 'rgba(248,205,190,0.7)');
  cloud(c, 238, 150, 0.6, 'rgba(230,190,210,0.5)');
  // distant headland + tiny houses
  poly(c, [[0, 330], [120, 292], [250, 318], [330, 330], [330, 356], [0, 356]], '#3d466e');
  const hr = rng(23);
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 34 + hr() * 8, y = 318 - hr() * 12;
    rr(c, x, y, 18, 15, 1, '#4a5480');
    poly(c, [[x - 2, y], [x + 20, y], [x + 9, y - 9]], '#333c60');
    rr(c, x + 6, y + 5, 5, 6, 1, i % 3 ? '#ffd98c' : '#8fa3cc');
  }
  // sea
  c.fillStyle = grad(c, 0, 348, 0, 500, [[0, '#e89a7d'], [0.18, '#7d6a9b'], [1, '#2e3d66']]);
  c.fillRect(0, 348, PANEL_W, 152);
  const wr = rng(37);
  for (let i = 0; i < 90; i++) {
    const y = 356 + wr() * 136, x = wr() * PANEL_W, w = 8 + wr() * 30;
    const nearSun = Math.abs(x - 150) < 70;
    line(c, x, y, x + w, y, nearSun ? 'rgba(255,220,150,0.75)' : 'rgba(190,205,240,0.4)', 2);
  }
  // lighthouse on its rock (right)
  poly(c, [[452, 500], [470, 404], [548, 404], [574, 500]], '#39415f');
  poly(c, [[470, 404], [548, 404], [556, 440], [464, 440]], '#454f73');
  const lx = 509;
  for (let i = 0; i < 5; i++) {
    const y0 = 404 - i * 38, w0 = 30 - i * 2.4, w1 = 30 - (i + 1) * 2.4;
    poly(c, [[lx - w0, y0], [lx + w0, y0], [lx + w1, y0 - 38], [lx - w1, y0 - 38]],
      i % 2 ? '#f2ead8' : '#c94f4f');
  }
  rr(c, lx - 24, 196, 48, 10, 3, '#33415e');
  rr(c, lx - 15, 166, 30, 32, 3, '#33415e');
  if (!d[1]) { // lamp lit (difference 2: dark on the right)
    const lg = c.createRadialGradient(lx, 182, 2, lx, 182, 66);
    lg.addColorStop(0, 'rgba(255,226,150,0.95)'); lg.addColorStop(1, 'rgba(255,226,150,0)');
    circ(c, lx, 182, 66, lg);
    poly(c, [[lx - 14, 182], [lx - 150, 150], [lx - 150, 216]], 'rgba(255,226,150,0.20)');
  }
  rr(c, lx - 9, 172, 18, 20, 2, d[1] ? '#5a6a8c' : '#ffe9a8');
  poly(c, [[lx - 19, 166], [lx + 19, 166], [lx, 142]], '#c94f4f');
  rr(c, lx - 6, 368, 12, 24, 5, '#33415e');
  // sailboat (centre-left)
  const bx = 268, by = 402;
  ell(c, bx, by + 34, 74, 9, 'rgba(20,26,48,0.35)');
  line(c, bx, by - 118, bx, by + 6, '#5a3d28', 5);
  poly(c, [[bx + 4, by - 114], [bx + 4, by - 8], [bx + 62, by - 8]], '#fdf3dd');
  poly(c, [[bx - 4, by - 100], [bx - 4, by - 8], [bx - 50, by - 8]], d[0] ? '#2a9d8f' : '#e4572e');
  poly(c, [[bx - 4, by - 100], [bx - 4, by - 8], [bx - 50, by - 8]], 'rgba(0,0,0,0.08)');
  // pennant flag (difference 4)
  poly(c, [[bx, by - 118], [bx + (d[3] ? 26 : 30), by - 111], [bx, by - 104]], d[3] ? '#f4c542' : '#7b5ea7');
  poly(c, [[bx - 66, by], [bx + 70, by], [bx + 48, by + 26], [bx - 44, by + 26]], '#7a4a2e');
  poly(c, [[bx - 66, by], [bx + 70, by], [bx + 62, by + 9], [bx - 58, by + 9]], '#96603a');
  circ(c, bx - 24, by + 14, 5, '#f7e8c8'); circ(c, bx + 2, by + 14, 5, '#f7e8c8'); circ(c, bx + 28, by + 14, 5, '#f7e8c8');
  // small rowing boat
  const rx = 96, ry = 446;
  poly(c, [[rx - 44, ry], [rx + 46, ry], [rx + 30, ry + 17], [rx - 30, ry + 17]], '#3f6d8e');
  line(c, rx - 6, ry - 2, rx - 34, ry - 20, '#8a6844', 4);
  ell(c, rx - 38, ry - 22, 9, 4, '#8a6844', -0.6);
  circ(c, rx + 12, ry - 12, 8, '#e8b08a');
  poly(c, [[rx + 2, ry - 18], [rx + 22, ry - 18], [rx + 12, ry - 27]], '#f4c542');
  // dock foreground
  poly(c, [[0, 500], [0, 462], [300, 462], [356, 500]], '#4a3428');
  for (let i = 0; i < 7; i++) line(c, 8 + i * 46, 464, 30 + i * 48, 498, 'rgba(0,0,0,0.3)', 3);
  line(c, 0, 462, 300, 462, '#6b4a30', 5);
  for (const px of [36, 150, 264]) rr(c, px, 448, 10, 40, 3, '#5a3d28');
  // crates, barrel (difference 6), rope coil, lantern post
  rr(c, 52, 424, 38, 38, 3, '#96603a'); rr(c, 58, 430, 26, 26, 2, '#a9713f');
  line(c, 52, 424, 90, 462, '#7a4a2e', 3); line(c, 90, 424, 52, 462, '#7a4a2e', 3);
  rr(c, 66, 392, 32, 32, 3, '#a9713f'); line(c, 66, 392, 98, 424, '#7a4a2e', 3);
  if (!d[5]) {
    ell(c, 128, 462, 17, 5, '#5a3d28');
    rr(c, 111, 424, 34, 38, 8, '#7a5230');
    line(c, 111, 436, 145, 436, '#4a3428', 4); line(c, 111, 450, 145, 450, '#4a3428', 4);
    ell(c, 128, 424, 17, 5, '#96603a');
  }
  c.beginPath(); c.arc(196, 452, 15, 0, Math.PI * 2);
  c.strokeStyle = '#c9a86a'; c.lineWidth = 5; c.stroke();
  c.beginPath(); c.arc(196, 452, 8, 0, Math.PI * 2); c.stroke();
  line(c, 238, 462, 238, 396, '#33415e', 6);
  line(c, 238, 396, 262, 396, '#33415e', 5);
  lantern(c, 262, 414, 13, '#ffb35c');
  // fish-market sign with clock (difference 7: time changes)
  rr(c, 322, 428, 66, 40, 4, '#fdf3dd');
  c.strokeStyle = '#7a4a2e'; c.lineWidth = 3; c.strokeRect(322, 428, 66, 40);
  ell(c, 344, 448, 13, 7, '#3f8ea6');
  poly(c, [[356, 448], [366, 440], [366, 456]], '#3f8ea6');
  circ(c, 338, 446, 2, '#123');
  clockFace(c, 376, 448, 15, d[6] ? 2.6 : 1.05, d[6] ? 4.4 : 0.4);
  // gulls (difference 3: one gull gone)
  gull(c, 120, 180, 1); gull(c, 176, 142, 0.8); gull(c, 396, 96, 0.9); gull(c, 442, 150, 0.7);
  if (!d[2]) gull(c, 300, 206, 1.1);
  // harbor cat on a post (difference 5 lives on the houses instead: see below)
  cat(c, 36, 438, 0.85, '#23232e');
  // lit window row on the headland houses is drawn above; difference 5:
  // an extra bright window appears on the right copy
  if (d[4]) { rr(c, 210, 306, 10, 12, 2, '#ffe9a8'); circ(c, 215, 312, 16, 'rgba(255,233,168,0.25)'); }
}

/* ---------------- Scene 2: Night Market ---------------- */
function paintMarket(c, d) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#191d3d'], [0.55, '#33254e'], [1, '#4a2c50']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  stars(c, 41, 70, 190);
  circ(c, 516, 62, 26, '#f7ead0'); circ(c, 504, 54, 23, '#1d2145');
  // rooftops silhouette
  poly(c, [[0, 210], [70, 168], [150, 210], [230, 176], [320, 212], [410, 172], [500, 210], [580, 182], [580, 260], [0, 260]], '#241a3e');
  const rrng = rng(53);
  for (let i = 0; i < 16; i++) {
    const x = 14 + rrng() * 540, y = 196 + rrng() * 44;
    rr(c, x, y, 9, 12, 1, rrng() > 0.35 ? '#ffca7a' : '#4a4470');
  }
  // string lights (difference 6: one bulb missing)
  for (const [y0, sag] of [[86, 34], [132, 40]]) {
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(290, y0 + sag * 2, 586, y0 - 8);
    c.strokeStyle = 'rgba(20,16,40,0.8)'; c.lineWidth = 2.5; c.stroke();
    const cols = ['#ffd166', '#ef6f6c', '#7bd3c9', '#f4a259', '#c3a6e8'];
    for (let i = 0; i < 13; i++) {
      const t = i / 12;
      const x = -6 + t * 592;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 8);
      if (d[5] && y0 === 86 && i === 8) continue;
      circ(c, x, y + 8, 9, 'rgba(255,200,110,0.25)');
      circ(c, x, y + 8, 4.6, cols[i % cols.length]);
      line(c, x, y, x, y + 4, '#191d3d', 2);
    }
  }
  // ground
  c.fillStyle = grad(c, 0, 414, 0, 500, [[0, '#5c3a4e'], [1, '#3c2740']]);
  c.fillRect(0, 414, PANEL_W, 86);
  const gr = rng(61);
  for (let i = 0; i < 40; i++) ell(c, gr() * 580, 424 + gr() * 68, 14 + gr() * 18, 4.5, 'rgba(255,210,170,0.10)');
  // left stall: fruit
  const stall = (x, awnA, awnB) => {
    rr(c, x, 300, 8, 128, 3, '#5a3d28'); rr(c, x + 158, 300, 8, 128, 3, '#5a3d28');
    rr(c, x - 8, 380, 182, 16, 3, '#7a5230');
    rr(c, x - 2, 396, 170, 34, 3, '#5f4030');
    for (let i = 0; i < 6; i++) {
      poly(c, [[x - 16 + i * 33, 300], [x + 17 + i * 33, 300], [x + 8 + i * 33, 258], [x - 6 + i * 33, 258]],
        i % 2 ? awnA : awnB);
    }
    for (let i = 0; i < 6; i++) ell(c, x + 1 + i * 33, 302, 16, 7, i % 2 ? awnA : awnB);
  };
  stall(28, '#c94f4f', '#fdf3dd');
  // fruit crates (difference 5: oranges become green apples)
  const fruitCols = d[4] ? ['#8fce4e', '#a8dd6a', '#79bd3e'] : ['#f28c28', '#ffa940', '#e87a1e'];
  for (let crate = 0; crate < 3; crate++) {
    const cx = 44 + crate * 56;
    rr(c, cx, 356, 50, 26, 3, '#96603a');
    for (let i = 0; i < 6; i++) {
      const fx = cx + 9 + (i % 3) * 16, fy = 350 - Math.floor(i / 3) * 13;
      circ(c, fx, fy, 8.5, crate === 1 ? '#c94f6d' : fruitCols[i % 3]);
      ell(c, fx + 3, fy - 8, 4, 2.4, '#4e9a51', -0.5);
    }
  }
  // vendor behind fruit stall
  circ(c, 112, 330, 15, '#e8b08a');
  poly(c, [[92, 322], [132, 322], [112, 300]], '#f4c542');
  rr(c, 96, 344, 32, 38, 8, '#2a9d8f');
  // right stall: lanterns + cloth (difference 2: awning colours swap)
  stall(388, d[1] ? '#2a9d8f' : '#7b5ea7', d[1] ? '#fdf3dd' : '#e8d8f8');
  for (let i = 0; i < 4; i++) {
    const cols = ['#ef6f6c', '#ffd166', '#7bd3c9', '#f4a259'];
    line(c, 414 + i * 42, 304, 414 + i * 42, 318, '#2b2b38', 2);
    lantern(c, 414 + i * 42, 338, 15, cols[i]);
  }
  for (let i = 0; i < 3; i++) rr(c, 408 + i * 52, 362, 40, 20, 4, ['#c94f6d', '#3f8ea6', '#f4c542'][i]);
  circ(c, 478, 330, 15, '#c98a5e');
  ell(c, 478, 316, 17, 8, '#33254e');
  rr(c, 462, 344, 32, 38, 8, '#c94f4f');
  // centre: big hanging lantern (difference 1: colour), sign (difference 4), clock tower hint
  line(c, 290, 120, 290, 168, '#191d3d', 3);
  lantern(c, 290, 206, 34, d[0] ? '#2a9d8f' : '#ef6f6c');
  rr(c, 238, 262, 104, 44, 6, '#fdf3dd');
  c.strokeStyle = '#7a4a2e'; c.lineWidth = 3; c.strokeRect(238, 262, 104, 44);
  if (d[3]) { // star instead of moon on the sign
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? 8 : 17;
      const px = 290 + Math.cos(a) * rad, py = 284 + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = '#f4c542'; c.fill();
  } else {
    circ(c, 290, 284, 16, '#f4c542'); circ(c, 282, 278, 14, '#fdf3dd');
  }
  line(c, 252, 262, 252, 246, '#5a3d28', 4); line(c, 328, 262, 328, 246, '#5a3d28', 4);
  // noodle cart centre-bottom with steam
  rr(c, 232, 392, 116, 40, 5, '#7a5230');
  circ(c, 254, 440, 13, '#33254e'); circ(c, 326, 440, 13, '#33254e');
  circ(c, 254, 440, 5, '#c9a86a'); circ(c, 326, 440, 5, '#c9a86a');
  ell(c, 290, 390, 34, 10, '#fdf3dd'); ell(c, 290, 386, 28, 8, '#f4a259');
  for (const sx of [272, 290, 308]) {
    c.beginPath(); c.moveTo(sx, 372);
    c.bezierCurveTo(sx - 8, 356, sx + 8, 346, sx, 330);
    c.strokeStyle = 'rgba(255,244,230,0.65)'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
  }
  lantern(c, 232, 366, 11, '#ffd166'); lantern(c, 348, 366, 11, '#ffd166');
  // cat under the fruit stall (difference 3)
  if (!d[2]) cat(c, 150, 452, 0.95, '#1e1e2c');
  // umbrella + crates right foreground (difference 7: umbrella pattern)
  line(c, 512, 500, 492, 420, '#5a3d28', 5);
  for (let i = 0; i < 5; i++) {
    const a0 = Math.PI + (i / 5) * Math.PI, a1 = Math.PI + ((i + 1) / 5) * Math.PI;
    c.beginPath(); c.moveTo(492, 420);
    c.arc(492, 420, 58, a0, a1); c.closePath();
    c.fillStyle = d[6] ? (i % 2 ? '#f4c542' : '#3f8ea6') : (i % 2 ? '#fdf3dd' : '#c94f6d');
    c.fill();
  }
  rr(c, 420, 452, 44, 34, 3, '#96603a'); rr(c, 432, 424, 36, 28, 3, '#a9713f');
  // shoppers silhouettes
  for (const [x, col, h] of [[206, '#3f8ea6', 62], [372, '#c94f6d', 56]]) {
    circ(c, x, 500 - h - 12, 11, '#e8b08a');
    rr(c, x - 13, 500 - h, 26, h, 10, col);
  }
}

/* ---------------- Scene 3: Alpine Cabin ---------------- */
function paintCabin(c, d) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#1d2b52'], [0.5, '#3a4a7d'], [0.75, '#8fa8cc']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  stars(c, 71, 80, 220);
  // moon (difference 5: full becomes crescent)
  const mg = c.createRadialGradient(84, 76, 4, 84, 76, 80);
  mg.addColorStop(0, 'rgba(247,234,208,0.5)'); mg.addColorStop(1, 'rgba(247,234,208,0)');
  circ(c, 84, 76, 80, mg);
  circ(c, 84, 76, 27, '#f7ead0');
  circ(c, 74, 68, 5, '#e6d3ae'); circ(c, 94, 86, 4, '#e6d3ae'); circ(c, 88, 62, 3, '#e6d3ae');
  if (d[4]) circ(c, 98, 66, 24, '#26355e');
  // mountains
  poly(c, [[-10, 330], [110, 150], [210, 330]], '#46598c');
  poly(c, [[110, 150], [138, 196], [118, 210], [100, 192], [84, 204]], '#eef4fc');
  poly(c, [[150, 340], [300, 120], [450, 340]], '#3a4c7d');
  poly(c, [[300, 120], [338, 178], [314, 196], [292, 176], [268, 190]], '#f4f8fe');
  poly(c, [[390, 340], [500, 190], [600, 340]], '#46598c');
  poly(c, [[500, 190], [524, 228], [504, 240], [488, 224], [474, 234]], '#eef4fc');
  // snow field
  c.fillStyle = grad(c, 0, 330, 0, 500, [[0, '#dfeaf8'], [1, '#b9cfe9']]);
  c.beginPath(); c.moveTo(0, 352);
  c.quadraticCurveTo(150, 326, 300, 348);
  c.quadraticCurveTo(450, 368, 580, 344);
  c.lineTo(580, 500); c.lineTo(0, 500); c.closePath(); c.fill();
  const sr = rng(83);
  for (let i = 0; i < 60; i++) circ(c, sr() * 580, 360 + sr() * 132, 1.6, 'rgba(255,255,255,0.9)');
  // pines, one decorated (difference 4: ornaments appear)
  pine(c, 46, 430, 1.25); pine(c, 104, 452, 0.95); pine(c, 536, 436, 1.2); pine(c, 486, 462, 0.9);
  pine(c, 150, 486, 0.8);
  if (d[3]) {
    const cols = ['#ef6f6c', '#ffd166', '#7bd3c9', '#f4a259'];
    const orng = rng(97);
    for (let i = 0; i < 14; i++) {
      const y = 350 + orng() * 66, spread = (y - 330) * 0.32;
      circ(c, 46 + (orng() * 2 - 1) * spread, y, 4, cols[i % 4]);
    }
    circ(c, 46, 322, 6, '#ffd166');
  }
  // cabin
  const cx = 290;
  rr(c, cx - 118, 330, 236, 118, 4, '#6e4a2f');
  for (let i = 0; i < 5; i++) line(c, cx - 118, 354 + i * 24, cx + 118, 354 + i * 24, 'rgba(0,0,0,0.22)', 3);
  poly(c, [[cx - 140, 336], [cx + 140, 336], [cx + 84, 262], [cx - 84, 262]], '#4a3428');
  poly(c, [[cx - 140, 336], [cx + 140, 336], [cx + 122, 318], [cx - 122, 318]], '#eef4fc');
  poly(c, [[cx - 84, 262], [cx + 84, 262], [cx + 70, 248], [cx - 70, 248]], '#eef4fc');
  // icicles (difference 7: fewer)
  const ic = d[6] ? [0.18, 0.5, 0.82] : [0.08, 0.24, 0.4, 0.56, 0.72, 0.9];
  for (const f of ic) {
    const x = cx - 132 + f * 264;
    poly(c, [[x - 4, 336], [x + 4, 336], [x, 336 + 16 + (f * 37 % 12)]], 'rgba(210,235,255,0.9)');
  }
  // chimney + smoke (difference 1: extra puff)
  rr(c, cx + 58, 216, 30, 52, 3, '#7d7d8c');
  rr(c, cx + 54, 210, 38, 12, 3, '#eef4fc');
  const puffs = d[0] ? 5 : 3;
  for (let i = 0; i < puffs; i++) {
    cloud(c, cx + 78 + i * 17, 196 - i * 22, 0.42 + i * 0.13, 'rgba(240,246,255,0.82)');
  }
  // windows (difference 2: curtain colour) + door + wreath (difference 6 in door area below)
  for (const wx of [cx - 88, cx + 52]) {
    rr(c, wx, 356, 44, 44, 4, '#ffe2a0');
    const lg = c.createRadialGradient(wx + 22, 378, 2, wx + 22, 378, 52);
    lg.addColorStop(0, 'rgba(255,205,110,0.55)'); lg.addColorStop(1, 'rgba(255,205,110,0)');
    circ(c, wx + 22, 378, 52, lg);
    rr(c, wx, 356, 44, 44, 4, null);
    c.strokeStyle = '#4a3428'; c.lineWidth = 4; c.strokeRect(wx, 356, 44, 44);
    line(c, wx + 22, 356, wx + 22, 400, '#4a3428', 3);
    line(c, wx, 378, wx + 44, 378, '#4a3428', 3);
    poly(c, [[wx, 356], [wx + 15, 356], [wx, 382]], d[1] ? '#2a9d8f' : '#c94f4f');
    poly(c, [[wx + 44, 356], [wx + 29, 356], [wx + 44, 382]], d[1] ? '#2a9d8f' : '#c94f4f');
    rr(c, wx - 4, 400, 52, 7, 3, '#eef4fc');
  }
  rr(c, cx - 24, 360, 48, 88, 5, '#54382a');
  rr(c, cx - 24, 360, 48, 10, 4, '#eef4fc');
  circ(c, cx + 14, 408, 4, '#f4c542');
  if (!d[5]) { // wreath (difference 6: gone)
    c.beginPath(); c.arc(cx, 388, 14, 0, Math.PI * 2);
    c.strokeStyle = '#2e6b4f'; c.lineWidth = 8; c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(c, cx + Math.cos(a) * 14, 388 + Math.sin(a) * 14, 3, '#ef6f6c');
    }
    poly(c, [[cx - 7, 402], [cx, 396], [cx + 7, 402], [cx, 408]], '#c94f4f');
  }
  // wood pile + lantern by the door
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 4 - r2; i++) {
    circ(c, cx - 138 + i * 17 + r2 * 8, 440 - r2 * 15, 8, '#96603a');
    circ(c, cx - 138 + i * 17 + r2 * 8, 440 - r2 * 15, 4.5, '#c9a86a');
  }
  lantern(c, cx + 128, 396, 12, '#ffb35c');
  line(c, cx + 128, 448, cx + 128, 382, '#33415e', 5);
  // snowman (difference 3: scarf colour)
  const sx = 452, sy = 452;
  ell(c, sx, sy + 26, 34, 10, 'rgba(120,150,200,0.4)');
  circ(c, sx, sy, 27, '#f6faff'); circ(c, sx, sy - 38, 19, '#f6faff');
  circ(c, sx - 6, sy - 44, 2.6, '#223'); circ(c, sx + 6, sy - 44, 2.6, '#223');
  poly(c, [[sx, sy - 40], [sx + 22, sy - 36], [sx, sy - 33]], '#f28c28');
  for (let i = 0; i < 3; i++) circ(c, sx, sy - 8 + i * 13, 3, '#33415e');
  rr(c, sx - 17, sy - 24, 34, 10, 5, d[2] ? '#7b5ea7' : '#c94f4f');
  rr(c, sx + 8, sy - 16, 10, 24, 4, d[2] ? '#7b5ea7' : '#c94f4f');
  line(c, sx - 24, sy - 6, sx - 48, sy - 26, '#6e4a2f', 4);
  line(c, sx + 24, sy - 6, sx + 46, sy - 30, '#6e4a2f', 4);
  // sled + footprints
  line(c, 196, 478, 262, 478, '#8a6844', 5);
  line(c, 204, 478, 214, 462, '#8a6844', 4); line(c, 248, 478, 240, 462, '#8a6844', 4);
  rr(c, 202, 454, 52, 9, 4, '#c94f4f');
  const fr = rng(103);
  for (let i = 0; i < 7; i++) ell(c, 300 + i * 16, 470 + (i % 2) * 9 + fr() * 3, 6, 3.4, 'rgba(140,170,215,0.65)', 0.4);
}

/* ---------------- Scene 4: Coral Reef ---------------- */
function fish(c, x, y, s, body, stripe, flip = 1) {
  c.save(); c.translate(x, y); c.scale(flip * s, s);
  ell(c, 0, 0, 24, 13, body);
  poly(c, [[-20, 0], [-38, -14], [-38, 14]], body);
  ell(c, 6, 0, 6, 12.5, stripe);
  ell(c, -10, 0, 4, 11, stripe);
  poly(c, [[-2, -11], [8, -20], [14, -10]], body);
  circ(c, 15, -3, 3, '#123');
  circ(c, 16, -4, 1.1, '#fff');
  c.restore();
}
function coralBranch(c, x, y, s, col) {
  c.strokeStyle = col; c.lineCap = 'round';
  const branch = (bx, by, ang, len, w, depth) => {
    const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
    c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey); c.lineWidth = w; c.stroke();
    circ(c, ex, ey, w * 0.62, col);
    if (depth <= 0) return;
    branch(ex, ey, ang - 0.55, len * 0.72, w * 0.72, depth - 1);
    branch(ex, ey, ang + 0.5, len * 0.72, w * 0.72, depth - 1);
  };
  branch(x, y, -Math.PI / 2, 34 * s, 9 * s, 3);
}
function paintReef(c, d) {
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#3fa7c4'], [0.45, '#1e7fa8'], [1, '#0d4a73']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  // god rays
  for (let i = 0; i < 5; i++) {
    poly(c, [[60 + i * 115, 0], [110 + i * 115, 0], [170 + i * 115, 420], [60 + i * 115, 420]],
      'rgba(190,240,255,0.10)');
  }
  // distant reef silhouettes + tiny fish school
  poly(c, [[0, 400], [90, 330], [190, 392], [300, 340], [430, 396], [580, 350], [580, 500], [0, 500]], 'rgba(10,70,110,0.55)');
  const sr = rng(113);
  for (let i = 0; i < 22; i++) {
    const x = 40 + sr() * 500, y = 60 + sr() * 130;
    ell(c, x, y, 7, 3, 'rgba(200,240,255,0.55)');
    poly(c, [[x - 6, y], [x - 12, y - 4], [x - 12, y + 4]], 'rgba(200,240,255,0.55)');
  }
  // sand
  c.fillStyle = grad(c, 0, 428, 0, 500, [[0, '#ecd9a8'], [1, '#d9bc7e']]);
  c.beginPath(); c.moveTo(0, 448);
  c.quadraticCurveTo(160, 424, 320, 444);
  c.quadraticCurveTo(470, 460, 580, 440);
  c.lineTo(580, 500); c.lineTo(0, 500); c.closePath(); c.fill();
  const dr = rng(127);
  for (let i = 0; i < 46; i++) circ(c, dr() * 580, 448 + dr() * 46, 1.8, 'rgba(160,125,70,0.5)');
  // seaweed
  for (const [x, h, col] of [[36, 150, '#2e8b6e'], [62, 110, '#37a37e'], [528, 140, '#2e8b6e'], [552, 100, '#37a37e'], [300, 84, '#2e8b6e']]) {
    c.beginPath(); c.moveTo(x, 470);
    c.bezierCurveTo(x - 16, 470 - h * 0.4, x + 16, 470 - h * 0.7, x - 4, 470 - h);
    c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.stroke();
  }
  // corals (difference 7: one branch cluster missing)
  coralBranch(c, 108, 468, 1.15, '#ef6f8c');
  coralBranch(c, 470, 470, 1.0, '#f4a259');
  if (!d[6]) coralBranch(c, 196, 474, 0.8, '#c3a6e8');
  for (const [x, y, r, col] of [[150, 462, 20, '#f28c28'], [428, 466, 16, '#ef6f6c'], [512, 452, 13, '#ffd166']]) {
    circ(c, x, y, r, col);
    const cr = rng(x);
    for (let i = 0; i < 9; i++) circ(c, x + (cr() * 2 - 1) * r * 0.7, y + (cr() * 2 - 1) * r * 0.7, 3.2, 'rgba(255,255,255,0.35)');
  }
  // anemone
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI - Math.PI;
    line(c, 356, 468, 356 + Math.cos(a) * 26, 468 + Math.sin(a) * 30, '#7bd3c9', 5);
    circ(c, 356 + Math.cos(a) * 26, 468 + Math.sin(a) * 30, 4, '#a8ece2');
  }
  // turtle (difference 1: shell spot pattern)
  const tx = 408, ty = 150;
  ell(c, tx - 52, ty + 22, 26, 11, '#4e9a71', 0.7);
  ell(c, tx + 46, ty + 26, 26, 11, '#4e9a71', -0.6);
  ell(c, tx + 52, ty - 20, 22, 10, '#57ab7e', 0.6);
  circ(c, tx + 76, ty - 8, 15, '#6fbf8f');
  circ(c, tx + 81, ty - 12, 3, '#123');
  ell(c, tx, ty, 62, 42, '#2e7d5b');
  ell(c, tx, ty - 4, 52, 34, '#3d9970');
  const spots = [[-30, -14], [0, -20], [30, -12], [-16, 6], [16, 8], [0, -2]];
  for (const [ox, oy] of spots) {
    if (d[0] && ox === 0 && oy === -2) continue;
    poly(c, [[tx + ox - 11, ty + oy], [tx + ox, ty + oy - 10], [tx + ox + 11, ty + oy],
      [tx + ox + 6, ty + oy + 10], [tx + ox - 6, ty + oy + 10]], '#2e7d5b');
  }
  if (d[0]) circ(c, tx, ty - 2, 9, '#ffd166');
  // clownfish pair (difference 2: stripes turn blue)
  fish(c, 150, 150, 1.15, '#f28c28', d[1] ? '#3f8ea6' : '#ffffff');
  fish(c, 210, 196, 0.85, '#f28c28', '#ffffff');
  fish(c, 96, 230, 0.9, '#ffd166', '#c94f6d', -1);
  fish(c, 500, 286, 0.95, '#7bd3c9', '#ffffff', -1);
  // seahorse (difference 6: gone)
  if (!d[5]) {
    const hx = 262, hy = 300;
    c.beginPath();
    c.moveTo(hx, hy - 44);
    c.bezierCurveTo(hx + 26, hy - 30, hx + 22, hy + 6, hx + 4, hy + 22);
    c.bezierCurveTo(hx - 14, hy + 38, hx + 16, hy + 52, hx + 8, hy + 34);
    c.strokeStyle = '#f4c542'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
    ell(c, hx + 12, hy - 48, 15, 10, '#f4c542');
    line(c, hx + 24, hy - 46, hx + 40, hy - 42, '#f4c542', 6);
    circ(c, hx + 14, hy - 52, 3, '#123');
    poly(c, [[hx - 2, hy - 58], [hx + 6, hy - 72], [hx + 12, hy - 56]], '#f28c28');
    ell(c, hx - 12, hy - 16, 12, 6, 'rgba(244,162,89,0.8)', -0.7);
  }
  // treasure chest (difference 5: lid open with gold)
  const chx = 120, chy = 448;
  rr(c, chx - 44, chy - 26, 88, 40, 5, '#7a5230');
  line(c, chx - 44, chy - 12, chx + 44, chy - 12, 'rgba(0,0,0,0.3)', 3);
  rr(c, chx - 8, chy - 22, 16, 20, 3, '#f4c542');
  circ(c, chx, chy - 12, 4, '#7a5230');
  if (d[4]) {
    c.save(); c.translate(chx - 44, chy - 26); c.rotate(-0.85);
    rr(c, 0, -22, 88, 22, 9, '#96603a'); c.restore();
    for (let i = 0; i < 9; i++) circ(c, chx - 32 + i * 8, chy - 30 - (i % 3) * 5, 6, '#ffd166');
    circ(c, chx + 6, chy - 42, 5, '#ef6f8c'); circ(c, chx - 18, chy - 40, 4, '#7bd3c9');
  } else {
    c.beginPath(); c.arc(chx, chy - 26, 44, Math.PI, 0); c.closePath();
    c.fillStyle = '#96603a'; c.fill();
    line(c, chx - 44, chy - 26, chx + 44, chy - 26, '#5a3d28', 4);
  }
  // starfish (difference 3: colour) + shells + pearl clam (difference 4 area: bubbles)
  const star = (x, y, r, col) => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.48 : r;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = col; c.fill();
    circ(c, x, y, 3.4, 'rgba(255,255,255,0.6)');
  };
  star(262, 462, 24, d[2] ? '#7b5ea7' : '#f28c28');
  star(540, 478, 15, '#ef6f8c');
  ell(c, 330, 476, 17, 10, '#f6d8e0'); ell(c, 352, 482, 12, 7, '#f2c4ce');
  // clam with pearl
  ell(c, 452, 470, 26, 13, '#8a7bb8');
  c.save(); c.translate(452, 466); c.rotate(-0.5); ell(c, 0, -6, 26, 12, '#a594cc'); c.restore();
  circ(c, 452, 462, 8, '#fdf6ff'); circ(c, 449, 459, 2.6, '#fff');
  // bubble column (difference 4: fewer bubbles)
  const nb = d[3] ? 3 : 7;
  for (let i = 0; i < nb; i++) {
    const bx2 = 84 + Math.sin(i * 1.7) * 12, by2 = 360 - i * 34;
    c.beginPath(); c.arc(bx2, by2, 5 + (i % 3) * 2.4, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(220,245,255,0.85)'; c.lineWidth = 2; c.stroke();
    circ(c, bx2 - 2, by2 - 2, 1.6, 'rgba(255,255,255,0.9)');
  }
  // jellyfish
  for (const [jx, jy, col] of [[512, 96, 'rgba(239,111,140,0.85)'], [60, 84, 'rgba(195,166,232,0.8)']]) {
    c.beginPath(); c.arc(jx, jy, 22, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(jx + i * 8, jy);
      c.bezierCurveTo(jx + i * 8 - 6, jy + 18, jx + i * 8 + 6, jy + 30, jx + i * 8, jy + 46);
      c.strokeStyle = col; c.lineWidth = 3.4; c.stroke();
    }
    circ(c, jx - 6, jy - 10, 3, 'rgba(255,255,255,0.7)');
  }
}

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor at Dawn', paint: paintHarbor,
    diffs: [
      { x: 240, y: 348, r: 44, label: 'The big sail changed colour' },
      { x: 509, y: 182, r: 40, label: 'The lighthouse lamp went dark' },
      { x: 300, y: 206, r: 34, label: 'A gull flew away' },
      { x: 282, y: 291, r: 30, label: 'The pennant flag changed colour' },
      { x: 215, y: 312, r: 30, label: 'A new window lit up ashore' },
      { x: 128, y: 443, r: 36, label: 'The barrel vanished from the dock' },
      { x: 376, y: 448, r: 30, label: 'The market clock tells another time' },
    ],
  },
  {
    id: 'market', name: 'Night Market', paint: paintMarket,
    diffs: [
      { x: 290, y: 206, r: 46, label: 'The great lantern changed colour' },
      { x: 472, y: 280, r: 52, label: 'The lantern stall awning changed' },
      { x: 150, y: 446, r: 38, label: 'The market cat slipped away' },
      { x: 290, y: 284, r: 36, label: 'The sign shows a star, not a moon' },
      { x: 70, y: 344, r: 44, label: 'Oranges became green apples' },
      { x: 402, y: 122, r: 32, label: 'A string-light bulb went out' },
      { x: 492, y: 400, r: 48, label: 'The umbrella pattern changed' },
    ],
  },
  {
    id: 'cabin', name: 'Alpine Cabin', paint: paintCabin,
    diffs: [
      { x: 392, y: 152, r: 52, label: 'Extra smoke puffs from the chimney' },
      { x: 224, y: 370, r: 42, label: 'The curtains changed colour' },
      { x: 460, y: 426, r: 36, label: 'The snowman swapped his scarf' },
      { x: 46, y: 380, r: 48, label: 'The pine got decorated' },
      { x: 88, y: 72, r: 42, label: 'The moon became a crescent' },
      { x: 290, y: 388, r: 32, label: 'The door wreath is gone' },
      { x: 290, y: 344, r: 56, label: 'Fewer icicles on the roof edge' },
    ],
  },
  {
    id: 'reef', name: 'Coral Reef', paint: paintReef,
    diffs: [
      { x: 408, y: 148, r: 52, label: 'The turtle shell pattern changed' },
      { x: 150, y: 150, r: 42, label: 'The clownfish stripes turned blue' },
      { x: 262, y: 462, r: 34, label: 'The starfish changed colour' },
      { x: 84, y: 280, r: 46, label: 'Fewer bubbles rising' },
      { x: 120, y: 428, r: 48, label: 'The treasure chest opened' },
      { x: 268, y: 300, r: 48, label: 'The seahorse swam off' },
      { x: 196, y: 438, r: 44, label: 'A purple coral branch is missing' },
    ],
  },
];
