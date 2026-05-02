/**
 * metrics.js
 * Wichita Riverfest Strategic Simulation — Metrics Calculation Layer
 *
 * Pure functions. No side effects. Safe to call from React render or useEffect.
 * All outputs are normalized 0–100 unless otherwise noted.
 *
 * Dependency chain: segments → scenarios → zones → assumptions → metrics
 * (metrics.js does NOT import from engine.js — no circular dependency)
 *
 * Exports:
 *   calculateAllMetrics(agents, scenario, rawOccupancy, zonesMap) → MetricsObject
 *   calculateZoneOccupancy(agents, zonesMap)                       → OccupancyMap
 *   calculateRevenueIndex(agents, scenario)                        → 0–100
 *   calculateCommunityScore(agents, scenario, occupancy)           → 0–100
 *   calculateSafetyScore(agents, scenario, occupancy)              → 0–100
 *   calculateCongestionIndex(occupancy)                            → 0–100
 *   calculateSponsorHealth(scenario, occupancy)                    → 0–100
 *   calculateFamilyComfort(agents, scenario, occupancy)            → 0–100
 *   calculateSegmentMix(agents)                                    → { abstainer, lite, heavy } fractions
 *   generateLiveInterpretation(metrics, scenarioKey)               → string
 *   generateAlerts(metrics, occupancy)                             → Alert[]
 */

import { segments } from '../data/segments.js';
import { scenarios } from '../data/scenarios.js';
import { assumptions } from '../data/assumptions.js';

// ─── Zone Occupancy ──────────────────────────────────────────────────────────
/**
 * Convert per-agent zone counts into a rich occupancy map.
 *
 * rawOccupancy: { zoneId: agentCount } (from stepSimulation)
 * Returns: { zoneId: OccupancyRecord }
 *
 * OccupancyRecord:
 *   agentCount       — simulation agents currently in this zone
 *   scaledCount      — estimated real attendees (agentCount × representativeAgentScale)
 *   capacity         — zone max capacity (from zones.js)
 *   occupancyPercent — 0–200 (>100 = over capacity)
 *   isModerate       — occupancy > 70%
 *   isHigh           — occupancy > 85%
 *   isCritical       — occupancy ≥ 100%
 *   label, type      — from zone definition
 */
export function calculateZoneOccupancy(rawOccupancy, zonesMap) {
  const scale = assumptions.representativeAgentScale;
  const { moderate, high, critical } = assumptions.congestionThresholds;
  const result = {};

  for (const [zoneId, agentCount] of Object.entries(rawOccupancy)) {
    const zone = zonesMap[zoneId];
    if (!zone) continue;

    const scaledCount = agentCount * scale;
    const ratio = scaledCount / zone.capacity;
    const occupancyPercent = Math.min(200, ratio * 100);

    result[zoneId] = {
      agentCount,
      scaledCount: Math.round(scaledCount),
      capacity: zone.capacity,
      occupancyPercent,
      isModerate:  ratio >= moderate,
      isHigh:      ratio >= high,
      isCritical:  ratio >= critical,
      label:       zone.label,
      type:        zone.type,
      sponsorVisibility: zone.sponsorVisibility,
      familyComfort:     zone.familyComfort,
      riskSensitivity:   zone.riskSensitivity,
      beverageProximity: zone.beverageProximity,
      zone,
    };
  }

  return result;
}

// ─── Segment Mix ─────────────────────────────────────────────────────────────
/**
 * Calculate actual segment proportions among current agents.
 * Returns fractions (0–1) that reflect emergent mix, not just configured shares.
 */
export function calculateSegmentMix(agents) {
  if (!agents || agents.length === 0) return { abstainer: 0, lite: 0, heavy: 0 };
  const counts = { abstainer: 0, lite: 0, heavy: 0 };
  for (const a of agents) {
    if (counts[a.segment] !== undefined) counts[a.segment]++;
  }
  const total = agents.length;
  return {
    abstainer: counts.abstainer / total,
    lite:      counts.lite / total,
    heavy:     counts.heavy / total,
  };
}

