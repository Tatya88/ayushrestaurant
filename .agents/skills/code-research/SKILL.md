---
name: code-research
description: >-
  Enforces systematic codebase exploration, code cartography (Graphify), architectural reverse engineering (REA, Understand Anything), external context ingestion (Agent Reach, Last 30 Days), and career/ATS targeting (Career Ops). Use for auditing unfamiliar repositories, tracing data lifecycles, and technical job profiling.
---

# Code Research, Reverse Engineering & Cartography Standards

This skill operationalizes:
- **Graphify (Graphify-Labs/graphify)**: Converting complex codebases into structured dependency graphs and component maps.
- **Understand Anything (Egonex-AI/Understand-Anything)**: Systematic, guided tours of unfamiliar codebases before making edits.
- **REA (morluto/rea)**: Reverse-engineering applications, tracing network requests, inputs/outputs, and state transitions.
- **Agent Reach (Panniantong/Agent-Reach) & Last 30 Days (mvanhorn/last30days-skill)**: External knowledge discovery, cutting-edge ecosystem trends, and real-world developer discussions.
- **Career Ops (santifer/career-ops)**: Job requirement extraction, resume/CV tailoring, and ATS keyword optimization.

---

## 1. Codebase Cartography (Graphify & Understand Anything)
Before modifying any large or legacy repository:
1. **Locate the Entry Points**:
   - Web apps: Find route definitions (`app/`, `pages/`, `src/routes`), middleware, and server bootstrap (`main.ts`, `server.js`).
   - Packages/APIs: Find public exports (`index.ts`, `__init__.py`) and API schemas.
2. **Map the Architecture Stack**:
   - Identify: State Management (Redux, Zustand, React Context, TanStack Query), Data Layer (Prisma, Supabase, Drizzle, SQLAlchemy), Styling (Tailwind, CSS Modules, Styled Components), Auth (NextAuth, Supabase Auth, Clerk).
3. **Trace the Data Lifecycle**:
   - Map: User Interaction -> Component State -> API Route -> Database Mutation -> State Revalidation.
   - Never edit a database query without understanding where its mutations ripple through the UI.

---

## 2. Reverse Engineering Apps (REA Protocol)
When debugging bugs or reverse-engineering an application's behavior:
1. **Network & Payload Inspection**:
   - Inspect API payloads, headers, CORS configs, and authentication tokens.
2. **State & Store Inspection**:
   - Track mutations: who triggers the dispatch? Where is optimistic UI applied?
3. **Boundary Verification**:
   - Differentiate client-side rendering issues from server-side / database-level errors.

---

## 3. Career Ops & ATS Optimization (Career Ops)
When preparing resumes, portfolios, or job applications:
1. **Quantifiable Impact (XYZ Formula)**:
   - "Accomplished [X], as measured by [Y], by doing [Z]".
   - Emphasize hard metrics: latency reduction (ms), bundle size reduction (%), uptime (99.9%), throughput (RPS), conversion lift (%).
2. **ATS Keyword Alignment**:
   - Align skill taxonomies with target roles (e.g., Next.js 15, TypeScript, Supabase RLS, Docker, CI/CD, Microservices, TailwindCSS).
   - Ensure clean machine-readable markdown/plain text without table formatting glitches.
