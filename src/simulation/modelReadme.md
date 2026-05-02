# Riverfest Strategic Simulation — Model Documentation

> **Audience:** Judges, developers, and team members who need to understand what the simulation does, how it works, and what it does not claim.

---

## What the Model Does

This is a **directional agent-based simulation** designed to power a React dashboard for the Wichita Riverfest Strategic Case Study. It simulates the movement, behavior, and interactions of festival attendees across a stylized festival map under three distinct strategic scenarios.

On each simulation tick (representing 5 real festival minutes), the engine:

1. Moves each simulated "agent" (attendee) toward a target zone on the festival map
2. Uses segment-specific preferences and scenario multipliers to determine zone selection
3. Tracks dwell time, satisfaction changes, and zone occupancy as agents arrive and depart
4. Calculates six strategic metrics: revenue index, community score, safety score, congestion index, sponsor health, and family comfort
5. Generates live alerts and an executive interpretation paragraph

The output is a plain JavaScript state object that React components can render directly.

---

## What Data Is Assumed

**No proprietary data was used.** All values are directional assumptions derived from:

- The 2026 Wichita Riverfest Case Study narrative (provided by Barton Business Challenge)
- Standard festival operations research patterns
- Relative judgment calibrated to produce meaningful scenario differentiation

| Parameter | Assumed Value | Source |
|---|---|---|
| Total 9-day attendance | 380,000 | Case study — explicitly stated |
| Average daily attendance | ~42,222 | Derived: 380,000 ÷ 9 |
| Peak day attendance | ~65,000 | Directional estimate |
| Abstainer share | 24% | Case study narrative |
| Lite drinker share | 58% | Case study narrative |
| Heavy drinker share | 18% | Case study narrative |
| Abstainer avg daily spend | $32 | Directional assumption |
| Lite avg daily spend | $58 | Directional assumption |
| Heavy avg daily spend | $71 | Directional assumption |
| Zone capacities | Estimated | No floor plan data available |
| Scenario multipliers | Calibrated | Directional — see scenarios.js |

---

## What the Three Scenarios Mean

### Lean In
Expanded beverage footprint. Stronger music-and-beverage identity. The model amplifies heavy segment activation, increases beer garden attractiveness, reduces family comfort, and applies congestion and safety penalties. Revenue index is the highest of the three scenarios, but safety and community scores are the lowest.

**Dashboard signal:** Revenue is up. Safety and family comfort are down. Watch beer garden occupancy alerts.

### Hold the Line
Current footprint maintained. All multipliers are set to 1.0 — this is the baseline all other scenarios are measured against. The model does not add or remove attractions; it optimizes operational flow within the existing configuration.

**Dashboard signal:** Balanced. The strategic tension between beverage dependence and mission remains unresolved.

### Reposition
Reduced beverage footprint. More family and community-oriented layout. The model dampens heavy segment activation, increases family zone attractiveness, improves safety score, and applies a revenue penalty that reflects real beverage revenue loss.

**Dashboard signal:** Safety and family comfort are up. Revenue is down. The model surfaces the need for a revenue diversification strategy.

---

## What Each Segment Means

### Abstainer (24%)
Families, older repeat attendees, and designated drivers. The model routes them toward family zones, food courts, and vendor row. They avoid beer gardens and high-risk areas. Their satisfaction is most sensitive to family comfort multipliers (Reposition helps them most). They represent the civic mission audience.

### Lite Drinker (58%)
The largest and most strategically important segment. The model routes them toward concerts, food courts, and vendor row, with moderate beverage zone engagement. They generate the highest community score contribution and have the best food/vendor spend ratio. The case study frames this segment as the "engine" of the festival's success — the model reflects that through their elevated `experienceWeight`.

### Heavy Drinker (18%)
Smaller share but operationally consequential. The model routes them strongly toward beer gardens and evening concerts. Their satisfaction rises with beverage footprint expansion. Their `riskFactor` is calibrated to create disproportionate safety score pressure when they concentrate, which is the core mechanism that makes the Lean In scenario's tradeoff visible.

---

## Why the Model Is Directional

This model is designed for **scenario comparison**, not **quantitative forecasting**.