// ─── Revenue Index ────────────────────────────────────────────────────────────
/**
 * Estimate a normalized revenue index (0–100) for the current simulation state.
 *
 * Logic:
 *   1. Sum weighted spend potential across all agents (segment propensity × agent potential)
 *   2. Apply scenario revenue multiplier
 *   3. Normalize to 0–100 against the Hold the Line baseline
 *
 * This is a relative index — not a dollar figure. Use for scenario comparison.
 */
export function calculateRevenueIndex(agents, scenario) {
  if (!agents || agents.length === 0) return 0;

  const rawRevenue = agents.reduce((sum, agent) => {
    const seg = segments[agent.segment];
    if (!seg) return sum;
    return sum + seg.avgDailySpend * agent.spendPotential;
  }, 0);

  // Normalize by the theoretical maximum (all agents at max spend potential)
  const maxRevenue = agents.length * Math.max(...Object.values(segments).map((s) => s.avgDailySpend));

  const normalized = (rawRevenue / maxRevenue) * scenario.revenueMultiplier;

  // Scale to 0–100, clamp at 100
  return Math.min(100, Math.round(normalized * 100));
}

// ─── Community Score ──────────────────────────────────────────────────────────
/**
 * Measures how well the festival is delivering a positive shared community experience.
 *
 * Core case study insight: Lite segment is the engine of community experience.
 * Heavy concentration in family-adjacent areas degrades the score.
 *
 * Components:
 *   +  Lite agent satisfaction (weighted highest — case study)
 *   +  Abstainer satisfaction (family-focus contribution)
 *   +  Scenario community multiplier
 *   -  Heavy agents in family zones (penalty)
 *   -  Beer-garden overcrowding near family zones
 */
export function calculateCommunityScore(agents, scenario, occupancy) {
  if (!agents || agents.length === 0) return 0;

  const liteSatisfaction = agents
    .filter((a) => a.segment === 'lite')
    .reduce((sum, a) => sum + a.satisfaction, 0);

  const abstainerSatisfaction = agents
    .filter((a) => a.segment === 'abstainer')
    .reduce((sum, a) => sum + a.satisfaction, 0);

  const liteCount = agents.filter((a) => a.segment === 'lite').length;
  const abstainerCount = agents.filter((a) => a.segment === 'abstainer').length;

  // Weighted average satisfaction (Lite carries 60%, Abstainer 40%)
  const avgLite      = liteCount      > 0 ? liteSatisfaction / liteCount           : 0;
  const avgAbstainer = abstainerCount > 0 ? abstainerSatisfaction / abstainerCount : 0;
  const baseSatisfaction = avgLite * 0.60 + avgAbstainer * 0.40;

  // Penalty: Heavy agents crowding into family-comfort zones
  let familyPressurePenalty = 0;
  if (occupancy) {
    for (const occ of Object.values(occupancy)) {
      if (occ.familyComfort > 0.70 && occ.isCritical) {
        familyPressurePenalty += 0.08;
      } else if (occ.familyComfort > 0.70 && occ.isHigh) {
        familyPressurePenalty += 0.04;
      }
    }
  }

  const raw = (baseSatisfaction - Math.min(0.30, familyPressurePenalty)) * scenario.communityMultiplier;
  return Math.min(100, Math.max(0, Math.round(raw * 100)));
}

// ─── Safety Score ─────────────────────────────────────────────────────────────
/**
 * Measures operational safety environment across the festival (higher = safer).
 *
 * Core insight: Heavy segment creates disproportionate incident exposure.
 * Beer gardens at high occupancy are the primary risk multiplier.
 *
 * Components:
 *   -  Aggregate agent risk levels (heavy draws from higher distribution)
 *   -  Beer garden and concert zone overcrowding penalties
 *   -  Scenario safety multiplier
 *   +  Reduced heavy density improves score (Reposition scenario)
 */
