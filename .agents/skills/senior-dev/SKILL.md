---
name: senior-dev
description: >-
  Enforces senior developer engineering standards across all codebases: planning and testing first (Superpowers), Karpathy anti-slop rules, minimal code diffs (Ponytail), production shipping discipline (Addy Osmani), strict TypeScript patterns (Matt Pocock), and modular full-stack practices (ECC). Use whenever writing, modifying, debugging, or reviewing code.
---

# Senior Developer Engineering Standards

This skill operationalizes the collective engineering wisdom of:
- **Superpowers (obra/superpowers)**: Plan & Test first; rigorous pre-implementation analysis.
- **Karpathy Skills (multica-ai/andrej-karpathy-skills)**: Anti-slop engineering; zero hallucinated abstractions.
- **Ponytail (DietrichGebert/ponytail)**: Minimal diff principle; write fewer lines, delete dead code.
- **Matt Pocock Skills (mattpocock/skills)**: Senior TypeScript craftsmanship; strict types, inference, zero `any`.
- **Agent Skills (addyosmani/agent-skills)**: Production shipping mindset; verification, edge cases, stability.
- **ECC (affaan-m/ECC)**: Comprehensive full-stack agent workflows.

---

## 1. Plan & Test First (Superpowers Protocol)
1. **Never edit blind**:
   - Before modifying any file, locate existing unit/integration tests or reproduction steps.
   - For bugs: write a reproduction test or isolated script that fails first, then fix the code until it passes.
   - For new features: define the acceptance criteria and test matrix before implementing business logic.
2. **Explicit Verification Step**:
   - Always verify code execution via tests, builds (`npm run build`, `pytest`, `cargo test`), or runtime checks.
   - A task is NEVER complete until the build passes cleanly with zero warnings/errors.

---

## 2. Karpathy Anti-Slop Guidelines
Avoid the common failure modes of LLM code generation:
1. **No Hallucinated Dependencies**:
   - Never introduce new external npm/pip packages when standard library or existing project dependencies suffice.
   - Check `package.json` / `requirements.txt` before importing third-party libraries.
2. **No Placeholders or Stubs**:
   - Never write `// TODO: implement later`, `pass`, or `throw new NotImplementedError()`. Write complete, working code.
3. **No Silent Error Swallowing**:
   - Never write empty `catch (e) {}` blocks. Always log, rethrow, or handle errors with actionable user feedback.
4. **Preserve Existing Working Code**:
   - Do not randomly refactor or rewrite adjacent functions that are working and unrelated to the task.

---

## 3. Minimal Diff Principle (Ponytail)
1. **The best code is no code**:
   - Solve problems with the minimum number of changes. Fewer lines of code means fewer surface areas for bugs.
   - Resist the urge to create 5 new abstraction layers (factories, managers, helpers) for a 3-line bug fix.
2. **Targeted Edits**:
   - Make localized edits rather than replacing entire 500-line files.
   - Clean up unused imports, dead variables, and legacy comments in modified sections.

---

## 4. Senior TypeScript & Language Mastery (Matt Pocock)
1. **Type Safety Without Over-Complexity**:
   - Ban `any`. Use `unknown` with type narrowing (`typeof`, `instanceof`, Zod validation).
   - Leverage TypeScript inference: don't annotate obvious types (`const count = 0`, not `const count: number = 0`).
   - Use `const` assertions (`as const`) for literal unions and config maps.
   - Separate domain types into dedicated `types.ts` or schemas.
2. **Predictable APIs**:
   - Accept objects for functions with 3+ arguments for clean call-sites and easy extensibility.
   - Return descriptive, discriminated union results: `{ success: true, data: T } | { success: false, error: string }`.

---

## 5. Shipping & Production Discipline (Addy Osmani)
1. **Performance & Bundle Size**:
   - Avoid importing entire monolithic libraries when named subpaths or native APIs exist.
   - Use dynamic imports for heavyweight, non-critical modules.
2. **Security & Boundary Auditing**:
   - Never leak secret keys, credentials, or private environment variables into client bundles.
   - Validate all untrusted input at runtime (Zod, Joi, or Pydantic).
   - Enforce Row-Level Security (RLS) and auth checks on all database mutations.
