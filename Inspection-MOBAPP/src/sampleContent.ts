// Static sample content for previewing these screens — not a data layer.
// Nothing here is fetched, mutated, sorted, or validated; every screen just
// reads plain arrays and renders them. Mirrors the flavour of the web app's
// mock inspections (same assemblies/part numbers) so both apps look like
// they belong to the same product, without replicating its status-derivation
// or filtering logic.

import type { PointStatus, CardStatus } from "./theme";

export type PointType = "Dimension" | "Visual" | "Test/Reports";

export interface SamplePoint {
  id: string;
  parameterName: string;
  type: PointType;
  status: PointStatus;
  instrument?: string;
  minRequired?: number;
  maxRequired?: number;
  observations?: (number | null)[];
  photos?: string[];
  comment?: string;
  nrReason?: string;
}

export interface SampleInspection {
  id: string;
  title: string;
  assemblyName: string;
  partNumber: string;
  type: "Client Sample" | "Production Sample" | "Supplier Sample";
  cardStatus: CardStatus;
  stageTag: "Awaiting Review" | "Rework" | null;
  assignedToMe: boolean; // drives the "Pending Review" grouping on My Inspections
  date: string;
  vendorName?: string;
  customerName?: string;
  qty: number;
  totalSamples: number;
  itemCode: string;
  rmGrade: string;
  heatNo: string;
  createdBy: string;
  createdAt: string;
  reviewer?: string;
  reviewerComment?: string;
  reviewOutcome?: "verified" | "rework";
  points: SamplePoint[];
}

function photos(seed: string, n = 6): string[] {
  return Array.from({ length: n }, (_, i) => `https://picsum.photos/seed/${seed}-s${i + 1}/240/160`);
}

export function thumbnail(seed: string): string {
  return `https://picsum.photos/seed/${seed}-drawing/96/96`;
}

