/**
 * Game.js — JigSwap core engine
 *
 * Responsibilities:
 *  • State machine:  MENU → INTRO → PLAYING → WIN → MENU
 *  • Responsive layout calculation (portrait = stack, landscape = side-by-side)
 *  • requestAnimationFrame render loop
 *  • Board state (4×4 grid of pieces, each drawn from Image A or B)
 *  • Tray (shuffled Image B pieces waiting to be placed)
 *  • Unified Pointer Events input (mouse + touch)
 *  • Piece drag-and-drop with snap-to-slot
 *  • Win detection and celebration animation
 */

import { EdgeShape } from './EdgeShape.js';
import { SCENES }    from './scenes.js';

const GRID = 4;

export class Game {
  constructor(canvas, overlay, overlayInner) {
    this.canvas       = canvas;
    this.ctx          = canvas.getContext('2d');
    this.overlay      = overlay;
    this.overlayInner = overlayInner;

    // ── State machine ────────────────────────────────────────────────────
    // 'MENU' | 'INTRO' | 'PLAYING' | 'WIN'
    this.state        = 'MENU';
    this.scene        = null;

    // ── Puzzle data ───────────────────────────────────────────────────────
    this.edgeShape    = null;
    this.imageA       = null; // OffscreenCanvas / HTMLCanvasElement
    this.imageB       = null;

    /**
     * boardPieces[row][col] = { imgSrc: 'A'|'B', row: number, col: number }
     * imgSrc = 'A' → draw from imageA
     * imgSrc = 'B' → draw from imageB (player placed it here)
     */
    this.boardPieces  = [];

    /**
     * trayPieces: flat array of { imgSrc:'B', row, col, trayIndex }
     * trayIndex is the display slot in the tray grid (can have gaps when pieces are placed)
     */
    this.trayPieces   = [];

    // ── Drag state ────────────────────────────────────────────────────────
    this.drag         = null;
    /*  drag = {
          piece    : { imgSrc, row, col },
          x, y     : current canvas coords of piece top-left
          offX,offY: offset from pointer to piece top-left
          fromTray : boolean  (true = came from tray, false = came from board)
          fromSlot : { row, col } | null  (if fromTray===false)
          fromTrayIdx: number | null
        }
    */

    // ── Layout (recalculated on resize) ───────────────────────────────────
    this.layout       = null;

    // ── Animation ─────────────────────────────────────────────────────────
    this.animT        = 0;         // ms since game start
    this.winAnimStart = 0;         // timestamp when WIN state began
    this.snapAnims    = [];        // [{row,col,t}] snap-in flash animations
    this.wrongAnims   = [];        // [{x,y,t}] wrong-drop shake animations

    // ── Bind pointer events (unified mouse + touch) ───────────────────────
    canvas.addEventListener('pointerdown',  this._onDown.bind(this));
    canvas.addEventListener('pointermove',  this._onMove.bind(this));
    canvas.addEventListener('pointerup',    this._onUp.bind(this));
    canvas.addEventListener('pointercancel',this._onUp.bind(this));

    // Prevent context-menu on long press (mobile)
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    // ── Resize ────────────────────────────────────────────────────────────
    this._handleResize = this._resize.bind(this);
    window.addEventListener('resize', this._handleResize);
    this._resize();

    // ── Start render loop ─────────────────────────────────────────────────
    this._raf = null;
    this._loop(0);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Layout
  // ══════════════════════════════════════════════════════════════════════════

  _resize() {
    this.canvas.width  = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this._calcLayout();
    // Re-render scene images at new size when playing
    if (this.scene && (this.state === 'PLAYING' || this.state === 'WIN')) {
      this._renderSceneImages();
    }
  }

  _calcLayout() {
    const W = this.canvas.width, H = this.canvas.height;
    const isPortrait = H > W;
    const margin = 12;

    // Header height (scene title bar drawn at top)
    const headerH = Math.min(48, H * 0.07);
    // Footer height (hint text)
    const footerH = Math.min(36, H * 0.055);
    const usableH = H - headerH - footerH - margin * 2;
    const usableW = W - margin * 2;

    let pieceSize, boardX, boardY, trayX, trayY;

    if (isPortrait) {
      // Stack board on top, tray below
      const maxBoardSize = Math.floor(Math.min(usableW, usableH * 0.54) / GRID) * GRID;
      pieceSize = maxBoardSize / GRID;
      const boardSize = pieceSize * GRID;
      boardX = Math.floor((W - boardSize) / 2);
      boardY = headerH + margin;

      const maxTraySize = Math.floor(Math.min(usableW, usableH * 0.43) / GRID) * GRID;
      const trayPieceSize = maxTraySize / GRID;
      const traySize = trayPieceSize * GRID;
      trayX = Math.floor((W - traySize) / 2);
      trayY = boardY + boardSize + margin * 2;

      this.layout = {
        isPortrait, headerH, footerH, margin,
        pieceSize, boardX, boardY,
        trayPieceSize, trayX, trayY, traySize,
        boardSize,
      };
    } else {
      // Side by side: board left, tray right
      const maxPiece = Math.floor(Math.min(usableW * 0.47, usableH) / GRID) * GRID / GRID;
      pieceSize = Math.max(maxPiece, 40);
      const boardSize = pieceSize * GRID;
      boardX = Math.floor(W * 0.04);
      boardY = Math.floor((H - boardSize) / 2);

      const trayPieceSize = Math.floor(Math.min(usableW * 0.42, usableH) / GRID);
      const traySize = trayPieceSize * GRID;
      trayX = Math.floor(W * 0.54);
      trayY = Math.floor((H - traySize) / 2);

      this.layout = {
        isPortrait, headerH, footerH, margin,
        pieceSize, boardX, boardY, boardSize,
        trayPieceSize, trayX, trayY, traySize,
      };
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Scene loading
  // ══════════════════════════════════════════════════════════════════════════

  _loadScene(scene) {
    this.scene      = scene;
    this.edgeShape  = new EdgeShape(GRID, GRID, scene.seed);
    this._renderSceneImages();
    this._initBoard();
    this._initTray();
    this.snapAnims  = [];
    this.wrongAnims = [];
  }

  _renderSceneImages() {
    const sz = this.layout.pieceSize * GRID;

    this.imageA = document.createElement('canvas');
    this.imageA.width = this.imageA.height = sz;
    this.scene.drawImageA(this.imageA.getContext('2d'), sz);

    this.imageB = document.createElement('canvas');
    this.imageB.width = this.imageB.height = sz;
    this.scene.drawImageB(this.imageB.getContext('2d'), sz);
  }

  _initBoard() {
    this.boardPieces = Array.from({ length: GRID }, (_, r) =>
      Array.from({ length: GRID }, (_, c) => ({ imgSrc: 'A', row: r, col: c }))
    );
  }

  _initTray() {
    const tray = [];
    for (let r = 0; r < GRID; r++)
      for (let c = 0; c < GRID; c++)
        tray.push({ imgSrc: 'B', row: r, col: c });
    // Fisher-Yates shuffle
    for (let i = tray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tray[i], tray[j]] = [tray[j], tray[i]];
    }
    this.trayPieces = tray;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Win detection
  // ══════════════════════════════════════════════════════════════════════════

  _checkWin() {
    return this.scene.swapZones.every(({ row, col }) =>
      this.boardPieces[row][col].imgSrc === 'B'
    );
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Render loop
  // ══════════════════════════════════════════════════════════════════════════

  _loop(ts) {
    this.animT = ts;
    this._render();
    this._raf = requestAnimationFrame(t => this._loop(t));
  }

  _render() {
    const { ctx, canvas } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    switch (this.state) {
      case 'MENU':    this._renderMenu();    break;
      case 'INTRO':   this._renderIntro();   break;
      case 'PLAYING': this._renderPlaying(); break;
      case 'WIN':     this._renderWin();     break;
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MENU render
  // ══════════════════════════════════════════════════════════════════════════

  _renderMenu() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;

    // Gradient background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0f0c29');
    bg.addColorStop(0.5, '#302b63');
    bg.addColorStop(1, '#24243e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle star field
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    const stars = [
      [0.12,0.08],[0.35,0.04],[0.62,0.11],[0.88,0.06],[0.05,0.22],[0.45,0.19],
      [0.75,0.17],[0.92,0.25],[0.28,0.31],[0.57,0.28],[0.82,0.33],[0.18,0.42],
    ];
    for (const [sx,sy] of stars) {
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(this.animT * 0.001 + sx * 10));
      ctx.globalAlpha = pulse;
      ctx.beginPath(); ctx.arc(sx * W, sy * H, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd700';
    ctx.font = `bold ${Math.min(W * 0.1, 52)}px sans-serif`;
    ctx.shadowColor = 'rgba(255,215,0,0.5)';
    ctx.shadowBlur = 20;
    ctx.fillText('JigSwap', W / 2, H * 0.13);
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = `${Math.min(W * 0.04, 18)}px sans-serif`;
    ctx.fillText('Mix two puzzles. Solve the story.', W / 2, H * 0.13 + Math.min(W * 0.06, 32));

    // Scene cards (drawn on canvas)
    this._menuCards = [];
    const cardW = Math.min(W * 0.85, 460);
    const cardH = Math.min(H * 0.13, 72);
    const cardX = (W - cardW) / 2;
    const startY = H * 0.25;
    const gap    = cardH + 14;

    for (let i = 0; i < SCENES.length; i++) {
      const sc = SCENES[i];
      const cy = startY + i * gap;
      this._menuCards.push({ x: cardX, y: cy, w: cardW, h: cardH, scene: sc });

      // Card bg
      const isHover = this._menuHover === i;
      ctx.fillStyle = isHover
        ? 'rgba(255,215,0,0.15)'
        : 'rgba(255,255,255,0.06)';
      _roundRect(ctx, cardX, cy, cardW, cardH, 14);
      ctx.fill();
      ctx.strokeStyle = isHover ? 'rgba(255,215,0,0.6)' : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      _roundRect(ctx, cardX, cy, cardW, cardH, 14);
      ctx.stroke();

      // Emoji
      ctx.font = `${cardH * 0.55}px sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff';
      ctx.fillText(sc.emoji, cardX + 18, cy + cardH * 0.7);

      // Title
      ctx.font = `bold ${Math.min(cardH * 0.32, 18)}px sans-serif`;
      ctx.fillStyle = '#ffd700';
      ctx.fillText(sc.title, cardX + 80, cy + cardH * 0.42);

      // Subtitle
      ctx.font = `${Math.min(cardH * 0.24, 13)}px sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillText(sc.subtitle, cardX + 80, cy + cardH * 0.72);

      // Arrow
      ctx.font = `${cardH * 0.4}px sans-serif`;
      ctx.textAlign = 'right';
      ctx.fillStyle = isHover ? '#ffd700' : 'rgba(255,255,255,0.3)';
      ctx.fillText('›', cardX + cardW - 18, cy + cardH * 0.66);
    }
    ctx.textAlign = 'left';
  }

  // ══════════════════════════════════════════════════════════════════════════
  // INTRO render (uses HTML overlay)
  // ══════════════════════════════════════════════════════════════════════════

  _renderIntro() {
    // Render same background as menu
    this._renderMenu();
    // Overlay is shown via _showIntroOverlay called from state transition
  }

  _showIntroOverlay(scene) {
    const numSwap = scene.swapZones.length;
    this.overlayInner.innerHTML = `
      <div class="overlay-emoji">${scene.emoji}</div>
      <div class="overlay-title">${scene.title}</div>
      <div class="overlay-subtitle">Puzzle Story</div>
      <div class="overlay-story">${scene.story}</div>
      <div class="overlay-hint">
        Your goal: swap <strong>${numSwap} pieces</strong> to complete the scene.
      </div>
      <div class="btn-row">
        <button class="btn btn-primary" id="btn-play">Let's Go! 🧩</button>
        <button class="btn btn-secondary" id="btn-back">← Back</button>
      </div>
    `;
    this.overlay.classList.remove('hidden');
    document.getElementById('btn-play').onclick = () => {
      this.overlay.classList.add('hidden');
      this.state = 'PLAYING';
    };
    document.getElementById('btn-back').onclick = () => {
      this.overlay.classList.add('hidden');
      this.state = 'MENU';
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PLAYING render
  // ══════════════════════════════════════════════════════════════════════════

  _renderPlaying() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    const L = this.layout;
    const t = this.animT;

    // Dark background
    ctx.fillStyle = '#12121e';
    ctx.fillRect(0, 0, W, H);

    // ── Header bar ───────────────────────────────────────────────────────
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, 0, W, L.headerH);
    ctx.fillStyle = '#ffd700';
    ctx.font      = `bold ${Math.min(L.headerH * 0.55, 22)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${this.scene.emoji}  ${this.scene.title}`, W / 2, L.headerH * 0.68);

    // Swap progress text (top-right)
    const filled  = this.scene.swapZones.filter(({ row, col }) =>
      this.boardPieces[row][col].imgSrc === 'B').length;
    const total   = this.scene.swapZones.length;
    ctx.fillStyle = filled === total ? '#69f0ae' : 'rgba(255,255,255,0.5)';
    ctx.font      = `${Math.min(L.headerH * 0.44, 15)}px sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(`${filled} / ${total} swapped`, W - 14, L.headerH * 0.65);

    // ── Board ────────────────────────────────────────────────────────────
    this._renderBoard(t);

    // ── Tray ─────────────────────────────────────────────────────────────
    this._renderTray(t);

    // ── Labels ───────────────────────────────────────────────────────────
    const labelSize = Math.min(L.pieceSize * 0.18, 13);
    ctx.font = `bold ${labelSize}px sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.textAlign = 'center';
    ctx.fillText('SCENE', L.boardX + L.boardSize / 2, L.boardY - 6);
    ctx.fillText('PIECES', L.trayX + L.traySize / 2, L.trayY - 6);

    // ── Footer hint ───────────────────────────────────────────────────────
    const footerY = H - L.footerH;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, footerY, W, L.footerH);
    ctx.fillStyle = 'rgba(255,215,0,0.7)';
    ctx.font      = `${Math.min(L.footerH * 0.5, 14)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(this.scene.hint, W / 2, footerY + L.footerH * 0.65);

    // ── Dragged piece (on top of everything) ─────────────────────────────
    if (this.drag) {
      const d = this.drag;
      const ps = d.fromTray ? L.trayPieceSize : L.pieceSize;
      this._renderPiece(
        d.piece, d.x, d.y, ps, L.pieceSize,
        /* lifted */ true, /* highlight */ false, /* snapAnim */ 0
      );
    }
  }

  // ── Board rendering ──────────────────────────────────────────────────────

  _renderBoard(t) {
    const { ctx } = this;
    const L = this.layout;
    const ps = L.pieceSize;

    // Board backing shadow
    ctx.shadowColor  = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur   = 18;
    ctx.fillStyle    = 'rgba(0,0,0,0.3)';
    _roundRect(ctx, L.boardX - 4, L.boardY - 4, L.boardSize + 8, L.boardSize + 8, 10);
    ctx.fill();
    ctx.shadowBlur = 0;

    for (let r = 0; r < GRID; r++) {
      for (let c = 0; c < GRID; c++) {
        const px = L.boardX + c * ps;
        const py = L.boardY + r * ps;
        const piece = this.boardPieces[r][c];
        const isSwap = this._isSwapZone(r, c);
        const isFilled = isSwap && piece.imgSrc === 'B';

        // Slot background for swap zones (pulsing glow)
        if (isSwap && !isFilled) {
          // Stronger glow when the dragged piece's target is this slot
          const isTarget = this.drag &&
            this.drag.piece.row === r && this.drag.piece.col === c;
          const pulse = isTarget
            ? 0.75
            : 0.35 + 0.35 * Math.sin(t * 0.003 + r + c);
          ctx.fillStyle = isTarget
            ? `rgba(255,255,180,${pulse})`
            : `rgba(255,215,0,${pulse})`;
          this.edgeShape.buildPath(ctx, r, c, px, py, ps, ps);
          ctx.fill();
        }

        // Snap-in flash animation
        const snapA = this.snapAnims.find(a => a.row === r && a.col === c);
        const snapVal = snapA ? Math.max(0, 1 - (t - snapA.t) / 300) : 0;

        // Draw the piece
        if (piece) {
          this._renderPiece(piece, px, py, ps, ps,
            /* lifted */ false,
            /* highlight */ isSwap && !isFilled,
            /* snapAnim */ snapVal
          );
        }
      }
    }
  }

  // ── Tray rendering ───────────────────────────────────────────────────────

  _renderTray(t) {
    const { ctx } = this;
    const L  = this.layout;
    const ps = L.trayPieceSize;

    // Tray backing
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    _roundRect(ctx, L.trayX - 6, L.trayY - 6, L.traySize + 12, L.traySize + 12, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Slot backgrounds
    for (let i = 0; i < GRID * GRID; i++) {
      const tr = Math.floor(i / GRID);
      const tc = i % GRID;
      const tx = L.trayX + tc * ps;
      const ty = L.trayY + tr * ps;

      // Find piece at this display slot
      const piece = this.trayPieces[i];
      if (!piece) {
        // Empty slot (piece was placed)
        ctx.fillStyle = 'rgba(255,255,255,0.04)';
        this.edgeShape.buildPath(ctx, tr, tc, tx, ty, ps, ps);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        this.edgeShape.buildPath(ctx, tr, tc, tx, ty, ps, ps);
        ctx.stroke();
      } else {
        this._renderTrayPiece(piece, tx, ty, ps);
      }
    }
  }

  // ── Piece rendering ───────────────────────────────────────────────────────

  /**
   * Renders a puzzle piece at canvas position (px, py).
   *
   * @param {object}  piece      { imgSrc:'A'|'B', row, col }
   * @param {number}  px         top-left canvas X
   * @param {number}  py         top-left canvas Y
   * @param {number}  ps         piece size for this slot (may differ from image piece size)
   * @param {number}  imgPs      piece size in the source image canvas
   * @param {boolean} lifted     adds drop shadow (dragged state)
   * @param {boolean} highlight  yellow border outline
   * @param {number}  snapVal    0-1 flash on snap-in
   */
  _renderPiece(piece, px, py, ps, imgPs, lifted, highlight, snapVal) {
    const { ctx } = this;
    const src = piece.imgSrc === 'A' ? this.imageA : this.imageB;
    const { row, col } = piece;

    // Scale factor between the image size and display piece size
    const scale = ps / imgPs;

    ctx.save();

    // Drop shadow for lifted pieces
    if (lifted) {
      ctx.shadowColor  = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur   = 18;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 8;
    }

    // ── Clip to piece shape ───────────────────────────────────────────────
    this.edgeShape.buildPath(ctx, row, col, px, py, ps, ps);
    ctx.clip();

    // ── Draw image portion ────────────────────────────────────────────────
    // The source image is (imgPs*GRID) × (imgPs*GRID).
    // We want the (row, col) tile to appear at (px, py).
    // drawImage destination: (px - col*ps, py - row*ps) scaled from source
    ctx.drawImage(
      src,
      0, 0, src.width, src.height,
      px - col * ps, py - row * ps,
      src.width * scale, src.height * scale
    );

    // Snap flash overlay
    if (snapVal > 0) {
      ctx.fillStyle = `rgba(255,255,255,${snapVal * 0.6})`;
      ctx.fillRect(px - ps, py - ps, ps * 3, ps * 3);
    }

    ctx.restore();

    // ── Piece border / outline ────────────────────────────────────────────
    ctx.save();
    this.edgeShape.buildPath(ctx, row, col, px, py, ps, ps);
    if (highlight) {
      const pulse = 0.7 + 0.3 * Math.sin(this.animT * 0.005);
      ctx.strokeStyle = `rgba(255,215,0,${pulse})`;
      ctx.lineWidth   = 2.5;
    } else if (lifted) {
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth   = 2;
    } else {
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth   = 1;
    }
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Renders a tray piece using the piece's own jigsaw shape so the player
   * can see the actual tab/blank pattern and match it to the board.
   */
  _renderTrayPiece(piece, tx, ty, ps) {
    const { ctx } = this;
    const src   = this.imageB;
    const imgPs = this.layout.pieceSize;
    const scale = ps / imgPs;

    // Highlight the tray piece if the current drag matches it (shouldn't happen,
    // but guard), or if the dragged piece's target slot matches this piece.
    const isTarget = this.drag &&
      this.drag.piece.row === piece.row &&
      this.drag.piece.col === piece.col;

    ctx.save();
    // Use the piece's OWN jigsaw shape for clip (shows real interlocking profile)
    this.edgeShape.buildPath(ctx, piece.row, piece.col, tx, ty, ps, ps);
    ctx.clip();

    ctx.drawImage(
      src,
      0, 0, src.width, src.height,
      tx - piece.col * ps, ty - piece.row * ps,
      src.width * scale, src.height * scale
    );

    ctx.restore();

    // Border
    ctx.save();
    this.edgeShape.buildPath(ctx, piece.row, piece.col, tx, ty, ps, ps);
    ctx.strokeStyle = isTarget ? 'rgba(255,215,0,0.8)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth   = isTarget ? 2 : 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // WIN render
  // ══════════════════════════════════════════════════════════════════════════

  _renderWin() {
    const { ctx, canvas } = this;
    const W = canvas.width, H = canvas.height;
    const elapsed = this.animT - this.winAnimStart;

    // Draw playing state behind the overlay
    this._renderPlaying();

    // Celebration radial sweep
    const prog = Math.min(1, elapsed / 800);
    const glow = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W,H) * 0.8);
    glow.addColorStop(0, `rgba(255,215,0,${0.25 * prog})`);
    glow.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Confetti particles
    if (elapsed < 3000) {
      this._renderConfetti(elapsed);
    }
  }

  _renderConfetti(elapsed) {
    const { ctx, canvas } = this;
    const colors = ['#ffd700','#ff6b6b','#69f0ae','#40c4ff','#ea80fc','#ff8a65'];
    // Use elapsed as deterministic seed-ish for position
    for (let i = 0; i < 40; i++) {
      const seed = (i * 137.508) % 1;
      const seed2 = (i * 239.101) % 1;
      const seed3 = (i * 331.4)   % 1;
      const x = ((seed + elapsed * 0.00008 * (0.5 + seed2 * 0.5)) % 1) * canvas.width;
      const y = ((seed2 + elapsed * 0.0002  * (0.3 + seed3 * 0.4)) % 1) * canvas.height;
      const size = 5 + seed3 * 8;
      const rot  = elapsed * 0.003 * (1 + seed * 2);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = Math.max(0, 1 - elapsed / 3000);
      ctx.fillRect(-size / 2, -size / 4, size, size / 2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  _showWinOverlay() {
    this.overlayInner.innerHTML = `
      <div class="win-stars">⭐⭐⭐</div>
      <div class="overlay-title">You did it!</div>
      <div class="overlay-story">${this.scene.win}</div>
      <div class="btn-row">
        <button class="btn btn-primary" id="btn-menu">← All Scenes</button>
        <button class="btn btn-secondary" id="btn-retry">Play Again</button>
      </div>
    `;
    this.overlay.classList.remove('hidden');
    document.getElementById('btn-menu').onclick = () => {
      this.overlay.classList.add('hidden');
      this.state = 'MENU';
    };
    document.getElementById('btn-retry').onclick = () => {
      this.overlay.classList.add('hidden');
      this._loadScene(this.scene);
      this.state = 'PLAYING';
    };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Pointer input
  // ══════════════════════════════════════════════════════════════════════════

  _canvasPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width  / rect.width;
    const scaleY = this.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top)  * scaleY,
    };
  }

  _onDown(e) {
    if (e.pointerType === 'touch') e.preventDefault();
    const { x, y } = this._canvasPoint(e);

    if (this.state === 'MENU') {
      this._menuClick(x, y);
      return;
    }
    if (this.state !== 'PLAYING') return;

    // Try to pick up a tray piece
    const trayPick = this._hitTestTray(x, y);
    if (trayPick !== null) {
      const piece = this.trayPieces[trayPick];
      if (!piece) return;
      const L  = this.layout;
      const ps = L.trayPieceSize;
      const tr = Math.floor(trayPick / GRID);
      const tc = trayPick % GRID;
      const tx = L.trayX + tc * ps;
      const ty = L.trayY + tr * ps;

      this.trayPieces[trayPick] = null; // remove from tray (will restore if not placed)
      this.drag = {
        piece,
        x: tx, y: ty,
        offX: x - tx, offY: y - ty,
        fromTray: true,
        fromTrayIdx: trayPick,
        fromSlot: null,
      };
      this.canvas.setPointerCapture(e.pointerId);
      return;
    }

    // Try to pick up an Image B piece from the board
    const boardPick = this._hitTestBoard(x, y);
    if (boardPick) {
      const { row, col } = boardPick;
      const piece = this.boardPieces[row][col];
      if (piece.imgSrc !== 'B') return; // can't pick up A pieces

      const L  = this.layout;
      const ps = L.pieceSize;
      const px = L.boardX + col * ps;
      const py = L.boardY + row * ps;

      // Restore the Image A piece underneath
      this.boardPieces[row][col] = { imgSrc: 'A', row, col };

      this.drag = {
        piece,
        x: px, y: py,
        offX: x - px, offY: y - py,
        fromTray: false,
        fromTrayIdx: null,
        fromSlot: { row, col },
      };
      this.canvas.setPointerCapture(e.pointerId);
    }
  }

  _onMove(e) {
    if (!this.drag) {
      // Update hover for menu
      if (this.state === 'MENU' && this._menuCards) {
        const { x, y } = this._canvasPoint(e);
        this._menuHover = this._menuCards.findIndex(
          c => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h
        );
      }
      return;
    }
    const { x, y } = this._canvasPoint(e);
    this.drag.x = x - this.drag.offX;
    this.drag.y = y - this.drag.offY;
  }

  _onUp(e) {
    if (!this.drag) return;
    const { x, y } = this._canvasPoint(e);

    const slot = this._nearestBoardSlot(x, y);
    let placed  = false;

    if (slot) {
      const { row, col } = slot;
      const existing = this.boardPieces[row][col];

      if (this._isSwapZone(row, col) && existing.imgSrc === 'A') {
        // Valid drop: place the piece
        this.boardPieces[row][col] = this.drag.piece;
        this.snapAnims.push({ row, col, t: this.animT });
        placed = true;

        // Check win
        if (this._checkWin()) {
          this.state = 'WIN';
          this.winAnimStart = this.animT;
          setTimeout(() => this._showWinOverlay(), 900);
        }
      }
    }

    if (!placed) {
      // Return to tray
      if (this.drag.fromTray) {
        this.trayPieces[this.drag.fromTrayIdx] = this.drag.piece;
      } else {
        // Was picked from board — find first open tray slot
        const idx = this.trayPieces.indexOf(null);
        if (idx !== -1) {
          this.trayPieces[idx] = this.drag.piece;
        } else {
          this.trayPieces.push(this.drag.piece);
        }
      }
      // Wrong-drop shake animation
      this.wrongAnims.push({ x, y, t: this.animT });
    }

    this.drag = null;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Hit testing
  // ══════════════════════════════════════════════════════════════════════════

  _hitTestTray(x, y) {
    const L = this.layout;
    const ps = L.trayPieceSize;
    if (x < L.trayX || x > L.trayX + L.traySize) return null;
    if (y < L.trayY || y > L.trayY + L.traySize) return null;
    const tc = Math.floor((x - L.trayX) / ps);
    const tr = Math.floor((y - L.trayY) / ps);
    if (tc < 0 || tc >= GRID || tr < 0 || tr >= GRID) return null;
    return tr * GRID + tc;
  }

  _hitTestBoard(x, y) {
    const L = this.layout;
    const ps = L.pieceSize;
    if (x < L.boardX || x > L.boardX + L.boardSize) return null;
    if (y < L.boardY || y > L.boardY + L.boardSize) return null;
    const col = Math.floor((x - L.boardX) / ps);
    const row = Math.floor((y - L.boardY) / ps);
    if (col < 0 || col >= GRID || row < 0 || row >= GRID) return null;
    return { row, col };
  }

  /**
   * Returns the piece's correct board slot if it's within snap distance,
   * or null if out of range / not a valid swap zone / already filled.
   *
   * Pieces are position-locked: piece (r,c) can only land on slot (r,c).
   * This ensures the assembled mix always looks correct.
   */
  _nearestBoardSlot(x, y) {
    const L     = this.layout;
    const ps    = L.pieceSize;
    const piece = this.drag.piece;

    // Only allow the exact matching slot
    const { row, col } = piece;
    if (!this._isSwapZone(row, col)) return null;
    if (this.boardPieces[row][col].imgSrc !== 'A') return null;

    const slotCx = L.boardX + col * ps + ps / 2;
    const slotCy = L.boardY + row * ps + ps / 2;

    const dragPs = this.drag.fromTray ? L.trayPieceSize : ps;
    const dragCx = this.drag.x + dragPs / 2;
    const dragCy = this.drag.y + dragPs / 2;

    const dist = Math.hypot(dragCx - slotCx, dragCy - slotCy);
    return dist < ps * 0.85 ? { row, col } : null;
  }

  _isSwapZone(row, col) {
    return this.scene.swapZones.some(z => z.row === row && z.col === col);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Menu interactions
  // ══════════════════════════════════════════════════════════════════════════

  _menuClick(x, y) {
    if (!this._menuCards) return;
    for (const card of this._menuCards) {
      if (x >= card.x && x <= card.x + card.w && y >= card.y && y <= card.y + card.h) {
        this._loadScene(card.scene);
        this.state = 'INTRO';
        this._showIntroOverlay(card.scene);
        return;
      }
    }
  }
}

// ── Private canvas helper ──────────────────────────────────────────────────

function _roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x,     y + h, x,     y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x,     y,     x + r, y);
  ctx.closePath();
}
