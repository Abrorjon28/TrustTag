---
name: phase4-plan
description: "Phase 4 (UI overhaul + Expo Router split of App.tsx) — survey, item order, risks, git plan; IN PROGRESS: items 1-5 committed on phase-4-ui (2026-12-03)"
metadata:
  node_type: memory
  type: project
  originSessionId: c9175e9b-aa49-4817-bfa6-ca1ebdeae4df
  modified: 2026-12-03T10:23:20.016Z
---

**Progress:**
- Item 1 is done (f62a6f8). App.tsx moved to `src/screens/MainApp.tsx`, which `src/app/index.tsx` renders. The `(tabs)` split was deferred to items 2–3 because tabs need shared state lifted first.
- Item 2 is done (1837081). `src/context/ShopDataContext.tsx` (`useShopData`: favorites, profile, trades, myProducts, `productsVersion`/`notifyProductsChanged`) and `src/context/AppModalsContext.tsx` (`useAppModals`: openAuth/openWallet/openAddProduct/openLocationPicker/openAdmin/openNotifications/openEditProfile/openProduct/openSeller/openTrade; mounts all global modals and the push-tap listener). MainApp keeps the feed, filters and FilterModal.
- Item 3 is done (fdb5fc7). `src/app/(tabs)/` has `_layout.tsx` (Tabs with Ionicons and i18n titles; the center `sell` tab is a placeholder route whose custom `tabBarButton` calls `openAddProduct()`), plus index/my-trades/wallet/profile, which re-export `src/screens/*Screen.tsx`. Shared styles are in `src/screens/screenStyles.ts`; its old tab-bar styles are unused and get removed in item 6. `chatsSubTab` comes from the `view` route param, and `useFocusEffect` refetches. MainApp.tsx is deleted.
- Item 4 is done (d7be607). `src/app/{product,seller,trade}/[id].tsx` are routes with `presentation: 'transparentModal'` in the root Stack; each renders its existing Modal with `visible`. `openProduct/openSeller/openTrade` call `router.push` (openProduct caches the product for the route). `startTrade` and `openReport` live in AppModalsContext. Closing uses `closeModalRoute()` in `src/utils/navigation.ts`. Trade route sends signed-out users to Auth. Web export emits the three `[id]` bundles.
- Item 5 is done (01d7ca3). `src/components/ui/` has Button, Card, Input (ref type is `TextInputInstance`), Screen (safe-area), Badge and EmptyState; theme adds `spacing` + typography title/label/small. Marketplace/Trades loading+empty states use EmptyState. Lint is 93 problems (baseline 99). Next: item 6 (Screen/SafeArea adoption, error states, remaining hardcoded strings such as "Explore Discovery Feed", "See all", Wallet tab, alerts, the AppModalsContext `alert(Could not start trade)`, dead tab-bar styles and `activeTab` code, unused eslint-disables in ShopDataContext).
- Item 6 is done (732c0d3). Tab screens, the Wallet tab and the AppModalsContext trade-start alert are in i18n (key prefixes ws*, ps*, ts*); the misleading "Markaziy Bank" wallet claim is gone; dead tab-bar styles are removed. Lint is 81 problems. ALL 6 ITEMS ARE DONE; nothing pushed or merged.
- Phase 4 follow-ups (not done): hardcoded strings remain in NotificationModal, AdminDisputeModal and other modals; the screens still use SafeAreaView rather than the `Screen` primitive; the ShopDataContext eslint-disable is kept on purpose; the ~64 remaining lint errors are pre-existing. Next: the user reviews and merges `phase-4-ui` → `main`, then asks about phase 5 (tests/CI).
- Lint baseline: 101 pre-existing problems (99 after item 2, still 99 after item 4), cleaned up in item 6.
- expo-doctor passes 20/20. The splash config now lives in the expo-splash-screen plugin.

**Status 2026-12-03: APPROVED.** The user said "good to go" and will leave the next session unattended for about 45 minutes. Start at item 1 without asking, work autonomously, commit after each item, and don't push or merge. End with a short report of what got done and what's next. Roadmap: [[project-roadmap]]. Previous phase: [[phase3-plan]].

**Why:** App.tsx is one 2.4k-line component with all state. Phase 5 tests and the Play Store release need real screens and deep links (push tap → trade).
**How to apply:** follow the item order below, one commit per item, on branch `phase-4-ui`. Read App.tsx only in ≤150-line chunks.

## Do first (mobile/AGENTS.md is mandatory)
- `expo` is SDK 58. Fetch https://docs.expo.dev/versions/v58.0.0/, https://docs.expo.dev/llms.txt and https://docs.expo.dev/router/introduction.md (plus the router installation page) BEFORE writing router code. Never install from memory.
- Install with `npx expo install` only. Before marking an item done, run `npx tsc --noEmit`, `npx expo lint` (ESLint isn't set up yet, so lint may offer to configure it; that's fine) and `npx expo-doctor`.
- Routes go in `mobile/src/app/` and `_layout.tsx` defines navigators. Non-route code stays in `src/components|context|...`.
- Never edit android/ios. A new native lib means a new dev/preview build (Expo Go is not enough).

