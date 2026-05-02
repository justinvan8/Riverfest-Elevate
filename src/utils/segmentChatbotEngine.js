/**
 * segmentChatbotEngine.js — Rule-based chatbot engine (no LLM)
 * All answers drawn from segmentChatbotKnowledge.js (Exhibit 3 data).
 */
import { segmentRankings, segmentProfiles, synonyms, fallbacks } from '../data/segmentChatbotKnowledge.js';

function normalize(text) {
  return text.toLowerCase().replace(/['']/g, "'").replace(/[–—]/g, '-').trim();
}

function detectDimension(text) {
  const t = normalize(text);
  for (const [dim, aliases] of Object.entries(synonyms.dimensions)) {
    if (t.includes(normalize(dim))) return dim;
    for (const alias of aliases) {
      if (t.includes(alias)) return dim;
    }
  }
  return null;
}

function detectSegment(text) {
  const t = normalize(text);
  for (const [key, aliases] of Object.entries(synonyms.segments)) {
    if (t.includes(key)) return key;
    for (const alias of aliases) {
      if (t.includes(alias)) return key;
    }
  }
  return null;
}

function detectIntent(text) {
  const t = normalize(text);
  if (/\b(highest|most|strongest|best|top|leads|greatest|who.*most|most.*who)\b/.test(t)) return 'highest';
  if (/\b(lowest|least|weakest|bottom|worst|smallest|who.*least)\b/.test(t)) return 'lowest';
  if (/\b(compare|vs|versus|comparison|all segments|all three|each segment)\b/.test(t)) return 'summary';
  if (/\b(what is|what does|how (is|does)|tell me about|describe|profile|best at|strengths|weaknesses)\b/.test(t)) return 'profile';
  if (/\b(strateg|recommend|why|implication|means|mean for)\b/.test(t)) return 'strategic';
  return 'summary';
}

function detectFallback(text) {
  const t = normalize(text);
  for (const rule of fallbacks) {
    if (rule.trigger.some(kw => t.includes(kw))) return rule.response;
  }
  return null;
}

function rankingBadge(val) {
  const map = {
    'Highest': { label: 'Highest', color: '#1a7a4a' },
    'High':    { label: 'High',    color: '#2e86c1' },
    'Moderate':{ label: 'Moderate',color: '#d68910' },
    'Low':     { label: 'Low',     color: '#c0392b' },
    'Lowest':  { label: 'Lowest',  color: '#922b21' },
  };
  return map[val] ?? { label: val, color: '#555' };
}

