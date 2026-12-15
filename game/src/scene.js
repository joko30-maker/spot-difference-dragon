// scene.js — draws the Dragon Village picture on a 560x420 canvas.
//
// The same drawing code paints both panels. The right panel passes a set of
// "mods" (difference ids from levels.js); each element that can differ checks
// the set and paints its changed form. Everything is deterministic: stars and
// flowers come from a seeded generator, so the two panels match exactly
// except where a mod says otherwise.

export const PANEL_W = 560;
export const PANEL_H = 420;

// Anchor points of every element a difference can touch. levels.js places
// each difference's click circle on one of these.
export const ANCHORS = {
  moon:        { x: 492, y: 56 },
  brightStar:  { x: 66,  y: 44 },
  cloudLeft:   { x: 118, y: 66 },
  cloudRight:  { x: 352, y: 42 },
  extraCloud:  { x: 448, y: 128 },
  birds:       { x: 200, y: 58 },
  dragonHorn:  { x: 330, y: 70 },
  dragonWing:  { x: 254, y: 56 },
  dragonBelly: { x: 262, y: 128 },
  dragonTail:  { x: 120, y: 126 },
  dragonEye:   { x: 322, y: 96 },
  smoke:       { x: 118, y: 206 },
  roofLeft:    { x: 90,  y: 244 },
  windowLeft:  { x: 72,  y: 292 },
  doorMid:     { x: 244, y: 306 },
  windowMid:   { x: 282, y: 282 },
  cat:         { x: 292, y: 236 },
  windowRight: { x: 432, y: 294 },
  roofRight:   { x: 452, y: 248 },
  appleTree:   { x: 352, y: 272 },
  pineTree:    { x: 168, y: 282 },
  lanterns:    { x: 270, y: 238 },
  signpost:    { x: 384, y: 311 },
  fence:       { x: 75,  y: 344 },
  flowers:     { x: 486, y: 356 },
  boat:        { x: 116, y: 388 },
  bridge:      { x: 280, y: 352 },
  snowCap:     { x: 150, y: 158 },
  reflection:  { x: 492, y: 398 },
};

// Small deterministic generator so both panels scatter stars identically.
function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, level, mods) {
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, level.palette.skyTop);
  grad.addColorStop(1, level.palette.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, 280);

  // Stars, seeded per level so the pair of panels agrees star for star.
  const rand = seededRandom(level.seed);
  for (let i = 0; i < level.starCount; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 190;
    const r = 0.8 + rand() * 1.5;
    ctx.globalAlpha = 0.45 + rand() * 0.55;
    circle(ctx, x, y, r, '#fff7dd');
  }
  ctx.globalAlpha = 1;

  // One bright named star a difference can remove.
  if (!mods.has('bright-star-gone')) {
    const { x, y } = ANCHORS.brightStar;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9);
    ctx.stroke();
    circle(ctx, x, y, 3.2, '#fff3c4');
  }

  drawMoon(ctx, level, mods);
  drawCloud(ctx, ANCHORS.cloudLeft.x, ANCHORS.cloudLeft.y, 1, level);
  if (!mods.has('cloud-right-gone')) {
    drawCloud(ctx, ANCHORS.cloudRight.x, ANCHORS.cloudRight.y, 0.8, level);
  }
  if (mods.has('extra-cloud')) {
    drawCloud(ctx, 448, 128, 0.7, level);
  }
  drawBirds(ctx, mods);
}

function drawMoon(ctx, level, mods) {
  const { x, y } = ANCHORS.moon;
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 62);
  glow.addColorStop(0, 'rgba(255, 240, 190, 0.55)');
  glow.addColorStop(1, 'rgba(255, 240, 190, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 64, y - 64, 128, 128);
  circle(ctx, x, y, 25, '#f7e7b4');
  circle(ctx, x - 8, y - 5, 5, '#e8d49a');
  circle(ctx, x + 7, y + 9, 4, '#e8d49a');
  circle(ctx, x + 11, y - 10, 3, '#e8d49a');
  if (mods.has('moon-crescent')) {
    // Bite a crescent out of the moon with sky-coloured paint.
    circle(ctx, x + 13, y - 7, 21, level.palette.skyTop);
  }
}

