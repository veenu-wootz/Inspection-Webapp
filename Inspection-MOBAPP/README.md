# Inspection MOBAPP — Reference Viewer (Mobile)

A React Native (Expo) port of [Inspection-Webapp](../Inspection-Webapp) — the
same inspection-workflow screens and flow, adapted for a phone: single-column
layouts, bottom-sheet pickers, full-screen forms, larger touch targets and
type.

This is a **UI-only preview**, same as the web app: everything reads from a
small static sample-content file (`src/sampleContent.ts`). Nothing is fetched,
persisted, or mutated — actions like Create, Send for Review, or Save show a
confirmation and go back, they don't change any list. There's no shared data
layer between this app and Inspection-Webapp; they're independent codebases
that render the same kind of content.

## Running it

```bash
npm install
npm start
```

That prints a QR code in the terminal.

- **iPhone:** open the Camera app and point it at the QR code — it offers to
  open in Expo Go (install Expo Go from the App Store first).
- **Android:** open Expo Go and use its built-in "Scan QR code" option.

Your phone and computer need to be on the same Wi-Fi. If that network blocks
it (common on office Wi-Fi), use `npx expo start --tunnel` instead — slower,
but works over the internet.

Other ways to run it:

```bash
npm run ios       # iOS Simulator (needs Xcode, macOS only)
npm run android   # Android Emulator (needs Android Studio)
npm run web       # react-native-web, in a browser — convenience only
```

### Expo SDK version

This project is pinned to **Expo SDK 54** on purpose. Expo Go on the app
stores only supports up to the latest *released* SDK, and at build time that
was 54 — newer SDKs (55–57) either weren't on the stores yet or weren't
supported by the installed Expo Go. If you upgrade the SDK, make sure the
Expo Go on your test device supports it (Expo Go's profile screen shows the
"Supported SDK" version), or use a development build.

### A note on the web target

`npm run web` runs the same code through `react-native-web`. It's handy for a
quick look without a phone, but it's not the target platform — rendering goes
through the browser's DOM/CSS instead of React Native's Yoga engine, so a few
things behave slightly differently. Treat a real device via Expo Go as the
source of truth.

## Stack

| | |
|---|---|
| Framework | React Native 0.81 (Expo SDK 54) |
| Language | TypeScript 5 |
| Styling | NativeWind v4 (Tailwind classes on RN components) |
| Navigation | React Navigation — a single native-stack; the Mine / All / Template sections are switched by an in-screen segmented control, not a tab navigator |
| Icons | lucide-react-native (see `src/icons.ts` — this package's current major renamed a few icons; that file aliases them back to the names used across the screens) |
| Drawing / report viewer | `react-native-webview` on device (via Google's doc viewer); a plain `<iframe>` on the web target (`DrawingViewer.web.tsx`) |
| Tolerance chart | `react-native-svg`, a near-1:1 port of the web app's SVG chart |
| Worklets | `react-native-reanimated` + `react-native-worklets` are present only because NativeWind's babel integration requires the reanimated plugin — no animations are authored here |

## Screens

One `MainScreen` holds the three sections behind a segmented control
(**Mine / All / Template**), a persistent search + type filter, per-section
status filters, and the app-level bottom bar (Home / My Work / Assemblies /
Activity — presentational only, shown on this screen alone).

Everything else is a pushed screen or a modal on the single root stack:

| Screen | What it is |
|---|---|
| `InspectionDetailScreen` | Header (back · title · send · overflow), details card with the drawing as an attachment, status summary, filterable parameter list (pencil-to-edit rows) |
| `PointDetailScreen` | Parameter detail — zoomable drawing, status/instrument/comment, per-type content (Dimension samples table, Visual photo, Test report preview), bottom prev/next pager, jump-to-parameter sheet |
| `InspectionReportScreen` | Printable report — the web's wide tables become stacked per-parameter cards |
| `CreateInspectionScreen` (modal) | Create / Edit an inspection, and the template detail (shows the template's parameters up top) |
| `EditParameterScreen` (modal) | Add / Edit a parameter — includes two observation-entry variants (inline table and guided capture) |
| `CaptureObservationScreen` (modal) | Guided, one-sample-at-a-time observation capture (photo + value, prev/next, save / save & next) |

## Layout

```
App.tsx                              # entry: SafeAreaProvider + RootNavigator
global.css / tailwind.config.js      # NativeWind
babel.config.js / metro.config.js
src/
├── theme.ts                         # colours + status→style lookups (pointStatusStyle,
│                                     # cardStatusStyle, displayStatus, …)
├── sampleContent.ts                 # static sample data — not a data layer
├── observationStore.ts              # tiny in-memory hand-off for observation capture (DB seam)
├── icons.ts                         # lucide-react-native re-exports under stable names
├── components/                      # Pill, SectionNav, FilterTabs, SearchBar, TypeFilterButton,
│                                     # InspectionCard, TemplateCard, CreateFab, AppBottomBar,
│                                     # BackButton, BottomSheet, FormFields, ToleranceChart,
│                                     # PhotoLightbox, DrawingViewer(.web) / DrawingPreview / DrawingOverlay
├── navigation/                      # types.ts + RootNavigator.tsx (single stack)
└── screens/                         # MainScreen + the pushed/modal screens above
```

## Known limitations

- **No shared state** — every screen reads `sampleContent.ts` directly; nothing
  written in a form persists across screens.
- **Photo capture is simulated** — the camera / library actions attach a
  deterministic placeholder image rather than opening a real picker (wiring
  `expo-image-picker` is the next step).
- **Sample photos & card thumbnails** are `picsum.photos` placeholders; the
  drawing/report is a fixed sample PDF shown through Google's doc viewer
  (`docs.google.com/viewer?embedded=true&url=...`), which needs a network
  connection.
- Several actions confirm-and-return without a real handler (Duplicate,
  Delete) — same spirit as the web app's stubs.

## Setting this project up from scratch (context for future work)

This was built in a sandbox where `registry.npmjs.org` was unreachable, so it
installs via `registry.npmmirror.com` (a public mirror whose tarballs resolve
via `cdn.npmmirror.com`). That workaround lives in a project-local `.npmrc`
which is **not** committed (see `.gitignore`) — on a normal machine you don't
need it; `npm install` against the default registry is correct.
