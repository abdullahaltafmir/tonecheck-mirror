# ToneCheck Mirror

A pre-send emotional wind-tunnel and subtext radar built with **React + Vite**, **lucide-react**, and **Google Gemini 2.5 Flash** (with a built-in deterministic local fallback engine).

## Features

- **Backfire Probability Score (0–100%)** with color-coded SVG severity gauge
- **Recipient Mirror Simulation** decoding hidden subtext, exact risky trigger phrase, and predicted reaction
- **3 One-Click Calibrated Rewrites** (*Diplomatic & Warm*, *Balanced & Clear*, *Short & Punchy*) with instant copy-to-clipboard
- **Before vs. After Comparison** highlighting the risky trigger phrase side-by-side against any calibrated rewrite
- **One-Click Disaster Draft Presets** & **5 Recipient Personas** (plus custom recipient input)
- **3 Interactive Tone Calibration Sliders** (*Warmth & Empathy*, *Directness*, *Confidence*)
- **Gemini 2.5 Flash + Bulletproof Local Fallback**

## Local Development

```bash
npm install
cp .env.example .env   # optional: add your VITE_GEMINI_API_KEY
npm run dev
```

## Deploying to Vercel

1. Push this directory to a Git repository or run `npx vercel`.
2. Framework preset: **Vite** (configured in `vercel.json`).
3. Optional environment variable in Vercel Project Settings:
   - `VITE_GEMINI_API_KEY` = your Google Gemini API key (if omitted, the app seamlessly uses the local wind-tunnel engine).
