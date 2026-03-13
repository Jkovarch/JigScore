/**
 * SceneImages.js
 *
 * Programmatic Canvas 2D illustrations for every scene.
 * All functions take (ctx, size) and draw a size×size image.
 * These are called once per scene load to populate off-screen canvases.
 */

// ════════════════════════════════════════════════════════════════════════════
// SCENE 1  —  "Save Leo!"   (Rescue at Sea)
// ════════════════════════════════════════════════════════════════════════════

/** Image A: panicked child, flailing in rough ocean */
export function drawOceanKid(ctx, size) {
  const s = size;

  // ── Ocean background ─────────────────────────────────────────────────────
  const sea = ctx.createLinearGradient(0, 0, 0, s);
  sea.addColorStop(0, '#1565c0');
  sea.addColorStop(1, '#0d47a1');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, s, s);

  // Wave lines
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = s * 0.008;
  for (let wy = s * 0.05; wy < s; wy += s * 0.12) {
    ctx.beginPath();
    for (let wx = 0; wx <= s; wx += 4) {
      const wv = wy + Math.sin((wx / s) * Math.PI * 4 + wy) * (s * 0.018);
      wx === 0 ? ctx.moveTo(wx, wv) : ctx.lineTo(wx, wv);
    }
    ctx.stroke();
  }

  // Foam patches
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  const foamSpots = [
    [0.12, 0.22], [0.75, 0.15], [0.35, 0.7], [0.88, 0.55],
    [0.05, 0.6],  [0.6, 0.82], [0.5, 0.08], [0.92, 0.3],
  ];
  for (const [fx, fy] of foamSpots) {
    ctx.beginPath();
    ctx.ellipse(fx * s, fy * s, s * 0.04, s * 0.02, fx * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── Child (centre of image) ───────────────────────────────────────────────
  const cx = s * 0.50, cy = s * 0.44;

  // Water over lower body (hide legs)
  const waterFill = ctx.createLinearGradient(0, cy + s * 0.06, 0, cy + s * 0.2);
  waterFill.addColorStop(0, 'rgba(21,101,192,0.8)');
  waterFill.addColorStop(1, '#1565c0');
  ctx.fillStyle = waterFill;
  ctx.fillRect(cx - s * 0.18, cy + s * 0.06, s * 0.36, s * 0.2);

  // Body / swimsuit
  ctx.fillStyle = '#e53935';
  roundRect(ctx, cx - s * 0.1, cy + s * 0.01, s * 0.2, s * 0.1, s * 0.02);
  ctx.fill();
  // Swimsuit stripe
  ctx.fillStyle = '#ffeb3b';
  ctx.fillRect(cx - s * 0.1, cy + s * 0.01, s * 0.2, s * 0.012);

  // Left arm (flailing up-left)
  ctx.strokeStyle = '#ffccaa';
  ctx.lineWidth = s * 0.045;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.1, cy + s * 0.03);
  ctx.quadraticCurveTo(cx - s * 0.2, cy - s * 0.05, cx - s * 0.26, cy - s * 0.14);
  ctx.stroke();
  // Right arm (flailing up-right)
  ctx.beginPath();
  ctx.moveTo(cx + s * 0.1, cy + s * 0.03);
  ctx.quadraticCurveTo(cx + s * 0.2, cy - s * 0.05, cx + s * 0.28, cy - s * 0.1);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#ffccaa';
  ctx.beginPath();
  ctx.ellipse(cx, cy - s * 0.07, s * 0.09, s * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#5d3a00';
  ctx.beginPath();
  ctx.ellipse(cx, cy - s * 0.13, s * 0.09, s * 0.065, 0, Math.PI, 0);
  ctx.fill();
  // Hair tufts
  ctx.beginPath();
  ctx.ellipse(cx - s * 0.06, cy - s * 0.16, s * 0.03, s * 0.025, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx + s * 0.06, cy - s * 0.16, s * 0.03, s * 0.025, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (wide, scared — whites visible)
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.ellipse(cx - s * 0.032, cy - s * 0.07, s * 0.022, s * 0.026, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + s * 0.032, cy - s * 0.07, s * 0.022, s * 0.026, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(cx - s * 0.032, cy - s * 0.068, s * 0.012, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + s * 0.032, cy - s * 0.068, s * 0.012, 0, Math.PI * 2); ctx.fill();
  // Highlight dots
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(cx - s * 0.025, cy - s * 0.076, s * 0.005, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + s * 0.039, cy - s * 0.076, s * 0.005, 0, Math.PI * 2); ctx.fill();

  // Worried eyebrows (angled inward)
  ctx.strokeStyle = '#5d3a00';
  ctx.lineWidth = s * 0.012;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - s * 0.055, cy - s * 0.1); ctx.lineTo(cx - s * 0.01, cy - s * 0.096); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + s * 0.055, cy - s * 0.1); ctx.lineTo(cx + s * 0.01, cy - s * 0.096); ctx.stroke();

  // Open mouth (scared, round O shape)
  ctx.fillStyle = '#b71c1c';
  ctx.beginPath();
  ctx.ellipse(cx, cy - s * 0.03, s * 0.032, s * 0.026, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5252';
  ctx.beginPath();
  ctx.ellipse(cx, cy - s * 0.03, s * 0.018, s * 0.016, 0, 0, Math.PI * 2);
  ctx.fill();

  // ── Splash around arms ───────────────────────────────────────────────────
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const splashPoints = [
    [cx - s * 0.27, cy - s * 0.15, s * 0.015],
    [cx - s * 0.30, cy - s * 0.08, s * 0.01],
    [cx - s * 0.22, cy - s * 0.2,  s * 0.012],
    [cx + s * 0.29, cy - s * 0.11, s * 0.015],
    [cx + s * 0.34, cy - s * 0.05, s * 0.01],
    [cx + s * 0.24, cy - s * 0.18, s * 0.012],
  ];
  for (const [sx, sy, sr] of splashPoints) {
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
}

/** Image B: life saver ring floating on the same ocean */
export function drawLifeSaver(ctx, size) {
  const s = size;

  // Same ocean background as Image A for visual continuity
  const sea = ctx.createLinearGradient(0, 0, 0, s);
  sea.addColorStop(0, '#1565c0');
  sea.addColorStop(1, '#0d47a1');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, s, s);

  // Same wave lines
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = s * 0.008;
  for (let wy = s * 0.05; wy < s; wy += s * 0.12) {
    ctx.beginPath();
    for (let wx = 0; wx <= s; wx += 4) {
      const wv = wy + Math.sin((wx / s) * Math.PI * 4 + wy) * (s * 0.018);
      wx === 0 ? ctx.moveTo(wx, wv) : ctx.lineTo(wx, wv);
    }
    ctx.stroke();
  }

  // ── Life saver ring ───────────────────────────────────────────────────────
  const cx = s * 0.5, cy = s * 0.5;
  const outerR = s * 0.42;
  const innerR = s * 0.24;

  // Soft shadow under the ring
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = s * 0.04;
  ctx.shadowOffsetY = s * 0.025;

  // Draw four alternating orange/white sectors
  const sectorColors = ['#ff6f00', '#ffffff', '#ff6f00', '#ffffff'];
  for (let i = 0; i < 4; i++) {
    const startAngle = (i * Math.PI) / 2 - Math.PI / 4;
    const endAngle   = startAngle + Math.PI / 2;
    ctx.fillStyle = sectorColors[i];
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outerR, startAngle, endAngle);
    ctx.closePath();
    ctx.fill();
  }

  // Punch out the hole
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';

  // Reset shadow
  ctx.shadowColor = 'transparent';

  // Red border rings
  ctx.strokeStyle = '#c62828';
  ctx.lineWidth = s * 0.016;
  ctx.beginPath(); ctx.arc(cx, cy, outerR, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2); ctx.stroke();

  // Spoke lines (between sectors)
  ctx.strokeStyle = '#c62828';
  ctx.lineWidth = s * 0.012;
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 - Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
    ctx.stroke();
  }

  // ── Rope ─────────────────────────────────────────────────────────────────
  ctx.strokeStyle = '#f9a825';
  ctx.lineWidth = s * 0.018;
  ctx.lineCap = 'round';
  ctx.setLineDash([s * 0.03, s * 0.015]);
  // Rope curls away from top of ring
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  ctx.bezierCurveTo(cx + s * 0.15, cy - outerR - s * 0.08, cx + s * 0.3, cy - outerR - s * 0.04, cx + s * 0.4, cy - outerR + s * 0.1);
  ctx.stroke();
  ctx.setLineDash([]);

  // "RESCUE" text in ring
  ctx.fillStyle = '#c62828';
  ctx.font = `bold ${s * 0.06}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RESCUE', cx, cy);
}

// ════════════════════════════════════════════════════════════════════════════
// SCENE 2  —  "Let There Be Light"   (Dark Study)
// ════════════════════════════════════════════════════════════════════════════

/** Image A: very dark room, person straining to read */
export function drawDarkRoom(ctx, size) {
  const s = size;

  // ── Dark room background ─────────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, s);
  bg.addColorStop(0, '#0a0a18');
  bg.addColorStop(1, '#14141f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  // Floor line
  ctx.fillStyle = '#1c1c2e';
  ctx.fillRect(0, s * 0.75, s, s * 0.25);

  // Bookshelf (back wall, barely visible)
  ctx.fillStyle = '#16162a';
  ctx.fillRect(s * 0.62, 0, s * 0.38, s * 0.74);
  // Shelf lines
  ctx.strokeStyle = '#202035';
  ctx.lineWidth = s * 0.008;
  for (let sy = s * 0.18; sy < s * 0.74; sy += s * 0.18) {
    ctx.beginPath(); ctx.moveTo(s * 0.62, sy); ctx.lineTo(s, sy); ctx.stroke();
  }
  // Book spines (vague dark rectangles)
  const bookColors = ['#1a1a30', '#181828', '#1e1e2e'];
  for (let bi = 0; bi < 6; bi++) {
    ctx.fillStyle = bookColors[bi % 3];
    ctx.fillRect(s * 0.64 + bi * s * 0.055, s * 0.05, s * 0.04, s * 0.13);
  }

  // Window (dark, moonless night)
  ctx.fillStyle = '#07070f';
  roundRect(ctx, s * 0.05, s * 0.05, s * 0.32, s * 0.28, s * 0.02);
  ctx.fill();
  ctx.strokeStyle = '#222235';
  ctx.lineWidth = s * 0.015;
  roundRect(ctx, s * 0.05, s * 0.05, s * 0.32, s * 0.28, s * 0.02);
  ctx.stroke();
  // Window pane cross
  ctx.strokeStyle = '#222235';
  ctx.lineWidth = s * 0.012;
  ctx.beginPath(); ctx.moveTo(s * 0.21, s * 0.05); ctx.lineTo(s * 0.21, s * 0.33); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.05, s * 0.19); ctx.lineTo(s * 0.37, s * 0.19); ctx.stroke();

  // Desk
  ctx.fillStyle = '#1e1a14';
  ctx.fillRect(s * 0.08, s * 0.62, s * 0.58, s * 0.06);
  ctx.fillRect(s * 0.12, s * 0.68, s * 0.08, s * 0.07); // leg
  ctx.fillRect(s * 0.52, s * 0.68, s * 0.08, s * 0.07); // leg

  // Open book on desk (very dim)
  ctx.fillStyle = '#1a1610';
  roundRect(ctx, s * 0.18, s * 0.54, s * 0.36, s * 0.09, s * 0.01);
  ctx.fill();
  // Book spine line
  ctx.strokeStyle = '#242018';
  ctx.lineWidth = s * 0.006;
  ctx.beginPath(); ctx.moveTo(s * 0.36, s * 0.54); ctx.lineTo(s * 0.36, s * 0.63); ctx.stroke();
  // Tiny text lines on book (just barely visible)
  ctx.strokeStyle = '#201c15';
  ctx.lineWidth = s * 0.005;
  for (let li = 0; li < 5; li++) {
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.565 + li * s * 0.012);
    ctx.lineTo(s * 0.33, s * 0.565 + li * s * 0.012);
    ctx.stroke();
  }

  // ── Person (silhouette, hunched) ─────────────────────────────────────────
  const px = s * 0.36, py = s * 0.35;
  ctx.fillStyle = '#0e0e18';

  // Torso (hunched forward)
  ctx.beginPath();
  ctx.moveTo(px - s * 0.1, py + s * 0.26);
  ctx.quadraticCurveTo(px - s * 0.12, py + s * 0.1, px - s * 0.02, py);
  ctx.quadraticCurveTo(px + s * 0.1, py - s * 0.02, px + s * 0.1, py + s * 0.1);
  ctx.quadraticCurveTo(px + s * 0.1, py + s * 0.26, px - s * 0.1, py + s * 0.26);
  ctx.fill();

  // Head (tilted forward/down)
  ctx.fillStyle = '#0e0e18';
  ctx.beginPath();
  ctx.ellipse(px + s * 0.02, py - s * 0.04, s * 0.07, s * 0.08, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Arm reaching toward book
  ctx.fillStyle = '#0e0e18';
  ctx.beginPath();
  ctx.moveTo(px + s * 0.08, py + s * 0.12);
  ctx.quadraticCurveTo(px + s * 0.18, py + s * 0.28, px + s * 0.12, py + s * 0.38);
  ctx.lineWidth = s * 0.05;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#0e0e18';
  ctx.stroke();

  // Squinting expression (tiny, barely visible)
  ctx.strokeStyle = '#1a1a28';
  ctx.lineWidth = s * 0.008;
  ctx.lineCap = 'round';
  // Left squint line
  ctx.beginPath(); ctx.moveTo(px - s * 0.02, py - s * 0.06); ctx.lineTo(px + s * 0.02, py - s * 0.058); ctx.stroke();
  // Right squint line
  ctx.beginPath(); ctx.moveTo(px + s * 0.06, py - s * 0.06); ctx.lineTo(px + s * 0.10, py - s * 0.058); ctx.stroke();

  // Question marks (person confused in dark)
  ctx.fillStyle = '#1c1c2c';
  ctx.font = `bold ${s * 0.05}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('?', px - s * 0.22, py - s * 0.04);
  ctx.font = `bold ${s * 0.038}px sans-serif`;
  ctx.fillText('?', px - s * 0.28, py + s * 0.04);
}