export function calculateSafetyScore(agents, scenario, occupancy) {
  if (!agents || agents.length === 0) return 0;

  // Average risk across all agents (0–1 scale)
  const avgRisk = agents.reduce((sum, a) => sum + a.riskLevel, 0) / agents.length;

  // Overcrowding penalty in high-risk zones (beer gardens, main concert)
  let congestionRiskPenalty = 0;
  if (occupancy) {
    for (const occ of Object.values(occupancy)) {
      if (occ.riskSensitivity > 0.70) {
        if (occ.isCritical)       congestionRiskPenalty += 0.15;
        else if (occ.isHigh)      congestionRiskPenalty += 0.08;
        else if (occ.isModerate)  congestionRiskPenalty += 0.03;
      }
    }
  }

  // Safety = inverse of risk, scaled by scenario
  const riskScore = Math.min(1, avgRisk + congestionRiskPenalty);
  const safetyRaw = (1 - riskScore) * scenario.safetyMultiplier;

  return Math.min(100, Math.max(0, Math.round(safetyRaw * 100)));
}

// ─── Congestion Index ─────────────────────────────────────────────────────────
/**
 * Composite congestion pressure across the festival (higher = more congested).
 *
 * Tier system:
 *   Moderate (70–85%): low pressure
 *   High (85–100%):    medium pressure
 *   Critical (100%+):  high pressure, doubled weight
 */
export function calculateCongestionIndex(occupancy) {
  if (!occupancy) return 0;

  const zones = Object.values(occupancy);
  if (zones.length === 0) return 0;

  let pressureSum = 0;
  for (const occ of zones) {
    if (occ.isCritical)       pressureSum += 2.0;
    else if (occ.isHigh)      pressureSum += 1.0;
    else if (occ.isModerate)  pressureSum += 0.4;
  }

  // Normalize: critical in all zones would = 2.0 × zoneCount
  const maxPressure = zones.length * 2.0;
  return Math.min(100, Math.round((pressureSum / maxPressure) * 100));
}

// ─── Sponsor Health ───────────────────────────────────────────────────────────
/**
 * Models how strong the sponsor value proposition is in this scenario.
 *
 * Higher when:
 *   - Scenario has high sponsor dependence (Lean In)
 *   - Sponsor-visible zones are well-populated but not over-crowded
 *
 * Lower when:
 *   - Excessive congestion or safety incidents near sponsor zones (reputational risk)
 *   - Very low sponsor dependence (Reposition — fewer activations)
 */
export function calculateSponsorHealth(scenario, occupancy) {
  if (!occupancy) return 0;

  // Base from scenario's sponsor dependence and revenue draw
  let base = scenario.sponsorDependence * scenario.revenueMultiplier;

  // Bonus: sponsor-visible zones with good traffic (not overcrowded)
  let visibilityBonus = 0;
  let riskPenalty = 0;

  for (const occ of Object.values(occupancy)) {
    if (occ.sponsorVisibility > 0.60) {
      if (occ.isModerate && !occ.isCritical) {
        visibilityBonus += occ.sponsorVisibility * 0.10;  // good traffic
      } else if (occ.isCritical) {
        riskPenalty += 0.08;  // overcrowding near sponsor areas is a brand risk
      }
    }
  }

  const raw = Math.min(1.2, base + visibilityBonus - riskPenalty);
  return Math.min(100, Math.max(0, Math.round(raw * 80)));  // scale to 0–100
}

// ─── Family Comfort ───────────────────────────────────────────────────────────
/**
 * Measures how welcoming the festival environment is for families.
 *
 * Higher when:
 *   - Family zones are active and not overcrowded
 *   - Beverage-adjacent zones have controlled density
 *   - Scenario has high family comfort multiplier (Reposition)
 *
 * Lower when:
 *   - Beer garden zones are crowded and spilling into surrounding areas
 *   - Heavy agents are concentrated near family zones
 */
