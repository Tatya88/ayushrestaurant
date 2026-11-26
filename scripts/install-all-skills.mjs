import fs from 'fs';
import path from 'path';

const skills = [
  // 1. Code like a senior dev
  {
    dir: 'superpowers',
    name: 'superpowers',
    description: 'Enforces plan & test first discipline, rigorous pre-implementation analysis, and test-driven execution before changing code.',
    content: `# Superpowers: Plan & Test First

Origin: https://github.com/obra/superpowers

## Core Directives
1. **Never Edit Blind**: Before writing code, locate existing entry points, tests, and reproduction steps.
2. **Reproduction Before Fix**: For bugs, write a failing test or isolated verification check first.
3. **Acceptance Criteria First**: For new features, establish clear acceptance criteria before coding.
4. **Verification Step**: Always run tests or clean build (\`npm run build\`). A task is only done when verified.
`
  },
  {
    dir: 'matt-pocock',
    name: 'matt-pocock',
    description: "Matt Pocock's senior TypeScript craftsmanship: strict types, zero any, type narrowing, and discriminated unions.",
    content: `# Matt Pocock TypeScript Standards

Origin: https://github.com/mattpocock/skills

## Core Directives
1. **Ban \`any\`**: Use \`unknown\` with type narrowing (\`typeof\`, \`instanceof\`, Zod).
2. **Rely on Inference**: Do not add redundant type annotations to simple literals.
3. **Discriminated Unions**: Return \`{ success: true; data: T } | { success: false; error: string }\`.
4. **Object Parameters**: Functions with 3+ arguments must accept an options object.
`
  },
  {
    dir: 'ecc',
    name: 'ecc',
    description: 'Everything Claude Code (ECC) full-stack engineering standards: modular architecture, clean separation of concerns, and resilient APIs.',
    content: `# ECC: Everything Claude Code

Origin: https://github.com/affaan-m/ECC

## Core Directives
1. **Modular Architecture**: Keep client UI, business services, and database layers cleanly decoupled.
2. **Resilient APIs**: Handle network timeouts, graceful offline fallbacks, and user-friendly error recovery.
3. **Full-Stack Synergy**: Ensure database models, API DTOs, and frontend state interfaces stay strictly synchronized.
`
  },
  {
    dir: 'karpathy-anti-slop',
    name: 'karpathy-anti-slop',
    description: "Andrej Karpathy anti-slop coding directives: no hallucinated dependencies, no stubs/TODOs, no silent error swallowing.",
    content: `# Karpathy Anti-Slop Directives

Origin: https://github.com/multica-ai/andrej-karpathy-skills

## Core Directives
1. **No Hallucinated Packages**: Never add external packages when existing dependencies or standard APIs suffice.
2. **No Stubs or TODOs**: Never write \`// TODO: implement later\` or mock placeholders. Write complete, working implementations.
3. **No Silent Error Swallowing**: Never leave empty \`catch\` blocks. Always log, rethrow, or display actionable feedback.
4. **Preserve Working Code**: Never rewrite adjacent working logic unnecessarily.
`
  },
  {
    dir: 'ponytail',
    name: 'ponytail',
    description: 'Ponytail minimal diff principle: write way less code, surgical localized edits, and delete dead code.',
    content: `# Ponytail: Minimal Diff Principle

Origin: https://github.com/DietrichGebert/ponytail

## Core Directives
1. **The Best Code is No Code**: Solve problems with the minimum number of changes.
2. **Surgical Diffs**: Make targeted edits instead of overwriting large files.
3. **Dead Code Elimination**: Clean up unused variables, dead imports, and obsolete comments.
`
  },
  {
    dir: 'agent-skills',
    name: 'agent-skills',
    description: 'Addy Osmani shipping discipline: production readiness, edge case handling, zero console errors, and security boundaries.',
    content: `# Agent Skills: Shipping Discipline

Origin: https://github.com/addyosmani/agent-skills

## Core Directives
1. **Production Rigor**: Zero console errors or warnings left in shipping builds.
2. **Security Boundaries**: Never leak private keys, credentials, or bypass Row-Level Security (RLS).
3. **Performance Awareness**: Optimize bundle sizes and avoid monolithic imports.
`
  },

  // 2. Research and understanding
  {
    dir: 'graphify',
    name: 'graphify',
    description: 'Code cartography: converts complex codebases into structured dependency graphs and visual component maps.',
    content: `# Graphify: Code Cartography

Origin: https://github.com/Graphify-Labs/graphify

## Core Directives
1. **Locate Entry Points**: Identify routes, middlewares, and server bootstrap before changing code.
2. **Dependency Mapping**: Map relationships between services, store models, and UI components.
3. **Impact Analysis**: Trace how database or state mutations ripple through dependent views.
`
  },
  {
    dir: 'agent-reach',
    name: 'agent-reach',
    description: 'External context ingestion: research docs, API contracts, ecosystem trends, and developer best practices.',
    content: `# Agent Reach: External Context Ingestion

Origin: https://github.com/Panniantong/Agent-Reach

## Core Directives
1. **Verify Against Official Specs**: Check authoritative documentation and API schemas before implementing.
2. **Ecosystem Trends**: Reference modern community-tested patterns rather than outdated legacy techniques.
`
  },
  {
    dir: 'understand-anything',
    name: 'understand-anything',
    description: 'Guided tour of unfamiliar codebases: maps stack architecture, state lifecycles, and key patterns.',
    content: `# Understand Anything: Guided Architectural Tours

Origin: https://github.com/Egonex-AI/Understand-Anything

## Core Directives
1. **Stack Identification**: Identify state management, database ORMs, and styling frameworks.
2. **Lifecycle Tracing**: Map: User Interaction -> Component State -> API Route -> Database Mutation -> UI Revalidation.
`
  },
  {
    dir: 'last30days',
    name: 'last30days',
    description: 'Recent context ingestion: discovers the latest discussions, recent library updates, and current developer best practices.',
    content: `# Last 30 Days: Fresh Ecosystem Intelligence

Origin: https://github.com/mvanhorn/last30days-skill

## Core Directives
1. **Current Best Practices**: Prefer patterns proven within the current release cycle.
2. **Breaking Changes**: Check for recent deprecations or breaking changes in installed frameworks.
`
  },
  {
    dir: 'career-ops',
    name: 'career-ops',
    description: 'Technical profiling, quantifiable impact metrics (XYZ formula), and enterprise engineering communication.',
    content: `# Career Ops: High-Impact Technical Profiling

Origin: https://github.com/santifer/career-ops

## Core Directives
1. **XYZ Formula**: Frame engineering achievements: Accomplished [X], measured by [Y], by doing [Z].
2. **Hard Metrics**: Focus on latency (ms), error rates (%), throughput, and user conversion.
`
  },
  {
    dir: 'rea',
    name: 'rea',
    description: 'Reverse-engineering applications: inspects network payloads, state transitions, and component boundaries.',
    content: `# REA: Reverse Engineering Applications

Origin: https://github.com/morluto/rea

## Core Directives
1. **Network & Payload Inspection**: Audit API contracts, headers, and payload structures.
2. **State & Store Inspection**: Differentiate client-side rendering bugs from server/DB errors.
`
  },

  // 3. Big projects, fewer tokens
  {
    dir: 'gstack',
    name: 'gstack',
    description: 'Startup squad holistic perspective: acts as Product Manager, Lead Architect, Security Auditor, and QA Engineer simultaneously.',
    content: `# gstack: Startup Squad Thinking

Origin: https://github.com/garrytan/gstack

## Core Directives
1. **Product (PM/CEO)**: Does this solve the real operational problem? Is the flow frictionless?
2. **Lead Architect**: Does this scale without unnecessary layers or tight coupling?
3. **Security Auditor**: Are inputs validated and sensitive credentials shielded?
4. **QA Engineer**: How does the app behave on failure, offline, or invalid input?
`
  },
  {
    dir: 'caveman',
    name: 'caveman',
    description: 'Token-frugal, dense communication: answers first, cuts conversational padding, and conserves context.',
    content: `# Caveman: High-Density Communication

Origin: https://github.com/JuliusBrussee/caveman

## Core Directives
1. **Answer First**: Provide the core result, status, or solution in the very first sentence.
2. **Zero Filler**: Cut out "Sure!", "Great question!", "In today's fast-paced world...".
3. **Token Economy**: Share targeted diffs and file links rather than repeating large files.
`
  },
  {
    dir: 'claude-mem',
    name: 'claude-mem',
    description: 'Cross-session memory tracking: retains project context, past decisions, and architectural state.',
    content: `# Claude-Mem: Cross-Session Memory & State Retention

Origin: https://github.com/thedotmack/claude-mem

## Core Directives
1. **Retain Architectural Decisions**: Remember established patterns and user directives across turns.
2. **Avoid Regressions**: Check prior session learnings before altering core configuration.
`
  },
  {
    dir: 'headroom',
    name: 'headroom',
    description: 'Context window preservation: targets specific line ranges and compacts file reads.',
    content: `# Headroom: Context Compaction

Origin: https://github.com/headroomlabs-ai/headroom

## Core Directives
1. **Targeted Reads**: Read specific line ranges with StartLine/EndLine instead of dumping entire files.
2. **Preserve Window**: Keep active conversation tokens available for deep reasoning and code generation.
`
  },
  {
    dir: 'gsd',
    name: 'gsd',
    description: 'Get-Shit-Done atomic milestone execution: structured step-by-step planning and incremental building.',
    content: `# GSD: Get-Shit-Done Protocol

Origin: https://github.com/gsd-build/get-shit-done & https://github.com/open-gsd/gsd-core

## Core Directives
1. **Phased Execution**: Break non-trivial tasks into [Discovery] -> [Surgical Implementation] -> [Verification] -> [Sync].
2. **Verify Every Step**: Prove each milestone works before advancing to the next.
`
  },
  {
    dir: 'bmad-method',
    name: 'bmad-method',
    description: 'Agile team discipline: story decomposition, explicit acceptance test matrices, and iterative verification.',
    content: `# BMAD Method: Agile Engineering Team

Origin: https://github.com/bmad-code-org/BMAD-METHOD

## Core Directives
1. **Story Decomposition**: Break requirements into small, independently testable increments.
2. **Acceptance Test Matrix**: Define explicit PASS/FAIL conditions for each user flow.
`
  },

  // 4. Design and visuals
  {
    dir: 'ui-ux-pro-max',
    name: 'ui-ux-pro-max',
    description: 'Human-centered UI/UX design: micro-interactions, responsive ergonomics, accessibility, and fluid states.',
    content: `# UI UX Pro Max: High-Craft Ergonomics

Origin: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill

## Core Directives
1. **Complete Interactive States**: Every interactive element must support default, hover, active, focus-visible, and disabled states.
2. **Spatial Alignment**: Follow strict 4px/8px rhythm. Match inner and outer border radii.
3. **Empty & Error States**: Provide contextual empty state graphics and human-friendly recovery actions.
`
  },
  {
    dir: 'taste',
    name: 'taste',
    description: 'Anti-generic web aesthetics: stops generic purple gradients and floating cards; enforces authentic industrial and clean themes.',
    content: `# Taste: Distinct Brand & Visual Identity

Origin: https://github.com/Leonxlnx/taste-skill

## Core Directives
1. **Ban Generic AI Templates**: No purple-cyan gradients on floating cards with 24px blurred drop shadows.
2. **Curated Color Systems**: 1 primary accent + subtle slate/zinc neutrals. High-contrast dark modes with crisp borders.
3. **Typography Craft**: Pair geometric sans (Inter, DM Sans, Plus Jakarta Sans) with monospaces for metrics.
`
  },
  {
    dir: 'archify',
    name: 'archify',
    description: 'System architecture diagramming: turns complex multi-tier ideas into clean Mermaid flowcharts and data flow graphs.',
    content: `# Archify: Architecture Visualization

Origin: https://github.com/tt-a1i/archify

## Core Directives
1. **Clear Directionality**: Use flowchart TD for hierarchical structures and flowchart LR for pipelines.
2. **Subgraphs**: Group components cleanly (Client Tier, API Gateway, Real-Time Store, Database).
3. **Labeled Connections**: Annotate connections with protocols and payloads.
`
  },
  {
    dir: 'impeccable',
    name: 'impeccable',
    description: 'Micro-craft design standards: pixel perfection, typography hierarchy, optical spacing, and smooth transitions.',
    content: `# Impeccable: Micro-Craft & Visual Polish

Origin: https://github.com/pbakaus/impeccable

## Core Directives
1. **Optical Alignment**: Adjust icons and text for visual balance rather than purely mathematical bounds.
2. **Smooth Transitions**: Use subtle 150-200ms ease-out transitions for interactive feedback.
`
  },
  {
    dir: 'ppt-master',
    name: 'ppt-master',
    description: 'Executive presentation hierarchy: high data-ink ratio, single takeaway per section, and structured slide flow.',
    content: `# PPT Master: Executive Presentation Structure

Origin: https://github.com/hugohe3/ppt-master

## Core Directives
1. **One Takeaway**: Deliver one bold, undeniable insight per section.
2. **High Data-Ink Ratio**: Lead with bold metrics followed by concise supporting bullets.
`
  },
  {
    dir: 'diagram-design',
    name: 'diagram-design',
    description: 'Magazine-quality diagrams and visual documentation workflows.',
    content: `# Diagram Design: Publication-Quality Workflows

Origin: https://github.com/cathrynlavery/diagram-design

## Core Directives
1. **High Visual Hierarchy**: Make key system decision points visually prominent.
2. **Clean Typography**: Ensure all diagram nodes are legible and free of visual clutter.
`
  },

  // 5. Writing and video
  {
    dir: 'skills-by-anthropic',
    name: 'skills-by-anthropic',
    description: 'Official Anthropic prompt engineering standards: XML tag structure, precise instruction framing, and rigorous verification.',
    content: `# Skills by Anthropic: Prompt Engineering Standards

Origin: https://github.com/anthropics/skills

## Core Directives
1. **XML Structural Tagging**: Organize prompts and responses with clean, semantic XML boundaries.
2. **Explicit Verification**: Require models to check their work against acceptance criteria.
`
  },
  {
    dir: 'openmontage',
    name: 'openmontage',
    description: 'Video conceptualization and UI motion walkthrough sequencing.',
    content: `# OpenMontage: Video & Motion Storyboarding

Origin: https://github.com/calesthio/OpenMontage

## Core Directives
1. **Storyboard Sequencing**: Structure UI walkthroughs scene-by-scene with clear visual transitions.
2. **Pacing**: Highlight critical product features with deliberate, focused timing.
`
  },
  {
    dir: 'hyperframes',
    name: 'hyperframes',
    description: 'Code-driven web animation and visual storytelling.',
    content: `# HyperFrames: Code-to-Motion Framework

Origin: https://github.com/heygen-com/hyperframes

## Core Directives
1. **Fluid Micro-Animations**: Use CSS keyframes and subtle entrance effects to guide user attention.
`
  },
  {
    dir: 'humanizer',
    name: 'humanizer',
    description: 'De-AI-ification of prose: removes generic AI buzzwords and enforces punchy, active human writing.',
    content: `# Humanizer: De-AI-ification of Writing

Origin: https://github.com/blader/humanizer

## Core Directives
1. **Banned AI Filler Words**: Never use: delve, tapestry, testament to, beacon, in the ever-evolving landscape of, unleash, elevate, foster, pivotal.
2. **Active Voice**: Write punchy, concise sentences with concrete metrics.
`
  },
  {
    dir: 'i-have-adhd',
    name: 'i-have-adhd',
    description: 'Answer-first, high-density communication tailored for fast comprehension and immediate clarity.',
    content: `# I Have ADHD: Answer First Communication

Origin: https://github.com/ayghri/i-have-adhd

## Core Directives
1. **Answer in Sentence 1**: Put the bottom line upfront.
2. **Bullet Points**: Use bullet points for easy scanning instead of dense walls of text.
`
  },
  {
    dir: 'marketing-skills',
    name: 'marketing-skills',
    description: 'High-conversion developer copywriting, product positioning, SEO, and value-driven feature messaging.',
    content: `# Marketing Skills: Developer Copywriting & Positioning

Origin: https://github.com/coreyhaines31/marketingskills

## Core Directives
1. **Value Over Features**: Explain how a capability reduces costs, cuts latency, or streamlines restaurant turnover.
2. **Clear CTA**: Guide users directly to the next actionable step.
`
  }
];

const workspaceSkillsDir = path.resolve('.agents', 'skills');

for (const skill of skills) {
  const frontmatter = `---
name: ${skill.name}
description: >-
  ${skill.description}
---

${skill.content}`;

  // Install in workspace for Antigravity discovery
  const wDir = path.join(workspaceSkillsDir, skill.dir);
  if (!fs.existsSync(wDir)) fs.mkdirSync(wDir, { recursive: true });
  fs.writeFileSync(path.join(wDir, 'SKILL.md'), frontmatter, 'utf-8');

  console.log(`Installed workspace skill: ${skill.name}`);
}

console.log(`\nSuccessfully installed all ${skills.length} skills in .agents/skills/!`);