function drawCloud(ctx, x, y, scale, level) {
  ctx.fillStyle = level.palette.cloud;
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 26 * scale, y + 4 * scale, 26 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 28 * scale, y + 4 * scale, 28 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBirds(ctx, mods) {
  const spots = [[178, 70], [200, 56], [222, 74]];
  ctx.strokeStyle = '#2c2145';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  spots.forEach(([x, y], i) => {
    if (i === 1 && mods.has('bird-gone')) return;
    ctx.beginPath();
    ctx.arc(x - 7, y, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 7, y, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  });
}

function drawMountains(ctx, level, mods) {
  const peaks = [
    { x: 60, top: 196, half: 120 },
    { x: 150, top: 150, half: 130 },
    { x: 300, top: 186, half: 150 },
    { x: 452, top: 162, half: 140 },
    { x: 545, top: 204, half: 100 },
  ];
  for (const peak of peaks) {
    ctx.fillStyle = level.palette.mountain;
    ctx.beginPath();
    ctx.moveTo(peak.x - peak.half, 282);
    ctx.lineTo(peak.x, peak.top);
    ctx.lineTo(peak.x + peak.half, 282);
    ctx.closePath();
    ctx.fill();
  }
  // Snow cap on the tallest peak; a difference can shrink it.
  const capHalf = mods.has('snow-cap-small') ? 13 : 26;
  const capDrop = mods.has('snow-cap-small') ? 16 : 30;
  ctx.fillStyle = '#f4ecff';
  ctx.beginPath();
  ctx.moveTo(150 - capHalf, 150 + capDrop);
  ctx.lineTo(150, 150);
  ctx.lineTo(150 + capHalf, 150 + capDrop);
  ctx.lineTo(150 + capHalf * 0.45, 150 + capDrop - 7);
  ctx.lineTo(150, 150 + capDrop + 3);
  ctx.lineTo(150 - capHalf * 0.45, 150 + capDrop - 7);
  ctx.closePath();
  ctx.fill();
}

function drawDragon(ctx, level, mods) {
  const body = level.palette.dragon;
  const belly = mods.has('belly-stripe') ? '#ffb3c8' : '#ffe3ae';

  // Tail curling out to the left, with a flame tip a difference can snuff.
  ctx.strokeStyle = body;
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(196, 126);
  ctx.quadraticCurveTo(150, 142, 128, 128);
  ctx.stroke();
  if (!mods.has('tail-flame-off')) {
    ellipse(ctx, 118, 124, 9, 15, '#ff9d3c', -0.5);
    ellipse(ctx, 119, 127, 5, 9, '#ffd23c', -0.5);
  }

  // Far wing, darker, behind the body.
  drawWing(ctx, 252, 108, 0.78, level.palette.dragonDark, mods, true);

  // Body and belly.
  ellipse(ctx, 256, 118, 66, 34, body, -0.08);
  ellipse(ctx, 262, 132, 46, 20, belly, -0.08);
  ctx.strokeStyle = 'rgba(120, 70, 20, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(238 + i * 17, 128, 12, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  // Little legs tucked under the body.
  ellipse(ctx, 224, 150, 13, 8, body, 0.5);
  ellipse(ctx, 292, 148, 13, 8, body, -0.4);

  // Near wing sweeping up; its spots are a favourite hiding place.
  drawWing(ctx, 242, 104, 1, body, mods, false);

  // Neck and head.
  ellipse(ctx, 312, 104, 26, 22, body, -0.3);
  ellipse(ctx, 330, 98, 24, 19, body, 0.1);
  ellipse(ctx, 346, 106, 13, 9, body, 0.2); // snout
  circle(ctx, 350, 102, 2.2, '#3a2b18');     // nostril
  ctx.strokeStyle = '#3a2b18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(340, 108, 8, Math.PI * 0.1, Math.PI * 0.75); // smile
  ctx.stroke();

  // Horns; one difference shortens the front horn.
  const hornLen = mods.has('horn-short') ? 10 : 22;
  ctx.fillStyle = '#f7e7b4';
  ctx.beginPath();
  ctx.moveTo(322, 82); ctx.lineTo(330, 82 - hornLen); ctx.lineTo(334, 84);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(308, 84); ctx.lineTo(312, 66); ctx.lineTo(318, 85);
  ctx.closePath(); ctx.fill();

  // Eye: open and bright, or closed in a contented curve.
  if (mods.has('eye-closed')) {
    ctx.strokeStyle = '#2c2145';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(322, 97, 6, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  } else {
    circle(ctx, 322, 96, 6.5, '#ffffff');
    circle(ctx, 323, 96, 3.4, '#2c2145');
    circle(ctx, 324.5, 94.5, 1.3, '#ffffff');
  }
  circle(ctx, 336, 110, 5, 'rgba(255, 150, 150, 0.55)'); // cheek blush
}

function drawWing(ctx, x, y, scale, fill, mods, isFar) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 6 * scale, y - 52 * scale, x + 26 * scale, y - 66 * scale);
  ctx.quadraticCurveTo(x + 22 * scale, y - 40 * scale, x + 40 * scale, y - 34 * scale);
  ctx.quadraticCurveTo(x + 26 * scale, y - 22 * scale, x + 38 * scale, y - 10 * scale);
  ctx.quadraticCurveTo(x + 18 * scale, y - 4 * scale, x + 6 * scale, y + 4 * scale);
  ctx.closePath();
  ctx.fill();
  if (!isFar) {
    // Pale spots along the near wing; one can vanish.
    const spots = [[12, -48], [24, -30], [8, -26]];
    spots.forEach(([dx, dy], i) => {
      if (i === 0 && mods.has('wing-spot-gone')) return;
      circle(ctx, x + dx * scale, y + dy * scale, 4.5 * scale, 'rgba(255, 227, 174, 0.85)');
    });
  }
}

function drawGround(ctx, level) {
  const grad = ctx.createLinearGradient(0, 272, 0, PANEL_H);
  grad.addColorStop(0, level.palette.grassTop);
  grad.addColorStop(1, level.palette.grassBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 272, PANEL_W, PANEL_H - 272);
  // Rolling hill shading behind the houses.
  ellipse(ctx, 110, 300, 190, 42, 'rgba(255,255,255,0.06)');
  ellipse(ctx, 470, 306, 200, 46, 'rgba(0,0,0,0.10)');
}

function drawHouse(ctx, level, mods, house) {
  const { x, w, wallTop, wallBottom, roof, wall } = house;
  const peakX = x + w / 2;
  const peakY = wallTop - 34;

  // Chimney with curling smoke on the left house.
  if (house.chimney) {
    ctx.fillStyle = '#8a6a55';
    ctx.fillRect(x + w - 26, peakY + 8, 13, 26);
    if (!mods.has('smoke-off')) {
      ctx.fillStyle = 'rgba(240, 238, 255, 0.75)';
      circle(ctx, x + w - 19, peakY - 2, 7, ctx.fillStyle);
      circle(ctx, x + w - 13, peakY - 16, 9, ctx.fillStyle);
      circle(ctx, x + w - 4, peakY - 30, 11, ctx.fillStyle);
    }
  }

  // Walls with timber beams.
  ctx.fillStyle = wall;
  ctx.fillRect(x, wallTop, w, wallBottom - wallTop);
  ctx.strokeStyle = 'rgba(90, 58, 32, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, wallTop + 1.5, w - 3, wallBottom - wallTop - 3);
  ctx.beginPath();
  ctx.moveTo(x, wallTop + (wallBottom - wallTop) / 2);
  ctx.lineTo(x + w, wallTop + (wallBottom - wallTop) / 2);
  ctx.stroke();

  // Roof with a ridge line.
  const roofFill = mods.has(house.roofMod) ? house.roofAlt : roof;
  ctx.fillStyle = roofFill;
  ctx.beginPath();
  ctx.moveTo(x - 12, wallTop + 4);
  ctx.lineTo(peakX, peakY);
  ctx.lineTo(x + w + 12, wallTop + 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 12, wallTop + 4);
  ctx.lineTo(peakX, peakY);
  ctx.lineTo(x + w + 12, wallTop + 4);
  ctx.stroke();

  // Door, centred or offset per house.
  const doorX = x + house.doorAt;
  const doorFill = mods.has(house.doorMod) ? '#3f7d5a' : '#7a4a26';
  ctx.fillStyle = doorFill;
  ctx.beginPath();
  ctx.moveTo(doorX, wallBottom);
  ctx.lineTo(doorX, wallBottom - 34);
  ctx.arc(doorX + 11, wallBottom - 34, 11, Math.PI, 0);
  ctx.lineTo(doorX + 22, wallBottom);
  ctx.closePath();
  ctx.fill();
  circle(ctx, doorX + 17, wallBottom - 20, 2.4, '#ffd98a');

  // Windows: warm lit squares with cross frames; mods can darken them.
  for (const win of house.windows) {
    const lit = !mods.has(win.mod);
    ctx.fillStyle = lit ? (mods.has(win.shadeMod) ? '#ffb35c' : '#ffd98a') : '#33304d';
    ctx.fillRect(win.x - 11, win.y - 13, 22, 26);
    ctx.strokeStyle = '#5a3a20';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(win.x - 11, win.y - 13, 22, 26);
    ctx.beginPath();
    ctx.moveTo(win.x, win.y - 13); ctx.lineTo(win.x, win.y + 13);
    ctx.moveTo(win.x - 11, win.y); ctx.lineTo(win.x + 11, win.y);
    ctx.stroke();
    if (lit) {
      const glow = ctx.createRadialGradient(win.x, win.y, 4, win.x, win.y, 34);
      glow.addColorStop(0, 'rgba(255, 205, 110, 0.35)');
      glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(win.x - 34, win.y - 34, 68, 68);
    }
  }
}

function drawHouses(ctx, level, mods) {
  const houses = [
    {
      x: 52, w: 78, wallTop: 262, wallBottom: 332, chimney: true,
      roof: level.palette.roofA, roofAlt: '#5a7d9c', roofMod: 'roof-left-blue',
      wall: '#f2dfc2', doorAt: 46, doorMod: 'none',
      windows: [{ x: 72, y: 292, mod: 'window-left-dark', shadeMod: 'none' }],
    },
    {
      x: 218, w: 86, wallTop: 252, wallBottom: 334, chimney: false,
      roof: level.palette.roofB, roofAlt: '#7d4a8a', roofMod: 'none',
      wall: '#f7e8cf', doorAt: 14, doorMod: 'door-green',
      windows: [{ x: 282, y: 282, mod: 'window-mid-dark', shadeMod: 'window-mid-shade' }],
    },
    {
      x: 412, w: 82, wallTop: 264, wallBottom: 332, chimney: false,
      roof: level.palette.roofC, roofAlt: '#4a7d6a', roofMod: 'roof-right-teal',
      wall: '#efe0c8', doorAt: 48, doorMod: 'none',
      windows: [{ x: 432, y: 294, mod: 'window-right-dark', shadeMod: 'none' }],
    },
  ];
  for (const house of houses) drawHouse(ctx, level, mods, house);

  // A cat asleep on the middle roof; a difference can send it home.
  if (!mods.has('cat-gone')) {
    const { x, y } = ANCHORS.cat;
    ellipse(ctx, x, y, 13, 7, '#3a3355');
    circle(ctx, x + 11, y - 4, 6, '#3a3355');
    ctx.fillStyle = '#3a3355';
    ctx.beginPath();
    ctx.moveTo(x + 7, y - 9); ctx.lineTo(x + 9, y - 15); ctx.lineTo(x + 12, y - 9);
    ctx.moveTo(x + 12, y - 9); ctx.lineTo(x + 15, y - 15); ctx.lineTo(x + 16, y - 8);
    ctx.fill();
    ctx.strokeStyle = '#3a3355';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 2);
    ctx.quadraticCurveTo(x - 20, y - 4, x - 16, y - 12);
    ctx.stroke();
  }
}