export function calculateFamilyComfort(agents, scenario, occupancy) {
  if (!agents || agents.length === 0) return 0;

  // Abstainer satisfaction is the best proxy for family-friendliness
  const abstainers = agents.filter((a) => a.segment === 'abstainer');
  const avgAbstainerSat = abstainers.length > 0
    ? abstainers.reduce((sum, a) => sum + a.satisfaction, 0) / abstainers.length
    : 0.5;

  // Penalty for high Heavy density near family-comfort zones
  let heavySpilloverPenalty = 0;
  if (occupancy) {
    for (const occ of Object.values(occupancy)) {
      if (occ.familyComfort > 0.65 && occ.beverageProximity > 0.50 && occ.isHigh) {
        heavySpilloverPenalty += 0.07;
      }
    }
  }

  // Bonus: family zones with healthy (non-zero, non-critical) occupancy
  let familyZoneBonus = 0;
  if (occupancy) {
    for (const occ of Object.values(occupancy)) {
      if (occ.type === 'family' && occ.isModerate && !occ.isCritical) {
        familyZoneBonus += 0.06;  // active family zone is a good sign
      }
    }
  }

  const raw = (avgAbstainerSat + familyZoneBonus - Math.min(0.35, heavySpilloverPenalty))
    * scenario.familyComfortMultiplier;

  return Math.min(100, Math.max(0, Math.round(raw * 100)));
}

// ─── Live Interpretation ──────────────────────────────────────────────────────
/**
 * Generate a short, judge-readable executive summary based on current metrics.
 * Changes dynamically as metrics shift — designed to appear in a dashboard callout box.
 */
export function generateLiveInterpretation(metrics, scenarioKey) {
  const scenario = scenarios[scenarioKey];
  if (!scenario || !metrics) return '';

  const { revenueIndex, communityScore, safetyScore, congestionIndex, familyComfort } = metrics;

  const lines = [];

  // Lead with the Lite insight — core case study thesis
  if (communityScore > 65) {
    lines.push(
      'Lite attendees are sustaining the strongest balance of social experience and spending.'
    );
  } else {
    lines.push(
      'Community experience is under pressure. Lite segment satisfaction is declining.'
    );
  }

  // Congestion and safety state
  if (congestionIndex > 60) {
    lines.push(
      'Heavy concentration near beverage-adjacent corridors is increasing congestion and operational strain.'
    );
  } else if (congestionIndex < 30) {
    lines.push('Crowd flow is well-distributed. No congestion hotspots detected.');
  }

  // Family comfort callout
  if (familyComfort > 70) {
    lines.push('Family comfort improves when beverage-adjacent density is controlled.');
  } else if (familyComfort < 45) {
    lines.push(
      'Family zones are under pressure. Heavy spillover into family-accessible areas is detected.'
    );
  }

  // Safety state
  if (safetyScore < 45) {
    lines.push(
      'Safety score is low. Beer garden occupancy and Heavy segment concentration are the primary drivers.'
    );
  } else if (safetyScore > 75) {
    lines.push('Safety environment is strong. EMS activity is within normal parameters.');
  }

  // Revenue vs. mission tension — scenario-specific
  if (scenarioKey === 'leanIn' && revenueIndex > 70) {
    lines.push(
      'Lean In is generating strong revenue, but sponsor dependence and safety costs are elevated.'
    );
  } else if (scenarioKey === 'reposition' && revenueIndex < 55) {
    lines.push(
      'Reposition reduces beverage revenue. A vendor, ticketing, or sponsor offset strategy is needed.'
    );
  }

  return lines.join(' ');
}

// ─── Alerts ──────────────────────────────────────────────────────────────────
/**
 * Generate 3–5 operational and strategic alerts based on current metrics.
 *
 * Alert object:
 *   id           — unique key
 *   title        — short headline
 *   severity     — 'info' | 'warning' | 'critical'
 *   recommendation — one-sentence action or insight
 */
