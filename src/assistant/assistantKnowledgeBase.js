/**
 * assistantKnowledgeBase.js — Encoded case knowledge for the Strategy Assistant.
 * All answers are template-based. No external API required.
 *
 * Structure:
 *   intentAnswers     — response templates keyed by intent
 *   scenarioKnowledge — per-scenario narrative blocks
 *   segmentKnowledge  — Exhibit 3 segment ranking facts
 *   dataValidation    — model transparency framework
 *   followUpMap       — suggested follow-ups by intent
 */

/* ─── Segment Rankings (Exhibit 3) ─────────────────────────────────────────── */
export const SEGMENT_RANKINGS = {
  'Ride Ticket Purchases':       { abstainer: 'Moderate', lite: 'Highest', heavy: 'Lowest'  },
  'Food Spending':               { abstainer: 'Moderate', lite: 'Highest', heavy: 'Low'     },
  'Festival Days Attended':      { abstainer: 'Highest',  lite: 'Moderate',heavy: 'Lowest'  },
  'Concert Attendance':          { abstainer: 'Lowest',   lite: 'High',    heavy: 'Highest' },
  'ESS: Social Connectedness':   { abstainer: 'High',     lite: 'Highest', heavy: 'Lowest'  },
  'ESS: Social Enjoyment':       { abstainer: 'High',     lite: 'Highest', heavy: 'Lowest'  },
  'ESS: Shared Experience':      { abstainer: 'Highest',  lite: 'High',    heavy: 'Lowest'  },
  'Demographic Skew':            { abstainer: 'Mixed/family', lite: 'Broadest', heavy: 'Male 25-40' },
  'Operational Cost Footprint':  { abstainer: 'Low',      lite: 'Moderate',heavy: 'Highest' },
};

export const SEGMENT_PROFILES = {
  abstainer: {
    label: 'Abstainer Segment',
    strongest: ['Festival Days Attended', 'ESS: Shared Experience'],
    strong: ['ESS: Social Connectedness', 'ESS: Social Enjoyment'],
    moderate: ['Ride Ticket Purchases', 'Food Spending'],
    weak: ['Concert Attendance'],
    demographic: 'Families and older repeat attendees',
    summary: 'Abstainers are the multi-day loyalty base and the primary anchor of shared civic experience. They create the least operational strain.',
  },
  lite: {
    label: 'Lite Segment (1–2 drinks)',
    strongest: ['Ride Ticket Purchases', 'Food Spending', 'ESS: Social Connectedness', 'ESS: Social Enjoyment'],
    strong: ['Concert Attendance', 'ESS: Shared Experience'],
    moderate: ['Festival Days Attended'],
    weak: [],
    demographic: 'Distributed broadly across age groups',
    summary: 'Lite attendees are the strongest all-around strategic segment — highest food and ride spending, strongest social connectedness, and highest social enjoyment. The strategic anchor for the Reposition path.',
  },
  heavy: {
    label: 'Heavy Segment (8–10 drinks)',
    strongest: ['Concert Attendance', 'Operational Cost Footprint'],
    strong: [],
    moderate: [],
    weak: ['Food Spending'],
    weakest: ['Ride Ticket Purchases', 'Festival Days Attended', 'ESS: Social Connectedness', 'ESS: Social Enjoyment', 'ESS: Shared Experience'],
    demographic: 'Male-skewing, ages 25–40',
    summary: 'Heavy attendees are the strongest concert draw but rank lowest on most community, spending, and experience dimensions. They create the highest operational cost footprint.',
  },
};

