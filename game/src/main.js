// Lantern Pier — dusk fishing. Charge a cast, watch the bobber, hook on
// the plunge, then reel against a fighting fish without snapping the
// line. Every catch is counted, logged, and sold at the night-market
// stall; spend the coins on rod, line and bait before the light goes.

import { makeRng, pickSpecies, rollCatch, School, SPECIES, UPGRADES, upgradePrice, dayWorth, bestCatch, catchRemark } from './world.js';
import { PierAudio } from './audio.js';
import {
  W, H, WATER_TOP, PANEL_X,
  drawSky, drawWater, drawSchool, drawPier, drawLine, drawBobber,
  drawFishShape, drawParticles, drawHud, drawPowerMeter, drawTensionMeter,
  drawPanel, drawCatchCard, drawDaySummary, drawTitle,
} from './render.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = location.hash.replace('#', '') || params.get('shot') || '';
const rng = makeRng(shot ? 1214 : (Date.now() % 100000));
const audio = new PierAudio();

const DAY_SECONDS = 180;
const state = {
  mode: 'title', // title | idle | charging | flying | waiting | bite | reeling | caught | summary
  t: 0,
  day: 1,
  timeLeft: DAY_SECONDS,
  coins: 0,
  caughtCount: 0,
  log: [],
  levels: { rod: 0, line: 0, bait: 0 },
  bestDay: 0,
  power: 0,
  powerDir: 1,
  aim: 0,
  bobber: null,
  castDepth: 0,
  biteIn: 0,
  biteWindow: 0,
  hooked: null,
  tension: 0,
  stamina: 1,
  fishDist: 0,
  surge: 0,
  lastCatch: null,
  cardTimer: 0,
  prompt: '',
  promptHot: false,
  particles: [],
  shopRows: [],
  reelClickIn: 0,
  staged: Boolean(shot),
};
state.school = new School(rng, WATER_TOP, PANEL_X, H);

function announce(text) {
  statusEl.textContent = text;
}

function saveProgress() {
  if (state.staged) return;
  try {
    localStorage.setItem('lantern-pier', JSON.stringify({
      coins: state.coins, levels: state.levels, bestDay: state.bestDay, day: state.day,
    }));
  } catch { /* private mode: play on without saving */ }
}

function loadProgress() {
  if (state.staged) return;
  try {
    const saved = JSON.parse(localStorage.getItem('lantern-pier') || 'null');
    if (!saved) return;
    state.coins = saved.coins | 0;
    state.levels = { ...state.levels, ...saved.levels };
    state.bestDay = saved.bestDay | 0;
    state.day = Math.max(1, saved.day | 0);
  } catch { /* fresh start */ }
}

function rodTip() {
  const lift = state.mode === 'charging' ? state.power * 46 : 0;
  const pull = state.mode === 'reeling' ? state.tension * 34 : 0;
  return { x: 492 + state.aim * 36, y: 252 - lift + pull };
}

function splash(x, y, count, color = '#dff3fb') {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y,
      vx: (rng() - 0.5) * 190,
      vy: -60 - rng() * 170,
      r: 2 + rng() * 3.4,
      life: 0.55 + rng() * 0.4,
      maxLife: 0.95,
      color,
    });
  }
}

function startDay() {
  state.mode = 'idle';
  state.timeLeft = DAY_SECONDS;
  state.log = [];
  state.caughtCount = 0;
  state.bobber = null;
  state.hooked = null;
  state.prompt = 'Hold SPACE to charge your cast';
  state.promptHot = false;
  announce(`Day ${state.day}. Hold space to charge a cast.`);
}

function beginCharge() {
  state.mode = 'charging';
  state.power = 0;
  state.powerDir = 1;
  state.prompt = 'Release to cast — gold zone is sweetest';
}

function releaseCast() {
  const power = state.power;
  const targetX = 520 + power * 420;
  const targetY = WATER_TOP + 26 + power * 150;
  state.castDepth = Math.min(1, power * 1.08);
  state.bobber = {
    x: rodTip().x, y: rodTip().y,
    fromX: rodTip().x, fromY: rodTip().y,
    toX: targetX, toY: targetY,
    fly: 0,
  };
  state.mode = 'flying';
  state.prompt = '';
  audio.cast();
}

