import { describe, it, expect, vi } from 'vitest';
import {
  deriveRiskLabel,
  normalizeAnalysisResult,
  analyzeLocally,
  analyzeWithGemini,
  analyzeTone,
} from './toneAnalyzer';
import { DISASTER_PRESETS, DEFAULT_SLIDERS } from '../data/presets';

describe('deriveRiskLabel', () => {
  it('maps score boundaries to the expected severity labels', () => {
    expect(deriveRiskLabel(0)).toBe('Low Risk — Ready to Send');
    expect(deriveRiskLabel(37)).toBe('Low Risk — Ready to Send');
    expect(deriveRiskLabel(38)).toBe('Moderate Friction Risk');
    expect(deriveRiskLabel(64)).toBe('Moderate Friction Risk');
    expect(deriveRiskLabel(65)).toBe('High Misinterpretation Risk');
    expect(deriveRiskLabel(84)).toBe('High Misinterpretation Risk');
    expect(deriveRiskLabel(85)).toBe('Critical Backfire Risk');
    expect(deriveRiskLabel(100)).toBe('Critical Backfire Risk');
  });
});

describe('normalizeAnalysisResult', () => {
  it('clamps riskScore between 0 and 100 and guarantees all 3 rewrite styles', () => {
    const normalizedHigh = normalizeAnalysisResult(
      {
        riskScore: 145,
        rewrites: [{ style: 'Diplomatic & Warm', text: 'Warm version' }],
      },
      'Fallback draft text.'
    );

    expect(normalizedHigh.riskScore).toBe(100);
    expect(normalizedHigh.riskLabel).toBe('Critical Backfire Risk');
    expect(normalizedHigh.rewrites).toHaveLength(3);
    expect(normalizedHigh.rewrites.map((r) => r.style)).toEqual([
      'Diplomatic & Warm',
      'Balanced & Clear',
      'Short & Punchy',
    ]);
    expect(normalizedHigh.rewrites[0].text).toBe('Warm version');
    expect(normalizedHigh.rewrites[1].text).toBe('Fallback draft text.');

    const normalizedLow = normalizeAnalysisResult({ riskScore: -20 }, 'Hello.');
    expect(normalizedLow.riskScore).toBe(0);
    expect(normalizedLow.riskLabel).toBe('Low Risk — Ready to Send');
  });

  it('throws on non-object payloads', () => {
    expect(() => normalizeAnalysisResult(null, 'draft')).toThrow(
      'Malformed JSON analysis payload'
    );
  });
});

describe('analyzeLocally', () => {
  it('analyzes all 3 Disaster Draft presets with valid scores, triggers, and 3 rewrites', () => {
    for (const preset of DISASTER_PRESETS) {
      const result = analyzeLocally({
        draft: preset.draft,
        persona: preset.persona,
        sliders: DEFAULT_SLIDERS,
      });

      expect(result.riskScore).toBeGreaterThanOrEqual(0);
      expect(result.riskScore).toBeLessThanOrEqual(100);
      expect(result.subtextDecoded.length).toBeGreaterThan(10);
      expect(result.likelyReaction.length).toBeGreaterThan(10);
      expect(result.rewrites.map((r) => r.style)).toEqual([
        'Diplomatic & Warm',
        'Balanced & Clear',
        'Short & Punchy',
      ]);
      expect(preset.draft.toLowerCase()).toContain(
        result.hiddenTrigger.toLowerCase()
      );
    }
  });

  it('adjusts riskScore in response to tone slider calibration', () => {
    const preset = DISASTER_PRESETS[0];
    const softerSliders = { warmth: 100, directness: 20, confidence: 90 };
    const sharperSliders = { warmth: 10, directness: 100, confidence: 40 };

    const softerResult = analyzeLocally({
      draft: preset.draft,
      persona: preset.persona,
      sliders: softerSliders,
    });
    const sharperResult = analyzeLocally({
      draft: preset.draft,
      persona: preset.persona,
      sliders: sharperSliders,
    });

    expect(softerResult.riskScore).toBeLessThan(sharperResult.riskScore);
  });

  it('handles arbitrary custom drafts and custom personas accurately', () => {
    const customDraft =
      'Why are you always waiting until the last minute? Fix the build ASAP!!';
    const result = analyzeLocally({
      draft: customDraft,
      persona: 'VP of Engineering',
      sliders: { warmth: 80, directness: 75, confidence: 70 },
    });

    expect(result.riskScore).toBeGreaterThanOrEqual(65);
    expect(result.riskScore).toBeLessThanOrEqual(100);
    expect(result.subtextDecoded).toContain('VP of Engineering');
    expect(result.hiddenTrigger.toLowerCase()).toContain('why are you always');
    expect(result.rewrites).toHaveLength(3);
    expect(result.rewrites[0].text).toContain('Hi VP of Engineering,');
  });

  it('handles brief drafts cleanly without throwing', () => {
    const result = analyzeLocally({
      draft: '   Send the file.   ',
      persona: 'Tech Recruiter',
      sliders: DEFAULT_SLIDERS,
    });

    expect(result.riskScore).toBeGreaterThanOrEqual(0);
    expect(result.riskScore).toBeLessThanOrEqual(100);
    expect(result.hiddenTrigger).toBe('Send the file.');
    expect(result.rewrites).toHaveLength(3);
  });
});

