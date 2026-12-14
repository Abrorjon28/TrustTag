---
name: project-roadmap
description: "Phased plan proposed 2026-11-29 for finishing TrustTag (security/money first, then features, UI, tests)"
metadata:
  node_type: memory
  type: project
  originSessionId: 9c6f22ed-4922-4d1c-9060-664a74b7b943
  modified: 2026-11-30T14:28:35.695Z
---

Proposed 2026-11-29, confirmed 2026-11-30. Phase 0 done 2026-11-30 (dev DB declined, see [[project-decisions]]):
0. Housekeeping: commit current WIP, dev DB, env flags to disable cron/bot locally.
1. Security & money integrity: OTP devCode leak, free-money paths (deposit auto-top-up, /wallets/topup, 1.2M welcome balance, sandbox deposits), race conditions, fake idempotency keys, dispute double-resolve, public users list PII leak, socket auth, upload auth, JWT secret fallback.
2. Broken features: native token persistence, autoReleaseAt consistency, stale NEGOTIATING trades after sale, review rules, pagination.
3. Missing features: real Payme/Click, cloud image storage, wire up new modals, push notifications.
4. UI overhaul: design system + Expo Router split of App.tsx.
5. **Full visual redesign from scratch** (re-scoped 2026-12-03, see [[phase5-redesign-plan]]).
6. Tests (supertest on money flows) + CI. Payme/Click still last.

Progress: 2026-11-30 OTP hardening + Brevo email + SMS login hidden (237ac2f); WELCOME_BALANCE env + ledger (b3f2c79). **Phase 1 complete 2026-11-30** (last commit 17150c1; list + leftovers in [[phase1-escrow-plan]]). Phase 1 merged to main 2026-11-30 (befb930). Phase 2 complete, merged to main 2026-11-30 (2597336, fast-forward; Render deploys). Payme/Click moved to the very end of the roadmap (see [[project-decisions]]). User asked to hold before starting phase 3. Phase 3 complete, merged to main 2026-11-30 (bdc2370). Phase 4 done + merged to main 2026-12-03 (see [[phase4-plan]]). Phase 5 re-scoped to a full redesign 2026-12-03.

Related: [[project-trusttag-overview]]
