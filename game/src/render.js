// Lantern Pier — all drawing. A dusk gradient sky, lantern-lit pier,
// layered water with cruising fish, and the catch log / night-market
// stall panel that shows what the day was worth.

export const W = 1280;
export const H = 800;
export const WATER_TOP = 428;
export const PANEL_X = 972;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, t, dayProgress) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
  g.addColorStop(0, '#232a52');
  g.addColorStop(0.45, '#5b3a6e');
  g.addColorStop(0.78, '#c65d3f');
  g.addColorStop(1, '#f2a65a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_TOP);
  // Early stars up top, fading toward the horizon glow.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W;
    const y = (i * 97) % 210;
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.8 + i * 1.7)) * (1 - y / 260);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The sun, sinking as the day runs out.
  const sunX = 700;
  const sunY = 300 + dayProgress * 105;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,214,140,0.95)');
  glow.addColorStop(0.25, 'rgba(255,170,90,0.45)');
  glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#ffd98c';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();
  // Far headland silhouettes.
  ctx.fillStyle = '#3a2c50';
  ctx.beginPath();
  ctx.moveTo(0, WATER_TOP);
  ctx.lineTo(0, 372);
  ctx.quadraticCurveTo(180, 322, 360, 378);
  ctx.quadraticCurveTo(520, 420, 700, WATER_TOP);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2342';
  ctx.beginPath();
  ctx.moveTo(W, WATER_TOP);
  ctx.lineTo(W, 348);
  ctx.quadraticCurveTo(1080, 318, 950, 386);
  ctx.quadraticCurveTo(880, 416, 820, WATER_TOP);
  ctx.closePath();
  ctx.fill();
  // Gulls heading home.
  ctx.strokeStyle = 'rgba(30,24,48,0.8)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const gx = ((t * 22 + i * 260) % (W + 160)) - 80;
    const gy = 96 + i * 26 + Math.sin(t * 2 + i) * 6;
    const flap = Math.sin(t * 6 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 13, gy + flap);
    ctx.stroke();
  }
}

export function drawWater(ctx, t) {
  const g = ctx.createLinearGradient(0, WATER_TOP, 0, H);
  g.addColorStop(0, '#e08a52');
  g.addColorStop(0.12, '#7a5a7d');
  g.addColorStop(0.45, '#2e4a72');
  g.addColorStop(1, '#12263f');
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_TOP, W, H - WATER_TOP);
  // Sun glitter path.
  for (let i = 0; i < 46; i++) {
    const y = WATER_TOP + 8 + i * 8;
    const spread = 26 + i * 3.4;
    const x = 700 + Math.sin(i * 12.9898) * spread + Math.sin(t * 1.6 + i) * 7;
    ctx.fillStyle = `rgba(255,205,130,${0.5 - i * 0.009})`;
    ctx.fillRect(x - (14 + i * 0.7), y, 28 + i * 1.4, 2.6);
  }
  // Rolling surface lines.
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = WATER_TOP + 16 + row * 48;
    ctx.strokeStyle = `rgba(190,225,240,${0.20 - row * 0.02})`;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const yy = y + Math.sin(x * 0.018 + t * 1.4 + row * 1.3) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Kelp silhouettes in the deep.
  ctx.strokeStyle = 'rgba(16,52,48,0.55)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 9; i++) {
    const x = 420 + i * 96;
    ctx.beginPath();
    ctx.moveTo(x, H);
    ctx.quadraticCurveTo(x + Math.sin(t + i) * 16, H - 70, x + Math.sin(t * 0.7 + i * 2) * 22, H - 118 - (i % 3) * 26);
    ctx.stroke();
  }
}