export function generateAlerts(metrics, occupancy) {
  const alerts = [];

  // ── Zone Occupancy Alerts ───────────────────────────────────────────────
  if (occupancy) {
    for (const occ of Object.values(occupancy)) {
      if (occ.isCritical && occ.riskSensitivity > 0.70) {
        alerts.push({
          id:             `critical-${occ.zone.id}`,
          title:          `${occ.label} at capacity`,
          severity:       'critical',
          recommendation: `Redirect flow away from ${occ.label}. Consider entry control or temporary closure.`,
        });
      } else if (occ.isHigh && occ.type === 'beverage') {
        alerts.push({
          id:             `high-${occ.zone.id}`,
          title:          `${occ.label} nearing capacity`,
          severity:       'warning',
          recommendation: `Monitor ${occ.label} closely. Consider additional EMS presence or crowd management.`,
        });
      }
    }
  }

  // ── Safety Alert ─────────────────────────────────────────────────────────
  if (metrics.safetyScore < 45) {
    alerts.push({
      id:             'safety-low',
      title:          'Safety score below threshold',
      severity:       'critical',
      recommendation: 'Heavy segment density and beer garden crowding are primary drivers. Evaluate EMS staffing levels.',
    });
  }

  // ── Family Comfort Alert ─────────────────────────────────────────────────
  if (metrics.familyComfort < 40) {
    alerts.push({
      id:             'family-comfort-low',
      title:          'Family dwell time falling',
      severity:       'warning',
      recommendation: 'Beverage-adjacent spillover may be deterring families. Consider expanding family zone buffer.',
    });
  }

  // ── Sponsor Visibility Alert ──────────────────────────────────────────────
  if (metrics.sponsorHealth > 70 && occupancy) {
    const bestZone = Object.values(occupancy)
      .filter((o) => o.sponsorVisibility > 0.80 && o.isModerate)
      .sort((a, b) => b.sponsorVisibility - a.sponsorVisibility)[0];

    if (bestZone) {
      alerts.push({
        id:             'sponsor-visibility',
        title:          `Sponsor visibility strongest near ${bestZone.label}`,
        severity:       'info',
        recommendation: 'Sponsor activation zones are performing well. Consider activation expansion during peak hours.',
      });
    }
  }

  // ── Model Transparency Alert (always shown) ──────────────────────────────
  alerts.push({
    id:             'model-disclaimer',
    title:          'Model is directional, not predictive',
    severity:       'info',
    recommendation: assumptions.modelNote,
  });

  // Return up to 5 alerts, prioritized by severity
  const order = { critical: 0, warning: 1, info: 2 };
  return alerts
    .sort((a, b) => order[a.severity] - order[b.severity])
    .slice(0, 5);
}

// ─── Master Metrics Calculator ────────────────────────────────────────────────
/**
 * Single entry point for all metrics. Called by engine.js after each tick.
 * Returns a flat MetricsObject safe to store in React state and render directly.
 */
export function calculateAllMetrics(agents, scenario, rawOccupancy, zonesMap) {
  const occupancy = calculateZoneOccupancy(rawOccupancy, zonesMap);
  const segmentMix = calculateSegmentMix(agents);

  const revenueIndex    = calculateRevenueIndex(agents, scenario);
  const communityScore  = calculateCommunityScore(agents, scenario, occupancy);
  const safetyScore     = calculateSafetyScore(agents, scenario, occupancy);
  const congestionIndex = calculateCongestionIndex(occupancy);
  const sponsorHealth   = calculateSponsorHealth(scenario, occupancy);
  const familyComfort   = calculateFamilyComfort(agents, scenario, occupancy);

  const allMetrics = {
    revenueIndex,
    communityScore,
    safetyScore,
    congestionIndex,
    sponsorHealth,
    familyComfort,
    segmentMix,
  };

  const interpretation = generateLiveInterpretation(allMetrics, scenario.id);
  const alerts         = generateAlerts(allMetrics, occupancy);

  return {
    ...allMetrics,
    interpretation,
    alerts,
    occupancy,       // rich occupancy map — for zone heatmap rendering
  };
}