function landBobber() {
  state.bobber.x = state.bobber.toX;
  state.bobber.y = state.bobber.toY;
  state.mode = 'waiting';
  const bait = state.levels.bait;
  state.biteIn = Math.max(0.9, (1.6 + rng() * 3.6) * Math.pow(0.82, bait));
  state.prompt = 'Watch the bobber…';
  splash(state.bobber.x, WATER_TOP + 6, 16);
  audio.splash();
  audio.settle();
  announce('Bobber down. Wait for the plunge, then press space.');
}

function startBite() {
  state.mode = 'bite';
  state.biteWindow = 0.95;
  state.prompt = 'NOW! Press SPACE to hook!';
  state.promptHot = true;
  splash(state.bobber.x, WATER_TOP + 4, 22);
  audio.bite();
  announce('Bite! Press space now to hook.');
}

function hookFish() {
  const species = pickSpecies(rng, state.castDepth, state.levels.bait);
  state.hooked = rollCatch(rng, species);
  state.mode = 'reeling';
  state.tension = 0.34;
  state.stamina = 1;
  state.fishDist = 300 + state.castDepth * 180;
  state.surge = rng() * 6;
  state.prompt = '';
  state.promptHot = false;
  splash(state.bobber.x, WATER_TOP + 4, 30);
  audio.hook();
  announce(`Hooked a ${species.name}. Hold to reel, ease off in the red.`);
}

function landFish() {
  const c = state.hooked;
  state.log.unshift(c);
  state.caughtCount += 1;
  state.coins += c.coins;
  state.lastCatch = c;
  state.hooked = null;
  state.bobber = null;
  state.mode = 'caught';
  state.cardTimer = 2.6;
  splash(452, WATER_TOP - 10, 34, '#ffe2a8');
  audio.splash(true);
  audio.catchChime(c.stars);
  audio.coin();
  announce(`Caught a ${c.species.name}, ${c.kg} kilos, worth ${c.coins} coins. Catch number ${state.caughtCount} today.`);
  saveProgress();
}

function loseFish(reason) {
  state.hooked = null;
  state.bobber = null;
  state.mode = 'idle';
  state.prompt = reason;
  state.promptHot = false;
  if (reason.includes('snapped')) audio.snap(); else audio.denied();
  announce(reason);
}

function endDay() {
  state.mode = 'summary';
  state.bobber = null;
  state.hooked = null;
  const worth = dayWorth(state.log);
  if (worth > state.bestDay) state.bestDay = worth;
  state.prompt = '';
  audio.dayBell();
  announce(`Day ${state.day} over. ${state.log.length} fish, worth ${worth} coins. Press space for tomorrow.`);
  saveProgress();
}

function buyUpgrade(index) {
  const upgrade = UPGRADES[index];
  const price = upgradePrice(upgrade, state.levels[upgrade.id]);
  if (state.coins < price) {
    state.prompt = `Not enough coins for ${upgrade.name} (${price}c)`;
    audio.denied();
    return;
  }
  state.coins -= price;
  state.levels[upgrade.id] += 1;
  state.prompt = `${upgrade.name} is now level ${state.levels[upgrade.id]}!`;
  audio.coin();
  announce(state.prompt);
  saveProgress();
}

function press() {
  audio.wake();
  if (state.mode === 'title') { startDay(); return; }
  if (state.mode === 'summary') { state.day += 1; startDay(); saveProgress(); return; }
  if (state.mode === 'idle') { beginCharge(); return; }
  if (state.mode === 'bite') { hookFish(); return; }
  if (state.mode === 'caught') { state.cardTimer = Math.min(state.cardTimer, 0.15); }
}

function release() {
  if (state.mode === 'charging') releaseCast();
}

const held = { action: false, left: false, right: false };

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') { e.preventDefault(); held.action = true; press(); }
  if (key === 'a' || key === 'arrowleft') held.left = true;
  if (key === 'd' || key === 'arrowright') held.right = true;
  if (key >= '1' && key <= '3') { audio.wake(); buyUpgrade(Number(key) - 1); }
  if (key === 'm') { audio.muted = !audio.muted; state.prompt = audio.muted ? 'Sound off' : 'Sound on'; }
  if (key === 'r' && state.mode !== 'title') endDay();
});
window.addEventListener('keyup', (e) => {
  const key = e.key.toLowerCase();
  if (key === ' ' || key === 'enter') { held.action = false; release(); }
  if (key === 'a' || key === 'arrowleft') held.left = false;
  if (key === 'd' || key === 'arrowright') held.right = false;
});

