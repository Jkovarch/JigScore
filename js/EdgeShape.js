/**
 * EdgeShape.js
 *
 * Generates and stores the jigsaw tab/blank pattern for an N×M puzzle grid.
 * Both Image A and Image B share the same EdgeShape instance, ensuring
 * every piece from one image is physically interchangeable with the
 * corresponding piece from the other image.
 *
 * Convention
 * ──────────
 *  hEdges[r][c]  = tab direction between row r (top) and row r+1 (bottom)
 *                  +1 → tab protrudes downward (owned by upper piece's bottom edge)
 *                  -1 → tab protrudes upward  (owned by lower piece's top edge)
 *
 *  vEdges[r][c]  = tab direction between col c (left) and col c+1 (right)
 *                  +1 → tab protrudes rightward (owned by left piece's right edge)
 *                  -1 → tab protrudes leftward  (owned by right piece's left edge)
 *
 * When drawing a piece's clip path, adjacent pieces always have opposite
 * tab signs on the shared edge (one protrudes, the other indents).
 */

export class EdgeShape {
  /**
   * @param {number} rows
   * @param {number} cols
   * @param {number} seed  - Integer seed for the RNG (same seed = same shapes)
   */
  constructor(rows, cols, seed = 1337) {
    this.rows = rows;
    this.cols = cols;

    const rng = seededRng(seed);

    // Internal horizontal edges (rows-1 rows of them)
    this.hEdges = Array.from({ length: rows - 1 }, () =>
      Array.from({ length: cols }, () => (rng() > 0.5 ? 1 : -1))
    );

    // Internal vertical edges (cols-1 per row)
    this.vEdges = Array.from({ length: rows }, () =>
      Array.from({ length: cols - 1 }, () => (rng() > 0.5 ? 1 : -1))
    );
  }

  // ── Per-piece edge tab accessors ──────────────────────────────────────────

  /** Tab on top edge of piece (row,col). 0 = border (flat). */
  topTab(row, col) {
    if (row === 0) return 0;
    // Upper piece's bottom protrudes down (+1) → this piece's top indents → -1
    return -this.hEdges[row - 1][col];
  }

  /** Tab on right edge of piece (row,col). 0 = border (flat). */
  rightTab(row, col) {
    if (col === this.cols - 1) return 0;
    return this.vEdges[row][col]; // +1 = protrudes right
  }

  /** Tab on bottom edge of piece (row,col). 0 = border (flat). */
  bottomTab(row, col) {
    if (row === this.rows - 1) return 0;
    return this.hEdges[row][col]; // +1 = protrudes down
  }

  /** Tab on left edge of piece (row,col). 0 = border (flat). */
  leftTab(row, col) {
    if (col === 0) return 0;
    // Left piece's right protrudes right (+1) → this piece's left indents → -1
    return -this.vEdges[row][col - 1];
  }

  // ── Path builder ──────────────────────────────────────────────────────────

  /**
   * Traces the full jigsaw clip path for the piece at (row, col).
   * The path is clockwise starting from the top-left corner.
   *
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} row
   * @param {number} col
   * @param {number} px   Canvas X of piece's top-left corner
   * @param {number} py   Canvas Y of piece's top-left corner
   * @param {number} pw   Piece width  (without tab overflow)
   * @param {number} ph   Piece height (without tab overflow)
   */
  buildPath(ctx, row, col, px, py, pw, ph) {
    ctx.beginPath();
    ctx.moveTo(px, py);

    // Top edge: left → right
    drawEdge(ctx, px, py, px + pw, py, this.topTab(row, col));
    // Right edge: top → bottom
    drawEdge(ctx, px + pw, py, px + pw, py + ph, this.rightTab(row, col));
    // Bottom edge: right → left  (tab sign flipped because direction is reversed)
    drawEdge(ctx, px + pw, py + ph, px, py + ph, -this.bottomTab(row, col));
    // Left edge: bottom → top   (tab sign flipped)
    drawEdge(ctx, px, py + ph, px, py, -this.leftTab(row, col));

    ctx.closePath();
  }
}

// ── Private helpers ────────────────────────────────────────────────────────

/**
 * Draw one jigsaw edge from (x1,y1) → (x2,y2).
 *
 * tab = 0  → flat line
 * tab = +1 → nub protrudes to the LEFT of the travel direction
 *             (which equals "outward" for a clockwise-wound path)
 * tab = -1 → nub protrudes to the RIGHT (inward / blank)
 *
 * Math note:
 *   Unit direction: (ux, uy)
 *   Clockwise 90° (= left of travel in canvas Y-down coords): (uy, -ux)
 *   Outward normal = (uy·tab, -ux·tab)
 */
function drawEdge(ctx, x1, y1, x2, y2, tab) {
  if (tab === 0) {
    ctx.lineTo(x2, y2);
    return;
  }

  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;    // unit along edge
  const nx = uy * tab, ny = -ux * tab;   // outward normal

  // The nub sits at the midpoint, protruding outward.
  // We split it into two cubic bezier curves that form the rounded nub shape.
  const h  = len * 0.28;  // nub height (fraction of edge length)
  const bw = len * 0.12;  // half-width at nub base

  // Key points
  const s1x = x1 + ux * (len * 0.35), s1y = y1 + uy * (len * 0.35); // nub base start
  const s2x = x1 + ux * (len * 0.65), s2y = y1 + uy * (len * 0.65); // nub base end
  const mx  = x1 + ux * (len * 0.50) + nx * h;                        // nub tip x
  const my  = y1 + uy * (len * 0.50) + ny * h;                        // nub tip y

  ctx.lineTo(s1x, s1y);

  // Rising curve (base-start → tip)
  ctx.bezierCurveTo(
    s1x + nx * h * 0.6 - ux * bw, s1y + ny * h * 0.6 - uy * bw,
    mx  - ux * bw * 1.2,          my  - uy * bw * 1.2,
    mx,                            my
  );

  // Falling curve (tip → base-end)
  ctx.bezierCurveTo(
    mx  + ux * bw * 1.2,          my  + uy * bw * 1.2,
    s2x + nx * h * 0.6 + ux * bw, s2y + ny * h * 0.6 + uy * bw,
    s2x, s2y
  );

  ctx.lineTo(x2, y2);
}

/**
 * Simple seeded linear-congruential RNG.
 * Returns a function that produces values in [0, 1).
 */
function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = Math.imul(1664525, s) + 1013904223 >>> 0;
    return s / 0x100000000;
  };
}
