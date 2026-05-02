import { useState, useRef, useEffect } from 'react';
import { querySegmentAssistant } from '@model/utils/segmentChatbotEngine.js';
import { quickQuestions } from '@model/data/segmentChatbotKnowledge.js';

/* ── Markdown-lite renderer (bold only) ─────────────────────────────────── */
function MdText({ text }) {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**')
          ? <strong key={i}>{p.slice(2, -2)}</strong>
          : p.split('\n').map((line, j, arr) => (
              <span key={`${i}-${j}`}>{line}{j < arr.length - 1 ? <br /> : null}</span>
            ))
      )}
    </>
  );
}

/* ── Evidence type chip ─────────────────────────────────────────────────── */
function EvidenceChip({ type, confidence }) {
  if (!type) return null;
  const color = confidence === 'High' ? '#1a7a4a' : confidence === 'Moderate-High' ? '#2e86c1' : '#d68910';
  return (
    <span className="sia-evidence-chip" style={{ borderColor: color, color }}>
      {type} · {confidence}
    </span>
  );
}

/* ── Ranking badge ──────────────────────────────────────────────────────── */
function RankBadge({ badge }) {
  if (!badge) return null;
  return (
    <span className="sia-rank-badge" style={{ background: badge.color }}>
      {badge.label}
    </span>
  );
}

/* ── Dimension table rows ───────────────────────────────────────────────── */
function DimensionTable({ rows }) {
  if (!rows) return null;
  return (
    <div className="sia-dim-table">
      {rows.map(r => (
        <div key={r.label} className="sia-dim-row">
          <span className="sia-dim-seg">{r.label}</span>
          <RankBadge badge={r.badge} />
        </div>
      ))}
    </div>
  );
}

/* ── Single chat message ─────────────────────────────────────────────────── */
function ChatMessage({ msg }) {
  if (msg.role === 'user') {
    return <div className="sia-msg sia-msg--user"><span>{msg.text}</span></div>;
  }
  const r = msg.result;
  return (
    <div className="sia-msg sia-msg--bot">
      <div className="sia-msg-answer">
        <MdText text={r.answer} />
      </div>
      {r.rows && <DimensionTable rows={r.rows} />}
      {r.whyItMatters && (
        <div className="sia-msg-why">
          <span className="sia-why-label">Strategic read</span>
          <MdText text={r.whyItMatters} />
        </div>
      )}
      {(r.evidenceType || r.confidence) && (
        <div className="sia-msg-meta">
          <EvidenceChip type={r.evidenceType} confidence={r.confidence} />
        </div>
      )}
    </div>
  );
}

/* ── Main component ─────────────────────────────────────────────────────── */
export default function SegmentInsightAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [history, open]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  function send(text) {
    const q = (text ?? input).trim();
    if (!q) return;
    const result = querySegmentAssistant(q);
    setHistory(h => [...h, { role: 'user', text: q }, { role: 'bot', result }]);
    setInput('');
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  function reset() { setHistory([]); setInput(''); }

  return (
    <>
      {/* Floating trigger */}
      <button
        className={`sia-trigger${open ? ' sia-trigger--active' : ''}`}
        onClick={() => setOpen(o => !o)}
        title="Segment Insight Assistant"
        aria-label="Open Segment Insight Assistant"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span className="sia-trigger-label">Ask Segment Data</span>
      </button>

      {/* Panel */}
      {open && (
        <div className="sia-panel" role="dialog" aria-label="Segment Insight Assistant">
          {/* Header */}
          <div className="sia-header">
            <div className="sia-header-left">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <div>
                <div className="sia-header-title">Segment Insight Assistant</div>
                <div className="sia-header-sub">Exhibit 3 · Survey-Based · Relative rankings only</div>
              </div>
            </div>
            <div className="sia-header-actions">
              {history.length > 0 && (
                <button className="sia-icon-btn" onClick={reset} title="Clear chat">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <polyline points="1 4 1 10 7 10" /><polyline points="23 20 23 14 17 14" />
                    <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
                  </svg>
                </button>
              )}
              <button className="sia-icon-btn" onClick={() => setOpen(false)} title="Close">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Chat body */}
          <div className="sia-body">
            {history.length === 0 && (
              <div className="sia-welcome">
                <div className="sia-welcome-title">Ask about Exhibit 3 segment data</div>
                <div className="sia-welcome-desc">
                  Compare Abstainers, Lite (1–2), and Heavy (8–10) segments across 9 dimensions.
                  All answers are relative rankings — no exact counts or dollar amounts.
                </div>
                <div className="sia-quick-list">
                  {quickQuestions.map(q => (
                    <button key={q} className="sia-quick-btn" onClick={() => send(q)}>{q}</button>
                  ))}
                </div>
              </div>
            )}
            {history.map((msg, i) => <ChatMessage key={i} msg={msg} />)}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="sia-footer">
            <input
              ref={inputRef}
              className="sia-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about a segment or dimension…"
              maxLength={200}
            />
            <button
              className="sia-send-btn"
              onClick={() => send()}
              disabled={!input.trim()}
              aria-label="Send"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
