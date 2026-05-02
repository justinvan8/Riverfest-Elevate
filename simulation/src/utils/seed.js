const seedrandom = require('seedrandom');

/**
 * Returns a seeded random function that produces numbers in [0,1).
 * The seed is derived from the simulation start timestamp + a user‑provided seed.
 */
function createRNG(seed) {
  return seedrandom(String(seed));
}

module.exports = { createRNG };
