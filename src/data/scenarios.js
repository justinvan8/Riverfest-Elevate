/**
 * scenarios.js
 * Wichita Riverfest Strategic Simulation — Scenario Definitions
 *
 * Three strategic scenarios for judge-facing scenario comparison.
 * All multipliers are relative to the Hold the Line baseline (1.0 = no change from current).
 *
 * DIRECTIONAL ASSUMPTIONS — values are calibrated for relative comparison,
 * not absolute prediction. The strategic insight is in the shape of the trade-offs,
 * not the exact numbers.
 */

export const scenarios = {
  leanIn: {
    id: 'leanIn',
    label: 'Lean In',
    shortLabel: 'Lean In',
    description:
      'Expanded beverage footprint. Stronger music-and-beverage identity. Higher short-term revenue potential, but elevated congestion, safety exposure, and mission drift risk.',
    color: '#E85D04',
    colorLight: '#FDDCCA',

    // How much the beverage zone presence expands (affects Heavy segment draw)
    beverageFootprintMultiplier: 1.40,

    // Reliance on sponsor revenue (higher = more vulnerable to sponsor churn)
    sponsorDependence: 0.85,

    // Revenue index multiplier vs. Hold the Line baseline
    revenueMultiplier: 1.28,

    // Mission and community alignment (lower = more drift from civic identity)
    communityMultiplier: 0.75,

    // Safety environment (lower = more operational strain, more incidents)
    safetyMultiplier: 0.65,

    // Congestion pressure on walkways and gates
    congestionMultiplier: 1.35,

    // Family segment comfort and zone accessibility
    familyComfortMultiplier: 0.60,

    // How strongly the Heavy segment is activated by this scenario
    heavyExposureMultiplier: 1.50,

    // Composite strategic fit score (0–1): judges how well scenario aligns with
    // Riverfest's civic mission, long-term brand, and operational sustainability
    strategicFitScore: 0.52,

    tradeoffSummary:
      'Strong short-term revenue and sponsor value. Higher operational cost, safety risk, and long-term mission drift. Requires significant EMS and security investment.',
  },

  holdLine: {
    id: 'holdLine',
    label: 'Hold the Line',
    shortLabel: 'Status Quo',
    description:
      'Current footprint maintained. Moderate revenue and moderate risk. Operational optimization without major identity change. The baseline all other scenarios are measured against.',
    color: '#F4A261',
    colorLight: '#FDECD8',

    beverageFootprintMultiplier: 1.00,  // baseline
    sponsorDependence: 0.60,
    revenueMultiplier: 1.00,            // baseline
    communityMultiplier: 1.00,          // baseline
    safetyMultiplier: 1.00,             // baseline
    congestionMultiplier: 1.00,         // baseline
    familyComfortMultiplier: 1.00,      // baseline
    heavyExposureMultiplier: 1.00,      // baseline
    strategicFitScore: 0.68,

    tradeoffSummary:
      'Preserves current revenue model and identity. Lower risk, moderate upside. Does not address the strategic tension between beverage dependence and mission.',
  },

  reposition: {
    id: 'reposition',
    label: 'Reposition',
    shortLabel: 'Reposition',
    description:
      'Reduced beer footprint. More family and community-oriented layout. Lower beverage dependence, stronger mission alignment, better safety outcomes. Requires revenue diversification strategy.',
    color: '#2A9D8F',
    colorLight: '#C5EAE7',

    beverageFootprintMultiplier: 0.65,  // 35% reduction in beverage presence
    sponsorDependence: 0.35,            // reduced sponsor revenue reliance
    revenueMultiplier: 0.84,            // beverage revenue loss, partially offset by family/vendor growth
    communityMultiplier: 1.40,          // strongest community and mission alignment
    safetyMultiplier: 1.55,             // significantly safer operations
    congestionMultiplier: 0.72,         // better flow, less crowding
    familyComfortMultiplier: 1.50,      // strong family comfort improvement
    heavyExposureMultiplier: 0.55,      // reduced Heavy segment activation
    strategicFitScore: 0.87,            // strongest mission fit

    tradeoffSummary:
      'Best mission alignment, safety, and family experience. Revenue trade-off is real and requires a deliberate diversification plan (sponsorships, ticketing, expanded vendor footprint).',
  },
};

export const scenarioList = Object.values(scenarios);

// Ordered for consistent rendering across charts and tabs
export const scenarioOrder = ['leanIn', 'holdLine', 'reposition'];
