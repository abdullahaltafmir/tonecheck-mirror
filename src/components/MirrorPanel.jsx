import React, { useState, useRef, useEffect } from 'react';
import {
  Radar,
  Ear,
  Flame,
  MessageSquareWarning,
  Sparkles,
  Copy,
  Check,
  Columns2,
  ListChecks,
  Cpu,
  Zap,
  ArrowRight,
} from 'lucide-react';
import RiskGauge from './RiskGauge';

function HighlightedOriginalDraft({ draft, trigger }) {
  if (!draft) {
    return <span className="muted-italic">No original draft provided.</span>;
  }
  if (!trigger || trigger === 'Entire draft') {
    return <span>{draft}</span>;
  }

  const cleanTrigger = trigger.replace(/\.\.\.$/, '').trim();
  if (!cleanTrigger) return <span>{draft}</span>;

  const lowerDraft = draft.toLowerCase();
  const lowerTrigger = cleanTrigger.toLowerCase();
  const idx = lowerDraft.indexOf(lowerTrigger);

  if (idx === -1) {
    return <span>{draft}</span>;
  }

  const before = draft.slice(0, idx);
  const match = draft.slice(idx, idx + cleanTrigger.length);
  const after = draft.slice(idx + cleanTrigger.length);

  return (
    <>
      {before}
      <mark className="trigger-highlight" title="Detected risky trigger phrase">
        {match}
      </mark>
      {after}
    </>
  );
}

const STYLE_BADGE_META = {
  'Diplomatic & Warm': {
    accent: 'emerald',
    tag: 'Highest Goodwill',
  },
  'Balanced & Clear': {
    accent: 'teal',
    tag: 'Recommended',
  },
  'Short & Punchy': {
    accent: 'mint',
    tag: 'Fast Read',
  },
};