function canvasPoint(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return { x: (e.clientX - rect.left - ox) / scale, y: (e.clientY - rect.top - oy) / scale };
}

canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPoint(e);
  const row = state.shopRows.find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
  if (row) { audio.wake(); buyUpgrade(row.index); return; }
  held.action = true;
  press();
});
window.addEventListener('pointerup', () => {
  if (held.action) { held.action = false; release(); }
});

function update(dt) {
  state.t += dt;
  if (held.left) state.aim = Math.max(-1, state.aim - dt * 1.6);
  if (held.right) state.aim = Math.min(1, state.aim + dt * 1.6);
  const lure = state.mode === 'waiting' || state.mode === 'bite' ? state.bobber : null;
  state.school.update(dt, state.t, lure);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  if (state.staged) return; // screenshot staging holds its pose

  const playing = ['idle', 'charging', 'flying', 'waiting', 'bite', 'reeling', 'caught'].includes(state.mode);
  if (playing) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { endDay(); return; }
  }

  if (state.mode === 'charging') {
    state.power += state.powerDir * dt * 0.85;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === 'flying' && state.bobber) {
    const b = state.bobber;
    b.fly += dt * 1.7;
    const k = Math.min(1, b.fly);
    b.x = b.fromX + (b.toX - b.fromX) * k;
    b.y = b.fromY + (b.toY - b.fromY) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) landBobber();
  } else if (state.mode === 'waiting') {
    state.biteIn -= dt;
    if (state.biteIn <= 0) startBite();
  } else if (state.mode === 'bite') {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) {
      state.mode = 'waiting';
      state.biteIn = 1.2 + rng() * 2.4;
      state.prompt = 'Too slow — it slipped the hook. Wait…';
      state.promptHot = false;
      audio.denied();
    }
  } else if (state.mode === 'reeling' && state.hooked) {
    const fight = state.hooked.species.fight;
    state.surge += dt;
    const surging = Math.sin(state.surge * 1.9) > 0.45;
    const reelRate = 118 * Math.pow(1.25, state.levels.rod);
    const forgiveness = Math.pow(0.86, state.levels.line);
    if (held.action) {
      state.fishDist -= reelRate * dt * (surging ? 0.45 : 1);
      state.tension += dt * (0.19 + fight * 0.23) * forgiveness * (surging ? 1.55 : 1);
      state.stamina -= dt * (state.tension > 0.62 ? 0.22 : 0.145);
      state.reelClickIn -= dt;
      if (state.reelClickIn <= 0) { audio.reelClick(); state.reelClickIn = 0.09; }
      if (state.tension > 0.84 && rng() < dt * 6) audio.strain();
    } else {
      state.tension -= dt * 0.72;
      state.fishDist += dt * (26 + fight * 30) * (surging ? 1.8 : 1);
      state.stamina = Math.min(1, state.stamina + dt * 0.012);
    }
    state.tension = Math.max(0.06, state.tension);
    if (state.tension >= 1) { loseFish('The line snapped! Ease off in the red.'); return; }
    if (state.fishDist > 560) { loseFish('It ran for deep water and got away…'); return; }
    if (state.stamina <= 0 || state.fishDist <= 36) { landFish(); return; }
    if (rng() < dt * 7) {
      const fx = 452 + state.fishDist;
      splash(fx, WATER_TOP + 4, 5);
    }
  } else if (state.mode === 'caught') {
    state.cardTimer -= dt;
    if (state.cardTimer <= 0) {
      state.mode = 'idle';
      state.prompt = 'Hold SPACE to cast again — or shop →';
    }
  }
}

function fishOnLinePos() {
  const x = 452 + state.fishDist;
  const depthY = WATER_TOP + 58 + state.castDepth * 120;
  const y = depthY + Math.sin(state.t * 5.2) * 13;
  return { x, y };
}