/* ─── Scenario Knowledge ────────────────────────────────────────────────────── */
export const SCENARIO_KNOWLEDGE = {
  leanIn: {
    label: 'Lean In',
    headline: 'Expanded beverage footprint, stronger music-and-beverage identity, higher short-term revenue.',
    revenueEffect: 'Revenue rises ~28% above baseline through beverage expansion and sponsor activation.',
    safetyEffect: 'Safety score decreases. Heavy segment concentration near stage and beverage zones increases EMS and security load.',
    familyEffect: 'Family comfort declines. Beer garden spillover reaches family-adjacent areas, reducing dwell time.',
    communityEffect: 'Community score and mission alignment decline. Festival identity shifts toward nightlife/beverage.',
    sponsorEffect: 'Sponsor visibility and value maximize under this scenario. Brewery renewal is most likely.',
    agentBehavior: 'More agents cluster near beverage zones and main stages. Heavy Segment density increases at peak hours.',
    winCondition: 'Revenue and sponsor continuity dominate board priorities. Safety and family comfort are weighted lower.',
    riskNote: 'Requires significant additional EMS and security investment. Family and Lite Segment retention at risk over 2–3 seasons.',
    tradeoffSummary: 'Strong short-term revenue and sponsor value. Higher operational cost, safety risk, and long-term mission drift.',
  },
  holdLine: {
    label: 'Hold the Line',
    headline: 'Current footprint maintained. Moderate revenue, moderate risk. Identity question deferred.',
    revenueEffect: 'Revenue remains at baseline. No growth from beverage expansion; no loss from repositioning.',
    safetyEffect: 'Safety stays at current levels. Neither improved nor worsened significantly.',
    familyEffect: 'Family comfort stays moderate. Some tension between segments continues.',
    communityEffect: 'Community score holds steady. The strategic identity question is deferred, not resolved.',
    sponsorEffect: 'Sponsor relationship maintained at current terms. Renewal is possible but not guaranteed.',
    agentBehavior: 'Balanced agent flow. Lite Segment remains active across food, vendor, and music corridors.',
    winCondition: 'Tradition and stability dominate. The board prefers avoiding disruption over optimizing direction.',
    riskNote: 'Strategic identity tension remains unresolved. Sponsor may walk without expanded activation by 2026–2028.',
    tradeoffSummary: 'Preserves current model and identity. Lower risk, moderate upside. Does not address the core strategic tension.',
  },
  reposition: {
    label: 'Reposition',
    headline: 'Reduced beverage footprint, stronger community identity, better safety and family experience.',
    revenueEffect: 'Beverage revenue declines ~16% but is partially offset by Lite Segment food and vendor spending gains.',
    safetyEffect: 'Safety score improves significantly. Reduced Heavy concentration near beverage zones lowers incident risk.',
    familyEffect: 'Family comfort improves strongly. Protected family zones and controlled beverage adjacency support Abstainer and Lite retention.',
    communityEffect: 'Community score and mission alignment reach their highest level. Festival identity becomes "community-first, beverage-supported."',
    sponsorEffect: 'Sponsor transition risk. Brewery relationship requires renegotiation. Non-beverage sponsor diversification is required over 2–3 cycles.',
    agentBehavior: 'More Lite and Abstainer agents active in family, food, vendor, and civic zones. Reduced Heavy concentration near stages.',
    winCondition: 'Mission, safety, shared experience, and family comfort dominate board priorities.',
    riskNote: 'Revenue gap is real (~12% near-term). Sponsor transition requires proactive management starting in the first year.',
    tradeoffSummary: 'Best mission alignment, safety, and family experience. Revenue transition requires a deliberate diversification strategy.',
  },
};