function drawTrees(ctx, level, mods) {
  // Pine tree between the left and middle houses.
  const pine = ANCHORS.pineTree;
  ctx.fillStyle = '#6a4526';
  ctx.fillRect(pine.x - 4, 306, 8, 26);
  ctx.fillStyle = level.palette.pine;
  for (let i = 0; i < 3; i++) {
    const wHalf = 30 - i * 7;
    const top = 238 + i * 24;
    ctx.beginPath();
    ctx.moveTo(pine.x - wHalf, top + 34);
    ctx.lineTo(pine.x, top);
    ctx.lineTo(pine.x + wHalf, top + 34);
    ctx.closePath();
    ctx.fill();
  }

  // Round apple tree; its fruit can vanish or change colour.
  const tree = ANCHORS.appleTree;
  ctx.fillStyle = '#6a4526';
  ctx.fillRect(tree.x - 5, 296, 10, 38);
  circle(ctx, tree.x, 268, 34, level.palette.leaf);
  circle(ctx, tree.x - 26, 284, 24, level.palette.leaf);
  circle(ctx, tree.x + 26, 284, 24, level.palette.leaf);
  circle(ctx, tree.x, 292, 26, level.palette.leafDark);
  if (!mods.has('apples-gone')) {
    const fruit = mods.has('apples-gold') ? '#ffd23c' : '#e64545';
    const spots = [[-18, -12], [10, -22], [22, 2], [-6, 6], [-26, 12], [16, 16]];
    for (const [dx, dy] of spots) circle(ctx, tree.x + dx, 272 + dy, 4.6, fruit);
  }

  // Small round tree at the right edge.
  ctx.fillStyle = '#6a4526';
  ctx.fillRect(524, 308, 8, 26);
  circle(ctx, 528, 288, 26, level.palette.leaf);
  circle(ctx, 510, 300, 18, level.palette.leafDark);
}

