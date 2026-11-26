---
name: matt-pocock
description: >-
  Matt Pocock's senior TypeScript craftsmanship: strict types, zero any, type narrowing, and discriminated unions.
---

# Matt Pocock TypeScript Standards

Origin: https://github.com/mattpocock/skills

## Core Directives
1. **Ban `any`**: Use `unknown` with type narrowing (`typeof`, `instanceof`, Zod).
2. **Rely on Inference**: Do not add redundant type annotations to simple literals.
3. **Discriminated Unions**: Return `{ success: true; data: T } | { success: false; error: string }`.
4. **Object Parameters**: Functions with 3+ arguments must accept an options object.
