---
name: project-decisions
description: User decisions — CEO mandate (Claude decides, $0 budget, Play Store target), welcome balance, Payme+Click, live DB testing
metadata:
  type: project
---

Decided 2026-11-30:
- Keep the free 1.2M UZS welcome balance for testing, behind a `WELCOME_BALANCE` env var (set 0 at launch).
- Payments goal: both Payme and Click, behind one shared provider interface feeding a single deposit flow. Production needs a registered Uzbek legal entity (an individual entrepreneur or LLC). Seller payouts start as manual, admin-approved withdrawals.
- Execute [[project-roadmap]] one phase and item at a time. Phase 0 was committed on branch `phase-0-housekeeping` (75e9151, not pushed).

**Why:** the user wants steady, reviewable progress and a testable app before real money.
**How to apply:** design the phase 1 deposit consolidation so the Payme/Click providers plug in later. Don't remove the welcome balance, make it configurable.

2026-11-30 update: the user declined a separate dev DB ("no users yet"), so testing runs against the live Supabase DB. Still never run `prisma/seed.ts` (it wipes all tables) or migrations without asking. Suggest a dev DB again before real users arrive.

2026-11-30: Telegram bot is tested only on Render (prod bot); local server keeps polling off (local .env has no NODE_ENV=production / ENABLE_TELEGRAM_POLLING=true). UptimeRobot pings https://trusttag-dqgl.onrender.com/health every 10 min to stop the Render free plan from sleeping. User's stance: "as long as the final product is ready nothing really matters" — prefer the simplest working setup.

2026-11-30 MANDATE: user granted full permissions ("bypass") and made Claude the decision-maker ("you are the CEO, choose everything, just build the app"). Hard constraints: ship to Google Play; dev AND production must cost the user $0 (free tiers only: Render free, Supabase free, Brevo free, Expo/EAS free, Expo push, Supabase Storage). Do everything autonomously; only ask the user for things Claude truly cannot do (account signups, dashboards, Play Console's one-time $25 fee is unavoidable — flag it).
**How to apply:** don't ask for choices, decide and report. Still never wipe/seed the live DB; still don't push/deploy without stating it. Prefer free-tier-safe designs (no paid SMS, no paid storage, no paid workers).

2026-11-30 (after phase 2): Payme/Click integration is DEFERRED TO THE VERY END, after everything else is ready (user: "leave it to the very very end"). Only work on things that can be done now without the user's signups/merchant accounts.
**Why:** payments need a legal entity + merchant accounts the user doesn't have yet; the user wants progress on everything else first.
**How to apply:** skip Payme/Click in phase 3; keep the wallet/welcome-balance flow for testing. Prefer items with no external dependency; flag ones that need a user signup (Firebase/Expo for push) instead of starting them.
