// ─── Mock data module for the standalone reference viewer ─────────────────────
// Reconstructed to satisfy the imports used across InspectionDetail.tsx,
// InspectionReport.tsx, Inspections.tsx and MyInspections.tsx. Shapes were
// inferred directly from how each field is read/written in those files.

export type PointStatus = "Pass" | "Doubt" | "Fail" | "N/R";
export type InspectionPointType = "Dimension" | "Visual" | "Test/Reports";
export type InspectionStatus = "in-progress" | "awaiting-review" | "verified" | "rework";
export type InspectionType = "Client Sample" | "Production Sample" | "Supplier Sample";

export interface DimensionPoint {
  id: string;
  type: "Dimension";
  parameterName: string;
  instrument: string;
  minRequired: number;
  maxRequired: number;
  observations: (number | null)[];
  photos: string[];
  status: PointStatus;
  comment?: string;
}

export interface VisualPoint {
  id: string;
  type: "Visual";
  parameterName: string;
  instrument: string;
  photo: string;
  status: PointStatus;
  comment?: string;
}

export interface TestReportPoint {
  id: string;
  type: "Test/Reports";
  parameterName: string;
  status: PointStatus;
  nrReason?: string;
  comment?: string;
  reportFile?: string;
}

export type InspectionPoint = DimensionPoint | VisualPoint | TestReportPoint;

export interface Inspection {
  id: string;
  title: string;
  type: InspectionType;
  status: InspectionStatus;
  assemblyName: string;
  partNumber: string;
  customerName?: string;
  vendorName?: string;
  qty: number;
  totalSamples: number;
  itemCode: string;
  rmGrade: string;
  heatNo: string;
  createdBy: string;
  createdByAvatar: string;
  createdAt: string;
  /** Last time the inspection was touched. Falls back to createdAt when absent. */
  updatedAt?: string;
  /** Card thumbnail — part drawing preferred, assembly photo as fallback. */
  drawingThumbnail?: string;
  assemblyThumbnail?: string;
  points: InspectionPoint[];
  reviewOutcome?: "verified" | "rework";
  reviewerName?: string;
  reviewerComment?: string;
  pdfFile?: string;
}

export interface QualityRequirementParameter {
  id: string;
  name: string;
  type: InspectionPointType;
  min?: number;
  max?: number;
  instrument?: string;
}

export interface QualityRequirement {
  id: string;
  assemblyName: string;
  templateCreated: boolean;
  lastSynced?: string;
  parameters: QualityRequirementParameter[];
}

export interface Reviewer {
  id: string;
  name: string;
  role: string;
}

// Sample publicly-available PDF used as placeholder drawing content.
export const SAMPLE_DRAWING_URL = "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf";
// Sample publicly-available PDF used as placeholder test/report content.
export const SAMPLE_REPORT_URL = "https://www.africau.edu/images/default/sample.pdf";

export const CURRENT_USER = {
  id: "u1",
  name: "Aniket Sandhan",
  avatar: "AS",
};

export const REVIEWERS: Reviewer[] = [
  { id: "r1", name: "Priya Sharma", role: "QC Lead" },
  { id: "r2", name: "Rohan Mehta", role: "Quality Manager" },
  { id: "r3", name: "Sneha Iyer", role: "Senior Inspector" },
];

// Sample publicly-available reference photos, one per sample slot (S1–S10).
function samplePhotos(seed: string): string[] {
  return Array.from({ length: 10 }, (_, i) => `https://picsum.photos/seed/${seed}-s${i + 1}/240/160`);
}

const dimensionPoint = (
  overrides: Partial<DimensionPoint> = {}
): DimensionPoint => ({
  id: `p-${Math.random().toString(36).slice(2, 8)}`,
  type: "Dimension",
  parameterName: "Bore Diameter",
  instrument: "Vernier Caliper",
  minRequired: 24.8,
  maxRequired: 25.2,
  observations: [25.01, 25.04, 24.98, 25.02, 25.0, 24.99, 25.03, 24.97, 25.05, 25.01],
  photos: samplePhotos("bore-diameter"),
  status: "Pass",
  comment: "",
  ...overrides,
});

