import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { DISASTER_PRESETS } from './data/presets';

describe('ToneCheck Mirror UI', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '');
  });

  it('renders pre-loaded initial analysis state on first load', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /ToneCheck Mirror/i })
    ).toBeInTheDocument();

    const textarea = screen.getByLabelText(/Raw Draft Message/i);
    expect(textarea).toHaveValue(DISASTER_PRESETS[0].draft);

    expect(
      screen.getByRole('button', { name: 'Strict Professor' })
    ).toHaveAttribute('aria-pressed', 'true');

    // Default slider readouts
    expect(screen.getByLabelText(/Warmth & Empathy 70 percent/i)).toHaveValue('70');
    expect(screen.getByLabelText(/Directness 60 percent/i)).toHaveValue('60');
    expect(screen.getByLabelText(/Confidence 75 percent/i)).toHaveValue('75');

    // Pre-loaded Mirror output
    expect(screen.getByText('81%')).toBeInTheDocument();
    expect(screen.getByText('High Misinterpretation Risk')).toBeInTheDocument();
    expect(screen.getByText('Diplomatic & Warm')).toBeInTheDocument();
    expect(screen.getByText('Balanced & Clear')).toBeInTheDocument();
    expect(screen.getByText('Short & Punchy')).toBeInTheDocument();
  });

  it('switches Disaster Draft presets and updates persona, draft, and Mirror score', async () => {
    const user = userEvent.setup();
    render(<App />);

    const recruiterPreset = screen.getByRole('button', {
      name: /Ghosted by Recruiter/i,
    });
    await user.click(recruiterPreset);

    expect(screen.getByLabelText(/Raw Draft Message/i)).toHaveValue(
      DISASTER_PRESETS[1].draft
    );
    expect(
      screen.getByRole('button', { name: 'Tech Recruiter' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('68%')).toBeInTheDocument();
    const mirrorRegion = screen.getByLabelText(
      /ToneCheck Mirror Analysis Output/i
    );
    expect(within(mirrorRegion).getByText(/should I move on\?/i)).toBeInTheDocument();
  });

  it('supports switching personas and entering a custom recipient persona', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Family Elder' }));
    expect(
      screen.getByRole('button', { name: 'Family Elder' })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Outdated')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Custom/i }));
    const customInput = screen.getByLabelText(/Custom recipient persona/i);
    await user.type(customInput, 'VP of Engineering');

    expect(screen.getByText('VP of Engineering')).toBeInTheDocument();
  });

  it('validates empty/whitespace drafts when cleared and clears error on input', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Clear draft message/i }));
    const textarea = screen.getByLabelText(/Raw Draft Message/i);
    expect(textarea).toHaveValue('');

    await user.click(
      screen.getByRole('button', { name: /Recalibrate & Analyze Tone/i })
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/Paste or type a draft message first/i);
    expect(textarea).toHaveAttribute('aria-invalid', 'true');

    await user.type(textarea, 'Quick update on the sprint.');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('recalibrates analysis when user edits draft, adjusts sliders, and triggers run', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Clear draft message/i }));
    const textarea = screen.getByLabelText(/Raw Draft Message/i);
    await user.type(
      textarea,
      'You never reply on time and we need the report ASAP!'
    );

    const warmthSlider = screen.getByLabelText(/Warmth & Empathy/i);
    fireEvent.change(warmthSlider, { target: { value: '90' } });
    expect(screen.getByText('90%')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /Recalibrate & Analyze Tone/i })
    );

    const mirrorRegion = screen.getByLabelText(
      /ToneCheck Mirror Analysis Output/i
    );
    expect(
      await within(mirrorRegion).findByText(/You never reply on time/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: /Run Wind-Tunnel Analysis/i })
      ).toBeEnabled();
    });
    expect(screen.queryByText('Outdated')).not.toBeInTheDocument();
  });

  it('copies a rewrite to clipboard and toggles Before vs. After comparison view', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    render(<App />);

    const copyButton = screen.getByRole('button', {
      name: /Copy Diplomatic & Warm rewrite/i,
    });
    await user.click(copyButton);

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(writeTextMock.mock.calls[0][0]).toContain('Dear Professor [Last Name]');
    expect(copyButton).toHaveTextContent('Copied!');

    // Switch to Before vs. After comparison view
    const compareTab = screen.getByRole('tab', { name: /Before vs\. After/i });
    await user.click(compareTab);

    expect(screen.getByText(/BEFORE · RAW DRAFT/i)).toBeInTheDocument();
    expect(screen.getByText(/AFTER · BALANCED & CLEAR/i)).toBeInTheDocument();

    const highlightMark = screen.getByTitle('Detected risky trigger phrase');
    expect(highlightMark.tagName).toBe('MARK');
    expect(highlightMark).toHaveTextContent(
      'other stuff going on. Can I just submit it tomorrow evening instead?'
    );

    // Switch comparison style tab to Short & Punchy
    const punchyTab = screen.getByRole('tab', { name: 'Short & Punchy' });
    await user.click(punchyTab);
    expect(screen.getByText(/AFTER · SHORT & PUNCHY/i)).toBeInTheDocument();
  });
});
