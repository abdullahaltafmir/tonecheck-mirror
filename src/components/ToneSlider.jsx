import React from 'react';

export default function ToneSlider({
  id,
  label,
  value,
  onChange,
  icon: Icon,
  lowHint,
  highHint,
}) {
  return (
    <div className="slider-item">
      <div className="slider-header">
        <label htmlFor={id} className="slider-label">
          {Icon && <Icon size={14} className="slider-icon" />}
          <span>{label}</span>
        </label>
        <span className="slider-readout mono">{value}%</span>
      </div>

      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="botanical-slider"
        style={{ '--fill-percent': `${value}%` }}
        aria-label={`${label} ${value} percent`}
      />

      <div className="slider-hints">
        <span>{lowHint}</span>
        <span>{highHint}</span>
      </div>
    </div>
  );
}
