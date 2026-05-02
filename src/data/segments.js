/**
 * segments.js
 * Wichita Riverfest Strategic Simulation — Attendee Segment Definitions
 *
 * DIRECTIONAL ASSUMPTIONS — not predictive. Based on case study narrative and
 * standard festival attendee research patterns. Intended for scenario comparison only.
 *
 * Three segments are defined:
 *   abstainer  — families, designated drivers, older repeat attendees (24%)
 *   lite       — 1–2 drink attendees; largest, most balanced segment (58%)
 *   heavy      — 8–10 drink attendees; smaller, operationally consequential (18%)
 */

export const segments = {
  abstainer: {
    id: 'abstainer',
    label: 'Abstainer',
    description:
      'Families, older repeat attendees, and designated drivers. Tend to attend more days, prefer daytime and community zones. High shared experience contribution.',
    color: '#4A90D9',

    // Share of total daily attendance (directional — case study narrative)
    shareOfAttendance: 0.24,

    // How likely this segment is to spend per visit (0–1, relative)
    spendPropensity: 0.45,

    // Affinity scores (0–1): drive zone-targeting weights in the engine
    beverageAffinity: 0.05,     // minimal beverage engagement
    familyAffinity: 0.90,       // strong preference for family zones
    concertAffinity: 0.50,      // moderate — daytime acts only
    foodVendorAffinity: 0.80,   // high food and vendor engagement
    sponsorAffinity: 0.45,

    // Crowd sensitivity: higher = more likely to avoid congested zones
    crowdSensitivity: 0.75,

    // Probability of contributing to an operational incident per tick
    riskFactor: 0.02,

    // Weight this segment's satisfaction carries toward the community score
    experienceWeight: 0.85,

    // Average dwell time per zone visit (in simulation ticks, not real hours)
    dwellMultiplier: 1.1,

    // Directional average daily spend per attendee (USD)
    avgDailySpend: 32,
    avgDailySpendNote: 'Directional — food, vendor, and activity focused. Low beverage spend.',
  },

  lite: {
    id: 'lite',
    label: 'Lite Drinker',
    description:
      '1–2 drinks per visit. Largest and most strategically important segment. Highest food spending and ride purchases. Strongest social connectedness and social enjoyment.',
    color: '#7ED321',

    shareOfAttendance: 0.58,

    spendPropensity: 0.85,      // highest balanced spend across all segments

    beverageAffinity: 0.45,     // moderate — engaged but not dominant behavior
    familyAffinity: 0.65,       // comfortable in family-adjacent zones
    concertAffinity: 0.80,      // strong concert interest (day and evening)
    foodVendorAffinity: 0.88,   // highest food and vendor engagement of all segments
    sponsorAffinity: 0.60,

    crowdSensitivity: 0.45,     // moderate tolerance for crowds

    riskFactor: 0.08,           // low incident risk

    // Lite carries the most weight in community score — case study insight
    experienceWeight: 0.95,

    dwellMultiplier: 1.0,

    avgDailySpend: 58,
    avgDailySpendNote: 'Directional — balanced food, beverage, vendor, and ride spend.',
  },

  heavy: {
    id: 'heavy',
    label: 'Heavy Drinker',
    description:
      '8–10 drinks per visit. Smaller share but operationally consequential. Concentrated at evening concerts and beer gardens. Lower food spending, lower shared experience, higher operational strain.',
    color: '#D0021B',

    shareOfAttendance: 0.18,

    spendPropensity: 0.60,      // high beverage spend but lower food and vendor

    beverageAffinity: 0.95,     // dominant behavior driver
    familyAffinity: 0.10,       // low — avoids family zones
    concertAffinity: 0.85,      // high — especially evening headliners
    foodVendorAffinity: 0.35,   // low — beverage-focused, skips vendor row
    sponsorAffinity: 0.30,

    crowdSensitivity: 0.20,     // low — dense environments not a deterrent

    // Disproportionate operational impact — core case study insight
    riskFactor: 0.65,

    experienceWeight: 0.55,     // lower shared experience contribution

    dwellMultiplier: 1.3,       // longer dwell in beverage zones

    avgDailySpend: 71,
    avgDailySpendNote: 'Directional — majority is beverage spend. Lower food/vendor contribution.',
  },
};

export const segmentList = Object.values(segments);

// Convenience: ordered for consistent chart/legend rendering
export const segmentOrder = ['abstainer', 'lite', 'heavy'];