- Segment shares and spend values are narrative-derived, not survey-measured
- Zone capacities are estimates, not engineered specifications
- Scenario multipliers are calibrated to produce meaningful differentiation, not to match historical data
- Agent behavior is simplified (random walk toward weighted targets) — not a full behavioral model

The value of the model is in showing the **shape** of the trade-offs between scenarios in a dynamic, visually engaging way. A judge watching the simulation can see congestion build in beer gardens under Lean In, or family zone activity increase under Reposition, without needing to believe any specific number.

All outputs are labeled as directional. The disclaimer is surfaced in the dashboard.

---

## How React Can Consume the Engine

### Minimal Usage

```jsx
import { useState, useEffect, useRef } from 'react';
import { initializeSimulation, runSimulationTick } from './src/simulation/engine.js';

function Dashboard() {
  const [sim, setSim] = useState(() =>
    initializeSimulation({ scenarioKey: 'holdLine', agentCount: 500 })
  );
  const animRef = useRef(null);

  // Run simulation in a requestAnimationFrame loop
  useEffect(() => {
    const tick = () => {
      setSim(prev => runSimulationTick(prev));
      animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  const { metrics, agents, currentTime, scenarioKey } = sim;

  return (
    <div>
      <h1>Scenario: {scenarioKey}</h1>
      <p>Revenue Index: {metrics.revenueIndex}</p>
      <p>Community Score: {metrics.communityScore}</p>
      <p>Safety Score: {metrics.safetyScore}</p>
      <p>Congestion: {metrics.congestionIndex}</p>
      <p>{metrics.interpretation}</p>
    </div>
  );
}
```

### Switching Scenarios

```jsx
// Switch without resetting agents (soft switch — agents carry momentum)
setSim(prev => ({ ...prev, scenarioKey: 'reposition' }));

// Full reset with new scenario
setSim(initializeSimulation({ scenarioKey: 'reposition', agentCount: 500 }));
```

### Accessing Zone Occupancy (for heatmap)

```jsx
// metrics.occupancy is a map of zoneId → OccupancyRecord
const { occupancy } = sim.metrics;
Object.entries(occupancy).forEach(([zoneId, occ]) => {
  console.log(zoneId, occ.occupancyPercent, occ.isCritical);
});
```

### Accessing Agent Positions (for dot map)

```jsx
// agents is an array of agent objects with x, y, segment
sim.agents.forEach(agent => {
  // agent.x, agent.y are canvas pixels (0–1000, 0–600)
  // agent.segment is 'abstainer' | 'lite' | 'heavy'
  // agent.satisfaction is 0–1
});
```

### Pausing / Speed Control

```jsx
// Pause: just stop calling runSimulationTick
// Speed up: call it multiple times per frame, or reduce requestAnimationFrame skip
// 1× = one tick per frame (~60 ticks/sec = 5-min simulation ticks = ~5 simulated hours/sec)
// Slow: skip 2 of every 3 frames; Fast: run 3 ticks per frame
```

---

## What Future Real Data Could Replace

| Current Assumption | Real Data Source |
|---|---|
| Segment shares (24/58/18%) | Exit surveys or ticketing/wristband data |
| Avg daily spend by segment | Point-of-sale data by zone |
| Zone capacities | Engineering drawings or permits |
| Scenario multipliers | Historical comparable festival data |
| Incident counts | Wichita PD / EMS incident logs |
| Dwell time by zone | Bluetooth/WiFi dwell tracking or observational study |
| Attendee movement patterns | Anonymized mobile location data |

When real data is available, update `src/data/assumptions.js` and the relevant segment/zone properties. The engine and metrics logic require no changes — only the input values.

---

## File Structure

```
src/
├── data/
│   ├── assumptions.js   — global simulation parameters (single source of truth)
│   ├── scenarios.js     — three strategic scenarios with multipliers
│   ├── segments.js      — three attendee segments with affinity profiles
│   └── zones.js         — twelve festival zones with coordinates and properties
└── simulation/
    ├── engine.js        — agent creation, movement, and state management
    ├── metrics.js       — all metric calculations and alert generation
    └── modelReadme.md   — this file
```

---

*Model version: 1.0.0-prototype — Wichita Riverfest Case Study, Barton Business Challenge 2026*
