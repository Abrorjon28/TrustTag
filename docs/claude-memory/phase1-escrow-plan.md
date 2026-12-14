---
name: phase1-escrow-plan
description: "Phase 1 (security/money) COMPLETE and merged to main (befb930) 2026-11-30; known leftovers + user-only to-dos; next is phase 2"
metadata:
  node_type: memory
  type: project
  originSessionId: d9395782-848c-4f7b-afec-dd3d48e68a46
  modified: 2026-11-30T15:17:00.785Z
---

Phase 1 finished on 2026-11-30 and was MERGED to `main` (fast-forward to befb930) on 2026-11-30, which triggered a Render deploy. Commit 4fea69c (phase-2 native token persistence via expo-secure-store; tsc clean, unreviewed) sits on `phase-1-security` and is NOT on main. Render deploys from `main` and already deploys successfully (the old code) with the env vars set. befb930 made the Render build use `npm install --include=dev`; the user also set that in the dashboard. `gh` CLI is not installed. Context: [[project-roadmap]], [[project-decisions]].

## Commits
- 237ac2f: OTP/Brevo.
- b3f2c79: welcome balance.
- 380c036: escrowService, disputes, PaymentModal.
- 2e707ae: users PII.
- 656715b: socket handshake auth.
- c3dc977: upload auth and type whitelist.
- 9e8a37c: JWT_SECRET is required in production; refresh tokens are rejected as access tokens.
- 9769898: email login throttle.
- 17150c1: Telegram server-issued single-use sessions, no token broadcast, widget hash always verified.

## Known leftovers (not fixed)
- Telegram deep-link login is phishable. An attacker can send a victim a t.me link carrying the attacker's issued session id. The real fix is a confirm step in the app or binding the session to the device.
- Telegram sessions live in in-memory Maps, so they are lost on restart and don't work across multiple instances.
- AuthModal is full of hardcoded Uzbek strings; that cleanup belongs to phase 4.
- Socket CORS is `*`.

## Next: phase 2 (broken features), per [[project-roadmap]]
Details and progress: [[phase2-plan]].

Gotcha: inline python in a Git Bash heredoc loses backslashes. Write scripts to the scratchpad, or use the Edit tool.

## User-only to-dos (remind the user)
- Disable Authorised IPs in Brevo.
- Provide the EMAIL_FROM address.
- Set Render env vars:
  - BREVO_API_KEY
  - EMAIL_FROM
  - EMAIL_FROM_NAME=TrustTag
  - WELCOME_BALANCE=1200000
  - JWT_SECRET (required now)
  - TELEGRAM_BOT_TOKEN (widget login requires it)
  - ALLOW_SANDBOX_TOPUP (optional)
- Pay the $25 Play Console fee.
- Create an Expo account.
- Deploy the server and the mobile/web build together, because the Telegram login API changed.