const visualPoint = (overrides: Partial<VisualPoint> = {}): VisualPoint => ({
  id: `p-${Math.random().toString(36).slice(2, 8)}`,
  type: "Visual",
  parameterName: "Surface Finish",
  instrument: "Visual / Magnifier",
  photo: "",
  status: "Pass",
  comment: "",
  ...overrides,
});

const testPoint = (overrides: Partial<TestReportPoint> = {}): TestReportPoint => ({
  id: `p-${Math.random().toString(36).slice(2, 8)}`,
  type: "Test/Reports",
  parameterName: "Material Certificate",
  status: "Pass",
  comment: "",
  ...overrides,
});

export const INSPECTIONS: Inspection[] = [
  {
    id: "insp-1",
    title: "Cylinder Head A-209 — Incoming QC",
    type: "Production Sample",
    status: "awaiting-review",
    assemblyName: "Cylinder Head A-209",
    partNumber: "CH-209-A",
    qty: 50,
    totalSamples: 5,
    itemCode: "ITM-2091",
    rmGrade: "EN24",
    heatNo: "HT-88213",
    createdBy: CURRENT_USER.name,
    createdByAvatar: CURRENT_USER.avatar,
    createdAt: "2026-07-10T09:15:00Z",
    updatedAt: "2026-07-19T11:05:00Z",
    points: [
      dimensionPoint({ parameterName: "Bore Diameter" }),
      dimensionPoint({
        parameterName: "Bolt Hole Depth",
        minRequired: 11.5,
        maxRequired: 12.0,
        observations: [11.8, 11.9, 11.7, 11.85, 11.82, 11.52, 11.95, 11.88, 11.6, 11.9],
        photos: samplePhotos("bolt-hole-depth"),
        status: "Doubt",
        comment: "One sample marginally close to lower limit.",
      }),
      visualPoint({ parameterName: "Casting Surface" }),
      testPoint({ parameterName: "Material Certificate", status: "N/R", nrReason: "Vendor certificate pending upload" }),
    ],
    reviewerName: "Priya Sharma",
  },
  {
    id: "insp-2",
    title: "Crankshaft A-208 — Client Sample",
    type: "Client Sample",
    status: "verified",
    assemblyName: "Crankshaft A-208",
    partNumber: "CS-208-B",
    customerName: "Tata Motors",
    qty: 10,
    totalSamples: 5,
    itemCode: "ITM-2082",
    rmGrade: "EN19",
    heatNo: "HT-77410",
    createdBy: "Rohan Mehta",
    createdByAvatar: "RM",
    createdAt: "2026-07-08T13:40:00Z",
    updatedAt: "2026-07-12T09:30:00Z",
    points: [
      dimensionPoint({
        parameterName: "Journal Diameter",
        minRequired: 49.9,
        maxRequired: 50.1,
        observations: [50.01, 49.98, 50.03, 49.95, 50.0, 50.02, 49.97, 50.04, 49.99, 50.01],
        photos: samplePhotos("journal-diameter"),
      }),
      visualPoint({ parameterName: "Fillet Radius Finish" }),
      testPoint({ parameterName: "Hardness Report", reportFile: SAMPLE_REPORT_URL }),
    ],
    reviewOutcome: "verified",
    reviewerName: "Sneha Iyer",
    reviewerComment: "All samples within spec. Approved for dispatch.",
    pdfFile: "crankshaft-a208-drawing.pdf",
  },
  {
    id: "insp-3",
    title: "Gearbox Assembly A-207 — Supplier Sample",
    type: "Supplier Sample",
    status: "rework",
    assemblyName: "Gearbox Assembly A-207",
    partNumber: "GB-207-C",
    vendorName: "Precision Forge Pvt Ltd",
    qty: 25,
    totalSamples: 5,
    itemCode: "ITM-2073",
    rmGrade: "20MnCr5",
    heatNo: "HT-66192",
    createdBy: "Sneha Iyer",
    createdByAvatar: "SI",
    createdAt: "2026-07-05T08:00:00Z",
    updatedAt: "2026-07-20T16:45:00Z",
    points: [
      dimensionPoint({
        parameterName: "Shaft Runout",
        minRequired: 0,
        maxRequired: 0.05,
        observations: [0.08, 0.06, 0.09, 0.07, 0.08, 0.075, 0.065, 0.085, 0.09, 0.07],
        photos: samplePhotos("shaft-runout"),
        status: "Fail",
        comment: "Consistently out of tolerance across samples.",
      }),
      visualPoint({ parameterName: "Gear Tooth Finish", status: "Fail", comment: "Visible tool marks on 3 of 5 samples." }),
    ],
    reviewOutcome: "rework",
    reviewerName: "Priya Sharma",
    reviewerComment: "Runout and tooth finish out of spec — please rework and resubmit.",
  },
  {
    id: "insp-4",
    title: "Valve Train A-211 — Production Sample",
    type: "Production Sample",
    status: "in-progress",
    assemblyName: "Valve Train A-211",
    partNumber: "VT-211-A",
    qty: 15,
    totalSamples: 5,
    itemCode: "ITM-2114",
    rmGrade: "EN8",
    heatNo: "HT-55081",
    createdBy: CURRENT_USER.name,
    createdByAvatar: CURRENT_USER.avatar,
    createdAt: "2026-07-14T11:20:00Z",
    updatedAt: "2026-07-21T08:20:00Z",
    points: [
      dimensionPoint({
        parameterName: "Valve Stem Diameter",
        observations: [25.0, 25.02, 24.99, 25.01, 24.97, 25.03, 25.0, 24.98, 25.04, 25.01],
        photos: samplePhotos("valve-stem-diameter"),
      }),
    ],
  },
  {
    id: "insp-5",
    title: "Piston Assembly A-212 — Production Sample",
    type: "Production Sample",
    status: "verified",
    assemblyName: "Piston Assembly A-212",
    partNumber: "PA-212-A",
    qty: 20,
    totalSamples: 5,
    itemCode: "ITM-2125",
    rmGrade: "A356",
    heatNo: "HT-91027",
    createdBy: CURRENT_USER.name,
    createdByAvatar: CURRENT_USER.avatar,
    createdAt: "2026-07-02T10:05:00Z",
    updatedAt: "2026-07-06T17:00:00Z",
    points: [
      dimensionPoint({
        parameterName: "Piston Diameter",
        minRequired: 78.9,
        maxRequired: 79.1,
        observations: [79.0, 79.02, 78.98, 79.01, 78.99, 79.03, 78.97, 79.0, 79.02, 78.99],
        photos: samplePhotos("piston-diameter"),
      }),
      visualPoint({ parameterName: "Ring Groove Finish" }),
    ],
    reviewOutcome: "verified",
    reviewerName: "Rohan Mehta",
    reviewerComment: "All samples within spec. Approved.",
  },
  {
    id: "insp-6",
    title: "Camshaft A-213 — Supplier Sample",
    type: "Supplier Sample",
    status: "rework",
    assemblyName: "Camshaft A-213",
    partNumber: "CM-213-B",
    vendorName: "ForgeMax Ltd.",
    qty: 12,
    totalSamples: 5,
    itemCode: "ITM-2136",
    rmGrade: "EN40B",
    heatNo: "HT-40218",
    createdBy: CURRENT_USER.name,
    createdByAvatar: CURRENT_USER.avatar,
    createdAt: "2026-06-29T15:30:00Z",
    updatedAt: "2026-07-18T10:15:00Z",
    points: [
      dimensionPoint({
        parameterName: "Lobe Lift",
        minRequired: 9.4,
        maxRequired: 9.6,
        observations: [9.3, 9.28, 9.35, 9.31, 9.29, 9.32, 9.27, 9.34, 9.3, 9.29],
        photos: samplePhotos("lobe-lift"),
        status: "Fail",
        comment: "Lobe lift consistently below minimum across samples.",
      }),
    ],
    reviewOutcome: "rework",
    reviewerName: "Priya Sharma",
    reviewerComment: "Lobe lift out of spec — please rework and resubmit.",
  },
  {
    id: "insp-7",
    title: "Timing Chain Assembly A-214 — Client Sample",
    type: "Client Sample",
    status: "awaiting-review",
    assemblyName: "Timing Chain Assembly A-214",
    partNumber: "TC-214-A",
    customerName: "Mahindra & Mahindra",
    qty: 8,
    totalSamples: 5,
    itemCode: "ITM-2147",
    rmGrade: "16MnCr5",
    heatNo: "HT-51730",
    createdBy: "Rohan Mehta",
    createdByAvatar: "RM",
    createdAt: "2026-07-15T09:40:00Z",
    updatedAt: "2026-07-17T13:25:00Z",
    points: [
      dimensionPoint({
        parameterName: "Chain Pitch",
        minRequired: 7.9,
        maxRequired: 8.1,
        observations: [8.0, 8.01, 7.99, 8.02, 7.98, 8.0, 8.01, 7.99, 8.0, 8.02],
        photos: samplePhotos("chain-pitch"),
      }),
      testPoint({ parameterName: "Material Certificate" }),
    ],
    reviewerName: CURRENT_USER.name,
  },
  {
    id: "insp-8",
    title: "Oil Pump Housing A-215 — Incoming QC",
    type: "Production Sample",
    status: "awaiting-review",
    assemblyName: "Oil Pump Housing A-215",
    partNumber: "OP-215-C",
    qty: 30,
    totalSamples: 5,
    itemCode: "ITM-2158",
    rmGrade: "AlSi9Cu3",
    heatNo: "HT-33809",
    createdBy: "Sneha Iyer",
    createdByAvatar: "SI",
    createdAt: "2026-07-16T14:10:00Z",
    updatedAt: "2026-07-20T09:50:00Z",
    points: [
      dimensionPoint({
        parameterName: "Bore Concentricity",
        minRequired: 0,
        maxRequired: 0.03,
        observations: [0.02, 0.018, 0.021, 0.019, 0.022, 0.017, 0.02, 0.019, 0.021, 0.018],
        photos: samplePhotos("bore-concentricity"),
      }),
      visualPoint({ parameterName: "Housing Surface" }),
    ],
    reviewerName: CURRENT_USER.name,
  },
];

