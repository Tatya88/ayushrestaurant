---
name: ui-ux-taste
description: >-
  Enforces modern, high-craft UI/UX design, visual taste (Taste skill), anti-generic web templates, impeccable layout and typography (Impeccable & UI UX Pro Max), magazine-quality diagrams (Archify, Diagram Design), and executive presentation structure (PPT Master). Use for all frontend, landing page, styling, dashboard, and visual artifact work.
---

# UI/UX, Visual Craft & Aesthetic Taste Standards

This skill operationalizes:
- **UI UX Pro Max (nextlevelbuilder/ui-ux-pro-max-skill)**: Human-centered UX heuristics, micro-interactions, responsive accessibility.
- **Taste (Leonxlnx/taste-skill)**: Eradication of generic AI templates; intentional aesthetics and distinct brand identity.
- **Impeccable (pbakaus/impeccable)**: Micro-craft, optical alignment, spacing rhythm, and high-end typography.
- **Archify (tt-a1i/archify)**: Turning complex system ideas into clean, publication-ready architecture diagrams.
- **Diagram Design (cathrynlavery/diagram-design)**: Clean, magazine-style visual workflows.
- **PPT Master (hugohe3/ppt-master)**: Executive presentation structures, slide hierarchy, and visual storytelling.

---

## 1. Eradicating Generic "AI Template" Slop (Taste Principle)
Avoid the generic AI web tropes:
- **No repetitive purple-indigo gradient hero headers** on generic centered white cards.
- **No oversized floating floating cards with 24px drop-shadows** and floating generic icons (sparkles, rocket ships).
- **No meaningless buzzword stats blocks** ("10x faster, 99.9% uptime, 1M users") without concrete product truth.

Instead, build with **distinct visual personality**:
1. **Curated Color Palettes**:
   - Limit to 1 primary accent color + nuanced neutrals (zinc/slate/neutral 50 to 950).
   - Use high-contrast dark modes with subtle borders (`border-white/10`, `bg-neutral-900/50`) and optical glow accents.
   - For technical/developer tools: prefer industrial, terminal, mono-accented themes (amber/orange/emerald accents on deep carbon).
2. **Typography Hierarchy**:
   - Distinctive pairings: modern geometric sans (Geist, Inter, Plus Jakarta Sans) paired with crisp monospaces (Geist Mono, JetBrains Mono) for metrics/code.
   - Optical letter-spacing: tighten large headings (`tracking-tight` or `-0.02em`), relax small uppercase labels (`tracking-widest`, `text-xs uppercase`).

---

## 2. Micro-Craft & Impeccable Polish (Impeccable & UI UX Pro Max)
1. **Spatial Rhythm & Alignment**:
   - Strict 4px/8px grid system. Consistent padding (`p-4`, `p-6`, `p-8`).
   - Match corner radii: inner elements must have smaller radius than outer containers (`container rounded-2xl` -> `item rounded-xl`).
2. **Interactive States**:
   - Every interactive element must have distinct, polished states: default, hover, active, focus-visible, and disabled.
   - Smooth, subtle transitions (`transition-all duration-200 ease-out`). Avoid jarring layout shifts.
   - Accessible keyboard focus rings (`focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none`).
3. **Empty, Loading & Error States**:
   - Never show a blank screen or a frozen button.
   - Provide skeleton loaders matching the layout, inline spinner states on buttons, and human-friendly retry actions on errors.

---

## 3. Publication-Quality Diagrams & Architecture (Archify & Diagram Design)
1. **Mermaid & ASCII Diagramming**:
   - Use clear directionality: `flowchart LR` for pipelines, `flowchart TD` for hierarchical systems.
   - Distinct visual grouping with subgraphs (Client Tier, API Gateway, Microservices, Data & Cache).
   - Label connections with protocol and data payload: `A -->|HTTPS / JSON| B`.
2. **Executive Presentations & Decks (PPT Master)**:
   - 1 key takeaway per slide / section.
   - High data-ink ratio: lead with the core metric or insight in bold, followed by 2-3 supporting bullet points.
