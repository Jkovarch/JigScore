/**
 * scenes.js
 *
 * Scene data definitions.
 * Each scene has:
 *   id          — unique string
 *   emoji       — displayed on menu card
 *   title       — short title
 *   subtitle    — one-line tagline (menu)
 *   story       — intro paragraph shown before gameplay
 *   hint        — in-game instruction shown at bottom of screen
 *   win         — text shown on victory screen
 *   seed        — RNG seed for EdgeShape (same value → same piece shapes for both images)
 *   swapZones   — array of {row, col} positions that the player must fill with Image B pieces
 *   drawImageA  — function(ctx, size) drawing the "problem" image
 *   drawImageB  — function(ctx, size) drawing the "solution" image
 */

import {
  drawOceanKid,
  drawLifeSaver,
  drawDarkRoom,
  drawLitRoom,
  drawWiltingGarden,
  drawRainyGarden,
} from './SceneImages.js';

// Helper: generate all (row, col) pairs for given rows/cols arrays
function zone(rows, cols) {
  const out = [];
  for (const r of rows) for (const c of cols) out.push({ row: r, col: c });
  return out;
}

export const SCENES = [
  {
    id: 'rescue',
    emoji: '🌊',
    title: 'Save Leo!',
    subtitle: 'A child is struggling in the waves…',
    story:
      'Leo went for a swim but got caught in the current! ' +
      'He\'s panicking in the middle of the ocean. ' +
      'A life saver ring is floating nearby — ' +
      'swap the water pieces around him with pieces of the ring to bring it to his rescue!',
    hint: 'Place life saver ring pieces on the glowing water slots around Leo!',
    win:  'Leo grabbed the ring and was pulled to safety! 🎉',
    seed: 42,
    // Swap zones: the 12 outer pieces — the ring wraps around Leo (centre 2×2)
    swapZones: zone([0,1,2,3], [0,1,2,3]).filter(
      ({ row, col }) => !(row === 1 && col === 1) &&
                        !(row === 1 && col === 2) &&
                        !(row === 2 && col === 1) &&
                        !(row === 2 && col === 2)
    ),
    drawImageA: drawOceanKid,
    drawImageB: drawLifeSaver,
  },

  {
    id: 'light',
    emoji: '💡',
    title: 'Let There Be Light',
    subtitle: 'Someone is struggling to read in the dark…',
    story:
      'Sam has been trying to read for hours but the room is pitch black. ' +
      'There\'s a bright, cosy version of the same room somewhere — it has a beautiful floor lamp! ' +
      'Replace the dark upper pieces of the room with the lit ones to switch on the light.',
    hint: 'Place the lit room pieces on the glowing upper slots to illuminate the study!',
    win:  'The lamp is on and Sam can finally read! 📚✨',
    seed: 7,
    // Swap zones: top two rows (8 pieces) — ceiling / upper room gets the lamp light
    swapZones: zone([0, 1], [0, 1, 2, 3]),
    drawImageA: drawDarkRoom,
    drawImageB: drawLitRoom,
  },

  {
    id: 'garden',
    emoji: '🌸',
    title: 'Save the Garden',
    subtitle: 'The flowers are wilting under a scorching sun…',
    story:
      'Mia\'s garden is dying of thirst. The sun is merciless and the earth is cracked. ' +
      'Dark rain clouds are gathering just above — ' +
      'replace the harsh sunny sky pieces with the rain cloud pieces to bring the storm in!',
    hint: 'Swap the sky pieces with rain cloud pieces to water the garden!',
    win:  'The rain has arrived! Mia\'s flowers will bloom again! 🌺🌧️',
    seed: 99,
    // Swap zones: top two rows (8 pieces) — sky area
    swapZones: zone([0, 1], [0, 1, 2, 3]),
    drawImageA: drawWiltingGarden,
    drawImageB: drawRainyGarden,
  },
];