export const SAMPLE_INSPECTIONS: SampleInspection[] = [
  {
    id: "insp-1",
    title: "Cylinder Head A-209 — Incoming QC",
    assemblyName: "Cylinder Head A-209",
    partNumber: "CH-209-A",
    type: "Production Sample",
    cardStatus: "unverified",
    stageTag: "Awaiting Review",
    assignedToMe: true,
    date: "19 Jul 2026",
    qty: 50,
    totalSamples: 5,
    itemCode: "ITM-2091",
    rmGrade: "EN24",
    heatNo: "HT-88213",
    createdBy: "Aniket Sandhan",
    createdAt: "10 Jul 2026, 09:15 am",
    reviewer: "Priya Sharma",
    points: [
      {
        id: "p1", parameterName: "Bore Diameter", type: "Dimension", status: "Pass",
        instrument: "Vernier Caliper", minRequired: 24.8, maxRequired: 25.2,
        observations: [25.01, 25.04, 24.98, 25.02, 25.0, 24.99],
        photos: photos("bore-diameter"),
      },
      {
        id: "p2", parameterName: "Bolt Hole Depth", type: "Dimension", status: "Doubt",
        instrument: "Vernier Caliper", minRequired: 11.5, maxRequired: 12.0,
        observations: [11.8, 11.9, 11.7, 11.85, 11.82, 11.52],
        photos: photos("bolt-hole-depth"),
        comment: "One sample marginally close to lower limit.",
      },
      { id: "p3", parameterName: "Casting Surface", type: "Visual", status: "Pass", instrument: "Visual / Magnifier" },
      { id: "p4", parameterName: "Material Certificate", type: "Test/Reports", status: "N/A", nrReason: "Vendor certificate pending upload" },
    ],
  },
  {
    id: "insp-2",
    title: "Crankshaft A-208 — Client Sample",
    assemblyName: "Crankshaft A-208",
    partNumber: "CS-208-B",
    type: "Client Sample",
    cardStatus: "verified",
    stageTag: null,
    assignedToMe: false,
    date: "12 Jul 2026",
    customerName: "Tata Motors",
    qty: 10,
    totalSamples: 5,
    itemCode: "ITM-2082",
    rmGrade: "EN19",
    heatNo: "HT-77410",
    createdBy: "Rohan Mehta",
    createdAt: "08 Jul 2026, 01:40 pm",
    reviewer: "Sneha Iyer",
    reviewerComment: "All samples within spec. Approved for dispatch.",
    reviewOutcome: "verified",
    points: [
      {
        id: "p1", parameterName: "Journal Diameter", type: "Dimension", status: "Pass",
        instrument: "Micrometer", minRequired: 49.9, maxRequired: 50.1,
        observations: [50.01, 49.98, 50.03, 49.95, 50.0, 50.02],
        photos: photos("journal-diameter"),
      },
      { id: "p2", parameterName: "Fillet Radius Finish", type: "Visual", status: "Pass", instrument: "Visual / Magnifier" },
      { id: "p3", parameterName: "Hardness Report", type: "Test/Reports", status: "Pass" },
    ],
  },
  {
    id: "insp-3",
    title: "Gearbox Assembly A-207 — Supplier Sample",
    assemblyName: "Gearbox Assembly A-207",
    partNumber: "GB-207-C",
    type: "Supplier Sample",
    cardStatus: "unverified",
    stageTag: "Rework",
    assignedToMe: false,
    date: "20 Jul 2026",
    vendorName: "Precision Forge Pvt Ltd",
    qty: 25,
    totalSamples: 5,
    itemCode: "ITM-2073",
    rmGrade: "20MnCr5",
    heatNo: "HT-66192",
    createdBy: "Sneha Iyer",
    createdAt: "05 Jul 2026, 08:00 am",
    reviewer: "Priya Sharma",
    reviewerComment: "Runout and tooth finish out of spec — please rework and resubmit.",
    reviewOutcome: "rework",
    points: [
      {
        id: "p1", parameterName: "Shaft Runout", type: "Dimension", status: "Fail",
        instrument: "Dial Indicator", minRequired: 0, maxRequired: 0.05,
        observations: [0.08, 0.06, 0.09, 0.07, 0.08, 0.075],
        photos: photos("shaft-runout"),
        comment: "Consistently out of tolerance across samples.",
      },
      { id: "p2", parameterName: "Gear Tooth Finish", type: "Visual", status: "Fail", instrument: "Visual / Magnifier", comment: "Visible tool marks on 3 of 5 samples." },
    ],
  },
  {
    id: "insp-4",
    title: "Valve Train A-211 — Production Sample",
    assemblyName: "Valve Train A-211",
    partNumber: "VT-211-A",
    type: "Production Sample",
    cardStatus: "unverified",
    stageTag: null,
    assignedToMe: false,
    date: "21 Jul 2026",
    qty: 15,
    totalSamples: 5,
    itemCode: "ITM-2114",
    rmGrade: "EN8",
    heatNo: "HT-55081",
    createdBy: "Aniket Sandhan",
    createdAt: "14 Jul 2026, 11:20 am",
    points: [
      {
        id: "p1", parameterName: "Valve Stem Diameter", type: "Dimension", status: "Pass",
        instrument: "Micrometer", minRequired: 24.8, maxRequired: 25.2,
        observations: [25.0, 25.02, 24.99, 25.01, 24.97, 25.03],
        photos: photos("valve-stem-diameter"),
      },
    ],
  },
  {
    id: "insp-6",
    title: "Camshaft A-213 — Supplier Sample",
    assemblyName: "Camshaft A-213",
    partNumber: "CM-213-B",
    type: "Supplier Sample",
    cardStatus: "unverified",
    stageTag: "Rework",
    assignedToMe: false,
    date: "18 Jul 2026",
    vendorName: "ForgeMax Ltd.",
    qty: 12,
    totalSamples: 5,
    itemCode: "ITM-2136",
    rmGrade: "EN40B",
    heatNo: "HT-40218",
    createdBy: "Aniket Sandhan",
    createdAt: "29 Jun 2026, 03:30 pm",
    reviewer: "Priya Sharma",
    reviewerComment: "Lobe lift out of spec — please rework and resubmit.",
    reviewOutcome: "rework",
    points: [
      {
        id: "p1", parameterName: "Lobe Lift", type: "Dimension", status: "Fail",
        instrument: "Dial Indicator", minRequired: 9.4, maxRequired: 9.6,
        observations: [9.3, 9.28, 9.35, 9.31, 9.29, 9.32],
        photos: photos("lobe-lift"),
        comment: "Lobe lift consistently below minimum across samples.",
      },
    ],
  },
  {
    id: "insp-7",
    title: "Timing Chain Assembly A-214 — Client Sample",
    assemblyName: "Timing Chain Assembly A-214",
    partNumber: "TC-214-A",
    type: "Client Sample",
    cardStatus: "unverified",
    stageTag: "Awaiting Review",
    assignedToMe: true,
    date: "17 Jul 2026",
    customerName: "Mahindra & Mahindra",
    qty: 8,
    totalSamples: 5,
    itemCode: "ITM-2147",
    rmGrade: "16MnCr5",
    heatNo: "HT-51730",
    createdBy: "Rohan Mehta",
    createdAt: "15 Jul 2026, 09:40 am",
    reviewer: "Aniket Sandhan",
    points: [
      {
        id: "p1", parameterName: "Chain Pitch", type: "Dimension", status: "Pass",
        instrument: "Vernier Caliper", minRequired: 7.9, maxRequired: 8.1,
        observations: [8.0, 8.01, 7.99, 8.02, 7.98, 8.0],
        photos: photos("chain-pitch"),
      },
      { id: "p2", parameterName: "Material Certificate", type: "Test/Reports", status: "Pass" },
    ],
  },
  {
    id: "insp-8",
    title: "Oil Pump Housing A-215 — Incoming QC",
    assemblyName: "Oil Pump Housing A-215",
    partNumber: "OP-215-C",
    type: "Production Sample",
    cardStatus: "unverified",
    stageTag: "Awaiting Review",
    assignedToMe: true,
    date: "20 Jul 2026",
    qty: 30,
    totalSamples: 5,
    itemCode: "ITM-2158",
    rmGrade: "AlSi9Cu3",
    heatNo: "HT-33809",
    createdBy: "Sneha Iyer",
    createdAt: "16 Jul 2026, 02:10 pm",
    reviewer: "Aniket Sandhan",
    points: [
      {
        id: "p1", parameterName: "Bore Concentricity", type: "Dimension", status: "Pass",
        instrument: "CMM", minRequired: 0, maxRequired: 0.03,
        observations: [0.02, 0.018, 0.021, 0.019, 0.022, 0.017],
        photos: photos("bore-concentricity"),
      },
      { id: "p2", parameterName: "Housing Surface", type: "Visual", status: "Pass", instrument: "Visual / Magnifier" },
    ],
  },
];

