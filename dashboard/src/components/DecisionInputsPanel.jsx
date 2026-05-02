import AccordionSection, {
  ControlSlider, ControlSelect, DaypartPicker,
} from './AccordionSection.jsx';
import DataValidationCard from './DataValidationCard.jsx';
import { segmentOrder, segments } from '@model/data/segments.js';

const SEG_COLORS = {
  abstainer: 'var(--seg-abstainer)',
  lite:      'var(--seg-lite)',
  heavy:     'var(--seg-heavy)',
};

const FESTIVAL_DIRECTION_OPTS = [
  { value: 'balanced',  label: 'Balanced — current mix' },
  { value: 'music',     label: 'Music-forward' },
  { value: 'family',    label: 'Family / community-forward' },
  { value: 'vendor',    label: 'Vendor / food-forward' },
];

export default function DecisionInputsPanel({
  scenarioKey, controls, onControlChange,
}) {
  const c = controls;
  const set = (key) => (val) => onControlChange({ [key]: val });

  // Segment % display — reflect normalized mix
  const totalSeg = c.abstainerShare + c.liteShare;
  const heavyShare = Math.max(0, Math.min(1, 1 - totalSeg));

  return (
    <div className="decision-panel">
      <div className="panel-header">
        <div className="panel-header-title">Decision Inputs</div>
      </div>

      <div className="panel-scroll">

        {/* 1 · Daypart Strategy — open by default, most important toggle */}
        <AccordionSection
          title="Daypart Strategy"
          defaultOpen
          accent="var(--rf-gold)"
        >
          <div style={{ fontSize: 9.5, color: 'var(--text-muted)', marginBottom: 6, lineHeight: 1.5 }}>
            Daytime = family/civic priority. Evening = music/social beverage activation.
          </div>
          <DaypartPicker value={c.daypart} onChange={set('daypart')} />
          <ControlSlider
            label="Daytime Beverage Presence"
            value={c.dayBeveragePresence}
            onChange={set('dayBeveragePresence')}
            color="var(--rf-gold)"
          />
          <ControlSlider
            label="Evening Beverage Activation"
            value={c.eveBeveragePresence}
            onChange={set('eveBeveragePresence')}
            color="var(--rf-orange)"
          />
        </AccordionSection>

        {/* 2 · Beverage Strategy */}
        <AccordionSection title="Beverage Strategy" accent="var(--rf-red)">
          <ControlSlider
            label="Beverage Footprint"
            value={c.beverageFootprint}
            onChange={set('beverageFootprint')}
            color="var(--rf-red)"
          />
          <ControlSlider
            label="Beverage Advertising Visibility"
            value={c.beverageVisibility}
            onChange={set('beverageVisibility')}
            color="var(--rf-red)"
          />
          <ControlSlider
            label="Alcohol Service Hours"
            value={c.beverageServiceHours}
            onChange={set('beverageServiceHours')}
            min={0.2} max={1}
            color="var(--rf-orange)"
          />
          <ControlSlider
            label="Sponsor Prominence"
            value={c.sponsorProminence}
            onChange={set('sponsorProminence')}
            color="var(--kpi-sponsor)"
          />
        </AccordionSection>

        {/* 3 · Festival Direction */}
        <AccordionSection title="Festival Direction" accent="var(--rf-blue-light)">
          <ControlSelect
            label="Primary Identity"
            value={c.festivalDirection}
            onChange={set('festivalDirection')}
            options={FESTIVAL_DIRECTION_OPTS}
          />
        </AccordionSection>

        {/* 4 · Programming Mix */}
        <AccordionSection title="Programming Mix" accent="var(--rf-green-light)">
          <ControlSlider
            label="Music Emphasis"
            value={c.musicEmphasis}
            onChange={set('musicEmphasis')}
            color="var(--rf-red-light)"
          />
          <ControlSlider
            label="Food & Vendor Emphasis"
            value={c.vendorFoodEmphasis}
            onChange={set('vendorFoodEmphasis')}
            color="var(--rf-gold)"
          />
          <ControlSlider
            label="Carnival & Rides"
            value={c.carnivalRidesEmphasis}
            onChange={set('carnivalRidesEmphasis')}
            color="var(--kpi-family)"
          />
          <ControlSlider
            label="Family Attractions"
            value={c.familyAttractionsEmphasis}
            onChange={set('familyAttractionsEmphasis')}
            color="var(--seg-abstainer)"
          />
          <ControlSlider
            label="Parade / Civic Events"
            value={c.paradeCivicEmphasis}
            onChange={set('paradeCivicEmphasis')}
            color="var(--rf-blue-light)"
          />
        </AccordionSection>

        {/* 5 · Operations & Safety */}
        <AccordionSection title="Operations & Safety" accent="var(--kpi-safety)">
          <ControlSlider
            label="Security Staffing"
            value={c.securityStaffing}
            onChange={set('securityStaffing')}
            color="var(--kpi-safety)"
          />
          <ControlSlider
            label="EMS Coverage"
            value={c.emsCoverage}
            onChange={set('emsCoverage')}
            color="var(--kpi-safety)"
          />
          <ControlSlider
            label="Crowd Management"
            value={c.crowdManagement}
            onChange={set('crowdManagement')}
            color="var(--rf-orange)"
          />
          <ControlSlider
            label="ID Check Intensity"
            value={c.idCheckIntensity}
            onChange={set('idCheckIntensity')}
            color="var(--rf-orange)"
          />
        </AccordionSection>

        {/* 6 · Audience Assumptions */}
        <AccordionSection title="Audience Assumptions" accent="var(--seg-lite)">
          <div style={{ fontSize: 9, color: 'var(--text-faint)', marginBottom: 4, fontStyle: 'italic' }}>
            Directional mix — not a predictive forecast.
          </div>
          {/* Segment bars */}
          <div className="segment-bars">
            {segmentOrder.map(key => {
              const seg   = segments[key];
              const share = key === 'heavy'
                ? heavyShare
                : key === 'abstainer' ? c.abstainerShare : c.liteShare;
              const pct   = Math.round(share * 100);
              return (
                <div className="seg-bar-row" key={key}>
                  <div className="seg-dot" style={{ background: SEG_COLORS[key] }} />
                  <span className="seg-name">{seg.label}</span>
                  <div className="seg-track">
                    <div className="seg-fill" style={{ width: `${pct}%`, background: SEG_COLORS[key] }} />
                  </div>
                  <span className="seg-pct" style={{ color: SEG_COLORS[key] }}>{pct}%</span>
                </div>
              );
            })}
          </div>
          <ControlSlider
            label="Abstainer Share"
            value={c.abstainerShare}
            onChange={(v) => onControlChange({ abstainerShare: v, liteShare: Math.min(c.liteShare, 1 - v - 0.05) })}
            min={0.1} max={0.5}
            color="var(--seg-abstainer)"
            formatValue={v => `${Math.round(v * 100)}%`}
          />
          <ControlSlider
            label="Lite Segment Share"
            value={c.liteShare}
            onChange={(v) => onControlChange({ liteShare: v, abstainerShare: Math.min(c.abstainerShare, 1 - v - 0.05) })}
            min={0.3} max={0.75}
            color="var(--seg-lite)"
            formatValue={v => `${Math.round(v * 100)}%`}
          />
        </AccordionSection>

        {/* 7 · Data Validation */}
        <AccordionSection title="Data Confidence" accent="var(--text-muted)">
          <DataValidationCard />
        </AccordionSection>

      </div>
    </div>
  );
}
