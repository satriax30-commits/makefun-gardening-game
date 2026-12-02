// Seeded PRNG (mulberry32). The game never reads the wall clock and never
// calls Math.random in its rules, so the same seed always gives the same
// garden: screenshots and replays reproduce exactly.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fixed seed for the whole game: every fresh garden starts identical.
export const GAME_SEED = 20261201;

/** Pick a deterministic element from `list` using the seeded stream. */
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
