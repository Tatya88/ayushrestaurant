---
name: karpathy-anti-slop
description: >-
  Andrej Karpathy anti-slop coding directives: no hallucinated dependencies, no stubs/TODOs, no silent error swallowing.
---

# Karpathy Anti-Slop Directives

Origin: https://github.com/multica-ai/andrej-karpathy-skills

## Core Directives
1. **No Hallucinated Packages**: Never add external packages when existing dependencies or standard APIs suffice.
2. **No Stubs or TODOs**: Never write `// TODO: implement later` or mock placeholders. Write complete, working implementations.
3. **No Silent Error Swallowing**: Never leave empty `catch` blocks. Always log, rethrow, or display actionable feedback.
4. **Preserve Working Code**: Never rewrite adjacent working logic unnecessarily.
