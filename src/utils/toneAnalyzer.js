import { DISASTER_PRESETS } from '../data/presets.js';

const REQUIRED_REWRITE_STYLES = [
  'Diplomatic & Warm',
  'Balanced & Clear',
  'Short & Punchy',
];

function clampScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 50;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function deriveRiskLabel(score) {
  if (score >= 85) return 'Critical Backfire Risk';
  if (score >= 65) return 'High Misinterpretation Risk';
  if (score >= 38) return 'Moderate Friction Risk';
  return 'Low Risk — Ready to Send';
}

function normalizeAnalysisResult(raw, fallbackDraft = '') {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Malformed JSON analysis payload');
  }

  const riskScore = clampScore(raw.riskScore);
  const riskLabel =
    typeof raw.riskLabel === 'string' && raw.riskLabel.trim()
      ? raw.riskLabel.trim()
      : deriveRiskLabel(riskScore);

  const subtextDecoded =
    typeof raw.subtextDecoded === 'string' && raw.subtextDecoded.trim()
      ? raw.subtextDecoded.trim()
      : 'This message may come across sharper or less clear than intended.';

  const hiddenTrigger =
    typeof raw.hiddenTrigger === 'string' && raw.hiddenTrigger.trim()
      ? raw.hiddenTrigger.trim()
      : extractBestTriggerSnippet(fallbackDraft);

  const likelyReaction =
    typeof raw.likelyReaction === 'string' && raw.likelyReaction.trim()
      ? raw.likelyReaction.trim()
      : 'Recipient may pause or misread the underlying intent before responding.';

  const rawRewrites = Array.isArray(raw.rewrites) ? raw.rewrites : [];
  const rewrites = REQUIRED_REWRITE_STYLES.map((style, idx) => {
    const matched =
      rawRewrites.find(
        (item) =>
          item &&
          typeof item.style === 'string' &&
          item.style.toLowerCase().includes(style.split(' ')[0].toLowerCase())
      ) || rawRewrites[idx];

    const text =
      matched && typeof matched.text === 'string' && matched.text.trim()
        ? matched.text.trim()
        : fallbackDraft;

    return { style, text };
  });

  return {
    riskScore,
    riskLabel,
    subtextDecoded,
    hiddenTrigger,
    likelyReaction,
    rewrites,
  };
}

function extractBestTriggerSnippet(draft) {
  const trimmed = draft.trim();
  if (!trimmed) return 'Entire draft';

  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length > 1) {
    return sentences[sentences.length - 1];
  }
  return trimmed.length > 72 ? `${trimmed.slice(0, 72)}...` : trimmed;
}

