/**
 * assumptions.js
 * Wichita Riverfest Strategic Simulation — Global Directional Assumptions
 *
 * All values here are DIRECTIONAL ASSUMPTIONS based on publicly available
 * festival data and the 2026 Riverfest Case Study narrative.
 * They are NOT derived from proprietary survey data or operational records.
 * Replace these with actual data when available.
 *
 * This file is the single source of truth for all tunable parameters.
 * React components and the simulation engine should import from here —
 * never hardcode these values in logic files.
 */

export const assumptions = {
  // ─── Festival Scale ───────────────────────────────────────────────────────

  // Source: case study — "approximately 380,000 attendees over nine days"
  totalFestivalAttendance: 380_000,

  // Nine-day event per case study
  festivalDurationDays: 9,

  // Directional average. Actual distribution varies heavily by day of week.
  // Peak Saturday likely ~65,000; quiet Tuesday likely ~25,000.
  averageDailyAttendance: 42_222,   // 380,000 / 9

  // Representative peak day used when simulating a "busy day" scenario
  peakDayAttendance: 65_000,

  // ─── Simulation Scale ─────────────────────────────────────────────────────

  // Number of agents used in simulation (represents full attendance, scaled)
  // 500 agents is performant in-browser and preserves segment proportion accuracy
  defaultAgentCount: 500,

  // Scale factor: how many real attendees one simulation agent represents
  // 42,222 / 500 = ~84. Used to convert agent counts to real-world occupancy estimates.
  representativeAgentScale: 84,

  // ─── Time Parameters ─────────────────────────────────────────────────────

  // Festival hours (24-hour clock)
  timeStart: 10,   // 10:00 AM open
  timeEnd: 22,     // 10:00 PM close

  // Simulation timestep in minutes (each tick = 5 real festival minutes)
  // At this resolution, 144 ticks = full 12-hour festival day
  timestepMinutes: 5,

  // Total ticks per simulated day
  get ticksPerDay() {
    return ((this.timeEnd - this.timeStart) * 60) / this.timestepMinutes;
  },

  // ─── Revenue Reference Points ─────────────────────────────────────────────

  // Directional average daily spend per attendee by segment (USD)
  // Derived from segment definitions — mirrored here for reference
  avgSpendBySegment: {
    abstainer: 32,
    lite: 58,
    heavy: 71,
  },

  // Weighted blended average: (0.24×32) + (0.58×58) + (0.18×71) ≈ $54
  blendedAvgDailySpend: 54,

  // Directional total daily revenue estimate (blended × average attendance)
  // $54 × 42,222 ≈ $2.28M. Actual numbers may differ significantly.
  directionalDailyRevenueUSD: 2_280_000,

  // ─── Operational Reference Points ────────────────────────────────────────

  // Zone occupancy thresholds for congestion alerts
  congestionThresholds: {
    moderate:  0.70,   // 70% capacity: yellow alert
    high:      0.85,   // 85% capacity: orange alert
    critical:  1.00,   // 100%+ capacity: red alert / EMS exposure
  },

  // Risk factor above which a zone triggers a safety alert in generateAlerts
  zoneRiskAlertThreshold: 0.80,

  // ─── Model Confidence ────────────────────────────────────────────────────

  // Canvas dimensions (px) — must match zones.js coordinate system
  canvasWidth:  1000,
  canvasHeight: 600,

  // Human-readable model note — displayed on dashboard and in exports
  modelNote:
    'DIRECTIONAL MODEL — All outputs are relative scenario comparisons, not quantitative forecasts. ' +
    'Assumptions are based on the 2026 Wichita Riverfest Case Study narrative. ' +
    'Replace with actual attendance, revenue, and survey data when available.',

  modelVersion: '1.0.0-prototype',
};
