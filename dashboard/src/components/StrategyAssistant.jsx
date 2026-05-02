/**
 * StrategyAssistant.jsx — Context-aware strategy assistant slide-over panel.
 * Combines segment data (Exhibit 3) + scenario knowledge + live simulation context.
 * Rule-based, no external API.
 *
 * Props:
 *   open         — boolean, whether panel is open
 *   onClose      — function to close panel
 *   liveContext  — { rec, metrics, daypart, scenario, weights }
 */
import { useState, useRef, useEffect } from 'react';
import { queryAssistant, QUICK_QUESTIONS } from '@model/assistant/assistantEngine.js';

/* ── Markdown-lite renderer (bold + bullet) ──────────────────────────────── */
function MdText({ text }) {
  if (!text) return null;
  return (
    <span>
      {text.split('\n').map((line, li) => {
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <span key={li}>
            {parts.map((p, i) =>
              p.startsWith('**') && p.endsWith('**')
                ? <strong key={i}>{p.slice(2, -2)}</strong>
                : <span key={i}>{p}</span>
            )}
            {li < text.split('\n').length - 1 && <br />}
          </span>
        );
      })}
    </span>
  );
}

/* ── Confidence badge ────────────────────────────────────────────────────── */
function ConfBadge({ conf }) {
  const colors = {
    'High': '#00897B', 'Moderate-High': '#3A8FC0', 'Moderate': '#D96B27',
    'Directional': '#888', 'Future data needed': '#999',
  };
  return (
    <span className="sa-conf-badge" style={{ borderColor: colors[conf] ?? '#888', color: colors[conf] ?? '#888' }}>
      {conf}
    </span>
  );
}

/* ── Single message ──────────────────────────────────────────────────────── */
function Message({ msg }) {
  if (msg.role === 'user') {
    return <div className="sa-msg sa-msg--user"><span>{msg.text}</span></div>;
  }
  const r = msg.result;
  return (
    <div className="sa-msg sa-msg--bot">
      <div className="sa-msg-answer"><MdText text={r.answer} /></div>
      {r.evidence?.length > 0 && (
        <div className="sa-msg-evidence">
          <div className="sa-evidence-label">Evidence</div>
          {r.evidence.map((e, i) => (
            <div key={i} className="sa-evidence-item">
              <span className="sa-evidence-dot">•</span>
              <MdText text={e} />
            </div>
          ))}
        </div>
      )}
      <div className="sa-msg-footer">
        {r.confidence && <ConfBadge conf={r.confidence} />}
      </div>
      {r.followUps?.length > 0 && (
        <div className="sa-followups">
          {r.followUps.map(q => (
            <button key={q} className="sa-followup-btn" data-q={q}>{q}</button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────────────── */
export default function StrategyAssistant({ open, onClose, liveContext = {} }) {
  const [input,   setInput]   = useState('');
  const [history, setHistory] = useState([]);
  const bodyRef   = useRef(null);
  const inputRef  = useRef(null);

  // Scroll to bottom when new message arrives
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [history]);

  // Focus input when panel opens
  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [open]);

  function send(text) {
    const q = (text ?? input).trim();
    if (!q) return;
    const result = queryAssistant(q, liveContext);
    setHistory(h => [...h, { role: 'user', text: q }, { role: 'bot', result }]);
    setInput('');
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  function handleBodyClick(e) {
    const q = e.target.closest('[data-q]')?.dataset?.q;
    if (q) send(q);
  }

  function clearHistory() { setHistory([]); setInput(''); }

  const recLabel = liveContext?.rec?.rankedStrategies?.[0]?.label ?? 'Reposition';
  const recColor = liveContext?.rec?.rankedStrategies?.[0]?.color ?? '#00897B';

  return (
    <>
      {/* Backdrop (subtle, click to close) */}
      {open && (
        <div
          className="sa-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Slide-over panel */}
      <aside
        className={`sa-panel${open ? ' sa-panel--open' : ''}`}
        role="dialog"
        aria-label="Strategy Assistant"
        aria-modal="true"
      >
        {/* Header */}
        <div className="sa-header">
          <div className="sa-header-left">
            <div className="sa-header-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" strokeWidth="2.2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div>
              <div className="sa-header-title">Strategy Assistant</div>
              <div className="sa-header-sub">
                Active recommendation: <span style={{ color: recColor, fontWeight: 700 }}>{recLabel}</span>
              </div>
            </div>
          </div>
          <div className="sa-header-actions">
            {history.length > 0 && (
              <button className="sa-icon-btn" onClick={clearHistory} title="Clear conversation">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="1 4 1 10 7 10" />
                  <polyline points="23 20 23 14 17 14" />
                  <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
                </svg>
              </button>
            )}
            <button className="sa-icon-btn sa-icon-btn--close" onClick={onClose} title="Close assistant">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="sa-body" ref={bodyRef} onClick={handleBodyClick}>
          {history.length === 0 && (
            <div className="sa-welcome">
              <div className="sa-welcome-title">Ask about strategy, segments, or simulation</div>
              <div className="sa-welcome-desc">
                I combine Exhibit 3 segment rankings, case study evidence, and live simulation
                state to answer strategic questions — no external AI required.
              </div>
              <div className="sa-quick-list">
                {QUICK_QUESTIONS.map(q => (
                  <button key={q} className="sa-quick-btn" onClick={() => send(q)}>{q}</button>
                ))}
              </div>
            </div>
          )}
          {history.map((msg, i) => <Message key={i} msg={msg} />)}
        </div>

        {/* Input */}
        <div className="sa-footer">
          <input
            ref={inputRef}
            className="sa-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about strategy, segments, or the simulation…"
            maxLength={300}
          />
          <button
            className="sa-send-btn"
            onClick={() => send()}
            disabled={!input.trim()}
            title="Send"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </aside>
    </>
  );
}
