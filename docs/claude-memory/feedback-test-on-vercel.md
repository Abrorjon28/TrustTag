---
name: feedback-test-on-vercel
description: User tests only the web build on Vercel; always push (branch + fast-forward main) before asking them to test
metadata:
  node_type: memory
  type: feedback
  originSessionId: cda12948-4943-4b90-b3fa-4dac9052e6be
  modified: 2026-12-03T14:00:16.011Z
---

The user tests ONLY the web version at https://trusttag-mobile.vercel.app/ (phone testing maybe later). Vercel production builds from `main` (Root Directory `mobile`).

**Why:** said on 2026-12-03: "whenever you are saying to test it, I will open vercel, so make sure it is pushed everytime."

**How to apply:** before any "please test" message: commit, `git push origin phase-5-redesign`, then fast-forward `main` to it and `git push origin main`, back to the branch. This is standing permission to push for testing, but still say in the message what was pushed and that Vercel redeploys in a few minutes (Render redeploys too; harmless while server/ is unchanged). Never push server changes this way without flagging them. Related: [[phase5-redesign-plan]]
