# Inspection Webapp — Reference Viewer

A front-end reference implementation of a quality-inspection workflow: inspectors
record dimensional, visual and test/report parameters against a part drawing, then
send the inspection for review, where it is either verified or sent back for rework.

This is a **UI prototype**. All data comes from a mock module — there is no backend,
no persistence and no authentication.

## Running locally

Requires Node 18+ (developed against Node 26).

```bash
npm install
npm run dev
```

The dev server is pinned to **http://localhost:5183** in `vite.config.ts`.

Other scripts:

```bash
npm run build     # tsc -b && vite build
npm run preview   # serve the production build
```

## Stack

| | |
|---|---|
| Framework | React 18 |
| Language | TypeScript 5.7 |
| Build | Vite 6 |
| Styling | Tailwind CSS 4 (via `@tailwindcss/vite`) |
| Routing | React Router 7 |
| Icons | lucide-react |

## Screens

Routes are declared in `src/App.tsx`. A dev nav bar is rendered above the app for
jumping between screens.

| Route | Screen | Purpose |
|---|---|---|
| `/` | `Inspections` | Tabbed shell: All Inspections, My Inspections, Quality Requirements |
| `/my-inspections` | `MyInspections` | Standalone list of your reports and assigned reviews |
| `/inspections/:id` | `InspectionDetail` | Inspection metadata, drawing, summary, parameter list |
| `/inspections/:id/report` | `InspectionReport` | Printable report view |
| `/inspections/:id/points/:pointId` | `PointDetail` | One parameter: drawing, tolerance chart, sample photos |

## Domain model

Defined in `src/data/inspectionData.ts`.

An **Inspection** holds metadata (assembly, part number, heat no., quantities) plus a
list of **inspection points** — the parameters being checked. Points are a
discriminated union on `type`:

- **Dimension** — min/max tolerance, up to 10 sample observations, a photo per sample
- **Visual** — instrument and a single photo
- **Test/Reports** — an attached report file, or an N/R reason

Each point carries a `PointStatus` of `Pass | Doubt | Fail | N/R`.

### Inspection status vs. card status

An inspection's stored `InspectionStatus` is one of
`in-progress | awaiting-review | verified | rework`.

Cards do **not** show that value directly. They show a binary
**Verified / Unverified** state (`cardStatusColor`), with the workflow stage riding
along as a small secondary pill (`stageTag`) for *Awaiting Review* and *Rework*.
Filter tabs still operate on the full status set, plus an `unverified` roll-up that
matches everything not yet verified.

### Ordering

Lists sort by `lastUpdatedAt` (`updatedAt`, falling back to `createdAt`), newest
first. Inspections sitting in review are pinned to an **In Review** group above the
list regardless of recency.

## Known limitations

These are deliberate for a prototype, and are the first things to address before
this becomes more than a visual reference:

- **No shared state.** Each screen holds its own `useState(INSPECTIONS)` copy, so an
  edit made on one screen is not visible on another. This needs lifting into a
  context or store.
- **Thumbnails and sample photos are placeholders** from `picsum.photos`, seeded per
  part so they stay stable. Real part-drawing thumbnails need a server-side render;
  `drawingThumbnail` / `assemblyThumbnail` on `Inspection` are where those would go.
- **Drawings are a sample PDF** served from a public URL, not per-part documents.
- `updatedAt` values in the seed data are invented.
- Several actions (Duplicate Inspection, Delete Inspection, photo attach) are wired to
  the UI but have no handler behind them.

## Layout

```
src/
├── App.tsx                    # routes + dev nav
├── main.tsx
├── index.css                  # Tailwind entry
├── data/
│   └── inspectionData.ts      # mock data, types, status/colour/sort helpers
└── screens/
    ├── Inspections.tsx        # tabbed shell + Create modal (exported)
    ├── MyInspections.tsx
    ├── InspectionDetail.tsx   # + Add/Edit Parameter modal (exported)
    ├── InspectionReport.tsx
    └── PointDetail.tsx
```