export default function MirrorPanel({
  analysis,
  originalDraft,
  activePersona,
  isAnalyzing,
  analysisSource,
  isStale,
  compareMode,
  onToggleCompareMode,
  selectedRewriteIndex,
  onSelectRewriteIndex,
}) {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const scheduleCopiedReset = (idx) => {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setCopiedIndex(idx);
    copyTimerRef.current = setTimeout(() => {
      setCopiedIndex((prev) => (prev === idx ? null : prev));
    }, 1800);
  };

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      scheduleCopiedReset(idx);
    } catch {
      // Fallback for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        scheduleCopiedReset(idx);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const rewrites = analysis?.rewrites || [];
  const activeRewrite = rewrites[selectedRewriteIndex] || rewrites[0];

  return (
    <section
      className={`mirror-column ${isAnalyzing ? 'is-scanning' : ''}`}
      aria-label="ToneCheck Mirror Analysis Output"
      aria-live="polite"
    >
      {/* 1. Backfire Probability Score Card */}
      <div className="glass-card panel-card">
        <div className="card-header-row">
          <div className="card-title-group">
            <span className="icon-pill emerald">
              <Radar size={15} />
            </span>
            <div>
              <h2 className="card-title">Subtext Radar &amp; Risk Score</h2>
              <p className="card-subtitle">
                Recipient lens: <span className="persona-inline">{activePersona}</span>
              </p>
            </div>
          </div>

          <div className="status-badges">
            {isStale && !isAnalyzing && (
              <span className="status-pill amber" title="Draft or sliders changed since last scan">
                Outdated
              </span>
            )}
            <span
              className={`status-pill ${analysisSource === 'gemini' ? 'emerald' : 'teal'}`}
              title={
                analysisSource === 'gemini'
                  ? 'Analyzed live via Gemini 2.5 Flash'
                  : 'Analyzed via Wind-Tunnel Local Engine'
              }
            >
              {analysisSource === 'gemini' ? <Zap size={11} /> : <Cpu size={11} />}
              <span>{analysisSource === 'gemini' ? 'Gemini 2.5 Flash' : 'Wind-Tunnel Engine'}</span>
            </span>
          </div>
        </div>

        <RiskGauge score={analysis.riskScore} label={analysis.riskLabel} />
      </div>

      {/* 2. Recipient Mirror Simulation Card */}
      <div className="glass-card panel-card">
        <div className="card-header-row">
          <div className="card-title-group">
            <span className="icon-pill teal">
              <Ear size={15} />
            </span>
            <div>
              <h2 className="card-title">Recipient Mirror Simulation</h2>
              <p className="card-subtitle">What happens in their head the moment they read this</p>
            </div>
          </div>
        </div>

        <div className="mirror-insights-grid">
          <div className="insight-block">
            <div className="insight-label">
              <Ear size={13} />
              <span>What They Actually Hear</span>
            </div>
            <p className="insight-body">&ldquo;{analysis.subtextDecoded}&rdquo;</p>
          </div>

          <div className="insight-block trigger-block">
            <div className="insight-label trigger-label">
              <Flame size={13} />
              <span>Risky Trigger Phrase</span>
            </div>
            <div className="trigger-quote-wrap">
              <code className="trigger-quote">&ldquo;{analysis.hiddenTrigger}&rdquo;</code>
            </div>
          </div>

          <div className="insight-block">
            <div className="insight-label">
              <MessageSquareWarning size={13} />
              <span>Predicted Reaction</span>
            </div>
            <p className="insight-body">{analysis.likelyReaction}</p>
          </div>
        </div>
      </div>

      {/* 3. Calibrated Rewrites & Before vs. After Comparison */}
      <div className="glass-card panel-card">
        <div className="card-header-row wrap-mobile">
          <div className="card-title-group">
            <span className="icon-pill emerald">
              <Sparkles size={15} />
            </span>
            <div>
              <h2 className="card-title">Calibrated Rewrites</h2>
              <p className="card-subtitle">One-click tuned alternatives ready to copy &amp; send</p>
            </div>
          </div>

          <div className="segmented-toggle" role="tablist" aria-label="Rewrite view mode">
            <button
              type="button"
              role="tab"
              aria-selected={!compareMode}
              className={`seg-btn ${!compareMode ? 'active' : ''}`}
              onClick={() => onToggleCompareMode(false)}
            >
              <ListChecks size={13} />
              <span>3 Rewrites</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={compareMode}
              className={`seg-btn ${compareMode ? 'active' : ''}`}
              onClick={() => onToggleCompareMode(true)}
            >
              <Columns2 size={13} />
              <span>Before vs. After</span>
            </button>
          </div>
        </div>

        {!compareMode ? (
          <div className="rewrites-list">
            {rewrites.map((rw, idx) => {
              const meta = STYLE_BADGE_META[rw.style] || {
                accent: 'emerald',
                tag: 'Calibrated',
              };
              const isCopied = copiedIndex === idx;

              return (
                <article
                  key={rw.style}
                  className={`rewrite-card ${selectedRewriteIndex === idx ? 'selected' : ''}`}
                >
                  <div className="rewrite-card-head">
                    <div className="rewrite-style-group">
                      <span className={`style-dot ${meta.accent}`} />
                      <h3 className="rewrite-style-title">{rw.style}</h3>
                      <span className="rewrite-tag">{meta.tag}</span>
                    </div>

                    <div className="rewrite-actions">
                      <button
                        type="button"
                        className="ghost-action-btn"
                        onClick={() => {
                          onSelectRewriteIndex(idx);
                          onToggleCompareMode(true);
                        }}
                        title="Compare side-by-side against original draft"
                      >
                        <Columns2 size={13} />
                        <span>Compare</span>
                      </button>

                      <button
                        type="button"
                        className={`copy-btn ${isCopied ? 'copied' : ''}`}
                        onClick={() => handleCopy(rw.text, idx)}
                        aria-label={`Copy ${rw.style} rewrite`}
                      >
                        {isCopied ? <Check size={13} /> : <Copy size={13} />}
                        <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="rewrite-text">{rw.text}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="compare-wrapper">
            <div className="compare-style-tabs" role="tablist" aria-label="Select rewrite to compare">
              {rewrites.map((rw, idx) => (
                <button
                  key={rw.style}
                  type="button"
                  role="tab"
                  aria-selected={selectedRewriteIndex === idx}
                  className={`compare-tab ${selectedRewriteIndex === idx ? 'active' : ''}`}
                  onClick={() => onSelectRewriteIndex(idx)}
                >
                  {rw.style}
                </button>
              ))}
            </div>

            <div className="compare-grid">
              <div className="compare-pane before-pane">
                <div className="compare-pane-head">
                  <span className="pane-badge before">BEFORE &middot; RAW DRAFT</span>
                  <span className="mono pane-count">
                    {originalDraft.trim().length} chars
                  </span>
                </div>
                <div className="compare-pane-body">
                  <HighlightedOriginalDraft
                    draft={originalDraft}
                    trigger={analysis.hiddenTrigger}
                  />
                </div>
                <div className="compare-pane-foot">
                  <Flame size={12} />
                  <span>Highlighted phrase triggers misinterpretation risk</span>
                </div>
              </div>

              <div className="compare-arrow" aria-hidden="true">
                <ArrowRight size={16} />
              </div>

              <div className="compare-pane after-pane">
                <div className="compare-pane-head">
                  <span className="pane-badge after">
                    AFTER &middot; {activeRewrite?.style?.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    className={`copy-btn ${copiedIndex === selectedRewriteIndex ? 'copied' : ''}`}
                    onClick={() =>
                      activeRewrite && handleCopy(activeRewrite.text, selectedRewriteIndex)
                    }
                  >
                    {copiedIndex === selectedRewriteIndex ? (
                      <Check size={13} />
                    ) : (
                      <Copy size={13} />
                    )}
                    <span>{copiedIndex === selectedRewriteIndex ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>
                <div className="compare-pane-body after-text">
                  {activeRewrite?.text}
                </div>
                <div className="compare-pane-foot success">
                  <Check size={12} />
                  <span>
                    Calibrated for {activePersona} ({activeRewrite?.text?.length || 0} chars)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