## Survey (2026-12-03)
- **Packages:** `package.json` has `"main": "index.ts"`, and `index.ts` does `registerRootComponent(App)`. Not installed: expo-router, react-native-screens, react-native-safe-area-context, expo-linking, @react-navigation/*.
- **app.json:** `scheme: "trusttag"`. Plugins: expo-web-browser, expo-secure-store, expo-notifications. Add the `expo-router` plugin if the docs say so.
- **App.tsx root:** `App()` = LanguageProvider > AuthProvider > LocationProvider > web phone-frame Views (`styles.webDesktopBackground` / `mobilePhoneFrame`) > `MainApp`. That should become `src/app/_layout.tsx`.
- **`MainApp` (line 51) holds:**
  - `activeTab` state (line 57), with the tab JSX at these lines:

    | Tab | Line |
    |---|---|
    | MARKETPLACE | 298 |
    | MY_TRADES | 455 |
    | WALLET | 871 |
    | PROFILE | 955 |

  - A custom bottom tab bar at about lines 1225–1300.
  - All modals rendered at lines 1301–1392: LocationPicker, ProductDetail, Filter, SellerProfile, EditProfile, AddProduct, ChatTrade, Report, Wallet, AdminDispute, Notification, Auth.
  - Its state lives at lines 57–105: products, favorites, userProfileData, filters, sortBy, userTrades, chatsSubTab, chatFilter, myProducts, sellerProfileId, selectedProduct, activeTradeId, reportTradeId, etc.
  - Styles start at line 1410.
- **Push tap:** an App.tsx effect keyed on `currentUser?.id` calls `listenForTradeTaps(tradeId => setActiveTradeId(tradeId))` (`src/utils/pushNotifications.ts`). Under the router this becomes `router.push('/trade/' + id)`.
- **Component sizes (lines):** AuthModal 2572 (never read whole), AddProductModal 964, ChatTradeModal 884, ProductDetailModal 737, WalletModal 616, Header 560, AdminDisputeModal 512, ReportModal 365, PaymentModal 305, NotificationModal 280, LocationPickerModal 276, SellerProfileModal 258, ProductCard 254, FilterModal 247, EditProfileModal 245, ReviewModal 215, ConfirmModal 142, KingKongGrid 107, SearchBar 105, WebModalFrame 43 (wraps modals on web).
- **Theme:** `src/theme.ts` (100 lines) is a `THEME` object of colors (primary #2563EB, brandNavy #073B63, brandGreen #19AB60, status colors, surfaces) and probably spacing/radius further down. Extend it; don't replace it.

## Item order (one commit each)
1. **Router scaffold.**
   - Install expo-router and its peers per the docs and set `main` to `expo-router/entry`.
   - Create `src/app/_layout.tsx`: the providers from `App()`, the web phone frame, and a Stack.
   - Create `src/app/(tabs)/_layout.tsx`: Tabs (marketplace = index, my-trades, wallet, profile), using the existing icons and i18n labels.
   - At first each tab can render the existing JSX moved out of App.tsx. Delete `index.ts`/`App.tsx` only once nothing imports them.
   - Check that the web build still works (`npm run web`).
2. **Lift shared state.** Shared state (products/favorites refresh, userTrades, profile data) moves into small hooks or a context in `src/context/` or `src/hooks/`, so the tab screens stop needing MainApp. Keep the existing `api` calls unchanged.
3. **Move the tabs out one at a time.** Order: marketplace, my-trades, wallet, profile. Use grep plus offset reads and keep the styles each tab uses.
4. **Modals → routes where a deep link helps.**
   - `trade/[id]` (ChatTradeModal), `product/[id]` (ProductDetailModal), `seller/[id]` (SellerProfileModal).
   - Use presentation: 'modal' if the docs support it.
   - The push tap becomes `router.push`.
   - The others (Filter, Location, Confirm, Report, Payment) can stay in-screen modals.
5. **Design system.** Add tokens (spacing, radius, typography, shadows) to `theme.ts` and primitives in `src/components/ui/` (Button, Card, Input, Screen/SafeArea, Badge, EmptyState). Adopt them screen by screen.
6. **Polish:**
   - Consistent headers and SafeArea.
   - Loading, empty and error states.
   - Remove dead `activeTab` code.
   - All strings in i18n for uz, ru and en.

## Risks
- **App.tsx is 2.4k lines.** Context overflow killed earlier sessions, so commit after each tab.
- **The web build** (react-native-web, WebModalFrame, the phone frame) must keep working.
- **OAuth redirects:** Google and Telegram auth use expo-web-browser and the `trusttag` scheme. Expo Router can intercept redirect URLs as routes, so check `src/services/googleAuth.ts` and add a `+native-intent` or route if needed.
- **AuthContext side effects:** push register on login, unregister on logout. These must stay mounted once in the root layout.

## Git
- Branch `phase-4-ui`, created 2026-12-03 from `phase-3-features` (1b506da plus the docs commit).
- `main` is at bdc2370. Pushing `main` deploys Render, though phase 4 is mobile-only, so a server redeploy is harmless.
- Ask before pushing or merging.

## User to-dos
- 2026-12-03 the user confirmed the Render deploy/health check, that avatar uploads land in Supabase Storage, and that the Supabase key is rotated.
- Testing push on a device is deferred by the user. Don't bring it up or block on it.


## Merged
Phase 4 fast-forwarded to `main` and pushed 2026-12-03 (6de6498, user asked to push to test online). Render redeploys the server only; the mobile web app isn't hosted anywhere yet (mobile/.env API URL = localhost). Next: phase 5 (tests/CI) needs user OK.
Hosting (2026-12-03): web app on Vercel https://trusttag-mobile.vercel.app/ (user-managed, builds from GitHub with EXPO_PUBLIC_API_URL=Render); backend https://trusttag-dqgl.onrender.com (/health). Added mobile/vercel.json SPA rewrite (35ee6e6) so deep links like /trade/:id don't 404 — assumes Vercel Root Directory = mobile.
