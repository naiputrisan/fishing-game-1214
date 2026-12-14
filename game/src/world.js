// Lantern Pier — the living water: species, seeded randomness, fish that
// cruise under the surface, and what a day's catch is worth at the stall.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// depth: 0 = shallows by the pier, 1 = far dark water. Rarer fish live deep
// and far, fight harder, and pay better per kilo at the night-market stall.
export const SPECIES = [
  { name: 'Glass Minnow',    depth: 0.08, rarity: 0.30, kg: [0.1, 0.4],  coinsPerKg: 6,  fight: 0.25, body: '#bfe3ea', fin: '#7fb6c4', belly: '#eef9fb' },
  { name: 'Pier Perch',      depth: 0.22, rarity: 0.26, kg: [0.4, 1.4],  coinsPerKg: 9,  fight: 0.40, body: '#e8b04b', fin: '#b97e2c', belly: '#f7ddab' },
  { name: 'Lantern Koi',     depth: 0.38, rarity: 0.17, kg: [0.8, 2.6],  coinsPerKg: 16, fight: 0.55, body: '#f2762e', fin: '#c24e1d', belly: '#ffd9b0' },
  { name: 'Moon Catfish',    depth: 0.55, rarity: 0.12, kg: [1.5, 4.5],  coinsPerKg: 20, fight: 0.70, body: '#5d6f9e', fin: '#3d4a70', belly: '#c3cde6' },
  { name: 'Dusk Barracuda',  depth: 0.72, rarity: 0.08, kg: [2.0, 6.0],  coinsPerKg: 28, fight: 0.85, body: '#3f8f7a', fin: '#256354', belly: '#cfe8dd' },
  { name: 'Ember Sturgeon',  depth: 0.88, rarity: 0.05, kg: [4.0, 11.0], coinsPerKg: 38, fight: 1.00, body: '#8a4b6e', fin: '#5f2f4b', belly: '#e3c3d4' },
  { name: 'The Old Lantern', depth: 0.97, rarity: 0.02, kg: [9.0, 16.0], coinsPerKg: 60, fight: 1.25, body: '#ffd76a', fin: '#e09a2b', belly: '#fff3cf', legend: true },
];

export function pickSpecies(rng, castDepth, baitLevel) {
  // Weight each species by rarity and how close the bobber landed to its
  // home depth; better bait widens the deep-water odds a little.
  let total = 0;
  const weights = SPECIES.map((sp) => {
    const closeness = Math.exp(-Math.pow((sp.depth - castDepth) * 2.6, 2));
    const baitBoost = 1 + baitLevel * sp.depth * 0.35;
    const w = sp.rarity * (0.15 + closeness) * baitBoost;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function rollCatch(rng, species) {
  const t = Math.pow(rng(), 1.6); // most fish are modest, a few are monsters
  const kg = species.kg[0] + t * (species.kg[1] - species.kg[0]);
  const coins = Math.max(1, Math.round(kg * species.coinsPerKg));
  const stars = t > 0.82 ? 3 : t > 0.5 ? 2 : 1;
  return { species, kg: Math.round(kg * 10) / 10, coins, stars };
}

export class School {
  constructor(rng, waterTop, width, height) {
    this.fish = [];
    for (let i = 0; i < 26; i++) {
      const sp = SPECIES[Math.min(SPECIES.length - 1, Math.floor(Math.pow(rng(), 1.8) * SPECIES.length))];
      this.fish.push({
        species: sp,
        x: rng() * width,
        y: waterTop + 36 + sp.depth * (height - waterTop - 90) + (rng() - 0.5) * 34,
        dir: rng() < 0.5 ? -1 : 1,
        speed: 14 + rng() * 30,
        size: 13 + rng() * 26 + sp.depth * 16,
        phase: rng() * Math.PI * 2,
      });
    }
    this.width = width;
  }
  update(dt, t, lure) {
    for (const f of this.fish) {
      f.x += f.dir * f.speed * dt;
      if (f.x < -70) { f.x = this.width + 60; }
      if (f.x > this.width + 70) { f.x = -60; }
      // A resting bobber draws the curious ones in a slow circle.
      if (lure && Math.abs(f.x - lure.x) < 190 && Math.abs(f.y - lure.y) < 120) {
        f.x += Math.sign(lure.x - f.x) * 16 * dt;
        f.dir = lure.x >= f.x ? 1 : -1;
      }
      f.bob = Math.sin(t * 1.7 + f.phase) * 3;
    }
  }
}

export const UPGRADES = [
  { id: 'rod',  name: 'Bamboo Rod+',  blurb: 'Reel 25% faster',        base: 40 },
  { id: 'line', name: 'Silk Line+',   blurb: 'Tension forgives more',  base: 35 },
  { id: 'bait', name: 'Glow Bait+',   blurb: 'Deep fish bite sooner',  base: 30 },
];

export function upgradePrice(upgrade, level) {
  return Math.round(upgrade.base * Math.pow(1.9, level));
}

export function dayWorth(log) {
  return log.reduce((sum, c) => sum + c.coins, 0);
}

export function bestCatch(log) {
  return log.reduce((best, c) => (!best || c.coins > best.coins ? c : best), null);
}

// How the stall keeper describes a fish, by star rating — used in the log
// tooltip line and the day summary so a 3-star catch feels remarked on.
export function catchRemark(c) {
  if (c.species.legend) return 'The stall keeper goes quiet, then pays double respect.';
  if (c.stars === 3) return 'A beauty — the stall keeper whistles.';
  if (c.stars === 2) return 'Solid fish, fair price.';
  return 'Small, but the lanterns still glow.';
}
