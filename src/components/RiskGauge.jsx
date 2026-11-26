import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

export function getRiskTheme(score) {
  if (score >= 65) {
    return {
      color: '#fb7185',
      glow: 'rgba(251, 113, 133, 0.28)',
      badgeBg: 'rgba(251, 113, 133, 0.12)',
      badgeBorder: 'rgba(251, 113, 133, 0.32)',
      textClass: 'text-rose',
      Icon: ShieldAlert,
    };
  }
  if (score >= 38) {
    return {
      color: '#fbbf24',
      glow: 'rgba(251, 191, 36, 0.25)',
      badgeBg: 'rgba(251, 191, 36, 0.12)',
      badgeBorder: 'rgba(251, 191, 36, 0.32)',
      textClass: 'text-amber',
      Icon: AlertTriangle,
    };
  }
  return {
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.28)',
    badgeBg: 'rgba(52, 211, 153, 0.12)',
    badgeBorder: 'rgba(52, 211, 153, 0.32)',
    textClass: 'text-emerald',
    Icon: ShieldCheck,
  };
}

export default function RiskGauge({ score, label }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const theme = getRiskTheme(safeScore);
  const { Icon } = theme;

  const size = 112;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;

  return (
    <div className="risk-gauge-row">
      <div className="risk-ring-wrap" aria-label={`Backfire probability ${safeScore} percent`}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="risk-ring-svg">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(134, 239, 172, 0.1)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={theme.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{
              transition: 'stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.35s ease',
              filter: `drop-shadow(0 0 8px ${theme.glow})`,
            }}
          />
        </svg>
        <div className="risk-ring-center">
          <span className="risk-score-number mono" style={{ color: theme.color }}>
            {safeScore}%
          </span>
          <span className="risk-score-caption">BACKFIRE</span>
        </div>
      </div>

      <div className="risk-meta">
        <div
          className="risk-severity-pill"
          style={{
            backgroundColor: theme.badgeBg,
            borderColor: theme.badgeBorder,
            color: theme.color,
          }}
        >
          <Icon size={14} strokeWidth={2.2} />
          <span>{label}</span>
        </div>

        <p className="risk-explanation">
          {safeScore >= 65
            ? 'High chance your recipient reads defensiveness, disrespect, or friction into this wording.'
            : safeScore >= 38
              ? 'Moderate subtext friction. Small phrasing tweaks will meaningfully raise goodwill.'
              : 'Balanced, clear framing. Low risk of misinterpretation with this recipient.'}
        </p>

        <div className="risk-meter-track" aria-hidden="true">
          <div
            className="risk-meter-fill"
            style={{
              width: `${safeScore}%`,
              background: `linear-gradient(90deg, #34d399 0%, #fbbf24 55%, ${theme.color} 100%)`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
