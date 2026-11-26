import React, { useState, useMemo } from 'react';
import {
  Wind,
  Sparkles,
  Trash2,
  UserCheck,
  SlidersHorizontal,
  HeartHandshake,
  Crosshair,
  Shield,
  Plus,
  Loader2,
  Send,
  AlertCircle,
} from 'lucide-react';
import {
  DISASTER_PRESETS,
  RECIPIENT_PERSONAS,
  DEFAULT_SLIDERS,
  INITIAL_PRESET,
} from './data/presets';
import { analyzeTone } from './utils/toneAnalyzer';
import ToneSlider from './components/ToneSlider';
import MirrorPanel from './components/MirrorPanel';

export default function App() {
  const [draft, setDraft] = useState(INITIAL_PRESET.draft);
  const [selectedPersona, setSelectedPersona] = useState(INITIAL_PRESET.persona);
  const [isCustomPersona, setIsCustomPersona] = useState(false);
  const [customPersonaInput, setCustomPersonaInput] = useState('');
  const [activePresetId, setActivePresetId] = useState(INITIAL_PRESET.id);

  const [sliders, setSliders] = useState(DEFAULT_SLIDERS);
  const [analysis, setAnalysis] = useState(INITIAL_PRESET.analysis);
  const [analysisSource, setAnalysisSource] = useState(
    import.meta.env.VITE_GEMINI_API_KEY ? 'gemini' : 'local'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Track last analyzed snapshot to show subtle "Recalibrate" cue when user tweaks inputs
  const [lastSnapshot, setLastSnapshot] = useState({
    draft: INITIAL_PRESET.draft,
    persona: INITIAL_PRESET.persona,
    sliders: DEFAULT_SLIDERS,
  });

  const [compareMode, setCompareMode] = useState(false);
  const [selectedRewriteIndex, setSelectedRewriteIndex] = useState(1); // Default to Balanced & Clear

  const effectivePersona = useMemo(() => {
    if (isCustomPersona) {
      return customPersonaInput.trim() || 'Custom Recipient';
    }
    return selectedPersona;
  }, [isCustomPersona, customPersonaInput, selectedPersona]);

  const isStale = useMemo(() => {
    return (
      draft.trim() !== lastSnapshot.draft.trim() ||
      effectivePersona !== lastSnapshot.persona ||
      sliders.warmth !== lastSnapshot.sliders.warmth ||
      sliders.directness !== lastSnapshot.sliders.directness ||
      sliders.confidence !== lastSnapshot.sliders.confidence
    );
  }, [draft, effectivePersona, sliders, lastSnapshot]);

  const runAnalysis = async ({
    nextDraft = draft,
    nextPersona = effectivePersona,
    nextSliders = sliders,
  } = {}) => {
    const trimmed = nextDraft.trim();
    if (!trimmed) {
      setErrorMsg('Paste or type a draft message first—or click one of the Disaster Draft presets above.');
      return;
    }

    setErrorMsg('');
    setIsAnalyzing(true);

    try {
      const { result, source } = await analyzeTone({
        draft: trimmed,
        persona: nextPersona,
        sliders: nextSliders,
      });
      setAnalysis(result);
      setAnalysisSource(source);
      setLastSnapshot({
        draft: trimmed,
        persona: nextPersona,
        sliders: { ...nextSliders },
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPreset = async (preset) => {
    setActivePresetId(preset.id);
    setDraft(preset.draft);
    setIsCustomPersona(false);
    setSelectedPersona(preset.persona);
    setErrorMsg('');

    const hasGemini = Boolean(import.meta.env.VITE_GEMINI_API_KEY?.trim());
    if (!hasGemini) {
      // Instant snappy feedback using calibrated preset analysis
      setAnalysis(preset.analysis);
      setAnalysisSource('local');
      setLastSnapshot({
        draft: preset.draft,
        persona: preset.persona,
        sliders: { ...sliders },
      });
      // If user already moved sliders from defaults, recalculate dynamically
      if (
        sliders.warmth !== DEFAULT_SLIDERS.warmth ||
        sliders.directness !== DEFAULT_SLIDERS.directness ||
        sliders.confidence !== DEFAULT_SLIDERS.confidence
      ) {
        await runAnalysis({
          nextDraft: preset.draft,
          nextPersona: preset.persona,
          nextSliders: sliders,
        });
      }
    } else {
      setAnalysis(preset.analysis);
      await runAnalysis({
        nextDraft: preset.draft,
        nextPersona: preset.persona,
        nextSliders: sliders,
      });
    }
  };

  const handleClearDraft = () => {
    setDraft('');
    setActivePresetId(null);
    setErrorMsg('');
  };

  const handleSelectPersona = (personaId) => {
    setIsCustomPersona(false);
    setSelectedPersona(personaId);
  };

  const handleSliderChange = (key, value) => {
    setSliders((prev) => ({ ...prev, [key]: value }));
  };

  const handleTextareaKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      runAnalysis();
    }
  };

  const selectedPersonaHint = useMemo(() => {
    if (isCustomPersona) {
      return 'Tailoring subtext radar to your custom recipient relationship.';
    }
    return (
      RECIPIENT_PERSONAS.find((p) => p.id === selectedPersona)?.hint ||
      'Select a recipient lens to simulate.'
    );
  }, [isCustomPersona, selectedPersona]);

  return (
    <div className="app-shell">
      {/* Ambient botanical radial glows */}
      <div className="ambient-glow glow-top-left" aria-hidden="true" />
      <div className="ambient-glow glow-bottom-right" aria-hidden="true" />

      <header className="top-bar">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            <Wind size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div className="brand-title-row">
              <h1 className="brand-title">ToneCheck Mirror</h1>
              <span className="version-badge mono">v1.0</span>
            </div>
            <p className="brand-tagline">
              Pre-send emotional wind-tunnel &amp; subtext radar — catch risky phrasing before hitting send
            </p>
          </div>
        </div>

        <div className="header-meta">
          <div className="live-pill">
            <span className="pulse-dot" aria-hidden="true" />
            <span>Pre-Send Simulation Active</span>
          </div>
        </div>
      </header>

      <main className="dashboard-grid">
        {/* LEFT COLUMN: Input & Calibration */}
        <section className="glass-card input-column" aria-label="Draft and Tone Calibration">
          <div className="input-intro">
            <h2 className="input-intro-title">Test High-Stakes Messages Before Sending</h2>
            <p className="input-intro-desc">
              Paste a nervous draft, pick your recipient, and tune tone sliders to uncover hidden subtext and get 3 calibrated rewrites.
            </p>
          </div>

          {/* 1. Disaster Draft Presets */}
          <div className="section-block">
            <div className="section-label-row">
              <span className="section-eyebrow">
                <Sparkles size={13} />
                <span>Disaster Draft Presets</span>
              </span>
              <span className="section-hint">One-click test cases</span>
            </div>

            <div className="preset-pills-row">
              {DISASTER_PRESETS.map((preset) => {
                const isActive =
                  activePresetId === preset.id && draft.trim() === preset.draft.trim();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`preset-pill ${isActive ? 'active' : ''}`}
                    onClick={() => handleSelectPreset(preset)}
                  >
                    <span className="preset-dot" aria-hidden="true" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Recipient Persona Selector */}
          <div className="section-block">
            <div className="section-label-row">
              <span className="section-eyebrow">
                <UserCheck size={13} />
                <span>Recipient Persona</span>
              </span>
              <span className="section-hint">{selectedPersonaHint}</span>
            </div>

            <div className="persona-pills-grid">
              {RECIPIENT_PERSONAS.map((persona) => {
                const isSelected = !isCustomPersona && selectedPersona === persona.id;
                return (
                  <button
                    key={persona.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={`persona-pill ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectPersona(persona.id)}
                  >
                    {persona.label}
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={isCustomPersona}
                className={`persona-pill custom-trigger ${isCustomPersona ? 'active' : ''}`}
                onClick={() => setIsCustomPersona(true)}
              >
                <Plus size={13} />
                <span>Custom</span>
              </button>
            </div>

            {isCustomPersona && (
              <div className="custom-persona-wrap">
                <input
                  type="text"
                  value={customPersonaInput}
                  onChange={(e) => setCustomPersonaInput(e.target.value)}
                  placeholder="e.g., VP of Engineering, Landlord, Thesis Advisor..."
                  className="custom-persona-input"
                  maxLength={60}
                  aria-label="Custom recipient persona"
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* 3. Raw Draft Textarea */}
          <div className="section-block">
            <div className="section-label-row">
              <label htmlFor="raw-draft-input" className="section-eyebrow">
                <span>Raw Draft Message</span>
              </label>

              <div className="textarea-meta-actions">
                <span className="char-counter mono" aria-live="polite">
                  {draft.length} chars
                </span>
                <button
                  type="button"
                  className="clear-btn"
                  onClick={handleClearDraft}
                  disabled={!draft.length}
                  aria-label="Clear draft message"
                >
                  <Trash2 size={12} />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            <textarea
              id="raw-draft-input"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (activePresetId) setActivePresetId(null);
                if (errorMsg) setErrorMsg('');
              }}
              onKeyDown={handleTextareaKeyDown}
              placeholder="Paste the email, Slack ping, or text you're nervous about sending..."
              rows={5}
              className="draft-textarea"
              aria-invalid={Boolean(errorMsg)}
              aria-describedby={errorMsg ? 'draft-error-msg' : undefined}
            />
            {errorMsg && (
              <div id="draft-error-msg" className="inline-error" role="alert">
                <AlertCircle size={14} />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* 4. Tone Calibration Sliders */}
          <div className="section-block">
            <div className="section-label-row">
              <span className="section-eyebrow">
                <SlidersHorizontal size={13} />
                <span>Tone Calibration</span>
              </span>
              <button
                type="button"
                className="reset-sliders-btn"
                onClick={() => setSliders(DEFAULT_SLIDERS)}
                disabled={
                  sliders.warmth === DEFAULT_SLIDERS.warmth &&
                  sliders.directness === DEFAULT_SLIDERS.directness &&
                  sliders.confidence === DEFAULT_SLIDERS.confidence
                }
              >
                Reset defaults
              </button>
            </div>

            <div className="sliders-stack">
              <ToneSlider
                id="slider-warmth"
                label="Warmth & Empathy"
                value={sliders.warmth}
                onChange={(val) => handleSliderChange('warmth', val)}
                icon={HeartHandshake}
                lowHint="Crisp & detached"
                highHint="Warm & gracious"
              />
              <ToneSlider
                id="slider-directness"
                label="Directness"
                value={sliders.directness}
                onChange={(val) => handleSliderChange('directness', val)}
                icon={Crosshair}
                lowHint="Soft & exploratory"
                highHint="Clear & bottom-line"
              />
              <ToneSlider
                id="slider-confidence"
                label="Confidence"
                value={sliders.confidence}
                onChange={(val) => handleSliderChange('confidence', val)}
                icon={Shield}
                lowHint="Deferential"
                highHint="Grounded & assured"
              />
            </div>
          </div>

          {/* 5. Primary Action Button */}
          <div className="analyze-footer">
            <button
              type="button"
              className={`analyze-cta ${isStale ? 'needs-recalibrate' : ''}`}
              onClick={() => runAnalysis()}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 size={17} className="spin-icon" />
                  <span>Simulating Recipient Reaction...</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>
                    {isStale
                      ? 'Recalibrate & Analyze Tone'
                      : 'Run Wind-Tunnel Analysis'}
                  </span>
                </>
              )}
            </button>
            <span className="shortcut-hint mono">Ctrl + Enter</span>
          </div>
        </section>

        {/* RIGHT COLUMN: Mirror Output */}
        <MirrorPanel
          analysis={analysis}
          originalDraft={draft}
          activePersona={effectivePersona}
          isAnalyzing={isAnalyzing}
          analysisSource={analysisSource}
          isStale={isStale}
          compareMode={compareMode}
          onToggleCompareMode={setCompareMode}
          selectedRewriteIndex={selectedRewriteIndex}
          onSelectRewriteIndex={setSelectedRewriteIndex}
        />
      </main>
    </div>
  );
}
