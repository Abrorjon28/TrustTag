---
name: phase3-plan
description: "Phase 3 (missing features minus Payme/Click) handoff: survey findings, item order, and the step-by-step Expo/Firebase/Supabase lesson to give the user FIRST in the new session (prepared 2026-11-30)"
metadata:
  node_type: memory
  type: project
  originSessionId: 759389e7-2cf1-426c-8673-02bb99a80ef3
  modified: 2026-11-30T16:56:15.137Z
---

Prepared 2026-11-30, at the user's request ("prepare yourself for phase 3"). Phase 3 code has NOT started. Payme/Click is excluded; it's deferred to the very end ([[project-decisions]]). Phase 2 history is in [[phase2-plan]].

## Progress (2026-11-30)
- DONE: Expo account + `eas init` (commit 1574250). The project is owned by the Expo org `trusttagg` (two g's, display name "TrustTag"); the personal account `trusttag` is empty. projectId 04049fc5-a681-4218-9044-78fe0eb7426d. Always name both the display name and the URL slug.
- DONE: Firebase project `trusttag-319b8`, google-services.json + `android.googleServicesFile` (commit 8abb558). .gitignore blocks the admin-sdk keys.
- DONE: FCM V1 key uploaded with `eas credentials` (the expo.dev web wizard forces a keystore upload, so use the CLI). The CLI is menu-only, so the user must run it. No keystore yet; EAS generates one at the first build.
- DONE: Supabase keys. `SUPABASE_URL` (base URL, no /rest/v1) and `SUPABASE_SERVICE_ROLE_KEY` (a new-style `sb_secret_...` key) are in server/.env AND in Render env vars (saved without a redeploy). `.env.example` also documents `SUPABASE_STORAGE_BUCKET=uploads` (the code should create the public bucket if missing; it defaults to "uploads"). Suggest the user rotate the secret key after phase 3 (it was pasted in chat).
- **ACCOUNT SETUP IS COMPLETE. Do not teach it again.**
- DONE item 1: modals wired into App.tsx (commit 5243c6e).
- DONE item 2: Supabase Storage uploads (commit 85159d1). `server/src/services/storageService.ts` (fetch-based REST, no supabase-js; auto-creates public bucket; disk fallback when env unset). Not tested end-to-end (booting the server locally hits prod) — verify after deploy by uploading an avatar.
- DONE item 3: push notifications (commit bdc2370).
  - **Storage:** the Expo push token is stored in the previously unused `User.firebaseUid` column, so no migration was needed. One device per account; the last device to register wins.
  - **Server:** `server/src/services/pushService.ts` (Expo push API, free; optional `EXPO_ACCESS_TOKEN`). Endpoints: `POST /DELETE /api/users/push-token`.
  - **What triggers a push:** pushes are sent from `announceTradeEvent` notify, from new trade offers, and from chat messages. Chat pushes are skipped while the recipient's socket is in the trade room.
  - **Mobile:** `mobile/src/utils/pushNotifications.ts`. AuthContext registers on a token change and unregisters on logout. App.tsx opens the trade on a push tap.
  - **Not tested on a device.** Needs an EAS dev/preview build on a real Android phone; Expo Go and web won't receive pushes.
- **PHASE 3 COMPLETE (2026-11-30).** MERGED to main 2026-11-30 (fast-forward to bdc2370, pushed → Render deploy; done by Claude at user request, no PR; gh CLI not installed). Ask and before starting phase 4 ([[feedback-phase-gates]]).
  - After deploy: verify uploads (upload an avatar).
  - Suggest rotating the Supabase secret key.

## (Done) Account setup lesson, kept for reference
The user said: "the new session you will teach me how to set up Expo and Firebase accounts. I don't know them, so I need step by step actions."
- Teach one step at a time, in plain words. Say exactly where to click and what to type. Wait for confirmation before moving on. Don't dump everything at once.
- Before teaching, check the current Expo SDK 58 docs (push notifications setup, FCM V1 credentials, `eas init`); the UI may have changed. Follow mobile/AGENTS.md.
- Outline to teach (verify first):
  1. **Expo account:** expo.dev → Sign up (email, username, password) → verify email. Then the user runs `npx eas-cli login` in a terminal in `mobile/`; it's interactive, so Claude can't do it. After that Claude runs `npx eas init`, which writes `extra.eas.projectId` and `owner` into app.json. app.json has no projectId today.
  2. **Firebase project:** console.firebase.google.com with a Google account → Add project "TrustTag" → Google Analytics OFF → Create.
  3. **Android app in Firebase:** Android icon → package `com.trusttag.market` → Register → download `google-services.json` → save it to `mobile/google-services.json`. Skip the SDK steps. Claude then sets `android.googleServicesFile` in app.json.
  4. **FCM V1 key:** Firebase → gear → Project settings → Service accounts → Generate new private key. The JSON is SECRET: never commit it, never paste it into chat; keep it outside the repo or add it to .gitignore. Then the user runs `npx eas-cli credentials` → Android → (build profile) → Google Service Account → "Manage your Google Service Account Key for Push Notifications (FCM V1)" → upload the JSON.
  5. **Supabase keys for image storage (also a user step, ~2 min):** Supabase dashboard → Project Settings → API → copy the Project URL and the `service_role` key. Put them into `server/.env` and Render env vars as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`; the user does this, Claude never prints .env. Add both to `.env.example`. Claude can create the bucket in code or with a one-off script.

## Survey findings (2026-11-30)
- **Unused modals.** These are built but nothing imports them:
  - `FilterModal` (245 lines; filters minPrice, maxPrice, condition, negotiableOnly, plus location). The server GET /products already supports these filters.
  - `SellerProfileModal` (255 lines; props sellerId, visible, onClose, onSelectProduct; uses `api.getSellerProducts`).
  - `EditProfileModal` (229 lines; avatar via `api.uploadImage` and `api.updateProfile` → `PUT /auth/profile`, at auth.ts:1225).
  - Check their strings for i18n and wire them into App.tsx. Grep App.tsx; don't read it whole.
- **Images are on Render's ephemeral disk.** `routes/upload.ts` uses multer `diskStorage` into `server/uploads`, served statically in index.ts:41. Every Render redeploy or restart DELETES all uploaded images, so existing product photos break. That makes cloud storage the important item. No SUPABASE_* env keys exist yet.
- **Push notifications:** nothing exists. There's no expo-notifications, no push-token field (that needs a schema migration; ask first, or store tokens elsewhere), and no projectId.
- expo-image-picker ~58.0.10 is already installed.

## Planned order
1. Wire up FilterModal, SellerProfileModal and EditProfileModal. No outside dependency, so start coding here if the user's account setup is still pending.
2. Supabase Storage uploads: replace multer disk storage with an upload to a public bucket; keep the response shape `{url}` / `{urls}`. Old `/uploads/...` URLs are already broken after redeploys.
3. Push notifications, once the Expo and Firebase steps are done: expo-notifications, token registration endpoint, sending from `announceTradeEvent` post-commit, and the Expo push API (free).

## Git
- At prep time, `main` = 2597336 (phase 2, deployed). Branch `phase-2-fixes` has 1–2 local docs commits on top (fe8d84e and the phase 3 prep commit), pushed to the branch only, not to main.
- Suggested: start phase 3 on a new branch `phase-3-features` from `phase-2-fixes`.