export const QUALITY_REQUIREMENTS = [
  {
    id: "qr-1",
    assemblyName: "Cylinder Head A-209",
    templateCreated: true,
    lastSynced: "12 Jul 2026",
    parameters: [
      { id: "qp-1", name: "Bore Diameter", type: "Dimension" as PointType, min: 24.8, max: 25.2, instrument: "Vernier Caliper" },
      { id: "qp-2", name: "Casting Surface", type: "Visual" as PointType, instrument: "Visual / Magnifier" },
      { id: "qp-3", name: "Material Certificate", type: "Test/Reports" as PointType },
    ],
  },
  {
    id: "qr-2",
    assemblyName: "Crankshaft A-208",
    templateCreated: true,
    lastSynced: "09 Jul 2026",
    parameters: [
      { id: "qp-4", name: "Journal Diameter", type: "Dimension" as PointType, min: 49.9, max: 50.1, instrument: "Micrometer" },
      { id: "qp-5", name: "Hardness Report", type: "Test/Reports" as PointType },
    ],
  },
  {
    id: "qr-3",
    assemblyName: "Gearbox Assembly A-207",
    templateCreated: false,
    lastSynced: undefined as string | undefined,
    parameters: [] as { id: string; name: string; type: PointType; min?: number; max?: number; instrument?: string }[],
  },
];

export const CURRENT_USER = { name: "Aniket Sandhan", avatar: "AS" };
export const REVIEWERS = [
  { id: "r1", name: "Priya Sharma", role: "QC Lead" },
  { id: "r2", name: "Rohan Mehta", role: "Quality Manager" },
  { id: "r3", name: "Sneha Iyer", role: "Senior Inspector" },
];
export const SAMPLE_DRAWING_URL = "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf";
// A distinct sample PDF used to stand in for a Test/Reports point's report.
export const SAMPLE_REPORT_URL = "https://www.africau.edu/images/default/sample.pdf";

// Seed list for the instrument dropdown on the Edit Parameter screen. A real
// build would fetch this (and persist user-added instruments) from a DB;
// here it's a static starter set that the creatable dropdown adds onto.
export const INSTRUMENTS = [
  "Vernier Caliper",
  "Micrometer",
  "Dial Indicator",
  "Height Gauge",
  "Bore Gauge",
  "CMM",
  "Depth Gauge",
  "Visual / Magnifier",
];

// A deterministic placeholder image used to stand in for a captured/uploaded
// sample photo (UI-only — no real camera or file picker wired up yet).
export function samplePhotoFor(seed: string): string {
  return `https://picsum.photos/seed/${seed}/480/360`;
}
