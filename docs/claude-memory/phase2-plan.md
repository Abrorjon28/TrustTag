---
name: phase2-plan
description: "Phase 2 (broken features) is COMPLETE on branch phase-2-fixes (not pushed); item commits, follow-ups, user reminders (as of 2026-11-30)"
metadata:
  node_type: memory
  type: project
  originSessionId: d9395782-848c-4f7b-afec-dd3d48e68a46
  modified: 2026-11-30T15:24:52.615Z
---

Phase 2 = fix broken features. The user gave the go-ahead on 2026-11-30 to proceed to phase 2 in a fresh session. Background is in [[project-roadmap]]; phase 1 history is in [[phase1-escrow-plan]]. Ask the user before moving on to phase 3 ([[feedback-phase-gates]]).

## Git state
- Phase 2 work is on branch `phase-2-fixes` (local, not pushed). Commits: 4fea69c, 0d821c9 (docs), 8cd52a1, 7f6a21d, 3c18c3b, e91661c. **All 5 items are done.** Pushed and fast-forwarded into `main` on 2026-11-30 (main = 2597336). The user said not to start phase 3 yet.

## Git state at original handoff
- `main` = befb930 (phase 1 + Render build fix), pushed 2026-11-30; Render auto-deploys from it.
- `phase-1-security` = main + 4fea69c (+ possibly a CLAUDE.md docs commit). It is local only, not pushed.
- Suggested: do phase 2 on a new branch `phase-2-fixes`, created from `phase-1-security` so it carries 4fea69c. Commit after each item. Ask before any push to `main`; that push deploys.

## Items
1. **Native token persistence: DONE in 4fea69c** (not on main).
   - New `mobile/src/context/sessionStorage.ts` (readItem/writeItem/removeItem): localStorage on web, `expo-secure-store` on native. The plugin was added to `mobile/app.json`.
   - `AuthContext.tsx` restores the token and cached user. A 401/403 from `/auth/me` clears the session; network errors keep the cached user so the app still opens offline.
   - Still to do: test on a real Android device or an EAS dev build. SecureStore warns when a value is over 2KB, and the user JSON is stored there too; writes are wrapped in try/catch.
   - No `/auth/refresh` endpoint exists. The server issues `refreshToken` (30 days) and stores it on User, but nothing uses it. The access JWT lasts 7 days, so users get logged out after 7 days. Possible follow-up: add `POST /auth/refresh`.
2. **autoReleaseAt consistency: DONE in 8cd52a1.** A dispute DISMISS now sets autoReleaseAt = max(existing, now+24h) (DISMISS_GRACE_MS). The countdown text moved to i18n key `tradeAutoReleaseAt`.
3. **Stale NEGOTIATING trades after a sale: DONE in 7f6a21d.** escrowService adds `closeOtherNegotiationsTx` and `announceClosedNegotiations`. All four sell paths are covered: /receive, cron, admin PAY_SELLER, and the post-withdrawal dispute payout.
4. **Review rules: DONE in 3c18c3b.** Review.tradeSessionId is @unique, so there can be only one review per trade. Only the buyer may review (403 otherwise), and mobile hides the button for the seller. A duplicate or a P2002 race returns 409. Follow-up for when schema migrations are allowed: two-way reviews via @@unique([tradeSessionId, authorId]).
5. **Pagination: DONE in e91661c.** `server/src/utils/pagination.ts` adds `parsePaging(query, default, max)` for `?limit=&offset=`; responses stay plain arrays. GET /products defaults to 30 per page, and its location filter now runs in the Prisma where clause instead of JS. Seller products, trades, favorites and admin disputes default to 100. Chat history is the last 200 messages. Notifications were already capped at 40. The mobile marketplace loads more on scroll. Follow-up: mobile paging for trades, favorites and seller lists, which are cut off at 100.

## Reminders to give the user
- Check that the Render deploy of befb930 booted. `JWT_SECRET` is now required in production. Also needed: TELEGRAM_BOT_TOKEN, BREVO_API_KEY, EMAIL_FROM, WELCOME_BALANCE.
- Redeploy the web/mobile build; the Telegram login protocol changed.
- User-only to-dos: Play Console fee ($25), Expo account, Brevo Authorised IPs.