// Inspections awaiting review where the current user is the assigned reviewer.
export const TO_VERIFY_INSPECTIONS: Inspection[] = INSPECTIONS.filter(
  (i) => i.status === "awaiting-review" && i.reviewerName === CURRENT_USER.name
);

export const QUALITY_REQUIREMENTS: QualityRequirement[] = [
  {
    id: "qr-1",
    assemblyName: "Cylinder Head A-209",
    templateCreated: true,
    lastSynced: "2026-07-12T10:00:00Z",
    parameters: [
      { id: "qp-1", name: "Bore Diameter", type: "Dimension", min: 24.8, max: 25.2, instrument: "Vernier Caliper" },
      { id: "qp-2", name: "Casting Surface", type: "Visual", instrument: "Visual / Magnifier" },
      { id: "qp-3", name: "Material Certificate", type: "Test/Reports" },
    ],
  },
  {
    id: "qr-2",
    assemblyName: "Crankshaft A-208",
    templateCreated: true,
    lastSynced: "2026-07-09T16:30:00Z",
    parameters: [
      { id: "qp-4", name: "Journal Diameter", type: "Dimension", min: 49.9, max: 50.1, instrument: "Micrometer" },
      { id: "qp-5", name: "Hardness Report", type: "Test/Reports" },
    ],
  },
  {
    id: "qr-3",
    assemblyName: "Gearbox Assembly A-207",
    templateCreated: false,
    parameters: [],
  },
];

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string; label: string }> = {
  "in-progress": { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20", label: "In Progress" },
  "awaiting-review": { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", label: "Awaiting Review" },
  verified: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", label: "Verified" },
  rework: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20", label: "Rework" },
};

export function statusColor(status: string) {
  return STATUS_COLORS[status] ?? STATUS_COLORS["in-progress"];
}

// ─── Card status ──────────────────────────────────────────────────────────────
// Cards carry a binary state — Verified or Unverified. The workflow stage
// (awaiting review / rework) rides along as a small secondary tag instead of
// being a status of its own. Filters still use the full InspectionStatus set.

const CARD_STATUS = {
  // `icon` fills the glyph's circle and darkens its stroke, giving the solid
  // badge look rather than lucide's default outline.
  verified: {
    bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20",
    label: "Verified", icon: "fill-emerald-400 text-[#13161e]",
  },
  unverified: {
    bg: "bg-[#2a2d35]", text: "text-[#9ca3af]", border: "border-[#3a3d45]",
    label: "Unverified", icon: "fill-[#6b7280] text-[#1a1d26]",
  },
};

export function cardStatusColor(status: InspectionStatus) {
  return status === "verified" ? CARD_STATUS.verified : CARD_STATUS.unverified;
}

// Small, low-emphasis tag shown next to an Unverified card to say where it sits
// in the workflow. Returns null when there is no stage worth calling out.
const STAGE_TAGS: Partial<Record<InspectionStatus, { label: string; text: string; bg: string; border: string; dot: string }>> = {
  "awaiting-review": { label: "Awaiting Review", text: "text-amber-400/80", bg: "bg-amber-500/5", border: "border-amber-500/15", dot: "bg-amber-400/70" },
  rework: { label: "Rework", text: "text-rose-400/80", bg: "bg-rose-500/5", border: "border-rose-500/15", dot: "bg-rose-400/70" },
};

export function stageTag(status: InspectionStatus) {
  return status === "verified" ? null : STAGE_TAGS[status] ?? null;
}

// ─── Card thumbnail ───────────────────────────────────────────────────────────
// Part drawing first, assembly photo when there is no drawing. The generated
// placeholder is deterministic per part so a card keeps the same image.

export function inspectionThumbnail(i: Inspection) {
  if (i.drawingThumbnail) return i.drawingThumbnail;
  if (i.assemblyThumbnail) return i.assemblyThumbnail;
  const seed = (i.partNumber || i.assemblyName || i.id).toLowerCase().replace(/\s+/g, "-");
  return `https://picsum.photos/seed/${seed}-drawing/96/96`;
}

// ─── Ordering ─────────────────────────────────────────────────────────────────

export function lastUpdatedAt(i: Inspection) {
  return i.updatedAt ?? i.createdAt;
}

/** Newest-touched first. Does not mutate the input. */
export function sortByLastUpdated(list: Inspection[]) {
  return [...list].sort(
    (a, b) => new Date(lastUpdatedAt(b)).getTime() - new Date(lastUpdatedAt(a)).getTime()
  );
}

const POINT_STATUS_COLORS: Record<string, { bg: string; text: string; border: string; label: string; dot: string }> = {
  Pass: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", label: "Pass", dot: "bg-emerald-400" },
  Doubt: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", label: "Doubt", dot: "bg-amber-400" },
  Fail: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20", label: "Fail", dot: "bg-red-400" },
  "N/R": { bg: "bg-[#2a2d35]", text: "text-[#9ca3af]", border: "border-[#3a3d45]", label: "N/R", dot: "bg-[#6b7280]" },
};

export function pointStatusColor(status: string) {
  return POINT_STATUS_COLORS[status] ?? POINT_STATUS_COLORS["N/R"];
}

export function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
