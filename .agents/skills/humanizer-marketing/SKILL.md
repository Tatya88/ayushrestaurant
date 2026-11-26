---
name: humanizer-marketing
description: >-
  Enforces humanized writing, de-AI-ification of prose (Humanizer), high-conversion marketing and developer storytelling (Marketing Skills), Anthropic prompt engineering standards (Skills by Anthropic), and motion/video conceptualization (OpenMontage, HyperFrames). Use for documentation, pitch decks, landing page copy, marketing content, and scriptwriting.
---

# Humanizer, Conversion Copywriting & Content Standards

This skill operationalizes:
- **Humanizer (blader/humanizer)**: Removing robotic AI vocabulary, formulaic rhythms, and synthetic cadence.
- **Marketing Skills (coreyhaines31/marketingskills)**: High-converting value propositions, punchy developer copy, SEO positioning.
- **Skills by Anthropic (anthropics/skills)**: Rigorous prompt engineering, clear persona definition, and structured outputs.
- **OpenMontage (calesthio/OpenMontage) & HyperFrames (heygen-com/hyperframes)**: Programmatic video framing, motion pacing, and visual storytelling.

---

## 1. De-AI-ification & Natural Human Voice (Humanizer)
LLM-generated text suffers from repetitive cliches and synthetic structures. Enforce these strict bans:

1. **Banned Words & Cliches**:
   - ❌ "Delve", "tapestry", "testament to", "beacon", "in the ever-evolving landscape", "unleash", "elevate", "foster", "pivotal", "bustling", "moreover", "furthermore", "it's important to remember".
   - Replace with plain, active, human language.
2. **Varied Sentence Cadence**:
   - Avoid monotonous medium-length sentences. Mix short, punchy statements with descriptive explanations.
   - Use direct subject-verb constructions ("We built an indexing engine" instead of "An indexing engine was architected to facilitate").
3. **Show, Don't Preach**:
   - Replace abstract praise ("groundbreaking solution with unrivaled efficiency") with concrete facts ("processes 50,000 events/sec with under 12ms p99 latency").

---

## 2. High-Impact Developer & Product Copy (Marketing Skills)
1. **The Hero Formula**:
   - **Headline**: What it is + the single biggest transformation it delivers (under 8 words).
   - **Subheadline**: How it works + for whom + the core differentiator (1-2 sentences).
   - **CTA**: Direct, unambiguous action ("Get Started Free", "Audit Your Codebase", "Launch Terminal").
2. **Feature-to-Benefit Translation**:
   - Don't just list specs ("Built with Supabase RLS and Next.js 15 Server Components").
   - Pair every spec with the user outcome ("Zero database leaks: Row-Level Security guarantees users only see their own decrypted credentials").

---

## 3. Video Framing & Motion Direction (OpenMontage & HyperFrames)
When directing video demos or animation transitions:
1. **Pacing**: First 3 seconds must show the core hook or result before explaining the setup.
2. **Visual Economy**: Focus zoom on active UI state changes; cut out idle loading periods.
3. **Audio-Visual Sync**: Coordinate key sound effects or voiceover beats with button clicks and state transitions.