export function drawFishShape(ctx, x, y, size, dir, species, t, alpha = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = alpha;
  const wag = Math.sin(t * 7 + x * 0.02) * 0.16;
  // Tail.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.72, 0);
  ctx.lineTo(-size * 1.25, -size * 0.5 + wag * size);
  ctx.lineTo(-size * 1.18, size * 0.1 + wag * size);
  ctx.lineTo(-size * 1.25, size * 0.55 + wag * size);
  ctx.closePath();
  ctx.fill();
  // Body.
  const g = ctx.createLinearGradient(0, -size * 0.55, 0, size * 0.55);
  g.addColorStop(0, species.body);
  g.addColorStop(1, species.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.quadraticCurveTo(size * 0.35, -size * 0.62, -size * 0.75, -size * 0.12);
  ctx.quadraticCurveTo(-size * 0.85, 0, -size * 0.75, size * 0.12);
  ctx.quadraticCurveTo(size * 0.35, size * 0.62, size, 0);
  ctx.fill();
  // Dorsal fin + gill curve + eye.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(size * 0.28, -size * 0.48);
  ctx.quadraticCurveTo(-size * 0.1, -size * 0.92, -size * 0.42, -size * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,26,40,0.35)';
  ctx.lineWidth = Math.max(1.4, size * 0.05);
  ctx.beginPath();
  ctx.arc(size * 0.52, 0, size * 0.34, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#16202e';
  ctx.beginPath();
  ctx.arc(size * 0.68, -size * 0.14, Math.max(2, size * 0.09), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(size * 0.71, -size * 0.18, Math.max(1, size * 0.035), 0, Math.PI * 2);
  ctx.fill();
  if (species.legend) {
    ctx.fillStyle = 'rgba(255,220,120,0.9)';
    ctx.beginPath();
    ctx.arc(size * 0.1, -size * 0.85, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSchool(ctx, school, t) {
  for (const f of school.fish) {
    drawFishShape(ctx, f.x, f.y + (f.bob || 0), f.size, f.dir, f.species, t, 0.5);
  }
}

export function drawPier(ctx, t, rodTip, rodBend, fisherLean) {
  const deckY = WATER_TOP - 26;
  // Posts going into the water.
  ctx.fillStyle = '#4a3226';
  for (const px of [36, 150, 264, 378]) ctx.fillRect(px, deckY, 20, 190);
  ctx.fillStyle = 'rgba(20,40,60,0.35)';
  for (const px of [36, 150, 264, 378]) ctx.fillRect(px, WATER_TOP + 60, 20, 130);
  // Deck planks.
  ctx.fillStyle = '#7a5233';
  ctx.fillRect(0, deckY, 452, 18);
  ctx.fillStyle = '#8f623c';
  for (let x = 4; x < 452; x += 42) ctx.fillRect(x, deckY + 2, 36, 5);
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(0, deckY + 18, 452, 8);
  // Crates, bucket, coiled rope.
  ctx.fillStyle = '#96683f';
  ctx.fillRect(52, deckY - 44, 52, 44);
  ctx.strokeStyle = '#6e4a2a';
  ctx.lineWidth = 3;
  ctx.strokeRect(52, deckY - 44, 52, 44);
  ctx.beginPath(); ctx.moveTo(52, deckY - 44); ctx.lineTo(104, deckY); ctx.stroke();
  ctx.fillStyle = '#c4553b';
  ctx.beginPath();
  ctx.moveTo(392, deckY - 36); ctx.lineTo(430, deckY - 36); ctx.lineTo(424, deckY); ctx.lineTo(398, deckY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9b380';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(160, deckY - 4, 30, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(160, deckY - 9, 21, 6, 0, 0, Math.PI * 2); ctx.stroke();
  // Lantern posts with warm halos — the pier's namesake.
  for (const lx of [92, 330]) {
    ctx.fillStyle = '#3c2a1e';
    ctx.fillRect(lx - 4, deckY - 128, 8, 128);
    ctx.fillRect(lx - 4, deckY - 132, 40, 7);
    const sway = Math.sin(t * 1.3 + lx) * 3;
    const lampX = lx + 32 + sway;
    const lampY = deckY - 104;
    ctx.strokeStyle = '#2c1e14';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx + 32, deckY - 128); ctx.lineTo(lampX, lampY - 14); ctx.stroke();
    const halo = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, 66);
    halo.addColorStop(0, 'rgba(255,205,110,0.75)');
    halo.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(lampX - 68, lampY - 68, 136, 136);
    ctx.fillStyle = '#ffca6a';
    rr(ctx, lampX - 11, lampY - 15, 22, 30, 6); ctx.fill();
    ctx.strokeStyle = '#7a4a22';
    ctx.lineWidth = 2.4;
    rr(ctx, lampX - 11, lampY - 15, 22, 30, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lampX - 11, lampY); ctx.lineTo(lampX + 11, lampY); ctx.stroke();
  }
  drawFisher(ctx, t, deckY, rodTip, rodBend, fisherLean);
}

function drawFisher(ctx, t, deckY, rodTip, rodBend, lean) {
  const fx = 268;
  const hipY = deckY - 62;
  const shoulderX = fx + 6 + lean * 14;
  const shoulderY = deckY - 118 + Math.sin(t * 1.6) * 1.6;
  ctx.lineCap = 'round';
  // Legs and boots.
  ctx.strokeStyle = '#33415e';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(fx, hipY); ctx.lineTo(fx - 16, deckY - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(fx + 4, hipY); ctx.lineTo(fx + 24, deckY - 4); ctx.stroke();
  ctx.fillStyle = '#22252e';
  ctx.fillRect(fx - 28, deckY - 8, 24, 8);
  ctx.fillRect(fx + 14, deckY - 8, 26, 8);
  // Coat.
  ctx.strokeStyle = '#c4553b';
  ctx.lineWidth = 24;
  ctx.beginPath(); ctx.moveTo(fx, hipY + 6); ctx.lineTo(shoulderX, shoulderY); ctx.stroke();
  ctx.strokeStyle = '#e8e3d5';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(shoulderX - 2, shoulderY + 8); ctx.lineTo(fx + 2, hipY - 6); ctx.stroke();
  // Head, scarf, straw hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(shoulderX + 4, shoulderY - 22, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2e8f86';
  ctx.fillRect(shoulderX - 8, shoulderY - 12, 26, 9);
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(shoulderX + 4, shoulderY - 34, 30, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(shoulderX + 2, shoulderY - 40, 16, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c4553b';
  ctx.fillRect(shoulderX - 14, shoulderY - 40, 32, 5);
  // Arms to the rod grip; rod bends toward the fish when hooked.
  const gripX = shoulderX + 44;
  const gripY = shoulderY + 26;
  ctx.strokeStyle = '#b34a33';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(shoulderX, shoulderY + 6); ctx.lineTo(gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(shoulderX, shoulderY + 14); ctx.lineTo(gripX - 16, gripY + 14); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(gripX, gripY, 7, 0, Math.PI * 2); ctx.fill();
  // Rod: quadratic curve, control point sagging with bend.
  const buttX = gripX - 34;
  const buttY = gripY + 22;
  const midX = (buttX + rodTip.x) / 2;
  const midY = (buttY + rodTip.y) / 2 + rodBend * 46;
  ctx.strokeStyle = '#5d3f27';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(buttX, buttY);
  ctx.quadraticCurveTo(midX, midY, rodTip.x, rodTip.y);
  ctx.stroke();
  ctx.strokeStyle = '#a97c50';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(buttX, buttY);
  ctx.quadraticCurveTo(midX, midY - 2, rodTip.x, rodTip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#8a93a6';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 14, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#565e70';
  ctx.beginPath(); ctx.arc(gripX - 8, gripY + 14, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawLine(ctx, rodTip, target, sag, tension) {
  const midX = (rodTip.x + target.x) / 2;
  const midY = (rodTip.y + target.y) / 2 + sag;
  ctx.strokeStyle = tension > 0.82 ? 'rgba(255,120,90,0.95)' : 'rgba(240,248,255,0.85)';
  ctx.lineWidth = tension > 0.5 ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, dip, t) {
  const bobY = y + Math.sin(t * 2.4) * 2.4 + dip * 14;
  ctx.strokeStyle = 'rgba(210,240,250,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = 0.5 - i * 0.14;
    ctx.beginPath();
    ctx.ellipse(x, y + 4, 16 + i * 15 + Math.sin(t * 2 + i) * 3, 4.5 + i * 2.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4f1e6';
  ctx.beginPath(); ctx.arc(x, bobY, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d64541';
  ctx.beginPath(); ctx.arc(x, bobY, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 1.6, bobY - 20, 3.2, 13);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(x, bobY - 21, 3.6, 0, Math.PI * 2); ctx.fill();
  return bobY;
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, s) {
  // Top-left title plate.
  ctx.fillStyle = 'rgba(18,22,44,0.72)';
  rr(ctx, 18, 16, 430, 86, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.5)';
  ctx.lineWidth = 1.6;
  rr(ctx, 18, 16, 430, 86, 14); ctx.stroke();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '700 34px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Lantern Pier', 36, 54);
  ctx.fillStyle = '#dfe7f5';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(`Day ${s.day}  ·  dusk fishing  ·  ${s.timeLeft}s of light`, 36, 82);
  // Day clock bar.
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, 470, 26, 300, 16, 8); ctx.fill();
  const grad = ctx.createLinearGradient(470, 0, 770, 0);
  grad.addColorStop(0, '#ffd76a');
  grad.addColorStop(1, '#e0653a');
  ctx.fillStyle = grad;
  rr(ctx, 470, 26, Math.max(10, 300 * s.dayProgress), 16, 8); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText(s.dayProgress > 0.82 ? 'Last light!' : 'Sunset clock', 470, 64);
  // Catch counter + purse, big and readable.
  ctx.fillStyle = 'rgba(18,22,44,0.72)';
  rr(ctx, 470, 76, 360, 52, 12); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(`Caught: ${s.caughtCount}`, 490, 111);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`${s.coins} coins`, 660, 111);
  // Prompt banner.
  if (s.prompt) {
    ctx.font = '800 27px system-ui, sans-serif';
    const w = ctx.measureText(s.prompt).width + 52;
    ctx.fillStyle = s.promptHot ? 'rgba(196,60,40,0.92)' : 'rgba(18,22,44,0.82)';
    rr(ctx, (PANEL_X - w) / 2, 140, w, 52, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,0.8)';
    rr(ctx, (PANEL_X - w) / 2, 140, w, 52, 26); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(s.prompt, PANEL_X / 2, 175);
    ctx.textAlign = 'left';
  }
}

export function drawPowerMeter(ctx, power, sweet) {
  const x = 120, y = 660, w = 420, h = 30;
  ctx.fillStyle = 'rgba(18,22,44,0.8)';
  rr(ctx, x - 16, y - 44, w + 32, 104, 14); ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('CAST POWER — release in the gold!', x, y - 14);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,205,90,0.55)';
  ctx.fillRect(x + w * sweet[0], y, w * (sweet[1] - sweet[0]), h);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#57c785');
  g.addColorStop(0.7, '#ffd76a');
  g.addColorStop(1, '#e0653a');
  ctx.fillStyle = g;
  rr(ctx, x, y, Math.max(12, w * power), h, 9); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('farther cast = deeper, rarer fish', x, y + 56);
}

export function drawTensionMeter(ctx, tension, stamina, fishName) {
  const x = 120, y = 636, w = 520, h = 30;
  ctx.fillStyle = 'rgba(18,22,44,0.85)';
  rr(ctx, x - 16, y - 78, w + 32, 168, 14); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(`On the line: ${fishName}`, x, y - 42);
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('HOLD to reel · ease off when the needle hits red', x, y - 16);
  // Tension bar: green safe, amber strain, red snap zone.
  ctx.fillStyle = '#3fae6a'; ctx.fillRect(x, y, w * 0.62, h);
  ctx.fillStyle = '#e9b44c'; ctx.fillRect(x + w * 0.62, y, w * 0.22, h);
  ctx.fillStyle = '#d64541'; ctx.fillRect(x + w * 0.84, y, w * 0.16, h);
  const nx = x + w * Math.min(1, tension);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 22); ctx.lineTo(nx + 9, y - 22);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 4, 5, h + 8);
  ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillStyle = '#10233a';
  ctx.fillText('SAFE', x + 12, y + 21);
  ctx.fillText('STRAIN', x + w * 0.65, y + 21);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SNAP!', x + w * 0.865, y + 21);
  // Fish stamina.
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x, y + 44, w, 16, 8); ctx.fill();
  ctx.fillStyle = '#57b8d6';
  rr(ctx, x, y + 44, Math.max(8, w * stamina), 16, 8); ctx.fill();
  ctx.fillStyle = '#dfe7f5';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('fish stamina — tire it out to land it', x, y + 82);
}

export function drawPanel(ctx, s) {
  const x = PANEL_X, w = W - PANEL_X - 14;
  ctx.fillStyle = 'rgba(15,20,42,0.88)';
  rr(ctx, x, 14, w, H - 28, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.55)';
  ctx.lineWidth = 1.8;
  rr(ctx, x, 14, w, H - 28, 16); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98c';
  ctx.font = '800 25px Georgia, serif';
  ctx.fillText('Catch Log', x + 20, 52);
  ctx.fillStyle = '#dfe7f5';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText(`Day ${s.day} · ${s.log.length} fish · worth ${s.dayWorth} coins`, x + 20, 78);
  // Log rows, newest first.
  let y = 108;
  if (s.log.length === 0) {
    ctx.fillStyle = '#9fb2cc';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('Nothing yet — the lanterns', x + 20, y + 8);
    ctx.fillText('are lit, cast away.', x + 20, y + 32);
    y += 56;
  }
  for (const c of s.log.slice(0, 7)) {
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    rr(ctx, x + 14, y - 20, w - 28, 44, 9); ctx.fill();
    drawFishShape(ctx, x + 52, y + 2, 21, 1, c.species, s.t, 1);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillText(c.species.name, x + 88, y - 2);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(`${'★'.repeat(c.stars)}${'☆'.repeat(3 - c.stars)}  ${c.kg} kg · ${c.coins}c`, x + 88, y + 18);
    y += 52;
  }
  // Best of the day.
  y = Math.max(y + 6, 452);
  if (s.best) {
    ctx.fillStyle = '#ffd98c';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`Best today: ${s.best.species.name}`, x + 20, y);
    ctx.fillStyle = '#dfe7f5';
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText(`${s.best.kg} kg — sold for ${s.best.coins} coins`, x + 20, y + 22);
    y += 48;
  }
  // Night-market stall: upgrades.
  ctx.fillStyle = '#ffd98c';
  ctx.font = '800 23px Georgia, serif';
  ctx.fillText('Night-Market Stall', x + 20, y + 8);
  ctx.fillStyle = '#dfe7f5';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Purse: ${s.coins} coins · keys 1–3 or click`, x + 20, y + 32);
  y += 68;
  s.shopRows = [];
  s.upgrades.forEach((u, i) => {
    const level = s.levels[u.id];
    const price = u.price;
    const afford = s.coins >= price;
    ctx.fillStyle = afford ? 'rgba(87,199,133,0.20)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x + 14, y - 18, w - 28, 52, 10); ctx.fill();
    ctx.strokeStyle = afford ? 'rgba(87,199,133,0.7)' : 'rgba(255,255,255,0.16)';
    rr(ctx, x + 14, y - 18, w - 28, 52, 10); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${u.name} Lv${level}`, x + 26, y + 2);
    ctx.fillStyle = afford ? '#ffd76a' : '#8fa0ba';
    ctx.font = '800 17px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${price}c`, x + w - 26, y + 2);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b9c8de';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillText(u.blurb, x + 26, y + 24);
    s.shopRows.push({ x: x + 14, y: y - 18, w: w - 28, h: 52, index: i });
    y += 62;
  });
  ctx.fillStyle = '#8fa0ba';
  ctx.font = '600 13.5px system-ui, sans-serif';
  ctx.fillText('M mute · R end day · Space plays', x + 20, H - 30);
}

export function drawCatchCard(ctx, s) {
  const c = s.lastCatch;
  const w = 560, h = 330;
  const x = (PANEL_X - w) / 2, y = 176;
  ctx.fillStyle = 'rgba(12,16,36,0.92)';
  rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = c.species.legend ? '#ffd76a' : 'rgba(255,205,130,0.8)';
  ctx.lineWidth = c.species.legend ? 4 : 2.4;
  rr(ctx, x, y, w, h, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98c';
  ctx.font = '800 30px Georgia, serif';
  ctx.fillText(c.species.legend ? 'THE LEGEND ITSELF!' : 'Caught!', PANEL_X / 2, y + 52);
  drawFishShape(ctx, PANEL_X / 2, y + 128, 92, 1, c.species, s.t, 1);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 36px system-ui, sans-serif';
  ctx.fillText(c.species.name, PANEL_X / 2, y + 216);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '800 26px system-ui, sans-serif';
  ctx.fillText(`${'★'.repeat(c.stars)}${'☆'.repeat(3 - c.stars)}   ${c.kg} kg   ·   +${c.coins} coins`, PANEL_X / 2, y + 254);
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '600 17px system-ui, sans-serif';
  ctx.fillText(`Catch #${s.caughtCount} today — logged and sold at the stall`, PANEL_X / 2, y + 282);
  if (s.remark) {
    ctx.fillStyle = '#9fd8b4';
    ctx.font = 'italic 600 16px Georgia, serif';
    ctx.fillText(s.remark, PANEL_X / 2, y + 306);
  }
  ctx.textAlign = 'left';
}

export function drawDaySummary(ctx, s) {
  ctx.fillStyle = 'rgba(8,10,28,0.72)';
  ctx.fillRect(0, 0, PANEL_X, H);
  const w = 600, h = 380;
  const x = (PANEL_X - w) / 2, y = 170;
  ctx.fillStyle = 'rgba(15,20,42,0.96)';
  rr(ctx, x, y, w, h, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,130,0.85)';
  ctx.lineWidth = 2.4;
  rr(ctx, x, y, w, h, 20); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98c';
  ctx.font = '800 38px Georgia, serif';
  ctx.fillText(`Day ${s.day} — the stall closes`, PANEL_X / 2, y + 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 25px system-ui, sans-serif';
  ctx.fillText(`${s.log.length} fish caught · the day was worth ${s.dayWorth} coins`, PANEL_X / 2, y + 112);
  if (s.best) {
    drawFishShape(ctx, PANEL_X / 2, y + 182, 70, 1, s.best.species, s.t, 1);
    ctx.fillStyle = '#ffd76a';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(`Best: ${s.best.species.name} — ${s.best.kg} kg (${s.best.coins}c)`, PANEL_X / 2, y + 262);
  }
  ctx.fillStyle = '#cfe0f2';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.fillText(`Purse ${s.coins} coins · best day ever ${s.bestDay} coins`, PANEL_X / 2, y + 306);
  ctx.fillStyle = '#57c785';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('Press SPACE for tomorrow at dusk', PANEL_X / 2, y + 348);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, s) {
  ctx.fillStyle = 'rgba(8,10,28,0.45)';
  ctx.fillRect(0, 0, PANEL_X, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98c';
  ctx.font = '800 76px Georgia, serif';
  ctx.fillText('Lantern Pier', PANEL_X / 2, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 700 30px Georgia, serif';
  ctx.fillText('— dusk fishing —', PANEL_X / 2, 236);
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillStyle = '#e6eefb';
  const lines = [
    'Hold SPACE (or mouse) to charge, release to cast.',
    'Farther casts reach deeper, rarer fish.',
    'When the bobber plunges — press fast to hook!',
    'Hold to reel, ease off in the red or the line snaps.',
    'Sell every catch at the night-market stall →',
  ];
  lines.forEach((line, i) => ctx.fillText(line, PANEL_X / 2, 300 + i * 34));
  const pulse = 0.75 + 0.25 * Math.sin(s.t * 3.4);
  ctx.fillStyle = `rgba(87,199,133,${pulse})`;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('Press SPACE to start Day 1', PANEL_X / 2, 520);
  ctx.textAlign = 'left';
}