function draw() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  const cw = Math.round(rect.width * dpr);
  const ch = Math.round(rect.height * dpr);
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const scale = Math.min(cw / W, ch / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141a33';
  ctx.fillRect(0, 0, cw, ch);
  ctx.setTransform(scale, 0, 0, scale, (cw - W * scale) / 2, (ch - H * scale) / 2);

  const dayProgress = 1 - state.timeLeft / DAY_SECONDS;
  drawSky(ctx, state.t, dayProgress);
  drawWater(ctx, state.t);
  drawSchool(ctx, state.school, state.t);
  const tip = rodTip();
  const bend = state.mode === 'reeling' ? state.tension : state.mode === 'charging' ? -state.power * 0.4 : 0.08;
  const lean = state.mode === 'reeling' ? -state.tension * 0.7 : state.mode === 'charging' ? -0.3 : 0.12;
  drawPier(ctx, state.t, tip, bend, lean);

  if (state.mode === 'flying' && state.bobber) {
    drawLine(ctx, tip, state.bobber, 26, 0.2);
    drawBobber(ctx, state.bobber.x, state.bobber.y, 0, state.t);
  }
  if ((state.mode === 'waiting' || state.mode === 'bite') && state.bobber) {
    const dip = state.mode === 'bite' ? 1 : 0.12 + Math.max(0, Math.sin(state.t * 3)) * 0.1;
    const bobY = drawBobber(ctx, state.bobber.x, WATER_TOP + 8, dip, state.t);
    drawLine(ctx, tip, { x: state.bobber.x, y: bobY - 18 }, 58, 0.15);
  }
  if (state.mode === 'reeling' && state.hooked) {
    const fp = fishOnLinePos();
    drawLine(ctx, tip, { x: fp.x + 26, y: fp.y - 8 }, 8, state.tension);
    const size = 40 + state.hooked.kg * 5;
    drawFishShape(ctx, fp.x, fp.y, Math.min(88, size), -1, state.hooked.species, state.t, 0.96);
    ctx.strokeStyle = 'rgba(220,245,252,0.7)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(fp.x, WATER_TOP + 8, 62 + Math.sin(state.t * 6) * 8, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawParticles(ctx, state.particles);

  const view = {
    ...state,
    dayProgress,
    timeLeft: Math.max(0, Math.ceil(state.timeLeft)),
    dayWorth: dayWorth(state.log),
    best: bestCatch(state.log),
    upgrades: UPGRADES.map((u) => ({ ...u, price: upgradePrice(u, state.levels[u.id]) })),
    remark: state.lastCatch ? catchRemark(state.lastCatch) : '',
  };
  drawHud(ctx, view);
  drawPanel(ctx, view);
  state.shopRows = view.shopRows;
  if (state.mode === 'charging') drawPowerMeter(ctx, state.power, [0.62, 0.86]);
  if (state.mode === 'reeling' && state.hooked) {
    drawTensionMeter(ctx, state.tension, Math.max(0, state.stamina), state.hooked.species.name);
  }
  if (state.mode === 'caught' && state.lastCatch) drawCatchCard(ctx, view);
  if (state.mode === 'summary') drawDaySummary(ctx, view);
  if (state.mode === 'title') drawTitle(ctx, view);
}

// Screenshot staging: #reel / #catch / #shop / #cast pose real game states
// (same code paths, seeded) so the entry's screenshots show the game itself.
function stageShot(name) {
  const seeded = [
    { species: SPECIES[2], kg: 2.1, coins: 34, stars: 2 },
    { species: SPECIES[1], kg: 1.2, coins: 11, stars: 2 },
    { species: SPECIES[3], kg: 3.4, coins: 68, stars: 3 },
    { species: SPECIES[0], kg: 0.3, coins: 2, stars: 1 },
    { species: SPECIES[4], kg: 4.2, coins: 118, stars: 2 },
  ];
  state.day = 3;
  state.timeLeft = 96;
  state.log = [...seeded];
  state.caughtCount = seeded.length;
  state.coins = 148;
  state.levels = { rod: 1, line: 1, bait: 0 };
  state.bestDay = 261;
  if (name === 'reel') {
    state.mode = 'reeling';
    state.hooked = { species: SPECIES[4], kg: 5.1, coins: 143, stars: 3 };
    state.castDepth = 0.78;
    state.fishDist = 268;
    state.tension = 0.58;
    state.stamina = 0.46;
    state.prompt = '';
  } else if (name === 'catch') {
    state.mode = 'caught';
    state.lastCatch = seeded[0];
    state.log = [seeded[0], seeded[2], seeded[4], seeded[1], seeded[3]];
    state.prompt = '';
  } else if (name === 'shop') {
    state.mode = 'summary';
    state.timeLeft = 0;
    state.prompt = '';
  } else if (name === 'cast') {
    state.mode = 'charging';
    state.power = 0.74;
    state.prompt = 'Release to cast — gold zone is sweetest';
  } else {
    state.mode = 'title';
  }
}

loadProgress();
if (shot) stageShot(shot);
announce('Lantern Pier. Press space to start fishing.');

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