/* ── Main query function ─────────────────────────────────────────────────── */
export function querySegmentAssistant(userText) {
  if (!userText || userText.trim().length < 2) {
    return {
      type: 'fallback',
      answer: 'Ask me about any segment (Abstainers, Lite, Heavy) or dimension (food spending, rides, concert attendance, etc.).',
      evidenceType: null,
      confidence: null,
    };
  }

  const fallbackMsg = detectFallback(userText);
  if (fallbackMsg) {
    return { type: 'fallback', answer: fallbackMsg, evidenceType: null, confidence: null };
  }

  const dim = detectDimension(userText);
  const seg = detectSegment(userText);
  const intent = detectIntent(userText);

  // ── Segment profile question ─────────────────────────────────────────────
  if (seg && !dim && (intent === 'profile' || /best at|strength|weakness|overall|profile/.test(normalize(userText)))) {
    const profile = segmentProfiles[seg];
    if (!profile) {
      return noMatch();
    }
    const lines = [
      `**${profile.segment}** — overall profile`,
      '',
      `**Highest in:** ${profile.highest.join(', ') || 'None'}`,
      `**High in:** ${profile.high.join(', ') || 'None'}`,
      `**Moderate in:** ${profile.moderate.join(', ') || 'None'}`,
      `**Low/Lowest in:** ${[...profile.low, ...profile.lowest].join(', ') || 'None'}`,
      '',
      profile.summary,
    ];
    return {
      type: 'profile',
      answer: lines.join('\n'),
      whyItMatters: `${profile.segment} demographic: ${profile.demographic}.`,
      evidenceType: 'Survey-Based',
      confidence: 'High',
      segment: profile.segment,
    };
  }

  // ── Dimension + segment value ────────────────────────────────────────────
  if (dim && seg) {
    const row = segmentRankings.find(r => r.dimension === dim);
    if (!row) return noMatch();
    const segKey = { abstainers: 'abstainers', lite: 'lite', heavy: 'heavy' }[seg];
    const value = row[segKey];
    const badge = rankingBadge(value);
    return {
      type: 'segment-value',
      answer: `For **${dim}**, ${row[`${seg === 'abstainers' ? 'abstainers' : seg === 'lite' ? 'lite' : 'heavy'}`] ? `**${segmentProfiles[seg].segment}** are rated: **${value}**` : `**${value}**`}.`,
      whyItMatters: row.interpretation,
      evidenceType: 'Survey-Based',
      confidence: 'High',
      dimension: dim,
      segment: segmentProfiles[seg].segment,
      badge,
    };
  }

  // ── Dimension-only — who's highest / lowest ──────────────────────────────
  if (dim && (intent === 'highest' || intent === 'lowest')) {
    const row = segmentRankings.find(r => r.dimension === dim);
    if (!row) return noMatch();
    if (intent === 'highest') {
      return {
        type: 'ranking',
        answer: `For **${dim}**, the highest/strongest segment is **${row.highest}**.`,
        whyItMatters: row.interpretation,
        evidenceType: 'Survey-Based',
        confidence: 'High',
        dimension: dim,
        badge: rankingBadge('Highest'),
      };
    } else {
      return {
        type: 'ranking',
        answer: `For **${dim}**, the lowest/weakest segment is **${row.lowest}**.`,
        whyItMatters: row.interpretation,
        evidenceType: 'Survey-Based',
        confidence: 'High',
        dimension: dim,
        badge: rankingBadge('Lowest'),
      };
    }
  }

  // ── Dimension summary (all three segments) ───────────────────────────────
  if (dim) {
    const row = segmentRankings.find(r => r.dimension === dim);
    if (!row) return noMatch();
    return {
      type: 'dimension-summary',
      answer: `**${dim}** — Exhibit 3 rankings:\n\n• Abstainers: **${row.abstainers}**\n• Lite (1–2): **${row.lite}**\n• Heavy (8–10): **${row.heavy}**`,
      whyItMatters: row.interpretation,
      evidenceType: 'Survey-Based',
      confidence: 'High',
      dimension: dim,
      rows: [
        { label: 'Abstainers', value: row.abstainers, badge: rankingBadge(row.abstainers) },
        { label: 'Lite (1–2)', value: row.lite,       badge: rankingBadge(row.lite) },
        { label: 'Heavy (8–10)', value: row.heavy,    badge: rankingBadge(row.heavy) },
      ],
    };
  }

  // ── Segment-only, no specific dimension ──────────────────────────────────
  if (seg) {
    const profile = segmentProfiles[seg];
    return {
      type: 'profile',
      answer: `**${profile.segment}** summary:\n\n${profile.summary}`,
      whyItMatters: `Demographic: ${profile.demographic}`,
      evidenceType: 'Survey-Based',
      confidence: 'High',
      segment: profile.segment,
    };
  }

  // ── No match ─────────────────────────────────────────────────────────────
  return noMatch();
}

function noMatch() {
  return {
    type: 'no-match',
    answer: 'I can answer questions about the Abstainer, Lite (1–2), and Heavy (8–10) segments across these dimensions: Ride Ticket Purchases, Food Spending, Festival Days Attended, Concert Attendance, ESS: Social Connectedness, ESS: Social Enjoyment, ESS: Shared Experience, Demographic Skew, and Operational Cost Footprint.\n\nTry asking: "Who is highest for food spending?" or "What is Lite best at?"',
    evidenceType: null,
    confidence: null,
  };
}
