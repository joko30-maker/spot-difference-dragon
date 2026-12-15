// main.js — boot and screen flow for Dragon Village: Spot the Difference.
//
// Owns the overlay screens (start, pause, level complete, game won), the
// level-to-level progression and the keyboard. The hunt itself — pictures,
// markers, timer, hints — lives in game.js; this file only steers it.

import { LEVELS } from './levels.js';
import { Hunt, formatTime } from './game.js';
import { playLevelComplete, playGameWon } from './audio.js';

const dom = {
  panelLeft: document.getElementById('panel-left'),
  panelRight: document.getElementById('panel-right'),
  wrapLeft: document.querySelectorAll('.panel-wrap')[0],
  wrapRight: document.querySelectorAll('.panel-wrap')[1],
  levelName: document.getElementById('level-name'),
  foundCount: document.getElementById('found-count'),
  totalCount: document.getElementById('total-count'),
  leftCount: document.getElementById('left-count'),
  progressDots: document.getElementById('progress-dots'),
  parFill: document.getElementById('par-fill'),
  timer: document.getElementById('timer'),
  parTime: document.getElementById('par-time'),
  mistakes: document.getElementById('mistakes'),
  hintBtn: document.getElementById('hint-btn'),
  pauseBtn: document.getElementById('pause-btn'),
  restartBtn: document.getElementById('restart-btn'),
  hintsLeft: document.getElementById('hints-left'),
  message: document.getElementById('message'),
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayText: document.getElementById('overlay-text'),
  overlayStars: document.getElementById('overlay-stars'),
  overlayButtons: document.getElementById('overlay-buttons'),
};

let levelIndex = 0;
let totalSeconds = 0;
let totalStars = 0;
let screen = 'start'; // start | playing | paused | complete | won

const hunt = new Hunt(dom, onLevelComplete);

function showOverlay(title, text, stars, buttons) {
  dom.overlayTitle.textContent = title;
  dom.overlayText.textContent = text;
  dom.overlayStars.innerHTML = stars === null ? ''
    : '★'.repeat(stars) + `<span class="dim">${'★'.repeat(3 - stars)}</span>`;
  dom.overlayButtons.innerHTML = '';
  for (const button of buttons) {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = button.label;
    el.addEventListener('click', button.onClick);
    dom.overlayButtons.appendChild(el);
  }
  dom.overlay.classList.remove('hidden');
}

function hideOverlay() {
  dom.overlay.classList.add('hidden');
}

function showStartScreen() {
  screen = 'start';
  // Paint level 1 behind the card so the village is alive from the start.
  hunt.startLevel(LEVELS[0]);
  hunt.setPaused(true);
  showOverlay(
    'Dragon Village',
    'Spot the Difference\n\nA friendly dragon watches over the village at dusk — ' +
    'but someone has been meddling with the picture on the right.\n\n' +
    'Click each difference on either picture to ring it. ' +
    'Wrong clicks add 5 seconds. You have 3 hints per level (H). ' +
    'Three levels: Dusk Village, Lantern Festival, then Starry Night.',
    null,
    [
      { label: '▶  Start Level 1', onClick: () => beginLevel(0) },
      { label: 'Level 2', onClick: () => beginLevel(1) },
      { label: 'Level 3', onClick: () => beginLevel(2) },
    ],
  );
}

function beginLevel(index) {
  levelIndex = index;
  if (index === 0) {
    totalSeconds = 0;
    totalStars = 0;
  }
  screen = 'playing';
  hideOverlay();
  hunt.startLevel(LEVELS[index]);
}

function onLevelComplete(result) {
  totalSeconds += result.seconds;
  totalStars += result.stars;
  const isLast = levelIndex === LEVELS.length - 1;
  if (isLast) {
    screen = 'won';
    playGameWon();
    showOverlay(
      'Village Restored!',
      `You found every difference in all three pictures.\n\n` +
      `Total time ${formatTime(totalSeconds)} · ${totalStars} of 9 stars\n` +
      `The dragon can sleep soundly tonight.`,
      Math.min(3, Math.round(totalStars / 3)),
      [
        { label: '↻  Play Again', onClick: () => beginLevel(0) },
        { label: 'Level Select', onClick: showStartScreen },
      ],
    );
    return;
  }
  screen = 'complete';
  playLevelComplete();
  showOverlay(
    `${result.level.shortName} Complete!`,
    `All ${result.level.differences.length} differences found in ${formatTime(result.seconds)} ` +
    `(par ${formatTime(result.level.parSeconds)}).\n` +
    `Mistakes: ${result.mistakes} · Hints used: ${result.hintsUsed}`,
    result.stars,
    [
      { label: `Next: ${LEVELS[levelIndex + 1].shortName} ▶`, onClick: () => beginLevel(levelIndex + 1) },
      { label: 'Replay Level', onClick: () => beginLevel(levelIndex) },
    ],
  );
}

function togglePause() {
  if (screen === 'playing') {
    screen = 'paused';
    hunt.setPaused(true);
    showOverlay(
      'Paused',
      `${LEVELS[levelIndex].name}\n${hunt.remaining} differences still hiding. ` +
      `Time so far ${formatTime(hunt.totalSeconds)}.`,
      null,
      [
        { label: '▶  Resume', onClick: togglePause },
        { label: '↻  Restart Level', onClick: () => beginLevel(levelIndex) },
        { label: 'Level Select', onClick: showStartScreen },
      ],
    );
  } else if (screen === 'paused') {
    screen = 'playing';
    hideOverlay();
    hunt.setPaused(false);
  }
}

dom.hintBtn.addEventListener('click', () => hunt.useHint());
dom.pauseBtn.addEventListener('click', togglePause);
dom.restartBtn.addEventListener('click', () => {
  if (screen === 'playing' || screen === 'paused') beginLevel(levelIndex);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') hunt.useHint();
  else if (key === 'r' && (screen === 'playing' || screen === 'paused')) beginLevel(levelIndex);
  else if (key === 'escape') togglePause();
});

showStartScreen();