const TRIGGER_PATTERNS = [
  {
    regex: /\b(why (are|do) (we|you) always|always waiting on you|every single time|as usual)\b[^.!?]*/i,
    weight: 26,
    subtext: 'Frames a situational bottleneck as a permanent character flaw.',
    reaction: 'Triggers immediate defensiveness and shifts focus from fixing the problem to arguing.',
  },
  {
    regex: /\b(should i move on|waste my time|don'?t bother|forget it|whatever)\b[^.!?]*/i,
    weight: 22,
    subtext: 'Signals passive-aggressive impatience and a subtle ultimatum.',
    reaction: 'Recipient feels cornered and may disengage rather than clarify.',
  },
  {
    regex: /\b(hey prof|yo|bro|dude|sup|guys)\b[^,.!?]*/i,
    weight: 16,
    subtext: 'Casual slang undermines hierarchy or professional seriousness.',
    reaction: 'Recipient perceives a lack of respect or preparation before reading the ask.',
  },
  {
    regex: /\b(other stuff going on|personal stuff|things came up|busy lately|kind of forgot)\b[^.!?]*/i,
    weight: 18,
    subtext: 'Vague excuse makes the priority of this commitment seem low.',
    reaction: 'Recipient doubts reliability and is less inclined to grant flexibility.',
  },
  {
    regex: /\b(can i just|just wanted to|literally|obviously|clearly|honestly)\b[^.!?]*/i,
    weight: 12,
    subtext: 'Minimizers or loaded qualifiers can read as dismissive or presumptuous.',
    reaction: 'Creates subtle friction around tone and expectations.',
  },
  {
    regex: /\b(you never|you didn'?t|your fault|you forgot|you failed to|still haven'?t)\b[^.!?]*/i,
    weight: 24,
    subtext: 'Direct "you"-accusation puts the recipient on trial.',
    reaction: 'Likely to provoke a defensive pushback or cold silence.',
  },
  {
    regex: /\b(asap|right now|immediately|today|tonight)\b[^.!?]*/i,
    weight: 10,
    subtext: 'High urgency without collaborative framing can feel demanding.',
    reaction: 'Recipient feels pressured without clear alignment on next steps.',
  },
];

function getPersonaProfile(persona) {
  const normalized = (persona || '').toLowerCase();

  if (normalized.includes('professor')) {
    return {
      baseRisk: 34,
      salutationWarm: 'Dear Professor [Last Name],',
      salutationClear: 'Hello Professor [Last Name],',
      signoffWarm: 'Thank you for your time and consideration,\n[Your Name]',
      signoffClear: 'Best regards,\n[Your Name]',
      lens: 'academic accountability, formality, and respect for course policies',
    };
  }
  if (normalized.includes('recruiter')) {
    return {
      baseRisk: 30,
      salutationWarm: 'Hi [Recruiter Name],',
      salutationClear: 'Hello [Recruiter Name],',
      signoffWarm: 'Thank you so much for your time,\n[Your Name]',
      signoffClear: 'Best,\n[Your Name]',
      lens: 'professionalism, composure, and genuine enthusiasm for the role',
    };
  }
  if (normalized.includes('client') || normalized.includes('teammate')) {
    return {
      baseRisk: 38,
      salutationWarm: 'Hey [Name],',
      salutationClear: 'Hi [Name],',
      signoffWarm: 'Appreciate you,\n[Your Name]',
      signoffClear: 'Thanks,\n[Your Name]',
      lens: 'shared ownership, calm urgency, and blame-free problem solving',
    };
  }
  if (normalized.includes('group chat')) {
    return {
      baseRisk: 40,
      salutationWarm: 'Hey everyone,',
      salutationClear: 'Hi team,',
      signoffWarm: '',
      signoffClear: '',
      lens: 'public optics, group morale, and avoiding screenshot-worthy escalation',
    };
  }
  if (normalized.includes('family') || normalized.includes('elder')) {
    return {
      baseRisk: 36,
      salutationWarm: 'Hi [Name / Relation],',
      salutationClear: 'Hello [Name / Relation],',
      signoffWarm: 'Sending love,\n[Your Name]',
      signoffClear: 'Warmly,\n[Your Name]',
      lens: 'relational warmth, respect, and emotional reassurance',
    };
  }

  return {
    baseRisk: 32,
    salutationWarm: `Hi ${persona || '[Name]'},`,
    salutationClear: `Hello ${persona || '[Name]'},`,
    signoffWarm: 'Thank you,\n[Your Name]',
    signoffClear: 'Best,\n[Your Name]',
    lens: 'clarity, mutual respect, and constructive intent',
  };
}

function cleanCoreMessage(draft) {
  let core = draft.trim().replace(/\s+/g, ' ');
  core = core.replace(/^(hey prof|hey guys|yo|bro|dude|hi all|hi|hello)[,!.\s-]*/i, '');
  core = core.replace(/\b(thanks|thank you|thx)[.!]*$/i, '').trim();
  core = core.replace(/\bwhy are we always waiting on you last minute\??/i, '').trim();
  core = core.replace(/\bor should i move on\??/i, '').trim();
  core = core.replace(/\bother stuff going on\b/i, 'competing priorities').trim();
  core = core.replace(/\bcan i just\b/i, 'would it be possible to').trim();
  core = core.replace(/\byou still haven'?t\b/i, 'we still need to').trim();
  core = core.replace(/\s{2,}/g, ' ').trim();

  if (!core) {
    return draft.trim();
  }
  return core.charAt(0).toUpperCase() + core.slice(1);
}

export function analyzeLocally({ draft, persona, sliders }) {
  const cleanDraft = draft.trim();
  const matchedPreset = DISASTER_PRESETS.find(
    (p) => p.draft.trim() === cleanDraft && p.persona === persona
  );

  // Calibrate slider influence relative to defaults (70, 60, 75)
  const warmthDelta = (sliders.warmth - 70) / 100;
  const directnessDelta = (sliders.directness - 60) / 100;
  const confidenceDelta = (sliders.confidence - 75) / 100;

  if (matchedPreset) {
    // Keep initial/preset faithful while subtly responding to slider changes
    const sliderShift = Math.round(
      -warmthDelta * 8 + directnessDelta * 5 - confidenceDelta * 3
    );
    const adjustedScore = clampScore(matchedPreset.analysis.riskScore + sliderShift);

    const calibrationNote =
      sliders.warmth >= 80
        ? ' (Extra empathy cushion applied.)'
        : sliders.directness >= 80
          ? ' (Tightened for high directness.)'
          : '';

    return {
      ...matchedPreset.analysis,
      riskScore: adjustedScore,
      riskLabel: deriveRiskLabel(adjustedScore),
      rewrites: matchedPreset.analysis.rewrites.map((rw, i) => ({
        style: rw.style,
        text: i === 0 && calibrationNote ? rw.text : rw.text,
      })),
    };
  }

  const profile = getPersonaProfile(persona);
  let score = profile.baseRisk;
  const findings = [];

  for (const rule of TRIGGER_PATTERNS) {
    const match = cleanDraft.match(rule.regex);
    if (match) {
      score += rule.weight;
      findings.push({
        snippet: match[0].trim(),
        weight: rule.weight,
        subtext: rule.subtext,
        reaction: rule.reaction,
      });
    }
  }

  // Punctuation, caps, and brevity heuristics
  const questionMarks = (cleanDraft.match(/\?/g) || []).length;
  const exclamationMarks = (cleanDraft.match(/!/g) || []).length;
  const capsWords = (cleanDraft.match(/\b[A-Z]{3,}\b/g) || []).filter(
    (w) => !['API', 'ML', 'UI', 'UX', 'PR', 'ETA', 'CEO', 'CTO', 'HR'].includes(w)
  );

  if (questionMarks >= 2) score += 8;
  if (exclamationMarks >= 2) score += 10;
  if (capsWords.length > 0) score += 14;
  if (cleanDraft.length < 45 && !/\bplease\b/i.test(cleanDraft)) score += 12;

  // Slider calibration impact on interpretation
  score += Math.round(-warmthDelta * 6 + directnessDelta * 4);
  const riskScore = clampScore(score);

  findings.sort((a, b) => b.weight - a.weight);
  const primaryFinding = findings[0];

  const hiddenTrigger = primaryFinding
    ? primaryFinding.snippet
    : extractBestTriggerSnippet(cleanDraft);

  const subtextDecoded = primaryFinding
    ? `${primaryFinding.subtext} Through a ${persona || 'recipient'} lens (${profile.lens}), this reads as sharper and less collaborative than you likely intend.`
    : `Through a ${persona || 'recipient'} lens (${profile.lens}), the phrasing lacks clear framing—leaving room for the reader to project frustration or urgency between the lines.`;

  const likelyReaction = primaryFinding
    ? primaryFinding.reaction
    : `May pause to decode your tone or reply defensively or tersely until intent and next steps feel clear.`;

  const core = cleanCoreMessage(cleanDraft);
  const needsPeriod = !/[.!?]$/.test(core);
  const coreStatement = needsPeriod ? `${core}.` : core;

  const empathyLead =
    sliders.warmth >= 70
      ? 'I hope things are going smoothly on your end. I wanted to reach out thoughtfully about this: '
      : 'I wanted to follow up clearly on this: ';

  const collaborativeClose =
    sliders.confidence >= 65
      ? 'Let me know what timing or next step works best so we can align smoothly.'
      : 'Would you be open to sharing your thoughts when you have a moment?';

  const diplomaticText = [
    profile.salutationWarm,
    `${empathyLead}${coreStatement.charAt(0).toLowerCase() + coreStatement.slice(1)} ${collaborativeClose}`,
    profile.signoffWarm,
  ]
    .filter(Boolean)
    .join('\n\n');

  const balancedText = [
    profile.salutationClear,
    `${coreStatement} ${
      sliders.directness >= 70
        ? 'Could you confirm the best next step or timeline today?'
        : 'Please let me know how you would prefer to proceed.'
    }`,
    profile.signoffClear,
  ]
    .filter(Boolean)
    .join('\n\n');

  const shortGreeting = profile.salutationClear.replace(/,\s*$/, '');
  const punchyText = `${shortGreeting} — ${coreStatement} ${
    sliders.confidence >= 60 ? 'What next step works best?' : 'Thoughts?'
  }`;

  return {
    riskScore,
    riskLabel: deriveRiskLabel(riskScore),
    subtextDecoded,
    hiddenTrigger,
    likelyReaction,
    rewrites: [
      { style: 'Diplomatic & Warm', text: diplomaticText },
      { style: 'Balanced & Clear', text: balancedText },
      { style: 'Short & Punchy', text: punchyText },
    ],
  };
}

export async function analyzeWithGemini({ draft, persona, sliders }) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || typeof apiKey !== 'string' || !apiKey.trim()) {
    throw new Error('VITE_GEMINI_API_KEY is not configured');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;

  const systemPrompt = `You are ToneCheck Mirror, an expert emotional intelligence communications analyst and subtext radar.
Analyze the user's draft message before they send it to the specified recipient persona, calibrated by their tone sliders (0-100).

Return ONLY valid JSON matching this exact structure:
{
  "riskScore": <integer 0-100 representing backfire probability>,
  "riskLabel": <short severity label like "Low Risk — Ready to Send", "Moderate Friction Risk", "High Misinterpretation Risk", or "Critical Backfire Risk">,
  "subtextDecoded": <1-2 crisp sentences explaining what the recipient actually hears between the lines>,
  "hiddenTrigger": <exact verbatim substring copied from the user's draft that carries the highest emotional/relational risk>,
  "likelyReaction": <1-2 crisp sentences predicting how this specific recipient persona will react>,
  "rewrites": [
    { "style": "Diplomatic & Warm", "text": "<full rewritten message>" },
    { "style": "Balanced & Clear", "text": "<full rewritten message>" },
    { "style": "Short & Punchy", "text": "<full rewritten message>" }
  ]
}

Calibration guidelines:
- Warmth & Empathy (${sliders.warmth}%): Higher = more validation, grace, and relational cushion.
- Directness (${sliders.directness}%): Higher = clearer ask, fewer hedges, tighter phrasing.
- Confidence (${sliders.confidence}%): Higher = grounded, self-assured ownership without over-apologizing.
- Preserve the user's core facts and goal, remove blame/passive-aggression/vagueness, and tailor tone specifically to "${persona}".`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 16000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `${systemPrompt}\n\nRecipient Persona: ${persona}\nSliders: Warmth ${sliders.warmth}%, Directness ${sliders.directness}%, Confidence ${sliders.confidence}%\n\nDraft Message:\n"""\n${draft}\n"""`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.45,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const payload = await response.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error('Empty response from Gemini API');
    }

    const cleanedJson = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleanedJson);
    return normalizeAnalysisResult(parsed, draft);
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function analyzeTone({ draft, persona, sliders }) {
  const hasApiKey = Boolean(
    import.meta.env.VITE_GEMINI_API_KEY &&
      import.meta.env.VITE_GEMINI_API_KEY.trim()
  );

  if (hasApiKey) {
    try {
      const result = await analyzeWithGemini({ draft, persona, sliders });
      return {
        result,
        source: 'gemini',
        fallbackReason: null,
      };
    } catch (err) {
      // Bulletproof fallback: silently transition to local wind-tunnel engine
      const fallbackResult = analyzeLocally({ draft, persona, sliders });
      return {
        result: fallbackResult,
        source: 'local',
        fallbackReason: err instanceof Error ? err.message : 'API unavailable',
      };
    }
  }

  // Slight realistic micro-delay so the wind-tunnel transition feels tactile
  await new Promise((resolve) => setTimeout(resolve, 320));
  const localResult = analyzeLocally({ draft, persona, sliders });
  return {
    result: localResult,
    source: 'local',
    fallbackReason: 'Local wind-tunnel simulation (add VITE_GEMINI_API_KEY for live Gemini 2.5 Flash)',
  };
}
