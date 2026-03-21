/**
 * main.js — JigSwap entry point
 *
 * Instantiates the Game once the DOM is ready and wires up the canvas
 * and overlay elements.
 */

import { Game } from './Game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas       = document.getElementById('game-canvas');
  const overlay      = document.getElementById('overlay');
  const overlayInner = document.getElementById('overlay-inner');

  // Kick everything off
  new Game(canvas, overlay, overlayInner);
});
