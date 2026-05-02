/**
 * engine.js
 * Wichita Riverfest Strategic Simulation — Core Simulation Engine
 *
 * Pure JavaScript. No external dependencies. Safe to import directly into React.
 *
 * Exports:
 *   initializeSimulation({ scenarioKey, agentCount })  → initial SimState
 *   runSimulationTick(state)                            → next SimState
 *   createAgents(count, segmentDefinitions, rng)        → Agent[]
 *   chooseTargetZone(agent, scenario, zonesMap, rng)    → zoneId string
 *   stepSimulation(agents, scenario, zonesMap, rng)     → { agents, rawOccupancy }
 *
 * Design principles:
 *   - State is plain objects — safe to store in React useState
 *   - Each tick is seeded by tick number for near-determinism
 *   - All behavioral logic traces back to segment affinities × scenario multipliers
 */

import { segments, segmentList } from '../data/segments.js';
import { scenarios } from '../data/scenarios.js';
import { zones, zoneList } from '../data/zones.js';
import { assumptions } from '../data/assumptions.js';
import { calculateAllMetrics } from './metrics.js';

// ─── Pseudo-Random Number Generator ─────────────────────────────────────────
// Mulberry32 — a fast, seedable PRNG. No external package required.
// Returns a function that generates numbers in [0, 1).
function createRNG(seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Geometry Helpers ────────────────────────────────────────────────────────
function getZoneCenter(zone) {
  return { cx: zone.x + zone.width / 2, cy: zone.y + zone.height / 2 };
}

function distance(ax, ay, bx, by) {
  return Math.sqrt((ax - bx) ** 2 + (ay - by) ** 2);
}

// ─── Zone Scoring ────────────────────────────────────────────────────────────
/**
 * Score a zone for a given segment under a given scenario.
 * Higher score = more likely to be chosen as next destination.
 *
 * Logic:
 *   - Start with zone's base attractiveness
 *   - Add segment-specific affinity boosts by zone type
 *   - Apply scenario multipliers (beverage footprint, family comfort, etc.)
 *   - Ensure minimum non-zero score so every zone has some chance
 */
function scoreZoneForAgent(zone, segmentKey, scenario) {
  const seg = segments[segmentKey];
  let score = zone.baseAttractiveness;

  switch (zone.type) {
    case 'concert':
      score += seg.concertAffinity * 0.80;
      // Heavy attendees are drawn more strongly to concerts under Lean In
      if (segmentKey === 'heavy') score *= scenario.beverageFootprintMultiplier * 0.6 + 0.7;
      break;

    case 'beverage':
      // Core driver of Heavy segment behavior — modulated by scenario
      score += seg.beverageAffinity * scenario.beverageFootprintMultiplier * 0.90;
      // Non-beverage-oriented segments are deterred from beer gardens
      score -= (1 - seg.beverageAffinity) * 0.50;
      break;

    case 'family':
      score += seg.familyAffinity * scenario.familyComfortMultiplier * 0.80;
      // Heavy attendees strongly avoid family zones
      if (segmentKey === 'heavy') score *= 0.15;
      break;

    case 'food':
      score += seg.foodVendorAffinity * 0.70;
      break;

    case 'vendor':
      score += seg.foodVendorAffinity * 0.50;
      // Lite segment has the strongest vendor engagement
      if (segmentKey === 'lite') score += 0.10;
      break;

    case 'sponsor':
      score += seg.sponsorAffinity * 0.30;
      // Sponsor terrace has higher draw under Lean In (more activation)
      score *= (0.7 + scenario.sponsorDependence * 0.6);
      break;

    case 'gate':
    case 'operations':
      // Gates and EMS posts are pass-through, not destinations
      score *= 0.15;
      break;

    case 'transit':
      // Walkway always has moderate traffic
      score += 0.20;
      // Crowd-sensitive segments (abstainers) move through faster under congestion
      if (segmentKey === 'abstainer') score += 0.10;
      break;

    default:
      break;
  }

  // Crowd-sensitive segments (abstainers) penalized for high-risk zones
  if (seg.crowdSensitivity > 0.60 && zone.riskSensitivity > 0.70) {
    score *= (1 - seg.crowdSensitivity * 0.40);
  }

  return Math.max(0.01, score); // floor ensures every zone remains reachable
}

// ─── Weighted Random Zone Selection ─────────────────────────────────────────
function weightedRandomZone(scores, rng) {
  const total = scores.reduce((sum, s) => sum + s.score, 0);
  let r = rng() * total;
  for (const s of scores) {
    r -= s.score;
    if (r <= 0) return s.zoneId;
  }
  return scores[scores.length - 1].zoneId;
}

// ─── Public API: chooseTargetZone ────────────────────────────────────────────
/**
 * Given an agent, a scenario, and the zone map, pick the agent's next destination.
 * All segment × scenario zone preferences flow through here.
 */
export function chooseTargetZone(agent, scenario, zonesMap, rng) {
  const scores = Object.values(zonesMap).map((zone) => ({
    zoneId: zone.id,
    score: scoreZoneForAgent(zone, agent.segment, scenario),
  }));
  return weightedRandomZone(scores, rng);
}

// ─── Public API: createAgents ────────────────────────────────────────────────
/**
 * Generate `count` agents with segment assignments drawn from segment share weights.
 * Each agent starts at a random position on the canvas and has no target zone yet.
 */
export function createAgents(count, segmentDefinitions, rng) {
  const r = rng || (() => Math.random());
  const segDefs = segmentDefinitions || segments;
  const agents = [];

  for (let i = 0; i < count; i++) {
    // Assign segment by share-weighted random draw
    const roll = r();
    let segment = 'lite'; // fallback
    let cumulative = 0;
    for (const seg of Object.values(segDefs)) {
      cumulative += seg.shareOfAttendance;
      if (roll < cumulative) {
        segment = seg.id;
        break;
      }
    }

    const seg = segDefs[segment];

    // Place agents distributed across the canvas with slight clustering at gates
    const startX = assumptions.canvasWidth * 0.12 + r() * assumptions.canvasWidth * 0.76;
    const startY = assumptions.canvasHeight * 0.10 + r() * assumptions.canvasHeight * 0.80;

    agents.push({
      id: i,
      segment,

      // Current position on canvas (px)
      x: startX,
      y: startY,

      // Current navigation target
      targetZoneId: null,
      targetX: startX,
      targetY: startY,

      // Movement speed in px/tick — variation reflects real crowd heterogeneity
      speed: 2.0 + r() * 2.5,

      // Satisfaction score [0–1] — updated as agents visit zones
      satisfaction: 0.65 + r() * 0.30,

      // Ticks remaining before agent chooses a new zone (dwell at current zone)
      dwellTimeRemaining: 0,

      // ID of zone agent is currently occupying (null while in transit)
      currentZoneId: null,

      // Relative spend potential — modified by segment propensity
      spendPotential: seg.spendPropensity * (0.75 + r() * 0.50),

      // Incident risk — heavy attendees draw from a higher distribution
      riskLevel: seg.riskFactor * (0.50 + r() * 1.0),
    });
  }

  return agents;
}

// ─── Dwell Time by Zone Type ─────────────────────────────────────────────────
// How many ticks an agent dwells once it reaches a zone.
// A tick = 5 minutes, so baseDwellTicks × 5 = minutes spent at zone.
const BASE_DWELL_TICKS = {
  concert:    14,   // ~70 min — stays for a set
  beverage:   10,   // ~50 min — ordering, socializing
  food:        6,   // ~30 min — ordering and eating
  vendor:      5,   // ~25 min — browsing
  family:      9,   // ~45 min — kids activities take time
  sponsor:     3,   // ~15 min — activation walkthrough
  gate:        1,   // transit only
  operations:  1,   // transit only
  transit:     2,   // ~10 min — passing through
};

// ─── Public API: stepSimulation ──────────────────────────────────────────────
/**
 * Advance all agents by one tick.
 *
 * For each agent:
 *   1. If no target, assign one via chooseTargetZone
 *   2. If dwelling, count down dwell time
 *   3. If in transit, move toward target at agent speed
 *   4. On arrival, record zone occupancy, set dwell time, queue next target
 *
 * Returns updated agents and a raw per-zone agent count map.
 */
export function stepSimulation(agents, scenario, zonesMap, rng) {
  const r = rng || (() => Math.random());

  // Initialize occupancy counters
  const rawOccupancy = {};
  for (const zoneId of Object.keys(zonesMap)) {
    rawOccupancy[zoneId] = 0;
  }

  const updatedAgents = agents.map((agent) => {
    const a = { ...agent };

    // Assign initial target on first tick
    if (!a.targetZoneId) {
      a.targetZoneId = chooseTargetZone(a, scenario, zonesMap, r);
      const zone = zonesMap[a.targetZoneId];
      const { cx, cy } = getZoneCenter(zone);
      a.targetX = cx;
      a.targetY = cy;
    }

    // Count agent occupancy for their current zone
    if (a.currentZoneId && rawOccupancy[a.currentZoneId] !== undefined) {
      rawOccupancy[a.currentZoneId]++;
    }

    // ── Dwelling ──────────────────────────────────────────────────────────
    if (a.dwellTimeRemaining > 0) {
      a.dwellTimeRemaining--;
      return a;
    }

    // ── Movement ──────────────────────────────────────────────────────────
    const d = distance(a.x, a.y, a.targetX, a.targetY);

    if (d <= a.speed || d === 0) {
      // ── Arrival ─────────────────────────────────────────────────────────
      a.x = a.targetX;
      a.y = a.targetY;
      a.currentZoneId = a.targetZoneId;

      const zone = zonesMap[a.currentZoneId];
      const seg = segments[a.segment];
      const baseDwell = BASE_DWELL_TICKS[zone.type] ?? 5;

      // Dwell time varies by segment affinity (heavy stays longer in beverage zones)
      a.dwellTimeRemaining = Math.max(
        1,
        Math.floor(baseDwell * seg.dwellMultiplier * (0.5 + r() * 1.0))
      );

      // ── Satisfaction Update ──────────────────────────────────────────────
      // Satisfaction rises when agents reach zones aligned with their affinities
      if (zone.type === 'beverage' && a.segment === 'heavy') {
        // Heavy attendees satisfied by beverage access, but this is scenario-gated
        a.satisfaction = Math.min(1, a.satisfaction + 0.06 * scenario.beverageFootprintMultiplier);
      } else if (zone.type === 'family' && a.segment === 'abstainer') {
        a.satisfaction = Math.min(1, a.satisfaction + 0.08 * scenario.familyComfortMultiplier);
      } else if (['food', 'vendor'].includes(zone.type) && a.segment === 'lite') {
        // Lite segment — highest experience return from food and vendor zones
        a.satisfaction = Math.min(1, a.satisfaction + 0.06);
      } else if (zone.type === 'concert') {
        // All segments enjoy concerts; Lite benefits most (case study insight)
        const concertBoost = { lite: 0.07, abstainer: 0.04, heavy: 0.03 }[a.segment] ?? 0.04;
        a.satisfaction = Math.min(1, a.satisfaction + concertBoost);
      }

      // Satisfaction erosion: heavy attendees in overcrowded family-adjacent zones
      if (a.segment === 'heavy' && zone.familyComfort > 0.80) {
        a.satisfaction = Math.max(0, a.satisfaction - 0.03);
      }

      // ── Queue Next Zone ─────────────────────────────────────────────────
      // Pre-choose next destination so target rendering is smooth in UI
      const nextZoneId = chooseTargetZone(a, scenario, zonesMap, r);
      a.targetZoneId = nextZoneId;
      const nextZone = zonesMap[nextZoneId];
      const { cx, cy } = getZoneCenter(nextZone);
      a.targetX = cx + (r() - 0.5) * zone.width * 0.3;  // slight jitter inside zone
      a.targetY = cy + (r() - 0.5) * zone.height * 0.3;
    } else {
      // ── In Transit ──────────────────────────────────────────────────────
      const dx = (a.targetX - a.x) / d;
      const dy = (a.targetY - a.y) / d;
      a.x += dx * a.speed;
      a.y += dy * a.speed;
      // While in transit, agent is not counted in any zone
      a.currentZoneId = null;
    }

    return a;
  });

  return { agents: updatedAgents, rawOccupancy };
}

// ─── Public API: runSimulationTick ──────────────────────────────────────────
/**
 * Advance the simulation by one timestep.
 * Seeds the RNG from the current tick number so each tick is reproducible
 * if called with the same prior state.
 *
 * Returns a new state object (safe to pass directly to React setState).
 */
export function runSimulationTick(state) {
  // effectiveScenario allows the dashboard to pass daypart/control overrides
  // without modifying scenarios.js. Falls back to the base scenario.
  const scenario = state.effectiveScenario ?? scenarios[state.scenarioKey];

  // Seed by tick so behavior is deterministic per-tick even across re-renders
  const rng = createRNG(state.tick * 7919 + 13337);

  const { agents: updatedAgents, rawOccupancy } = stepSimulation(
    state.agents,
    scenario,
    state.zones,
    rng
  );

  const metrics = calculateAllMetrics(updatedAgents, scenario, rawOccupancy, state.zones);

  // Advance simulated clock (wraps at timeEnd back to timeStart)
  const nextTime = state.currentTime + assumptions.timestepMinutes / 60;
  const currentTime = nextTime >= assumptions.timeEnd ? assumptions.timeStart : nextTime;

  // Keep rolling history for sparklines and trend charts (last 144 ticks = 1 simulated day)
  const historyEntry = { tick: state.tick, time: state.currentTime, ...metrics };
  const history = [...(state.history ?? []).slice(-143), historyEntry];

  return {
    ...state,
    agents: updatedAgents,
    rawOccupancy,
    metrics,
    currentTime,
    tick: state.tick + 1,
    history,
  };
}

// ─── Public API: initializeSimulation ───────────────────────────────────────
/**
 * Create the full starting state for a new simulation run.
 *
 * Usage in React:
 *   const [sim, setSim] = useState(() =>
 *     initializeSimulation({ scenarioKey: 'holdLine', agentCount: 500 })
 *   );
 *
 * To advance one tick:
 *   setSim(prev => runSimulationTick(prev));
 *
 * To switch scenarios without resetting agents:
 *   setSim(prev => ({ ...prev, scenarioKey: 'reposition' }));
 *
 * To fully reset:
 *   setSim(initializeSimulation({ scenarioKey: 'reposition' }));
 */
export function initializeSimulation({ scenarioKey = 'holdLine', agentCount } = {}) {
  const count = agentCount ?? assumptions.defaultAgentCount;
  const scenario = scenarios[scenarioKey];
  const rng = createRNG(42); // deterministic seed for initial placement

  // Create agents and immediately assign starting targets
  const rawAgents = createAgents(count, segments, rng);
  const agentsWithTargets = rawAgents.map((agent) => {
    const targetZoneId = chooseTargetZone(agent, scenario, zones, rng);
    const zone = zones[targetZoneId];
    const { cx, cy } = getZoneCenter(zone);
    return { ...agent, targetZoneId, targetX: cx, targetY: cy };
  });

  // Run one step to distribute agents meaningfully before first render
  const { agents, rawOccupancy } = stepSimulation(agentsWithTargets, scenario, zones, rng);

  const metrics = calculateAllMetrics(agents, scenario, rawOccupancy, zones);

  return {
    agents,
    scenarioKey,
    scenario,
    zones,
    rawOccupancy,
    metrics,
    currentTime: assumptions.timeStart,
    tick: 0,
    history: [],
  };
}
