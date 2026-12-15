// levels.js — the three hunts: palette, par time and the differences.
//
// Each difference names a mod id that scene.js understands, the anchor point
// its click circle sits on, and a fair radius: generous on level 1, tighter
// as the changes get subtler. Difficulty rises by kind, not just count —
// level 1 removes whole things, level 2 recolours and thins, level 3 nudges.

import { ANCHORS } from './scene.js';

function difference(id, anchor, radius, label) {
  return { id, x: ANCHORS[anchor].x, y: ANCHORS[anchor].y, radius, label };
}

export const LEVELS = [
  {
    name: 'Level 1 · Dusk Village',
    shortName: 'Dusk Village',
    seed: 12345,
    starCount: 70,
    festival: false,
    parSeconds: 120,
    hints: 3,
    palette: {
      skyTop: '#2e2a63', skyBottom: '#c96f4a', cloud: 'rgba(255, 214, 190, 0.85)',
      mountain: '#4a3f78', grassTop: '#3f7d4e', grassBottom: '#2c5a38',
      riverTop: '#3a6ea8', riverBottom: '#274b78',
      roofA: '#b5503c', roofB: '#8a4a6b', roofC: '#c96f35',
      pine: '#2e6b46', leaf: '#3f8a52', leafDark: '#2f6b3e',
      dragon: '#57b06b', dragonDark: '#3f8a52',
    },
    differences: [
      difference('moon-crescent', 'moon', 34, 'The moon is a crescent'),
      difference('tail-flame-off', 'dragonTail', 30, 'The dragon\'s tail flame is out'),
      difference('window-left-dark', 'windowLeft', 28, 'A cottage window went dark'),
      difference('apples-gone', 'appleTree', 40, 'The apples are gone from the tree'),
      difference('lantern-colour', 'lanterns', 30, 'One lantern changed colour'),
      difference('boat-gone', 'boat', 42, 'The little boat sailed away'),
      difference('extra-cloud', 'extraCloud', 44, 'An extra cloud drifted in'),
    ],
  },
  {
    name: 'Level 2 · Lantern Festival',
    shortName: 'Lantern Festival',
    seed: 777,
    starCount: 110,
    festival: true,
    parSeconds: 150,
    hints: 3,
    palette: {
      skyTop: '#241b52', skyBottom: '#8a4a7d', cloud: 'rgba(240, 205, 235, 0.8)',
      mountain: '#3d3468', grassTop: '#356b45', grassBottom: '#244c30',
      riverTop: '#33598f', riverBottom: '#203d66',
      roofA: '#a8483a', roofB: '#7d4060', roofC: '#b55f30',
      pine: '#27603c', leaf: '#37804a', leafDark: '#2a5f36',
      dragon: '#4ea862', dragonDark: '#387a48',
    },
    differences: [
      difference('roof-left-blue', 'roofLeft', 36, 'The left roof turned blue'),
      difference('smoke-off', 'smoke', 32, 'The chimney stopped smoking'),
      difference('bird-gone', 'birds', 28, 'One bird flew off'),
      difference('wing-spot-gone', 'dragonWing', 28, 'A spot vanished from the wing'),
      difference('door-green', 'doorMid', 30, 'The middle door is green now'),
      difference('lantern-gone', 'lanterns', 30, 'A festival lantern is missing'),
      difference('flowers-purple', 'flowers', 38, 'The flower bed turned purple'),
      difference('fence-post-gone', 'fence', 26, 'A fence post is missing'),
    ],
  },
  {
    name: 'Level 3 · Starry Night',
    shortName: 'Starry Night',
    seed: 20261215,
    starCount: 190,
    festival: true,
    parSeconds: 180,
    hints: 3,
    palette: {
      skyTop: '#141038', skyBottom: '#463a7d', cloud: 'rgba(200, 195, 240, 0.75)',
      mountain: '#2e2757', grassTop: '#2c5a3a', grassBottom: '#1d4028',
      riverTop: '#2a4a7d', riverBottom: '#1a3054',
      roofA: '#96402f', roofB: '#6b3550', roofC: '#a35228',
      pine: '#1f5233', leaf: '#2f7040', leafDark: '#24522e',
      dragon: '#45a05c', dragonDark: '#2f7040',
    },
    differences: [
      difference('bright-star-gone', 'brightStar', 26, 'The brightest star winked out'),
      difference('horn-short', 'dragonHorn', 26, 'The dragon\'s horn is shorter'),
      difference('eye-closed', 'dragonEye', 24, 'The dragon closed its eye'),
      difference('belly-stripe', 'dragonBelly', 34, 'The belly stripes turned pink'),
      difference('snow-cap-small', 'snowCap', 30, 'The snow cap shrank'),
      difference('window-mid-shade', 'windowMid', 26, 'A window glows a deeper amber'),
      difference('cat-gone', 'cat', 28, 'The roof cat went home'),
      difference('apples-gold', 'appleTree', 38, 'The apples turned to gold'),
      difference('sign-flip', 'signpost', 30, 'The signpost points the other way'),
      difference('reflection-gone', 'reflection', 34, 'The moonlight left the river'),
    ],
  },
];

// Extra changes scene.js can paint, kept ready for future levels:
// cloud-right-gone, window-mid-dark, window-right-dark, roof-right-teal,
// bridge-plank-red.
