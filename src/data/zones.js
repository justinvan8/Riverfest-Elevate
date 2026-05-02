/**
 * zones.js — Wichita Riverfest Strategic Simulation
 * Zone definitions for the 6 official Riverfest numbered zones + supporting infrastructure.
 *
 * x/y/width/height are in pixels on the 1000×600 SVG canvas.
 * Layout matches the official downtown Wichita Riverfest map geography:
 *   - Arkansas River along the left/west edge (x: 0–85)
 *   - Kennedy Plaza (Zone ②) upper-center — Century II entrance
 *   - Ackerman's Backyard (Zone ①) west/near river
 *   - Food Court (Zone ③) east side
 *   - Cox Kids Corner (Zone ⑤) south-southwest — family zone
 *   - RedGuard Stage (Zone ④) south-center — evening music
 *   - BlackTop Nationals (Zone ⑥) east-south — vendor/sponsor
 *
 * DIRECTIONAL MODEL — all values are illustrative estimates for relative
 * scenario comparison, not engineering specifications.
 */

export const zones = {

  // ─── Zone ① — Ackerman's Backyard / A. Price Woodard Park ────────────────
  ackermansBackyard: {
    id: 'ackermansBackyard',
    label: "Riverfront Backyard",
    zoneNumber: 1,
    type: 'food',            // Lite social zone with craft beer/wine
    x: 88,  y: 155, width: 162, height: 162,
    capacity: 3000,
    baseAttractiveness:  0.78,
    sponsorVisibility:   0.62,
    familyComfort:       0.72,
    riskSensitivity:     0.32,
    beverageProximity:   0.55,
    description: 'Food, craft beer/wine, games, photo ops, nightly DJ. Primary Lite-segment social zone near the riverfront.',
    hoverData: {
      traffic:        'Moderate',
      segment:        'Lite',
      vendorImpact:   'Positive',
      safetyStrain:   'Low',
      familyComfort:  'Moderate',
      identityEffect: 'Supports shared experience',
      evidence:       'Survey-Based + Model Assumption',
    },
  },

  // ─── Zone ② — Kennedy Plaza / Main Stage ─────────────────────────────────
  kennedyPlaza: {
    id: 'kennedyPlaza',
    label: 'Main Stage Plaza',
    zoneNumber: 2,
    type: 'concert',         // High music + beverage pressure zone
    x: 268, y: 68, width: 232, height: 162,
    capacity: 8000,
    baseAttractiveness:  0.92,
    sponsorVisibility:   0.92,
    familyComfort:       0.42,
    riskSensitivity:     0.68,
    beverageProximity:   0.82,
    description: 'Food, beer, main stage entertainment. Primary evening draw. High Heavy-segment concentration risk at peak hours.',
    hoverData: {
      traffic:        'High',
      segment:        'Heavy / Lite mix',
      vendorImpact:   'Positive',
      safetyStrain:   'Moderate–Elevated',
      familyComfort:  'Lower nearby',
      identityEffect: 'Music / beverage pressure',
      evidence:       'Case Evidence + Model Assumption',
    },
  },

  // ─── Zone ③ — Food Court ──────────────────────────────────────────────────
  foodCourt: {
    id: 'foodCourt',
    label: 'Food Court',
    zoneNumber: 3,
    type: 'food',            // Primary Lite food-spend and vendor revenue zone
    x: 518, y: 108, width: 208, height: 165,
    capacity: 4500,
    baseAttractiveness:  0.85,
    sponsorVisibility:   0.72,
    familyComfort:       0.78,
    riskSensitivity:     0.20,
    beverageProximity:   0.30,
    description: 'Food, beer, entertainment. Primary Lite food-spend and vendor revenue zone. Strongest shared-experience support.',
    hoverData: {
      traffic:        'High',
      segment:        'Lite',
      vendorImpact:   'High — positive',
      safetyStrain:   'Moderate',
      familyComfort:  'High',
      identityEffect: 'Supports shared experience',
      evidence:       'Survey-Based + Model Assumption',
    },
  },

  // ─── Zone ④ — RedGuard Stage Area ────────────────────────────────────────
  redguardStage: {
    id: 'redguardStage',
    label: 'Performance Lawn',
    zoneNumber: 4,
    type: 'concert',         // Evening music / Heavy-segment risk zone
    x: 292, y: 362, width: 218, height: 178,
    capacity: 5500,
    baseAttractiveness:  0.82,
    sponsorVisibility:   0.88,
    familyComfort:       0.24,
    riskSensitivity:     0.88,
    beverageProximity:   0.88,
    description: 'Main stage entertainment, beer, river run start/finish. Evening crowd concentration. High Heavy-segment risk zone.',
    hoverData: {
      traffic:        'High (evening)',
      segment:        'Heavy / Lite mix',
      vendorImpact:   'Positive',
      safetyStrain:   'Elevated',
      familyComfort:  'Lower nearby',
      identityEffect: 'Beverage / music pressure',
      evidence:       'Case Evidence + Model Assumption',
    },
  },

  // ─── Zone ⑤ — Cox Kids Corner (Family Zone) ──────────────────────────────
  coxKidsCorner: {
    id: 'coxKidsCorner',
    label: "Kids Zone",
    zoneNumber: 5,
    type: 'family',          // Protected civic/family space
    x: 88,  y: 362, width: 196, height: 178,
    capacity: 3000,
    baseAttractiveness:  0.70,
    sponsorVisibility:   0.52,
    familyComfort:       0.98,   // highest family comfort in the layout
    riskSensitivity:     0.08,
    beverageProximity:   0.06,
    description: 'Family entertainment, paddle boats, children\'s programming. Primary mission-alignment zone. Alcohol-adjacency sensitivity.',
    hoverData: {
      traffic:        'Moderate',
      segment:        'Abstainer / Family',
      vendorImpact:   'Moderate',
      safetyStrain:   'Low',
      familyComfort:  'High',
      identityEffect: 'Strong mission fit',
      evidence:       'Case Evidence + Model Assumption',
    },
  },

  // ─── Zone ⑥ — BlackTop Nationals ─────────────────────────────────────────
  blacktopNationals: {
    id: 'blacktopNationals',
    label: 'Exhibition Area',
    zoneNumber: 6,
    type: 'vendor',          // Vendor/sponsor activation zone
    x: 538, y: 305, width: 218, height: 172,
    capacity: 2500,
    baseAttractiveness:  0.65,
    sponsorVisibility:   0.88,
    familyComfort:       0.72,
    riskSensitivity:     0.14,
    beverageProximity:   0.18,
    description: 'Car displays, vendors, sponsor activation. Non-beverage sponsorship opportunity. Broad audience appeal.',
    hoverData: {
      traffic:        'Moderate',
      segment:        'Mixed',
      vendorImpact:   'High — positive',
      safetyStrain:   'Low',
      familyComfort:  'Moderate',
      identityEffect: 'Sponsor activation + community',
      evidence:       'Survey-Based + Model Assumption',
    },
  },

  // ─── Supporting Zones ─────────────────────────────────────────────────────

  northGate: {
    id: 'northGate',
    label: 'North Entry',
    type: 'gate',
    x: 358, y: 0, width: 198, height: 62,
    capacity: 6000,
    baseAttractiveness:  0.22,
    sponsorVisibility:   0.40,
    familyComfort:       0.65,
    riskSensitivity:     0.25,
    beverageProximity:   0.08,
    description: 'Primary north entrance. High throughput. Entry point off the parade route corridor.',
    hoverData: {
      traffic:        'High (entry)',
      segment:        'All segments',
      safetyStrain:   'Moderate (bottleneck risk)',
      identityEffect: 'Neutral',
      evidence:       'Case Evidence',
    },
  },

  southGate: {
    id: 'southGate',
    label: 'South Gate',
    type: 'gate',
    x: 352, y: 548, width: 178, height: 52,
    capacity: 4500,
    baseAttractiveness:  0.20,
    sponsorVisibility:   0.35,
    familyComfort:       0.65,
    riskSensitivity:     0.18,
    beverageProximity:   0.08,
    description: 'South entrance near Gander Mountain parking. Primarily used by family and neighborhood attendees.',
    hoverData: {
      traffic:        'Moderate (entry)',
      segment:        'Family / Lite',
      safetyStrain:   'Low',
      identityEffect: 'Neutral',
      evidence:       'Case Evidence',
    },
  },

  emsPost: {
    id: 'emsPost',
    label: 'EMS Post',
    type: 'operations',
    x: 788, y: 362, width: 148, height: 178,
    capacity: 100,
    baseAttractiveness:  0.04,
    sponsorVisibility:   0.10,
    familyComfort:       0.82,  // EMS presence reassures families
    riskSensitivity:     0.05,
    beverageProximity:   0.15,
    description: 'EMS staging. Activity level is a proxy for safety pressure across the festival grounds.',
    hoverData: {
      traffic:        'Staff only',
      safetyStrain:   'Reduces overall strain',
      familyComfort:  'Improves (reassurance)',
      identityEffect: 'Neutral',
      evidence:       'Case Evidence',
    },
  },

  riverWalkway: {
    id: 'riverWalkway',
    label: 'River Walk',
    type: 'transit',
    x: 0, y: 60, width: 85, height: 490,
    capacity: 7000,
    baseAttractiveness:  0.55,
    sponsorVisibility:   0.50,
    familyComfort:       0.82,
    riskSensitivity:     0.28,
    beverageProximity:   0.22,
    description: 'Main riverfront promenade. Popular with families and Lite segment. Primary circulation corridor.',
    hoverData: {
      traffic:        'Moderate–High',
      segment:        'Lite / Abstainer',
      safetyStrain:   'Moderate',
      familyComfort:  'High (scenic)',
      identityEffect: 'Supports community identity',
      evidence:       'Survey-Based',
    },
  },
};

export const zoneList = Object.values(zones);

export const zoneTypes = {
  concert:    { label: 'Stage / Entertainment', color: '#7B2D8B' },
  food:       { label: 'Food & Social Zone',    color: '#F5A623' },
  vendor:     { label: 'Vendor / Sponsor',       color: '#7ED321' },
  family:     { label: 'Family Zone',            color: '#4A90D9' },
  gate:       { label: 'Entry Gate',             color: '#95A5A6' },
  operations: { label: 'EMS / Operations',       color: '#E74C3C' },
  transit:    { label: 'River Walkway',          color: '#3498DB' },
};
