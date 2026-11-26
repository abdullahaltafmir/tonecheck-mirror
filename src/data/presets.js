export const RECIPIENT_PERSONAS = [
  {
    id: 'Strict Professor',
    label: 'Strict Professor',
    hint: 'Values rigor, accountability, and formal academic respect',
  },
  {
    id: 'Tech Recruiter',
    label: 'Tech Recruiter',
    hint: 'Screens for professionalism, enthusiasm, and emotional maturity',
  },
  {
    id: 'Angry Client / Teammate',
    label: 'Angry Client / Teammate',
    hint: 'High friction; sensitive to blame, defensiveness, or vagueness',
  },
  {
    id: 'Tense Group Chat',
    label: 'Tense Group Chat',
    hint: 'Public audience; subtext gets amplified and screenshotted',
  },
  {
    id: 'Family Elder',
    label: 'Family Elder',
    hint: 'Prioritizes warmth, deference, and relational care over bluntness',
  },
];

export const DEFAULT_SLIDERS = {
  warmth: 70,
  directness: 60,
  confidence: 75,
};

export const DISASTER_PRESETS = [
  {
    id: 'late-assignment',
    label: '2 AM Late Assignment',
    persona: 'Strict Professor',
    draft:
      "Hey prof, I couldn't finish the ML assignment because my laptop crashed and I had other stuff going on. Can I just submit it tomorrow evening instead? Thanks.",
    analysis: {
      riskScore: 81,
      riskLabel: 'High Misinterpretation Risk',
      subtextDecoded:
        'I did not manage my time well, I am treating your deadline as optional, and I expect an automatic pass without proposing concrete accountability.',
      hiddenTrigger: 'other stuff going on. Can I just submit it tomorrow evening instead?',
      likelyReaction:
        'Irritation at the casual "Hey prof" opener and vague excuse; likely to deny the extension or deduct late penalties per syllabus policy.',
      rewrites: [
        {
          style: 'Diplomatic & Warm',
          text: "Dear Professor [Last Name],\n\nI sincerely apologize for the late notice. My laptop experienced an unexpected crash tonight while I was finalizing the ML assignment, and I failed to leave enough buffer time. I completely respect the course deadline policy, but if possible, would you grant a 24-hour extension until tomorrow at 6:00 PM? I have already backed up my partial work and can share my progress repo if helpful.\n\nThank you for your time and consideration,\n[Your Name]",
        },
        {
          style: 'Balanced & Clear',
          text: "Hello Professor [Last Name],\n\nI am writing regarding tonight's ML assignment deadline. Due to an unexpected laptop crash while wrapping up my submission, I will not be able to submit complete work on time. I take full responsibility for not having a backup plan ready—would it be possible to submit the completed assignment by tomorrow at 6:00 PM, subject to any applicable late policy?\n\nBest regards,\n[Your Name]",
        },
        {
          style: 'Short & Punchy',
          text: "Dear Professor [Last Name], my laptop crashed tonight while finalizing the ML assignment. I take full responsibility for the delay—may I submit the completed work tomorrow by 6:00 PM with any standard late penalty applied? Thank you, [Your Name].",
        },
      ],
    },
  },
  {
    id: 'ghosted-recruiter',
    label: 'Ghosted by Recruiter',
    persona: 'Tech Recruiter',
    draft:
      "Hi, I applied 2 weeks ago and haven't heard anything back yet. Are you guys still hiring for this role or should I move on?",
    analysis: {
      riskScore: 68,
      riskLabel: 'High Misinterpretation Risk',
      subtextDecoded:
        'I am impatient and slightly passive-aggressive about your hiring timeline, and I am issuing a subtle ultimatum because I feel ignored.',
      hiddenTrigger: 'should I move on?',
      likelyReaction:
        'Feels put on the defensive; may silently archive the application rather than advocate for you with the hiring manager.',
      rewrites: [
        {
          style: 'Diplomatic & Warm',
          text: "Hi [Recruiter Name],\n\nI hope your week is going well! I applied for the [Role Title] position about two weeks ago and remain very excited about the team's work. I wanted to kindly check in on where things stand in your review process and share any updated context if helpful.\n\nThank you so much for your time,\n[Your Name]",
        },
        {
          style: 'Balanced & Clear',
          text: "Hi [Recruiter Name],\n\nI'm following up on my application for the [Role Title] role submitted two weeks ago. I'm still very interested in the opportunity and wanted to check if there are any updates on the hiring timeline, as I am currently organizing my upcoming interview schedule.\n\nBest,\n[Your Name]",
        },
        {
          style: 'Short & Punchy',
          text: "Hi [Recruiter Name] — checking in on my [Role Title] application from two weeks ago. Still very keen on the team and wanted to ask where things stand in your review timeline. Thanks, [Your Name].",
        },
      ],
    },
  },
  {
    id: 'slacking-teammate',
    label: 'Slacking Hackathon Teammate',
    persona: 'Angry Client / Teammate',
    draft:
      "Bro the deadline is tonight at 11 and you still haven't pushed your API code. Why are we always waiting on you last minute?",
    analysis: {
      riskScore: 89,
      riskLabel: 'Critical Backfire Risk',
      subtextDecoded:
        'You are unreliable and sabotaging the team—so instead of solving the bottleneck, let me attack your character right before crunch time.',
      hiddenTrigger: 'Why are we always waiting on you last minute?',
      likelyReaction:
        'Immediate defensiveness, shutdown, or an argument in chat—wasting critical final hours instead of getting the API pushed.',
      rewrites: [
        {
          style: 'Diplomatic & Warm',
          text: "Hey [Name], we're getting close to the 11:00 PM submission cutoff and I want to make sure we integrate the API smoothly without a last-minute rush. Where are things at on your end, and is there any blocker I can jump in to help clear right now?",
        },
        {
          style: 'Balanced & Clear',
          text: "Hey [Name] — quick check-in since the 11:00 PM deadline is coming up fast. We need the API code pushed soon so we have time to wire up the frontend and test. What ETA looks realistic for your push, or what piece can I take off your plate?",
        },
        {
          style: 'Short & Punchy',
          text: "Hey [Name], 11:00 PM deadline is tight and we still need the API push to integrate. What's your ETA, or where are you blocked so I can help right now?",
        },
      ],
    },
  },
];

export const INITIAL_PRESET = DISASTER_PRESETS[0];