/* ─── Intent Answer Templates ─────────────────────────────────────────────── */
export const INTENT_ANSWERS = {
  why_recommendation: {
    template: (ctx) => {
      const path = ctx.rec?.path ?? 'reposition';
      const scen = SCENARIO_KNOWLEDGE[path] ?? SCENARIO_KNOWLEDGE.reposition;
      const rationale = ctx.rec?.rationale ?? scen.winCondition;
      const top = ctx.rec?.rankedStrategies?.[0];
      const second = ctx.rec?.rankedStrategies?.[1];
      const margin = top && second ? ` (${top.score} vs ${second.score})` : '';
      return `The model recommends **${scen.label}**${margin}.\n\n${rationale}\n\nUnder current board priorities, ${scen.winCondition.toLowerCase()}. ${scen.riskNote}`;
    },
    evidence: (ctx) => {
      const path = ctx.rec?.path ?? 'reposition';
      const scen = SCENARIO_KNOWLEDGE[path];
      return [
        `Revenue effect: ${scen.revenueEffect}`,
        `Safety effect: ${scen.safetyEffect}`,
        `Family effect: ${scen.familyEffect}`,
        'Exhibit 3: Lite Segment ranks highest for food spending, ride purchases, social connectedness, and social enjoyment.',
      ];
    },
    confidence: () => 'High',
    followUps: () => ['What would change this recommendation?', 'Why not Lean In?', 'Why not Hold the Line?'],
  },

  why_not_leanIn: {
    template: (ctx) => {
      const s = SCENARIO_KNOWLEDGE.leanIn;
      return `**Lean In** maximizes near-term revenue and sponsor value, but carries significant tradeoffs:\n\n• ${s.safetyEffect}\n• ${s.familyEffect}\n• ${s.communityEffect}\n\nUnder priority weights that favor mission, safety, and family comfort, these costs outweigh the revenue upside. Lean In can win — but only when revenue and sponsor continuity explicitly dominate all other priorities.`;
    },
    evidence: () => [
      'Heavy Segment creates the highest operational cost footprint (Exhibit 3).',
      'Family attendance softened near high-intensity zones (Case Evidence).',
      'Community trust erosion over 2–3 seasons under expanded Heavy draw (Directional Estimate).',
    ],
    confidence: () => 'High',
    followUps: () => ['When would Lean In be the right call?', 'How much does safety weight matter?', 'What does Hold the Line offer?'],
  },

  when_leanIn_wins: {
    template: () => `**Lean In** is the best choice when:\n\n1. Revenue and sponsor continuity are the board\'s top priorities\n2. Safety controls (EMS, security) are scaled up to offset Heavy Segment risk\n3. Beer garden expansion is focused on evening/music zones — not spilling into family areas\n4. Family zone separation is actively enforced\n5. The board accepts a 2–3 year window of elevated mission drift risk\n\nLean In can be managed — it just requires explicit safety and separation investment.`,
    evidence: () => [
      'Beverage revenue scales with footprint expansion (Case Evidence).',
      'Brewery expects co-branded merchandise and expanded hours (Case Evidence).',
      'Safety costs can be partially offset with additional staffing (Model Assumption).',
    ],
    confidence: () => 'Moderate-High',
    followUps: () => ['What happens if safety controls aren\'t added?', 'How does Lean In affect the Lite Segment?', 'Can Hold the Line capture the revenue upside without the risk?'],
  },

  when_holdLine_wins: {
    template: () => `**Hold the Line** is the best choice when:\n\n1. Tradition and volunteer culture preservation dominate board priorities\n2. Sponsor risk is too high to justify repositioning now\n3. Data confidence is insufficient for a major strategic shift\n4. The board explicitly chooses stability over directional change this cycle\n\n**Limitation:** Hold the Line defers — it does not resolve — the identity question. The same strategic tension returns next planning cycle.`,
    evidence: () => [
      'Current operational model produces stable attendance (Case Evidence).',
      'Sponsor renewal possible at flat terms (Case Evidence — Moderate confidence).',
      'Volunteer/Wagonmaster support favors minimal disruption (Case Evidence).',
      'Strategic identity tension remains unresolved at status quo (Survey-Based).',
    ],
    confidence: () => 'Moderate-High',
    followUps: () => ['What does Hold the Line risk in the long run?', 'Why is identity drift a concern?', 'How does tradition weight affect the ranking?'],
  },

  why_not_holdLine: {
    template: () => `**Hold the Line** is the lowest-fit option when mission, safety, and family comfort dominate.\n\n• It neither resolves the strategic identity question nor captures the full revenue opportunity\n• Sponsor renewal remains uncertain (flat terms don\'t satisfy brewery expansion expectations)\n• Family comfort and community alignment don\'t improve — they plateau\n• The core tension between beverage identity and civic mission persists\n\nHold the Line is best as a short-term bridge, not a long-term strategy.`,
    evidence: () => [
      'Sponsor may walk without expanded activation by 2026–2028 (Directional Estimate).',
      'Family comfort at risk if Heavy density stays elevated (Model Assumption).',
      'Identity tension remains unresolved (Survey-Based — High confidence).',
    ],
    confidence: () => 'High',
    followUps: () => ['When would Hold the Line be right?', 'What is the identity drift risk?', 'What\'s the difference between Hold and Reposition?'],
  },

  what_changes_recommendation: {
    template: (ctx) => {
      const path = ctx.rec?.path ?? 'reposition';
      const items = ctx.rec?.whatWouldChange ?? SCENARIO_KNOWLEDGE[path].riskNote;
      if (Array.isArray(items)) {
        const list = items.map(w => `• If ${w.condition} → ${w.effect}`).join('\n');
        return `The recommendation is sensitive to these priority shifts:\n\n${list}\n\nUse the Priority sliders on the Survey screen to test different weight configurations.`;
      }
      return `The recommendation would change if: ${items}`;
    },
    evidence: () => ['The scoring model is transparent — adjust the board priority sliders and re-run to see the effect.'],
    confidence: (ctx) => ctx.rec?.stability === 'Stable' ? 'High' : ctx.rec?.stability === 'Moderate' ? 'Moderate-High' : 'Moderate',
    followUps: () => ['How stable is the current recommendation?', 'What if revenue weight doubles?', 'How does daypart affect the score?'],
  },

  lite_segment: {
    template: () => {
      const p = SEGMENT_PROFILES.lite;
      return `**Lite Segment (1–2 drinks)** is the strategic anchor for Riverfest's long-term model.\n\n${p.summary}\n\n**Strongest dimensions:** ${p.strongest.join(', ')}\n**Also strong:** ${p.strong.join(', ')}\n\n**Why it matters strategically:** Lite attendees combine community value, spending, and safety — they are the group most aligned with Riverfest's civic mission. Any beverage strategy that erodes the Lite Segment risks the festival's core revenue and experience model.`;
    },
    evidence: () => [
      'Lite Segment ranks Highest for food spending and ride ticket purchases (Exhibit 3 — Survey-Based).',
      'Lite Segment ranks Highest for social connectedness and social enjoyment (Exhibit 3).',
      'Lite Segment is rated High for concert attendance (Exhibit 3).',
      'Lite Segment is the broadest demographic bridge across age groups (Exhibit 3).',
    ],
    confidence: () => 'High',
    followUps: () => ['How does Heavy compare to Lite?', 'What does the Abstainer Segment offer?', 'Why does Lite matter for revenue?'],
  },

  heavy_segment: {
    template: () => {
      const p = SEGMENT_PROFILES.heavy;
      return `**Heavy Segment (8–10 drinks)** is the strongest concert draw but the weakest across most community and spending dimensions.\n\n${p.summary}\n\n**Strongest:** ${p.strongest.join(', ')}\n**Weakest:** ${p.weakest?.slice(0,4).join(', ')} and more\n\n**Strategic implication:** Heavy attendees are not the highest food or ride spenders, do not attend as many days, and score lowest on shared experience. Expanding the festival footprint around Heavy preferences risks eroding the segments that drive broader community value.`;
    },
    evidence: () => [
      'Heavy Segment ranks Lowest for ride ticket purchases, festival days, and shared experience (Exhibit 3).',
      'Heavy Segment ranks Low for food spending (Exhibit 3).',
      'Heavy Segment ranks Highest for operational cost footprint — EMS, security, incidents (Exhibit 3).',
      'Heavy Segment is narrowest demographic: male-skewing, ages 25–40 (Exhibit 3).',
    ],
    confidence: () => 'High',
    followUps: () => ['How does Lite compare to Heavy?', 'Is Heavy Segment the right target audience?', 'How does Lean In activate the Heavy Segment?'],
  },

  abstainer_segment: {
    template: () => {
      const p = SEGMENT_PROFILES.abstainer;
      return `**Abstainer Segment** is Riverfest's multi-day loyalty base.\n\n${p.summary}\n\n**Strongest:** ${p.strongest.join(', ')}\n**Also strong:** ${p.strong.join(', ')}\n\nAbstainers are families, older repeat attendees, and civic participants. They anchor shared experience and return the most days — but they are also most sensitive to beverage-adjacent environments.`;
    },
    evidence: () => [
      'Abstainer Segment ranks Highest for festival days attended (Exhibit 3).',
      'Abstainer Segment ranks Highest for shared experience (Exhibit 3).',
      'Abstainer Segment ranks High for social connectedness and social enjoyment (Exhibit 3).',
      'Abstainer Segment has lowest operational cost footprint (Exhibit 3).',
    ],
    confidence: () => 'High',
    followUps: () => ['How does the Abstainer Segment affect family comfort?', 'What happens to Abstainers under Lean In?', 'Why do Abstainers matter for mission?'],
  },

  model_accuracy: {
    template: () => `This model is **directional, not predictive**.\n\nIt is designed to help the board compare relative outcomes across three strategic paths — not to forecast exact revenue, attendance, or incident numbers.\n\n**What makes it reliable:**\n• Grounded in Exhibit 3 segment rankings (survey-based)\n• Scenario multipliers calibrated against case study evidence\n• All assumptions are visible and adjustable\n• Confidence labels distinguish high-evidence claims from directional estimates\n\n**What would improve it:**\n• Daily gate counts and actual attendance data\n• Beer sales by zone and time period\n• EMS/incident logs by zone\n• Vendor sales by day and segment\n• Survey data from actual Riverfest attendees`,
    evidence: () => [
      'Model uses relative rankings from Exhibit 3, not absolute numbers.',
      'Scenario multipliers are benchmarked against case evidence, not regression models.',
      'All claims are tagged as Case Evidence, Survey-Based, Model Assumption, or Directional Estimate.',
    ],
    confidence: () => 'High',
    followUps: () => ['What data would improve this model?', 'How are confidence levels assigned?', 'How does the simulation connect to the recommendation?'],
  },

  daypart_strategy: {
    template: (ctx) => {
      const dp = ctx.daypart ?? 'fullDay';
      const dpLabels = { daytime: 'Daytime', evening: 'Evening', fullDay: 'Full Day' };
      const dpDesc = {
        daytime: 'Daytime conditions increase the strategic weight on family comfort, safety, and civic programming. Beverage revenue and sponsor emphasis are reduced. Family and Abstainer Segments dominate this period.',
        evening: 'Evening conditions shift emphasis toward music draw, sponsor activation, and controlled beverage experience. Heavy Segment risk increases if beverage footprint is high. Lite Segment bridges family and music zones.',
        fullDay: 'Full Day blends daytime civic emphasis with evening entertainment and sponsor activation. The recommendation accounts for both periods.',
      };
      return `**${dpLabels[dp]} context** is active.\n\n${dpDesc[dp]}\n\nDaypart affects the model by adjusting the effective weight of each board priority. Daytime increases safety and family comfort weights; Evening increases revenue and sponsor weights. This can shift which strategy scores highest.`;
    },
    evidence: () => [
      'Daytime attendance is predominantly Lite and Abstainer Segments — lower beverage activation periods.',
      'Evening attendance shifts toward Lite and Heavy Segments with higher music and beverage activity.',
      'Daypart selection adjusts board priority weights in the recommendation scoring model.',
    ],
    confidence: () => 'Moderate-High',
    followUps: () => ['How does evening strategy differ from daytime?', 'Which segment dominates evenings?', 'How does Lean In behave at night?'],
  },

  data_confidence: {
    template: () => `**Evidence confidence levels** in this model:\n\n• **High (Case Evidence / Survey-Based):** Claims directly supported by the case study or Exhibit 3 survey rankings\n• **Moderate (Model Assumption):** Calibrated estimates based on scenario logic and case context\n• **Directional (Directional Estimate):** Order-of-magnitude directional signals — useful for comparison, not precision\n• **Future Data Needed:** Areas where actual Riverfest data (gate counts, EMS logs, beer sales) would significantly improve the model\n\nAll assumptions are intentionally visible. The model is designed to be challenged and refined — not treated as an oracle.`,
    evidence: () => [
      'Exhibit 3 rankings are survey-based — high confidence for relative comparisons.',
      'Revenue multipliers are calibrated to case evidence — moderate confidence.',
      'Community trust erosion timelines are directional estimates — not empirically validated.',
    ],
    confidence: () => 'High',
    followUps: () => ['What data would most improve the model?', 'How accurate are the scenario scores?', 'How is the confidence score calculated?'],
  },

  sponsor_strategy: {
    template: () => `**Sponsor strategy** is one of the most sensitive variables in this model.\n\nThe current brewery sponsorship creates both revenue dependence and identity tension.\n\n**Under Lean In:** Brewery relationship strengthens. Sponsor value maximizes. But dependence deepens.\n**Under Hold the Line:** Relationship maintained at flat terms. Renewal is possible but not guaranteed if expansion expectations aren't met.\n**Under Reposition:** Transition required. The brewery relationship needs renegotiation. Non-beverage sponsors (community, food, civic) must be developed over 2–3 cycles.\n\nSponsor diversification is not about eliminating the brewery — it\'s about ensuring one sponsor doesn't define the festival\'s strategic identity.`,
    evidence: () => [
      'Brewery expected expanded footprint commitment (Case Evidence).',
      'Sponsor may walk without expanded activation by 2026–2028 (Directional Estimate).',
      'Reposition requires proactive sponsor transition management in Year 1.',
    ],
    confidence: () => 'Moderate-High',
    followUps: () => ['How does sponsorDepend weight affect the recommendation?', 'What\'s the revenue gap under Reposition?', 'Can Hold the Line retain the brewery?'],
  },

  family_strategy: {
    template: () => `**Family experience** is directly tied to the Abstainer and Lite Segments.\n\nProtected family zones improve:\n• Abstainer Segment retention (multi-day loyalty base)\n• Lite Segment satisfaction (community and social scores)\n• Mission alignment (Riverfest's civic identity)\n• Safety outcomes (lower Heavy concentration near family areas)\n\n**Under Lean In:** Family comfort declines as beer garden spillover reaches family-adjacent zones.\n**Under Hold the Line:** Family comfort stays flat — neither improved nor worsened.\n**Under Reposition:** Family comfort improves significantly. Protected zones, reduced adjacency, and stronger Kids Zone programming all contribute.`,
    evidence: () => [
      'Family attendance softened near main-stage zone in recent years (Case Evidence).',
      'Abstainer Segment ranks highest for shared experience and multi-day attendance (Exhibit 3).',
      'Lite Segment ranks highest for social connectedness and enjoyment (Exhibit 3).',
    ],
    confidence: () => 'High',
    followUps: () => ['Which segment is most family-oriented?', 'What happens to Kids Zone under each scenario?', 'How does Heavy Segment affect family comfort?'],
  },

  safety_strategy: {
    template: () => `**Safety and operational strain** scale with Heavy Segment concentration near beverage zones.\n\nKey drivers of safety incidents:\n• Beer garden overcrowding near high-risk zones\n• Heavy Segment concentration during evening hours\n• Spillover into family-adjacent areas\n\n**Under Lean In:** Safety score falls. EMS and security costs rise. Additional staffing investment is required.\n**Under Hold the Line:** Safety stays at baseline. Some tension persists in high-occupancy zones.\n**Under Reposition:** Safety improves significantly. Reduced Heavy concentration and better zone separation lower incident risk.\n\nThe EMS activity level is a proxy for safety pressure across the festival. High EMS activity is a leading indicator of safety score decline.`,
    evidence: () => [
      'EMS incidents rose modestly in recent years (Case Evidence — High confidence).',
      'Heavy Segment creates highest operational cost footprint (Exhibit 3 — Survey-Based).',
      'Beer garden occupancy and Heavy concentration are the primary safety drivers (Model Assumption).',
    ],
    confidence: () => 'High',
    followUps: () => ['How does the simulation show safety risk?', 'Which zones are highest safety risk?', 'Can Lean In work with better safety controls?'],
  },

  revenue_strategy: {
    template: () => `**Revenue** in this model comes from three sources:\n\n1. **Beverage revenue** — scales with footprint and Heavy Segment draw (highest under Lean In)\n2. **Food and vendor revenue** — scales with Lite Segment volume (highest under Reposition)\n3. **Sponsor revenue** — highest under Lean In, lowest under Reposition unless diversified\n\nThe strategic tension: maximizing beverage revenue (Lean In) conflicts with maximizing food/vendor revenue (Reposition), because they serve different segments.\n\nLite Segment ranks highest for food spending and ride purchases — their revenue contribution is often underestimated relative to Heavy Segment beverage spend.`,
    evidence: () => [
      'Lite Segment ranks Highest for food spending (Exhibit 3 — Survey-Based).',
      'Revenue multiplier: Lean In +28%, Hold the Line baseline, Reposition -16% from beverage (offset by food/vendor gains).',
      'Beverage revenue scales with footprint expansion (Case Evidence).',
    ],
    confidence: () => 'High',
    followUps: () => ['What\'s the net revenue difference between Lean In and Reposition?', 'How does Lite Segment food spending compare to Heavy beverage spending?', 'Can the revenue gap under Reposition be closed?'],
  },

  long_term_identity: {
    template: () => `**Festival identity** is the strategic core of this decision.\n\nThe key question: Is Riverfest a **civic community celebration** or a **music-and-beverage destination**?\n\nThese are not mutually exclusive — but they define which segments the festival optimizes for, which sponsors it attracts, and what it stands for in Wichita's civic identity.\n\n**Lean In** → Music-and-beverage identity. Higher revenue ceiling, narrower audience bridge.\n**Hold the Line** → Mixed/ambiguous identity. Deferred — not decided.\n**Reposition** → Community-first, beverage-supported. Lower beverage footprint, stronger civic identity, broader audience.\n\nIdentity clarity matters because it affects volunteer culture, sponsor selection, city partnership quality, and long-term audience retention.`,
    evidence: () => [
      'Identity clarity strengthens volunteer and civic support (Directional Estimate).',
      'Lite Segment is the broadest demographic bridge (Exhibit 3).',
      'Mission alignment correlates with community score in simulation (Model Assumption).',
    ],
    confidence: () => 'Moderate-High',
    followUps: () => ['What do Wagonmasters care about?', 'How does identity affect sponsor selection?', 'What does "community-first" mean operationally?'],
  },

  simulation_interpretation: {
    template: (ctx) => {
      const m = ctx.metrics;
      if (!m) return 'Run the simulation to see live metrics and zone occupancy data.';
      const lines = [];
      if (m.communityScore > 65) lines.push(`**Community score is strong (${m.communityScore}/100)** — Lite Segment is sustaining shared experience.`);
      else lines.push(`**Community score is under pressure (${m.communityScore}/100)** — Lite Segment satisfaction is declining.`);
      if (m.safetyScore < 50) lines.push(`**Safety is strained (${m.safetyScore}/100)** — Heavy concentration near beverage zones is the primary driver.`);
      else if (m.safetyScore > 75) lines.push(`**Safety environment is healthy (${m.safetyScore}/100)** — Operational strain is within normal parameters.`);
      if (m.familyComfort < 45) lines.push(`**Family comfort is low (${m.familyComfort}/100)** — Heavy spillover into family areas is detected.`);
      if (m.revenueIndex > 65) lines.push(`**Revenue index is elevated (${m.revenueIndex}/100)** — Beverage and vendor traffic is strong.`);
      return lines.join('\n\n') || 'Simulation metrics are initializing. Run the simulation for live readings.';
    },
    evidence: (ctx) => {
      const m = ctx.metrics;
      if (!m) return [];
      return [
        `Revenue Index: ${m.revenueIndex ?? '—'}/100`,
        `Safety Score: ${m.safetyScore ?? '—'}/100`,
        `Community Score: ${m.communityScore ?? '—'}/100`,
        `Family Comfort: ${m.familyComfort ?? '—'}/100`,
        `Congestion Index: ${m.congestionIndex ?? '—'}/100`,
      ];
    },
    confidence: () => 'High',
    followUps: () => ['What is the safety score telling us?', 'Why is community score important?', 'How does this simulation align with the recommendation?'],
  },

  fallback_general: {
    template: () => `I can answer questions about:\n\n• **Segment data** — Lite, Heavy, and Abstainer rankings from Exhibit 3\n• **Strategy comparison** — Lean In, Hold the Line, Reposition tradeoffs\n• **Recommendation** — why a path won and what would change it\n• **Simulation** — what the live metrics mean\n• **Daypart strategy** — how time of day affects the model\n• **Data confidence** — what's case evidence vs. directional assumption\n• **Long-term identity** — what each strategy means for Riverfest's brand\n\nTry asking: "Why did Reposition win?", "What does Heavy Segment prove?", or "When would Lean In be right?"`,
    evidence: () => [],
    confidence: () => 'High',
    followUps: () => ['Why Reposition?', 'What is Lite Segment best at?', 'When would Lean In win?'],
  },
};

