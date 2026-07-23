// Colour values mirrored from the web app's dark palette (see
// Inspection-Webapp/src/data/inspectionData.ts and the arbitrary-value
// classes used throughout its screens). Screens here use the identical
// Tailwind arbitrary-value classes (bg-[#1a1d26], text-[#9ca3af], ...) so the
// two apps stay visually identical. This file only holds the same values as
// plain hex strings, for the few spots that need a literal colour rather
// than a className — the SVG tolerance chart and lucide `color` props.

export const hex = {
  bg: "#13161e",
  surface: "#1a1d26",
  surface2: "#232733",
  border: "#2a2d35",
  border2: "#3a3f4c",
  muted: "#6b7280",
  subtle: "#9ca3af",
  text: "#d1d5db",
  accent: "#D99E02",
  accentHover: "#E8B422",
  white: "#ffffff",
  green: "#34d399",
  amber: "#fbbf24",
  red: "#f87171",
};

export type PointStatus = "Pass" | "Doubt" | "Fail" | "N/A";
export type CardStatus = "verified" | "unverified";

// Point status → Tailwind classes + a literal dot colour, matching
// pointStatusColor() on the web.
export const pointStatusStyle: Record<PointStatus, { bg: string; text: string; border: string; dot: string }> = {
  Pass: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", dot: hex.green },
  Doubt: { bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", dot: hex.amber },
  Fail: { bg: "bg-red-500/10", text: "text-red-400", border: "border-red-500/20", dot: hex.red },
  "N/A": { bg: "bg-[#2a2d35]", text: "text-[#9ca3af]", border: "border-[#3a3d45]", dot: hex.muted },
};

// Card status → Tailwind classes, matching cardStatusColor() on the web
// (binary Verified / Unverified, independent of workflow stage).
export const cardStatusStyle: Record<CardStatus, { bg: string; text: string; border: string }> = {
  verified: { bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20" },
  unverified: { bg: "bg-[#2a2d35]", text: "text-[#9ca3af]", border: "border-[#3a3d45]" },
};

// Small secondary tag next to an Unverified card — matching stageTag() on
// the web. Only "Rework" and "Awaiting Review" carry a tag.
export const stageTagStyle = {
  "Awaiting Review": { bg: "bg-amber-500/5", text: "text-amber-400/80", border: "border-amber-500/15" },
  Rework: { bg: "bg-rose-500/5", text: "text-rose-400/80", border: "border-rose-500/15" },
} as const;

export type StageTag = "Awaiting Review" | "Rework" | null;

// The single status shown on a card / detail: the most specific of the
// workflow states. Verified wins; otherwise Rework or Awaiting Review if set;
// otherwise plain Unverified.
export function displayStatus(cardStatus: CardStatus, stageTag: StageTag) {
  if (cardStatus === "verified")
    return { kind: "verified" as const, label: "Verified", bg: "bg-emerald-500/10", text: "text-emerald-400", border: "border-emerald-500/20", dot: hex.green };
  if (stageTag === "Rework")
    return { kind: "rework" as const, label: "Rework", bg: "bg-rose-500/10", text: "text-rose-400", border: "border-rose-500/20", dot: "#fb7185" };
  if (stageTag === "Awaiting Review")
    return { kind: "awaiting" as const, label: "Awaiting Review", bg: "bg-amber-500/10", text: "text-amber-400", border: "border-amber-500/20", dot: hex.amber };
  return { kind: "unverified" as const, label: "Unverified", bg: "bg-[#2a2d35]", text: "text-[#9ca3af]", border: "border-[#3a3d45]", dot: hex.muted };
}
