// game.js — one hunt in progress: state, rendering and click judging.
//
// The two pictures are painted once per level onto offscreen canvases; each
// animation frame blits them and draws the living layer on top — pulsing
// rings on found differences, particle bursts, the hint pulse, a wrong-click
// cross and the player's cursor ring. The timer, counter and progress dots
// are DOM, updated from here.

import { drawScene, PANEL_W, PANEL_H } from './scene.js';
import { playFound, playMistake, playHint } from './audio.js';

const WRONG_PENALTY_SECONDS = 5;

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export class Hunt {
  constructor(dom, onLevelComplete) {
    this.dom = dom;
    this.onLevelComplete = onLevelComplete;
    this.level = null;
    this.found = new Set();
    this.markers = [];      // {x, y, bornAt} one per found difference
    this.particles = [];    // sparkles from the latest find
    this.wrongMark = null;  // {x, y, panel, bornAt}
    this.hintMark = null;   // {x, y, bornAt}
    this.floatLabel = null; // {x, y, text, bornAt}
    this.cursor = null;     // {x, y, panel}
    this.elapsed = 0;
    this.penalty = 0;
    this.mistakes = 0;
    this.hintsLeft = 0;
    this.running = false;
    this.paused = false;
    this.lastTick = null;
    this.rafId = null;
    this.sceneLeft = document.createElement('canvas');
    this.sceneRight = document.createElement('canvas');
    for (const c of [this.sceneLeft, this.sceneRight]) {
      c.width = PANEL_W;
      c.height = PANEL_H;
    }
    this.bindInput();
  }

  // ---- level lifecycle -------------------------------------------------

  startLevel(level) {
    this.level = level;
    this.found = new Set();
    this.markers = [];
    this.particles = [];
    this.wrongMark = null;
    this.hintMark = null;
    this.elapsed = 0;
    this.penalty = 0;
    this.mistakes = 0;
    this.hintsLeft = level.hints;
    this.running = true;
    this.paused = false;
    this.lastTick = null;

    drawScene(this.sceneLeft.getContext('2d'), level, new Set());
    drawScene(
      this.sceneRight.getContext('2d'),
      level,
      new Set(level.differences.map((d) => d.id)),
    );
    this.refreshHud();
    this.setMessage(`Find ${level.differences.length} differences!`, false);
    this.startLoop();
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  setPaused(paused) {
    this.paused = paused;
    this.lastTick = null;
  }

  get totalSeconds() {
    return this.elapsed + this.penalty;
  }

  get remaining() {
    return this.level.differences.length - this.found.size;
  }

  // ---- input -----------------------------------------------------------

  bindInput() {
    const panels = [
      { canvas: this.dom.panelLeft, side: 'left' },
      { canvas: this.dom.panelRight, side: 'right' },
    ];
    for (const { canvas, side } of panels) {
      canvas.addEventListener('click', (event) => {
        const point = this.toPanelPoint(canvas, event);
        this.judgeClick(point.x, point.y, side);
      });
      canvas.addEventListener('mousemove', (event) => {
        const point = this.toPanelPoint(canvas, event);
        this.cursor = { x: point.x, y: point.y, panel: side };
      });
      canvas.addEventListener('mouseleave', () => {
        if (this.cursor && this.cursor.panel === side) this.cursor = null;
      });
    }
  }

  toPanelPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
      y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
    };
  }

  judgeClick(x, y, side) {
    if (!this.running || this.paused || this.remaining === 0) return;
    const hit = this.level.differences.find((d) =>
      !this.found.has(d.id) &&
      Math.hypot(d.x - x, d.y - y) <= d.radius);
    if (hit) {
      this.found.add(hit.id);
      this.markers.push({ x: hit.x, y: hit.y, bornAt: performance.now() });
      this.floatLabel = { x: hit.x, y: hit.y, text: hit.label, bornAt: performance.now() };
      this.burst(hit.x, hit.y);
      playFound(this.found.size - 1);
      this.setMessage(`Found: ${hit.label}!`, false);
      this.refreshHud();
      if (this.remaining === 0) this.finishLevel();
    } else {
      this.mistakes += 1;
      this.penalty += WRONG_PENALTY_SECONDS;
      this.wrongMark = { x, y, panel: side, bornAt: performance.now() };
      playMistake();
      const wrap = side === 'left' ? this.dom.wrapLeft : this.dom.wrapRight;
      wrap.classList.remove('shake');
      void wrap.offsetWidth; // restart the shake animation
      wrap.classList.add('shake');
      this.setMessage(`Not there — +${WRONG_PENALTY_SECONDS}s`, true);
      this.refreshHud();
    }
  }

  useHint() {
    if (!this.running || this.paused || this.hintsLeft === 0 || this.remaining === 0) return;
    const unfound = this.level.differences.filter((d) => !this.found.has(d.id));
    const pick = unfound[Math.floor(Math.random() * unfound.length)];
    this.hintsLeft -= 1;
    this.hintMark = { x: pick.x, y: pick.y, bornAt: performance.now() };
    playHint();
    this.setMessage('A hint glows on both pictures…', false);
    this.refreshHud();
  }

  finishLevel() {
    this.running = false;
    const seconds = this.totalSeconds;
    const stars = seconds <= this.level.parSeconds && this.mistakes <= 2 ? 3
      : seconds <= this.level.parSeconds * 1.6 ? 2 : 1;
    this.onLevelComplete({
      level: this.level,
      seconds,
      mistakes: this.mistakes,
      hintsUsed: this.level.hints - this.hintsLeft,
      stars,
    });
  }

  // ---- effects ---------------------------------------------------------

  burst(x, y) {
    const colours = ['#ffd98a', '#7ee787', '#ffffff', '#ff9de2'];
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 40 + Math.random() * 90;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        bornAt: performance.now(),
        life: 650 + Math.random() * 450,
        colour: colours[i % colours.length],
      });
    }
  }

  // ---- HUD -------------------------------------------------------------

  setMessage(text, isBad) {
    this.dom.message.textContent = text;
    this.dom.message.classList.toggle('bad', isBad);
  }

  refreshHud() {
    const total = this.level.differences.length;
    this.dom.levelName.textContent = this.level.name;
    this.dom.foundCount.textContent = String(this.found.size);
    this.dom.totalCount.textContent = String(total);
    this.dom.leftCount.textContent = String(this.remaining);
    this.dom.parTime.textContent = formatTime(this.level.parSeconds);
    this.dom.mistakes.textContent = String(this.mistakes);
    this.dom.hintsLeft.textContent = `(${this.hintsLeft})`;
    this.dom.hintBtn.disabled = this.hintsLeft === 0;
    this.dom.progressDots.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.className = i < this.found.size ? 'dot found' : 'dot';
      this.dom.progressDots.appendChild(dot);
    }
    this.refreshTimer();
  }

  refreshTimer() {
    this.dom.timer.textContent = formatTime(this.totalSeconds);
    const overPar = this.totalSeconds > this.level.parSeconds;
    this.dom.timer.classList.toggle('over-par', overPar);
    if (this.dom.parFill) {
      const fraction = Math.min(1, this.totalSeconds / this.level.parSeconds);
      this.dom.parFill.style.width = `${(fraction * 100).toFixed(1)}%`;
      this.dom.parFill.classList.toggle('over-par', overPar);
    }
  }

  // ---- render loop -----------------------------------------------------

  startLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const tick = (now) => {
      if (this.lastTick !== null && this.running && !this.paused) {
        this.elapsed += (now - this.lastTick) / 1000;
        this.refreshTimer();
      }
      this.lastTick = now;
      this.draw(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  draw(now) {
    this.drawPanel(this.dom.panelLeft, this.sceneLeft, 'left', now);
    this.drawPanel(this.dom.panelRight, this.sceneRight, 'right', now);
  }

  drawPanel(canvas, scene, side, now) {
    const ctx = canvas.getContext('2d');
    ctx.drawImage(scene, 0, 0);

    // Rings on every found difference, on both pictures.
    for (const marker of this.markers) {
      const age = (now - marker.bornAt) / 1000;
      const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.45 : 1;
      const pulse = 1 + Math.sin(now / 380 + marker.x) * 0.05;
      const r = 26 * pop * pulse;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(marker.x, marker.y, r + 2.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#2fbf5a';
      ctx.beginPath();
      ctx.arc(marker.x, marker.y, r, 0, Math.PI * 2);
      ctx.stroke();
      // A small tick badge at the ring's shoulder.
      circleBadge(ctx, marker.x + r * 0.72, marker.y - r * 0.72);
    }

    // Floating label naming the latest find, drifting up as it fades.
    if (this.floatLabel) {
      const age = (now - this.floatLabel.bornAt) / 1000;
      if (age > 1.8) {
        this.floatLabel = null;
      } else {
        const { x, y, text } = this.floatLabel;
        ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
        ctx.textAlign = 'center';
        const labelY = Math.max(20, y - 42 - age * 14);
        const labelX = Math.min(PANEL_W - 110, Math.max(110, x));
        ctx.globalAlpha = Math.min(1, (1.8 - age) / 0.5);
        const w = ctx.measureText(text).width + 20;
        ctx.fillStyle = 'rgba(24, 18, 48, 0.85)';
        ctx.beginPath();
        ctx.roundRect(labelX - w / 2, labelY - 17, w, 26, 13);
        ctx.fill();
        ctx.strokeStyle = '#7ee787';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, labelX, labelY);
        ctx.globalAlpha = 1;
      }
    }

    // Sparkles from the latest find.
    this.particles = this.particles.filter((p) => now - p.bornAt < p.life);
    for (const p of this.particles) {
      const t = (now - p.bornAt) / 1000;
      const x = p.x + p.vx * t;
      const y = p.y + p.vy * t + 130 * t * t;
      ctx.globalAlpha = Math.max(0, 1 - (now - p.bornAt) / p.life);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Hint: an expanding golden pulse, three beats, on both pictures.
    if (this.hintMark) {
      const age = (now - this.hintMark.bornAt) / 1000;
      if (age > 2.4) {
        this.hintMark = null;
      } else {
        const beat = (age % 0.8) / 0.8;
        ctx.lineWidth = 4;
        ctx.strokeStyle = `rgba(255, 210, 60, ${1 - beat})`;
        ctx.beginPath();
        ctx.arc(this.hintMark.x, this.hintMark.y, 16 + beat * 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 210, 60, 0.9)';
        ctx.beginPath();
        ctx.arc(this.hintMark.x, this.hintMark.y, 15, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Wrong click: a red cross that fades where the player clicked.
    if (this.wrongMark && this.wrongMark.panel === side) {
      const age = (now - this.wrongMark.bornAt) / 1000;
      if (age > 0.7) {
        this.wrongMark = null;
      } else {
        const { x, y } = this.wrongMark;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(255, 80, 70, ${1 - age / 0.7})`;
        ctx.beginPath();
        ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
        ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
        ctx.stroke();
      }
    }

    // Cursor ring so the player can aim precisely.
    if (this.cursor && this.cursor.panel === side && this.running && !this.paused) {
      const { x, y } = this.cursor;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(x, y, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(30, 22, 52, 0.8)';
      ctx.beginPath();
      ctx.arc(x, y, 19.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function circleBadge(ctx, x, y) {
  ctx.fillStyle = '#2fbf5a';
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, y);
  ctx.lineTo(x - 1, y + 3.4);
  ctx.lineTo(x + 4.4, y - 3.6);
  ctx.stroke();
}
