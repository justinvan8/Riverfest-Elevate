/**
 * dataValidation.js
 * Wichita Riverfest Strategic Simulation — Data Confidence Framework
 *
 * Defines each model input area, what ideal data looks like,
 * what fallback is currently used, and the confidence level.
 *
 * Confidence levels:
 *   'case-backed'       — directly stated or clearly implied in the case study
 *   'proxy-supported'   — derived from reasonable analogues or relative case logic
 *   'assumption-based'  — directional assumption with no direct case evidence
 *   'future-data-needed'— requires real WFI operational data to improve
 */

export const CONFIDENCE = {
  CASE_BACKED:        'case-backed',
  PROXY_SUPPORTED:    'proxy-supported',
  ASSUMPTION_BASED:   'assumption-based',
  FUTURE_DATA_NEEDED: 'future-data-needed',
};

export const dataValidationFramework = [
  {
    modelArea:        'Attendance Scale',
    idealData:        'Daily/hourly gate counts by day and time block',
    fallbackData:     'Case estimate: ~380,000 over 9 days (~42,000/day avg)',
    confidenceLevel:  CONFIDENCE.CASE_BACKED,
    currentSource:    'Case study narrative',
    note:             'Total 9-day attendance explicitly stated in case.',
  },
  {
    modelArea:        'Segment Behavior',
    idealData:        'Exit survey data segmented by drinks consumed',
    fallbackData:     'Case segment rankings: Abstainer / Lite / Heavy behavioral profiles',
    confidenceLevel:  CONFIDENCE.CASE_BACKED,
    currentSource:    'Case study segment descriptions',
    note:             'Case explicitly describes behavioral profiles for each segment.',
  },
  {
    modelArea:        'Segment Mix (shares)',
    idealData:        'Wristband/purchase data by drink-level cohort',
    fallbackData:     'Directional: Abstainer 24%, Lite 58%, Heavy 18%',
    confidenceLevel:  CONFIDENCE.PROXY_SUPPORTED,
    currentSource:    'Case narrative + standard festival research analogues',
    note:             'Case implies Lite is largest; Heavy is smaller but impactful. Shares are directional.',
  },
  {
    modelArea:        'Food & Vendor Spend',
    idealData:        'Point-of-sale data by vendor zone and day/time',
    fallbackData:     'Relative spend assumptions by segment (Abstainer $32, Lite $58, Heavy $71/day)',
    confidenceLevel:  CONFIDENCE.ASSUMPTION_BASED,
    currentSource:    'Festival industry analogues',
    note:             'Spend ranking order is case-supported; dollar amounts are directional.',
  },
  {
    modelArea:        'Beverage Revenue',
    idealData:        'Beer/beverage sales by zone, time block, and product',
    fallbackData:     'Beverage footprint multiplier applied to segment spend propensity',
    confidenceLevel:  CONFIDENCE.ASSUMPTION_BASED,
    currentSource:    'Scenario-based multiplier (directional)',
    note:             'WFI actual beverage revenue data would significantly improve this.',
  },
  {
    modelArea:        'Ride & Carnival Activity',
    idealData:        'Ride ticket sales by day/time; carnival throughput logs',
    fallbackData:     'Family zone dwell time as proxy for family activity engagement',
    confidenceLevel:  CONFIDENCE.PROXY_SUPPORTED,
    currentSource:    'Family affinity × familyComfortMultiplier',
    note:             'Case mentions rides and family activities as Abstainer segment draw.',
  },
  {
    modelArea:        'Music & Concert Draw',
    idealData:        'Concert attendance by act, stage, and time block',
    fallbackData:     'Concert zone attractiveness weighted by segment concert affinity',
    confidenceLevel:  CONFIDENCE.PROXY_SUPPORTED,
    currentSource:    'Case: Heavy and Lite both drawn to evening concerts',
    note:             'Daypart toggle modulates concert draw relative to beverage presence.',
  },
  {
    modelArea:        'Safety & Incidents',
    idealData:        'EMS and security incident logs by zone, time, and drink level',
    fallbackData:     'Risk factor per segment × zone risk sensitivity × safety multiplier',
    confidenceLevel:  CONFIDENCE.ASSUMPTION_BASED,
    currentSource:    'Case: beer gardens require ID checks, security, EMS coverage',
    note:             'WFI EMS logs would allow direct calibration of this variable.',
  },
  {
    modelArea:        'Family Comfort',
    idealData:        'Survey: family-with-children attendance, comfort ratings by zone',
    fallbackData:     'Abstainer segment dwell × family zone occupancy × familyComfortMultiplier',
    confidenceLevel:  CONFIDENCE.PROXY_SUPPORTED,
    currentSource:    'Case: families prefer daytime / community-oriented programming',
    note:             'Post-event family survey data would sharpen this significantly.',
  },
  {
    modelArea:        'Sponsor Value',
    idealData:        'Actual sponsorship contracts, activation traffic, brand lift data',
    fallbackData:     'Sponsor visibility index × zone occupancy × scenario sponsor dependence',
    confidenceLevel:  CONFIDENCE.ASSUMPTION_BASED,
    currentSource:    'Case: beverage sponsorship is a key revenue lever',
    note:             'WFI sponsor ROI data would allow real sponsor health scoring.',
  },
  {
    modelArea:        'Community Sentiment',
    idealData:        'Post-event survey, social media sentiment, community feedback',
    fallbackData:     'Community score proxy: Lite satisfaction + family comfort',
    confidenceLevel:  CONFIDENCE.PROXY_SUPPORTED,
    currentSource:    'Case: Lite segment drives strongest social connectedness',
    note:             'Survey data on community identity would strengthen this metric.',
  },
  {
    modelArea:        'Festival Layout & Capacities',
    idealData:        'Actual WFI festival map, zone capacities, engineering permits',
    fallbackData:     'Schematic map with estimated zone positions and directional capacities',
    confidenceLevel:  CONFIDENCE.ASSUMPTION_BASED,
    currentSource:    'Estimated schematic based on case context',
    note:             'Actual floor plan and permit data would enable precise capacity modeling.',
  },
  {
    modelArea:        'Weather',
    idealData:        'Historical daily weather for 9-day June festival window',
    fallbackData:     'No weather adjustment applied (assumes average conditions)',
    confidenceLevel:  CONFIDENCE.FUTURE_DATA_NEEDED,
    currentSource:    'Not modeled in current version',
    note:             'Weather significantly affects outdoor festival attendance.',
  },
];

// Summary counts by confidence level
export function getConfidenceSummary() {
  const counts = {};
  for (const level of Object.values(CONFIDENCE)) counts[level] = 0;
  for (const item of dataValidationFramework) counts[item.confidenceLevel]++;
  return counts;
}

export const confidenceLabels = {
  [CONFIDENCE.CASE_BACKED]:        'Case-Backed',
  [CONFIDENCE.PROXY_SUPPORTED]:    'Proxy-Supported',
  [CONFIDENCE.ASSUMPTION_BASED]:   'Assumption-Based',
  [CONFIDENCE.FUTURE_DATA_NEEDED]: 'Future Data Needed',
};

export const confidenceColors = {
  [CONFIDENCE.CASE_BACKED]:        '#66BB6A',
  [CONFIDENCE.PROXY_SUPPORTED]:    '#FFB300',
  [CONFIDENCE.ASSUMPTION_BASED]:   '#FB8C00',
  [CONFIDENCE.FUTURE_DATA_NEEDED]: '#EF5350',
};
