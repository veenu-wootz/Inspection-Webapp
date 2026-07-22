# Inspection MOBAPP — Reference Viewer (Mobile)

A React Native (Expo) port of [Inspection-Webapp](../Inspection-Webapp) — the
same inspection-workflow screens and navigation flow, adapted for a phone
screen: single-column layouts, bottom-sheet modals instead of centred
dialogs, larger touch targets and type.

This is a **UI-only preview**, same as the web app: everything reads from a
small static sample-content file (`src/sampleContent.ts`). Nothing is
fetched, persisted, or mutated — actions like Create, Send for Review, or
Save on the edit form show a confirmation and go back, they don't change any
list. There's no shared data layer between this app and Inspection-Webapp;
the two are independent codebases that happen to render the same kind of
content.

## Running it

```bash
npm install
npm start
```

That prints a QR code in the terminal.

- **iPhone:** open the Camera app and point it at the QR code — it offers to
  open in Expo Go (install Expo Go from the App Store first).
- **Android:** open Expo Go and use its built-in "Scan QR code" option.

Your phone and computer need to be on the same Wi-Fi network. If that
network blocks it (common on office Wi-Fi), use `npx expo start --tunnel`
instead — slower, but works over the internet rather than local network.

Other ways to run it:

```bash
npm run ios       # iOS Simulator (needs Xcode, macOS only)
npm run android   # Android Emulator (needs Android Studio)
npm run web       # react-native-web, in a browser — convenience only, see below
```

### A note on the web target

`npm run web` runs the same code through `react-native-web` in a browser.
It's useful for a quick look without a phone, but it's not the target
platform: rendering goes through the browser's DOM/CSS layout instead of
React Native's native Yoga engine, and one or two things behave slightly
differently there as a result (in particular, some flex layouts need the
browser's root element to be told to fill the viewport, which Expo's
generated `index.html` already does). Treat visual review on a real device
via Expo Go as the source of truth; the web target is a convenience, not a
build target this app is meant to ship on.

## Stack

| | |
|---|---|
| Framework | React Native 0.86 (Expo SDK 57) |
| Language | TypeScript 6 |
| Styling | NativeWind v4 (Tailwind classes on RN components) |
| Navigation | React Navigation — bottom tabs, each wrapping its own native-stack |
| Icons | lucide-react-native (see `src/icons.ts` — a few icons were renamed in this package's current major version; that file aliases them back to the names the web app uses) |
| Drawing/report viewer | `react-native-webview` on device; a plain `<iframe>` on the web target (see `src/components/DrawingViewer.web.tsx`) — `react-native-webview` has no web implementation of its own |
| Tolerance chart | `react-native-svg`, a near-1:1 port of the web app's SVG chart |

## Screens

Three bottom tabs, each its own navigation stack so the back button always
returns to the tab you came from:

| Tab | Screen | Mirrors (web) |
|---|---|---|
| My Inspections | `MyInspectionsScreen` | `MyInspectionsTab` — pinned "In Review" group above the rest |
| All Inspections | `AllInspectionsScreen` | `AllInspectionsTab` |
| Quality | `QualityRequirementsScreen` | `QualityRequirementsTab` — expandable assembly cards |

Reachable from any tab:

| Screen | Mirrors (web) |
|---|---|
| `InspectionDetailScreen` | `InspectionDetail` — meta grid, drawing viewer, 4-column status summary, filterable parameter list |
| `PointDetailScreen` | `PointDetail` — drawing/report viewer, tolerance chart, sample photo grid + lightbox, prev/next, jump-to-parameter sheet |
| `InspectionReportScreen` | `InspectionReport` — the web version's wide tables become stacked cards per parameter, since a table doesn't fit a phone width |
| `CreateInspectionScreen` (modal) | `CreateInspectionModal` |
| `EditParameterScreen` (modal) | `AddInspectionPointModal` — used for both Add and Edit |

## Layout

```
App.tsx                          # entry: SafeAreaProvider + RootNavigator
global.css                       # @tailwind directives
tailwind.config.js
babel.config.js / metro.config.js  # NativeWind wiring
src/
├── theme.ts                     # colour values + status→style lookups (mirrors
│                                 # statusColor()/pointStatusColor() on the web)
├── sampleContent.ts              # static sample data — not a data layer
├── icons.ts                     # lucide-react-native re-exports under the web app's names
├── components/                  # Pill, FilterTabs, SearchBar, InspectionCard,
│                                 # BottomSheet, FormFields, ToleranceChart, DrawingViewer(.web)
├── navigation/
│   ├── types.ts                 # stack/tab param lists
│   └── RootNavigator.tsx
└── screens/
```

## Known limitations

- **No shared state**, same as the web app's own limitation — every screen
  reads `sampleContent.ts` directly; nothing written in a form persists.
- **Sample photos** are `picsum.photos` placeholders, same as the web app.
- **The drawing/report viewer** shows a fixed sample PDF via Google's doc
  viewer wrapper (`docs.google.com/viewer?embedded=true&url=...`) on device,
  since Android's WebView can't open a raw PDF URL directly. Needs a network
  connection to Google's viewer service.
- Several actions have no handler behind them by design (Duplicate, Delete,
  photo attach in the edit form) — same spirit as the web app's stubs.

## Setting this project up from scratch (context for future work)

This was built in a sandboxed environment where `registry.npmjs.org` was
unreachable — `npm install` / `npx create-expo-app` failed outright against
the default registry. It was built instead by pointing npm at
`registry.npmmirror.com` (a public npm mirror whose package tarballs resolve
via `cdn.npmmirror.com`, unlike `registry.yarnpkg.com`, whose metadata
responses still point back at the unreachable npmjs.org tarball host). That
workaround lived in a project-local `.npmrc`, which is **not** committed
(see `.gitignore`) — on a normal machine you don't need it; `npm install`
against the default registry is the right thing to do.