/* ─── Data Validation Framework ────────────────────────────────────────────── */
export const DATA_VALIDATION = [
  { area: 'Attendance',        ideal: 'Daily/hourly gate counts',         current: 'Case attendance estimate',              status: 'proxy'      },
  { area: 'Segment Behavior',  ideal: 'Survey by drink level',            current: 'Exhibit 3 case rankings',               status: 'case-backed' },
  { area: 'Food Spending',     ideal: 'Vendor sales by day/time',         current: 'Relative spend assumptions',            status: 'assumption'  },
  { area: 'Beverage Revenue',  ideal: 'Beer sales by zone/time',          current: 'Beverage footprint multiplier',         status: 'proxy'      },
  { area: 'Ride Activity',     ideal: 'Ride ticket sales',                current: 'Family/activity proxy',                 status: 'proxy'      },
  { area: 'Music Draw',        ideal: 'Concert attendance by act/time',   current: 'Event schedule weighting',              status: 'assumption'  },
  { area: 'Safety Incidents',  ideal: 'EMS/security logs by zone/time',   current: 'Safety multiplier + risk sensitivity',  status: 'proxy'      },
  { area: 'Family Comfort',    ideal: 'Survey comments / family headcount',current: 'Family zone dwell proxy',              status: 'assumption'  },
  { area: 'Sponsor Value',     ideal: 'Sponsorship dollars / activation traffic', current: 'Sponsor visibility index',      status: 'proxy'      },
  { area: 'Community Sentiment',ideal: 'Survey / social / reviews',       current: 'Community score proxy',                 status: 'assumption'  },
  { area: 'Weather Impact',    ideal: 'Daily weather history',            current: 'Attendance adjustment (not modeled)',   status: 'future'     },
  { area: 'Layout / Zones',    ideal: 'Official map + zone capacities',   current: 'Estimated schematic map',               status: 'proxy'      },
];

export const DATA_STATUS_META = {
  'case-backed': { label: 'Case-Backed',      color: '#00897B', bg: 'rgba(0,137,123,0.12)' },
  'proxy':       { label: 'Proxy-Supported',  color: '#3A8FC0', bg: 'rgba(58,143,192,0.12)' },
  'assumption':  { label: 'Model Assumption', color: '#D96B27', bg: 'rgba(217,107,39,0.12)' },
  'future':      { label: 'Future Data Needed',color: '#888',   bg: 'rgba(140,140,140,0.10)' },
};
