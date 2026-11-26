---
name: superpowers
description: >-
  Enforces plan & test first discipline, rigorous pre-implementation analysis, and test-driven execution before changing code.
---

# Superpowers: Plan & Test First

Origin: https://github.com/obra/superpowers

## Core Directives
1. **Never Edit Blind**: Before writing code, locate existing entry points, tests, and reproduction steps.
2. **Reproduction Before Fix**: For bugs, write a failing test or isolated verification check first.
3. **Acceptance Criteria First**: For new features, establish clear acceptance criteria before coding.
4. **Verification Step**: Always run tests or clean build (`npm run build`). A task is only done when verified.