/** Image B: same room, now brightly lit with a floor lamp */
export function drawLitRoom(ctx, size) {
  const s = size;

  // ── Bright warm background ────────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, s);
  bg.addColorStop(0, '#fff8e1');
  bg.addColorStop(1, '#ffe0b2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, s, s);

  // Floor
  ctx.fillStyle = '#795548';
  ctx.fillRect(0, s * 0.75, s, s * 0.25);
  // Floor boards
  ctx.strokeStyle = '#6d4c41';
  ctx.lineWidth = s * 0.006;
  for (let fi = 1; fi < 5; fi++) {
    ctx.beginPath(); ctx.moveTo(0, s * 0.75 + fi * s * 0.05); ctx.lineTo(s, s * 0.75 + fi * s * 0.05); ctx.stroke();
  }

  // Bookshelf (brightly lit)
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(s * 0.62, 0, s * 0.38, s * 0.74);
  ctx.strokeStyle = '#6d4c41';
  ctx.lineWidth = s * 0.01;
  for (let sy = s * 0.18; sy < s * 0.74; sy += s * 0.18) {
    ctx.beginPath(); ctx.moveTo(s * 0.62, sy); ctx.lineTo(s, sy); ctx.stroke();
  }
  // Colourful book spines
  const bkCols = ['#e53935','#1e88e5','#43a047','#f4511e','#8e24aa','#fdd835'];
  for (let bi = 0; bi < 6; bi++) {
    ctx.fillStyle = bkCols[bi];
    ctx.fillRect(s * 0.64 + bi * s * 0.055, s * 0.05, s * 0.04, s * 0.13);
  }

  // ── Floor lamp ────────────────────────────────────────────────────────────
  const lpx = s * 0.82, lpy = s * 0.62;
  // Warm glow (radial gradient behind lamp)
  const glow = ctx.createRadialGradient(lpx, lpy - s * 0.05, 0, lpx, lpy - s * 0.05, s * 0.55);
  glow.addColorStop(0, 'rgba(255, 236, 120, 0.6)');
  glow.addColorStop(0.4, 'rgba(255, 200, 50, 0.2)');
  glow.addColorStop(1, 'rgba(255, 180, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, s, s);

  // Lampshade
  ctx.fillStyle = '#f9a825';
  ctx.beginPath();
  ctx.moveTo(lpx - s * 0.1, lpy - s * 0.22);
  ctx.lineTo(lpx + s * 0.1, lpy - s * 0.22);
  ctx.lineTo(lpx + s * 0.07, lpy - s * 0.06);
  ctx.lineTo(lpx - s * 0.07, lpy - s * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e65100';
  ctx.lineWidth = s * 0.01;
  ctx.stroke();
  // Shade pattern
  ctx.strokeStyle = 'rgba(230,81,0,0.4)';
  ctx.lineWidth = s * 0.008;
  ctx.beginPath(); ctx.moveTo(lpx, lpy - s * 0.22); ctx.lineTo(lpx, lpy - s * 0.06); ctx.stroke();

  // Bulb glow inside shade
  const bulbGlow = ctx.createRadialGradient(lpx, lpy - s * 0.14, 0, lpx, lpy - s * 0.14, s * 0.07);
  bulbGlow.addColorStop(0, 'rgba(255,255,200,0.9)');
  bulbGlow.addColorStop(1, 'rgba(255,230,50,0)');
  ctx.fillStyle = bulbGlow;
  ctx.fillRect(lpx - s * 0.07, lpy - s * 0.22, s * 0.14, s * 0.16);

  // Lamp pole
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = s * 0.018;
  ctx.lineCap = 'butt';
  ctx.beginPath(); ctx.moveTo(lpx, lpy - s * 0.06); ctx.lineTo(lpx, lpy); ctx.stroke();
  // Base
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.ellipse(lpx, lpy, s * 0.065, s * 0.022, 0, 0, Math.PI * 2);
  ctx.fill();

  // Window (daytime / evening warm light)
  ctx.fillStyle = '#b3d1ff';
  roundRect(ctx, s * 0.05, s * 0.05, s * 0.32, s * 0.28, s * 0.02);
  ctx.fill();
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = s * 0.015;
  roundRect(ctx, s * 0.05, s * 0.05, s * 0.32, s * 0.28, s * 0.02);
  ctx.stroke();
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = s * 0.012;
  ctx.beginPath(); ctx.moveTo(s * 0.21, s * 0.05); ctx.lineTo(s * 0.21, s * 0.33); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.05, s * 0.19); ctx.lineTo(s * 0.37, s * 0.19); ctx.stroke();

  // Small bird outside window
  ctx.strokeStyle = '#1a237e';
  ctx.lineWidth = s * 0.008;
  ctx.beginPath(); ctx.arc(s * 0.15, s * 0.12, s * 0.025, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(s * 0.20, s * 0.10, s * 0.02, Math.PI, 0); ctx.stroke();

  // Potted plant (corner)
  ctx.fillStyle = '#4e342e';
  roundRect(ctx, s * 0.44, s * 0.68, s * 0.08, s * 0.07, s * 0.01);
  ctx.fill();
  ctx.fillStyle = '#2e7d32';
  for (let li = 0; li < 4; li++) {
    const lx = s * 0.48 + Math.cos(li * 1.5) * s * 0.07;
    const ly = s * 0.65 - Math.abs(Math.sin(li * 1.5)) * s * 0.06;
    ctx.beginPath();
    ctx.ellipse(lx, ly, s * 0.035, s * 0.02, li * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Desk
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(s * 0.08, s * 0.62, s * 0.55, s * 0.06);
  ctx.fillRect(s * 0.12, s * 0.68, s * 0.08, s * 0.07);
  ctx.fillRect(s * 0.48, s * 0.68, s * 0.08, s * 0.07);

  // Open book (now readable, with text lines)
  ctx.fillStyle = '#fafafa';
  roundRect(ctx, s * 0.14, s * 0.52, s * 0.36, s * 0.1, s * 0.01);
  ctx.fill();
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = s * 0.006;
  ctx.beginPath(); ctx.moveTo(s * 0.32, s * 0.52); ctx.lineTo(s * 0.32, s * 0.62); ctx.stroke();
  ctx.strokeStyle = '#ccc';
  ctx.lineWidth = s * 0.004;
  for (let li = 0; li < 5; li++) {
    const llen = li % 2 === 0 ? 0.15 : 0.12;
    ctx.beginPath(); ctx.moveTo(s * 0.16, s * 0.545 + li * s * 0.013); ctx.lineTo(s * (0.16 + llen), s * 0.545 + li * s * 0.013); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.34, s * 0.545 + li * s * 0.013); ctx.lineTo(s * (0.34 + llen), s * 0.545 + li * s * 0.013); ctx.stroke();
  }

  // ── Person (now sitting upright, reading happily) ─────────────────────────
  const px = s * 0.33, py = s * 0.32;

  // Body
  ctx.fillStyle = '#5c85d6';  // blue shirt
  ctx.beginPath();
  ctx.moveTo(px - s * 0.1, py + s * 0.28);
  ctx.quadraticCurveTo(px - s * 0.12, py + s * 0.12, px, py + s * 0.02);
  ctx.quadraticCurveTo(px + s * 0.12, py + s * 0.12, px + s * 0.1, py + s * 0.28);
  ctx.closePath();
  ctx.fill();

  // Head (upright)
  ctx.fillStyle = '#ffccaa';
  ctx.beginPath();
  ctx.ellipse(px, py - s * 0.04, s * 0.075, s * 0.085, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#5d3a00';
  ctx.beginPath();
  ctx.ellipse(px, py - s * 0.1, s * 0.075, s * 0.055, 0, Math.PI, 0);
  ctx.fill();

  // Glasses (they can see now!)
  ctx.strokeStyle = '#333';
  ctx.lineWidth = s * 0.01;
  ctx.beginPath(); ctx.arc(px - s * 0.03, py - s * 0.044, s * 0.022, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(px + s * 0.044, py - s * 0.044, s * 0.022, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px - s * 0.008, py - s * 0.044); ctx.lineTo(px + s * 0.022, py - s * 0.044); ctx.stroke();

  // Happy eyes (little arcs = smiling)
  ctx.strokeStyle = '#5d3a00';
  ctx.lineWidth = s * 0.009;
  ctx.beginPath(); ctx.arc(px - s * 0.03, py - s * 0.05, s * 0.012, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(px + s * 0.044, py - s * 0.05, s * 0.012, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();

  // Small smile
  ctx.beginPath(); ctx.arc(px + s * 0.007, py - s * 0.005, s * 0.018, 0.1, Math.PI - 0.1); ctx.stroke();

  // Arms down, hands near book
  ctx.strokeStyle = '#ffccaa';
  ctx.lineWidth = s * 0.038;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px - s * 0.08, py + s * 0.12); ctx.lineTo(px - s * 0.04, py + s * 0.36); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(px + s * 0.08, py + s * 0.12); ctx.lineTo(px + s * 0.04, py + s * 0.36); ctx.stroke();
}

// ════════════════════════════════════════════════════════════════════════════
// SCENE 3  —  "Save the Garden"   (Drought / Rain)
// ════════════════════════════════════════════════════════════════════════════

/** Image A: wilting garden under harsh sun */
export function drawWiltingGarden(ctx, size) {
  const s = size;

  // ── Sky (top half) — harsh, bleached ─────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, s * 0.55);
  sky.addColorStop(0, '#fff3e0');
  sky.addColorStop(1, '#ffe0b2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, s, s * 0.55);

  // Hot sun (top-right)
  const sunX = s * 0.82, sunY = s * 0.16, sunR = s * 0.1;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 2.5);
  sunGlow.addColorStop(0, 'rgba(255,235,59,0.7)');
  sunGlow.addColorStop(1, 'rgba(255,235,59,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - sunR * 2.5, sunY - sunR * 2.5, sunR * 5, sunR * 5);

  ctx.fillStyle = '#fdd835';
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f9a825';
  ctx.lineWidth = s * 0.012;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * sunR * 1.25, sunY + Math.sin(a) * sunR * 1.25);
    ctx.lineTo(sunX + Math.cos(a) * sunR * 1.65, sunY + Math.sin(a) * sunR * 1.65);
    ctx.stroke();
  }

  // Haze shimmer lines
  ctx.strokeStyle = 'rgba(255,200,50,0.2)';
  ctx.lineWidth = s * 0.005;
  for (let hi = 0; hi < 6; hi++) {
    ctx.beginPath();
    ctx.moveTo(s * 0.1 + hi * s * 0.14, s * 0.42);
    ctx.quadraticCurveTo(s * 0.17 + hi * s * 0.14, s * 0.37, s * 0.24 + hi * s * 0.14, s * 0.42);
    ctx.stroke();
  }

  // ── Ground (bottom half) — cracked, dry ──────────────────────────────────
  const ground = ctx.createLinearGradient(0, s * 0.55, 0, s);
  ground.addColorStop(0, '#8d6e63');
  ground.addColorStop(1, '#6d4c41');
  ctx.fillStyle = ground;
  ctx.fillRect(0, s * 0.55, s, s * 0.45);

  // Crack lines
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = s * 0.007;
  ctx.lineCap = 'round';
  const cracks = [
    [[0.1, 0.62], [0.18, 0.7], [0.14, 0.78]],
    [[0.3, 0.58], [0.38, 0.68], [0.28, 0.76]],
    [[0.55, 0.65], [0.62, 0.73], [0.7, 0.68]],
    [[0.75, 0.6], [0.82, 0.72], [0.77, 0.8]],
    [[0.45, 0.78], [0.5, 0.88], [0.42, 0.94]],
  ];
  for (const pts of cracks) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0] * s, pts[0][1] * s);
    for (let pi = 1; pi < pts.length; pi++) ctx.lineTo(pts[pi][0] * s, pts[pi][1] * s);
    ctx.stroke();
  }

  // ── Wilting flowers ───────────────────────────────────────────────────────
  const flowers = [
    { x: 0.13, stemC: [[0.13,0.54],[0.1,0.64],[0.13,0.74]], droop: -0.6, color: '#ff7043', pc: '#ffccbc' },
    { x: 0.35, stemC: [[0.35,0.52],[0.3,0.63],[0.35,0.73]], droop: -0.5, color: '#ab47bc', pc: '#e1bee7' },
    { x: 0.57, stemC: [[0.57,0.53],[0.52,0.62],[0.57,0.72]], droop: -0.55, color: '#f4511e', pc: '#ffccbc' },
    { x: 0.78, stemC: [[0.78,0.52],[0.74,0.63],[0.78,0.73]], droop: -0.5, color: '#ec407a', pc: '#f8bbd0' },
  ];

  for (const fl of flowers) {
    const [, sc] = [null, fl.stemC];
    // Stem (drooping curve)
    ctx.strokeStyle = '#558b2f';
    ctx.lineWidth = s * 0.018;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sc[0][0] * s, sc[0][1] * s);
    ctx.quadraticCurveTo(sc[1][0] * s, sc[1][1] * s, sc[2][0] * s, sc[2][1] * s);
    ctx.stroke();

    // Wilted leaf
    ctx.fillStyle = '#689f38';
    ctx.beginPath();
    ctx.ellipse(sc[1][0] * s - s * 0.04, sc[1][1] * s, s * 0.045, s * 0.02, fl.droop, 0, Math.PI * 2);
    ctx.fill();

    // Flower head (drooping down)
    const fx = sc[0][0] * s, fy = sc[0][1] * s + s * 0.03;
    // Petals (faded, drooping)
    ctx.fillStyle = fl.pc;
    for (let pi = 0; pi < 6; pi++) {
      const pa = (pi / 6) * Math.PI * 2 + 1.0; // offset so petals hang down
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(pa) * s * 0.03, fy + Math.sin(pa) * s * 0.04, s * 0.025, s * 0.012, pa, 0, Math.PI * 2);
      ctx.fill();
    }
    // Centre
    ctx.fillStyle = fl.color;
    ctx.beginPath(); ctx.arc(fx, fy, s * 0.022, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath(); ctx.arc(fx, fy, s * 0.01, 0, Math.PI * 2); ctx.fill();
  }
}

/** Image B: same garden framing, but with rain clouds and rain */
export function drawRainyGarden(ctx, size) {
  const s = size;

  // ── Sky (top half) — grey stormy ─────────────────────────────────────────
  const sky = ctx.createLinearGradient(0, 0, 0, s * 0.55);
  sky.addColorStop(0, '#546e7a');
  sky.addColorStop(1, '#78909c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, s, s * 0.55);

  // Cloud clusters
  const cloudGroups = [
    { x: 0.22, y: 0.12, r: 0.14 },
    { x: 0.55, y: 0.1,  r: 0.17 },
    { x: 0.82, y: 0.15, r: 0.12 },
    { x: 0.38, y: 0.22, r: 0.13 },
    { x: 0.70, y: 0.24, r: 0.11 },
  ];
  ctx.fillStyle = '#455a64';
  for (const cg of cloudGroups) {
    drawCloud(ctx, cg.x * s, cg.y * s, cg.r * s);
  }

  // Raindrops (blue streaks)
  ctx.strokeStyle = 'rgba(100,180,255,0.75)';
  ctx.lineWidth = s * 0.007;
  ctx.lineCap = 'round';
  const rainSeeds = [
    0.05, 0.12, 0.19, 0.26, 0.33, 0.40, 0.47, 0.54,
    0.61, 0.68, 0.75, 0.82, 0.89, 0.96,
    0.08, 0.22, 0.36, 0.50, 0.64, 0.78, 0.92,
  ];
  for (let ri = 0; ri < rainSeeds.length; ri++) {
    const rx = rainSeeds[ri] * s;
    const ry1 = (0.28 + (ri % 5) * 0.06) * s;
    const ry2 = ry1 + s * 0.06;
    ctx.beginPath(); ctx.moveTo(rx, ry1); ctx.lineTo(rx - s * 0.01, ry2); ctx.stroke();
  }

  // ── Ground (bottom half) — dark, wet ────────────────────────────────────
  const ground = ctx.createLinearGradient(0, s * 0.55, 0, s);
  ground.addColorStop(0, '#5d4037');
  ground.addColorStop(1, '#4e342e');
  ctx.fillStyle = ground;
  ctx.fillRect(0, s * 0.55, s, s * 0.45);

  // Puddles (blue ellipses)
  ctx.fillStyle = 'rgba(100,181,246,0.35)';
  for (const [px, py, pw, ph] of [
    [0.2, 0.78, 0.1, 0.03], [0.55, 0.82, 0.14, 0.035], [0.8, 0.72, 0.09, 0.025],
  ]) {
    ctx.beginPath();
    ctx.ellipse(px * s, py * s, pw * s, ph * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Continuing rain drops on ground (splashes)
  ctx.fillStyle = 'rgba(100,181,246,0.5)';
  for (let ri = 0; ri < rainSeeds.length; ri++) {
    const rx = rainSeeds[ri] * s;
    const ry = (0.56 + (ri % 4) * 0.1) * s;
    ctx.beginPath(); ctx.arc(rx, ry, s * 0.008, 0, Math.PI * 2); ctx.fill();
  }

  // ── Perked-up flowers (same positions as wilting garden) ─────────────────
  const flowers = [
    { x: 0.13, color: '#ff7043', pc: '#ffccbc' },
    { x: 0.35, color: '#ab47bc', pc: '#e1bee7' },
    { x: 0.57, color: '#f4511e', pc: '#ffccbc' },
    { x: 0.78, color: '#ec407a', pc: '#f8bbd0' },
  ];

  for (const fl of flowers) {
    const fx = fl.x * s, fy = s * 0.52;

    // Upright stem
    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = s * 0.018;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx + s * 0.02, s * 0.64, fx, s * 0.73);
    ctx.stroke();

    // Leaf (perky)
    ctx.fillStyle = '#388e3c';
    ctx.beginPath();
    ctx.ellipse(fx + s * 0.05, s * 0.63, s * 0.045, s * 0.02, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Petals (bright, open)
    ctx.fillStyle = fl.pc;
    for (let pi = 0; pi < 7; pi++) {
      const pa = (pi / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(pa) * s * 0.035, fy - s * 0.015 + Math.sin(pa) * s * 0.035, s * 0.022, s * 0.015, pa, 0, Math.PI * 2);
      ctx.fill();
    }
    // Centre
    ctx.fillStyle = fl.color;
    ctx.beginPath(); ctx.arc(fx, fy - s * 0.015, s * 0.022, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffde7';
    ctx.beginPath(); ctx.arc(fx, fy - s * 0.015, s * 0.01, 0, Math.PI * 2); ctx.fill();

    // Water droplet on petal
    ctx.fillStyle = 'rgba(100,181,246,0.7)';
    ctx.beginPath(); ctx.arc(fx + s * 0.03, fy - s * 0.035, s * 0.007, 0, Math.PI * 2); ctx.fill();
  }
}

// ════════════════════════════════════════════════════════════════════════════
// Private drawing helpers
// ════════════════════════════════════════════════════════════════════════════

function drawCloud(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.6, cy + r * 0.1, r * 0.4, 0, Math.PI * 2);
  ctx.arc(cx - r * 0.6, cy + r * 0.15, r * 0.38, 0, Math.PI * 2);
  ctx.arc(cx + r * 0.2, cy + r * 0.4, r * 0.38, 0, Math.PI * 2);
  ctx.arc(cx - r * 0.2, cy + r * 0.38, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
}

/** Draws a filled rounded rectangle path (does NOT call fill/stroke). */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