function drawLanternString(ctx, level, mods) {
  // Two poles with a sagging string of festival lanterns between them.
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(146, 196, 6, 140);
  ctx.fillRect(388, 196, 6, 140);
  const sag = (t) => 200 + Math.sin(t * Math.PI) * 26;
  ctx.strokeStyle = 'rgba(30, 22, 52, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = 149 + t * 242;
    if (i === 0) ctx.moveTo(x, sag(t)); else ctx.lineTo(x, sag(t));
  }
  ctx.stroke();

  const colours = ['#ff6b6b', '#ffd23c', '#6bcbff', '#ff9de2', '#7ee787'];
  const count = level.festival ? 9 : 7;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = 149 + t * 242;
    const y = sag(t) + 12;
    if (i === 4 && mods.has('lantern-gone')) continue;
    let colour = colours[i % colours.length];
    if (i === 3 && mods.has('lantern-colour')) colour = '#b388ff';
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 22);
    glow.addColorStop(0, 'rgba(255, 220, 150, 0.5)');
    glow.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 22, y - 22, 44, 44);
    ellipse(ctx, x, y, 8, 10.5, colour);
    ctx.fillStyle = '#5a3a20';
    ctx.fillRect(x - 4, y - 13, 8, 3);
    ctx.fillRect(x - 4, y + 10, 8, 3);
  }
}