describe('analyzeTone & analyzeWithGemini', () => {
  it('falls back to local engine when VITE_GEMINI_API_KEY is missing', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '');
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    const response = await analyzeTone({
      draft: 'Hey bro, did you finish the slides yet?',
      persona: 'Angry Client / Teammate',
      sliders: DEFAULT_SLIDERS,
    });

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(response.source).toBe('local');
    expect(response.result.rewrites).toHaveLength(3);
  });

  it('returns Gemini analysis when API responds with valid structured JSON', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', 'test-api-key');

    const mockPayload = {
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify({
                  riskScore: 42,
                  riskLabel: 'Moderate Friction Risk',
                  subtextDecoded: 'Sounds rushed without context.',
                  hiddenTrigger: 'need this today',
                  likelyReaction: 'May ask for clarification.',
                  rewrites: [
                    { style: 'Diplomatic & Warm', text: 'Warm rewrite' },
                    { style: 'Balanced & Clear', text: 'Balanced rewrite' },
                    { style: 'Short & Punchy', text: 'Punchy rewrite' },
                  ],
                }),
              },
            ],
          },
        },
      ],
    };

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => mockPayload,
    });

    const response = await analyzeTone({
      draft: 'I need this today please.',
      persona: 'Tech Recruiter',
      sliders: DEFAULT_SLIDERS,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, fetchOptions] = fetchMock.mock.calls[0];
    const parsedBody = JSON.parse(fetchOptions.body);
    expect(parsedBody.generationConfig.responseMimeType).toBe('application/json');

    expect(response.source).toBe('gemini');
    expect(response.fallbackReason).toBeNull();
    expect(response.result.riskScore).toBe(42);
    expect(response.result.rewrites[1].text).toBe('Balanced rewrite');
  });

  it('gracefully falls back to local engine on HTTP error or malformed JSON', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', 'secret-key-123');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 503,
    });

    const httpFallback = await analyzeTone({
      draft: 'Are you guys still hiring or should I move on?',
      persona: 'Tech Recruiter',
      sliders: DEFAULT_SLIDERS,
    });

    expect(httpFallback.source).toBe('local');
    expect(httpFallback.fallbackReason).toBe('Gemini API HTTP 503');
    expect(httpFallback.fallbackReason).not.toContain('secret-key-123');
    expect(httpFallback.result.rewrites).toHaveLength(3);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: '{not-valid-json' }] } }],
      }),
    });

    const jsonFallback = await analyzeTone({
      draft: 'Are you guys still hiring or should I move on?',
      persona: 'Tech Recruiter',
      sliders: DEFAULT_SLIDERS,
    });

    expect(jsonFallback.source).toBe('local');
    expect(jsonFallback.result.riskScore).toBeGreaterThanOrEqual(0);
  });

  it('throws directly from analyzeWithGemini when API key is missing', async () => {
    vi.stubEnv('VITE_GEMINI_API_KEY', '   ');
    await expect(
      analyzeWithGemini({
        draft: 'Hello',
        persona: 'Strict Professor',
        sliders: DEFAULT_SLIDERS,
      })
    ).rejects.toThrow('VITE_GEMINI_API_KEY is not configured');
  });
});
