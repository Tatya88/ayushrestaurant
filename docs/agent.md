# Agent Operating Protocols & Automation Workflows

**Project**: EBIZ RestaurantOS  
**Document**: `agent.md`  
**Purpose**: Directives for autonomous AI coding agents, subagents, and automated developer tasks

---

## 1. Multi-Agent Persona Responsibilities

When delegating or orchestrating workflows across subagents, adhere strictly to these role boundaries:

```mermaid
flowchart TD
    Lead["Lead Architect / Coordinator Agent"]
    Lead --> Sub1["Codebase Researcher (Read-only discovery)"]
    Lead --> Sub2["Senior Backend Dev (NestJS, Prisma, SQL)"]
    Lead --> Sub3["Frontend UI/UX Specialist (React 19, CSS, Taste)"]
    Lead --> Sub4["QA & Security Auditor (Token limits, RLS, Builds)"]
```

- **Coordinator Agent**:
  - Maintains task state, verifies milestone completion before advancing, and coordinates verification gates.
- **Codebase Researcher**:
  - Performs non-invasive read-only audits. Examines exact types, Prisma schema declarations, and existing route paths before edits.
- **Senior Backend Dev**:
  - Writes type-safe NestJS controllers, guards, and services. Enforces idempotency and monetary precision.
- **Frontend UI/UX Specialist**:
  - Crafts tactile, high-contrast, production-grade React interfaces. Replaces placeholder spinners with clean skeletons.
- **QA & Security Auditor**:
  - Ensures clean TypeScript builds (`npm run build`) with zero errors. Verifies that role checks (`RolesGuard`) are strictly mounted on all endpoints.

---

## 2. Agent Execution Workflow Checklist

Before modifying any source file:
1. **Locate Target Files**: Inspect exact imports, exported types, and package dependencies.
2. **Determine Minimal Surgical Diff**: Avoid touching unrelated logic or rewriting working styling.
3. **Apply Edits**: Use targeted replacements.
4. **Run Verification Command**:
   - `npm --prefix apps/admin-web run build`
   - `npm --prefix services/api run build`
5. **Enforce Zero Warnings**: Verify that unused imports or type leaks are immediately resolved.