function drawVillageDetails(ctx, level, mods) {
  // Fence along the front gardens; one post can go missing.
  ctx.fillStyle = '#8a6a45';
  for (let x = 18; x <= 150; x += 18) {
    if (x === 72 && mods.has('fence-post-gone')) continue;
    ctx.fillRect(x, 338, 6, 20);
    ctx.beginPath();
    ctx.moveTo(x, 338); ctx.lineTo(x + 3, 332); ctx.lineTo(x + 6, 338);
    ctx.fill();
  }
  ctx.fillRect(14, 344, 146, 4);

  // Signpost pointing the way; its arrow can flip.
  const sign = ANCHORS.signpost;
  ctx.fillStyle = '#6a4526';
  ctx.fillRect(sign.x - 3, sign.y - 26, 6, 46);
  const flip = mods.has('sign-flip') ? -1 : 1;
  ctx.fillStyle = '#a8734a';
  ctx.beginPath();
  ctx.moveTo(sign.x, sign.y - 26);
  ctx.lineTo(sign.x + flip * 30, sign.y - 26);
  ctx.lineTo(sign.x + flip * 38, sign.y - 19);
  ctx.lineTo(sign.x + flip * 30, sign.y - 12);
  ctx.lineTo(sign.x, sign.y - 12);
  ctx.closePath();
  ctx.fill();

  // Flower beds in the foreground; their colour can change.
  const rand = seededRandom(level.seed + 7);
  const petal = mods.has('flowers-purple') ? '#c39bff' : '#ff8fab';
  for (let i = 0; i < 26; i++) {
    const x = 400 + rand() * 150;
    const y = 346 + rand() * 18;
    circle(ctx, x, y, 3.4, i % 3 === 0 ? '#ffd23c' : petal);
    circle(ctx, x, y, 1.4, '#fff7dd');
  }
  for (let i = 0; i < 14; i++) {
    const x = 170 + rand() * 200;
    const y = 348 + rand() * 14;
    circle(ctx, x, y, 3, i % 2 === 0 ? petal : '#ffffff');
  }
}

