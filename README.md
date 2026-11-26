# ToneCheck Mirror

**Pre-send emotional wind-tunnel & subtext radar** built with **React + Vite**, **lucide-react**, and **Google Gemini 2.5 Flash** (backed by a deterministic local heuristic fallback engine).

---

## 1. Problem Statement & Solution Overview

### The Real-World Problem
High-stakes digital messages—late assignment emails sent at 2 AM, overdue recruiter follow-ups, tense teammate pings before a deadline, or sensitive group-chat replies—regularly misfire. Under stress or urgency, senders write what they *mean* literally, unaware of the defensive, passive-aggressive, or dismissive **subtext** a specific recipient will read between the lines. Once sent, misread tone damages trust, delays outcomes, or triggers avoidable conflict.

### Who It Helps
- **Students & Candidates** writing sensitive emails to strict professors, advisors, or tech recruiters.
- **Engineers, Founders & Freelancers** navigating deadline pressure, client friction, or blocked teammates without escalating conflict.
- **Anyone** pausing before hitting send on a message that feels slightly too blunt, anxious, or ambiguous.

### How ToneCheck Mirror Solves It
ToneCheck Mirror stress-tests any draft *before* it leaves your outbox:
1. **Backfire Probability Score (`0–100%`)** — Quantifies misinterpretation risk with a color-coded severity gauge calibrated to both message phrasing and recipient relationship.
2. **Recipient Mirror Simulation** — Decodes *what the recipient actually hears*, pinpoints the exact **Risky Trigger Phrase** in your draft, and forecasts their **Predicted Reaction**.
3. **3 One-Click Calibrated Rewrites** — Generates *Diplomatic & Warm*, *Balanced & Clear*, and *Short & Punchy* alternatives shaped by interactive **Warmth & Empathy**, **Directness**, and **Confidence** sliders, with a side-by-side **Before vs. After** diff view highlighting the risky phrase removed.

---

## 2. Key Features & Architecture

### User Workflow
1. **Pick a Disaster Draft Preset or Paste Your Own:** Start instantly with 3 realistic presets (*2 AM Late Assignment*, *Ghosted by Recruiter*, *Slacking Hackathon Teammate*) or enter any custom draft.
2. **Select a Recipient Persona:** Choose from `Strict Professor`, `Tech Recruiter`, `Angry Client / Teammate`, `Tense Group Chat`, `Family Elder`, or type any **Custom** recipient (e.g., `VP of Engineering`, `Landlord`).
3. **Calibrate Tone Sliders (`0–100%`):** Tune `Warmth & Empathy` (default `70%`), `Directness` (default `60%`), and `Confidence` (default `75%`).
4. **Inspect the Mirror & Copy a Rewrite:** Review the decoded subtext, compare **Before vs. After** with trigger highlighting, and copy your preferred rewrite in one click.

### Project Architecture
```text
├── index.html                  # App shell, Google Fonts (Inter + JetBrains Mono), favicon
├── package.json                # Scripts (dev, build, preview, test) and dependencies
├── vite.config.js              # Vite + Vitest (jsdom) configuration
├── vercel.json                 # Vercel SPA build & rewrite configuration
├── .env.example                # Optional VITE_GEMINI_API_KEY template
└── src/
    ├── App.jsx                 # Split dashboard state, presets, persona selector, sliders, CTA
    ├── index.css               # Dark botanical glassmorphism design system & responsive layout
    ├── main.jsx                # React root mount
    ├── data/
    │   └── presets.js          # Recipient personas, default sliders, and 3 pre-analyzed presets
    ├── utils/
    │   └── toneAnalyzer.js     # Gemini 2.5 Flash REST client + deterministic local fallback engine
    ├── components/
    │   ├── RiskGauge.jsx       # Animated SVG radial backfire gauge & severity classification
    │   ├── ToneSlider.jsx      # Accessible range slider with JetBrains Mono live readout
    │   └── MirrorPanel.jsx     # Mirror simulation, 3 rewrite cards, clipboard copy & Before/After
    └── test/
        └── setup.js            # Vitest + @testing-library/jest-dom setup
```

### AI Integration & Bulletproof Fallback
- **Live AI Mode:** When `VITE_GEMINI_API_KEY` is provided, [`analyzeWithGemini`](src/utils/toneAnalyzer.js) calls the `gemini-2.5-flash` `generateContent` endpoint with `responseMimeType: "application/json"` and normalizes the structured JSON payload.
- **Deterministic Local Fallback:** If `VITE_GEMINI_API_KEY` is unset, or if a network error, timeout (`16s`), HTTP error, or malformed JSON response occurs, [`analyzeTone`](src/utils/toneAnalyzer.js) transparently falls back to [`analyzeLocally`](src/utils/toneAnalyzer.js). The local engine scans for passive-aggressive, accusatory, casual, or vague trigger phrases, adjusts for persona sensitivity and slider calibration, and produces 3 tailored rewrites with zero user-facing crashes.

---

## 3. Setup, Testing & Deployment Instructions

### Prerequisites
- **Node.js** `>= 18` and **npm**

### Local Development
```bash
npm install
cp .env.example .env   # Optional: add VITE_GEMINI_API_KEY for live Gemini 2.5 Flash
npm run dev
```

### Running Automated Tests
```bash
npm test
```
Runs the Vitest suite (`vitest run`) covering core tone analysis heuristics, slider calibration, Gemini JSON normalization & error fallback, and React UI interactions.

### Production Build
```bash
npm run build
npm run preview
```

### Deploying to Vercel
1. Connect this repository in Vercel (or run `npx vercel`).
2. Vercel auto-detects **Vite** via `vercel.json` (`buildCommand: "npm run build"`, `outputDirectory: "dist"`).
3. *(Optional)* Add `VITE_GEMINI_API_KEY` under **Project Settings → Environment Variables**. Do not commit `.env` files with real keys; `.gitignore` excludes all `.env*` secret files by default.
