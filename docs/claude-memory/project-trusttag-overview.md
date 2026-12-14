---
name: project-trusttag-overview
description: "State of TrustTag as of 2026-11-29 — what's unfinished, risky, and where the CLAUDE.md is"
metadata:
  node_type: memory
  type: project
  originSessionId: 9c6f22ed-4922-4d1c-9060-664a74b7b943
  modified: 2026-11-29T19:20:16.688Z
---

Architecture/commands live in repo-root CLAUDE.md (written 2026-11-29). Not repeated here.

State on 2026-11-29: large uncommitted change set on main (31 files, +2667/−639) plus 4 untracked components (EditProfileModal, FilterModal, SellerProfileModal not wired into App.tsx yet). Server tsc clean; mobile tsc has 1 error (App.tsx passes `onOpenChats` that HeaderProps lacks). No tests, no ESLint config.

**Why:** server/.env targets the live Supabase DB and booting the server starts the escrow cron + Telegram polling against prod.
**How to apply:** don't boot server/seed/migrate without asking. User chose to test on the live DB (2026-11-30, no users yet), so don't re-suggest a dev DB until real users arrive; see [[project-decisions]].

Related: [[project-roadmap]], [[user-profile]]