function drawRiver(ctx, level, mods) {
  const grad = ctx.createLinearGradient(0, 368, 0, PANEL_H);
  grad.addColorStop(0, level.palette.riverTop);
  grad.addColorStop(1, level.palette.riverBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 368, PANEL_W, PANEL_H - 368);

  // Moonlight shimmering on the water; a difference can still it.
  if (!mods.has('reflection-gone')) {
    ctx.fillStyle = 'rgba(247, 231, 180, 0.5)';
    const rand = seededRandom(99);
    for (let i = 0; i < 9; i++) {
      const w = 26 - i * 2 + rand() * 10;
      ctx.fillRect(492 - w / 2 + (rand() - 0.5) * 8, 376 + i * 5, w, 2.4);
    }
  }
  // Gentle ripples.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  const rand = seededRandom(level.seed + 3);
  for (let i = 0; i < 12; i++) {
    const x = rand() * 520 + 10;
    const y = 378 + rand() * 36;
    ctx.beginPath();
    ctx.arc(x, y, 9 + rand() * 8, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }

  drawBridge(ctx, mods);
  if (!mods.has('boat-gone')) drawBoat(ctx);
}

function drawBridge(ctx, mods) {
  // Arched plank bridge across the middle of the river.
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(280, 408, 62, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const angle = Math.PI * (1.14 + t * 0.72);
    const x = 280 + Math.cos(angle) * 62;
    const y = 408 + Math.sin(angle) * 62;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = (i === 3 && mods.has('bridge-plank-red')) ? '#c0453e' : '#9c6b3f';
    ctx.fillRect(-7, -4, 14, 8);
    ctx.restore();
  }
  ctx.strokeStyle = '#5a3a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(280, 408, 74, Math.PI * 1.14, Math.PI * 1.86);
  ctx.stroke();
}

function drawBoat(ctx) {
  const { x, y } = ANCHORS.boat;
  ctx.fillStyle = '#8a5230';
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 6);
  ctx.lineTo(x + 34, y - 6);
  ctx.lineTo(x + 22, y + 9);
  ctx.lineTo(x - 22, y + 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6a3d20';
  ctx.fillRect(x - 2, y - 34, 4, 29);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 33);
  ctx.lineTo(x + 3, y - 8);
  ctx.lineTo(x + 24, y - 8);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x - 14, y - 12, 5, '#ffd23c'); // little lantern on the stern
}

// Paint one whole panel. `mods` is empty for the original picture and holds
// the level's difference ids for the changed one.
export function drawScene(ctx, level, mods) {
  drawSky(ctx, level, mods);
  drawMountains(ctx, level, mods);
  drawGround(ctx, level);
  drawDragon(ctx, level, mods);
  drawHouses(ctx, level, mods);
  drawTrees(ctx, level, mods);
  drawLanternString(ctx, level, mods);
  drawVillageDetails(ctx, level, mods);
  drawRiver(ctx, level, mods);
}
