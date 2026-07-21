import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router";
import {
  ArrowLeft, ChevronLeft, ChevronRight, Ruler, Eye, FlaskConical,
  Camera, MessageSquare, X, ListTree, Pencil,
} from "lucide-react";
import {
  INSPECTIONS, pointStatusColor, SAMPLE_DRAWING_URL,
  type DimensionPoint, type VisualPoint, type TestReportPoint, type InspectionPoint,
} from "../data/inspectionData";
import { AddInspectionPointModal } from "./InspectionDetail";

// Shared height for the two side-by-side panels (drawing/report and observations)
// so neither column can stretch the grid row past the other.
const PANEL_H = "xl:h-[600px]";

// ─── Dimension tolerance range chart ───────────────────────────────────────────
// A single horizontal scale from min to max (padded for outliers), with each
// sample observation marked on it — no per-sample x-axis, just "where does
// this value fall on the min/max line".

function DimensionRangeChart({ point }: { point: DimensionPoint }) {
  const width = 520;
  const height = 104;
  const padX = 60;
  const trackY = 46;

  const indexed = point.observations
    .map((o, i) => ({ i, o }))
    .filter((d): d is { i: number; o: number } => d.o !== null);

  const values = [point.minRequired, point.maxRequired, ...indexed.map(d => d.o)];
  const domainMin = Math.min(...values);
  const domainMax = Math.max(...values);
  const pad = (domainMax - domainMin) * 0.2 || 1;
  const lo = domainMin - pad;
  const hi = domainMax + pad;

  const xScale = (v: number) => padX + ((v - lo) / (hi - lo)) * (width - padX * 2);
  const xMin = xScale(point.minRequired);
  const xMax = xScale(point.maxRequired);

  // small vertical jitter so close-together observations don't fully overlap
  const jitter = (i: number) => (i % 3 === 0 ? 0 : i % 3 === 1 ? -11 : 11);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
      {/* base track */}
      <line x1={padX} x2={width - padX} y1={trackY} y2={trackY} stroke="#2a2d35" strokeWidth={3} strokeLinecap="round" />
      {/* tolerance band */}
      <line x1={xMin} x2={xMax} y1={trackY} y2={trackY} stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
      {/* min/max ticks + labels */}
      <line x1={xMin} x2={xMin} y1={trackY - 9} y2={trackY + 9} stroke="#ffffff" strokeWidth={2} />
      <line x1={xMax} x2={xMax} y1={trackY - 9} y2={trackY + 9} stroke="#ffffff" strokeWidth={2} />
      <text x={xMin} y={trackY + 32} textAnchor="middle" fontSize="14" fontWeight={600} fill="#ffffff">Min {point.minRequired}</text>
      <text x={xMax} y={trackY + 32} textAnchor="middle" fontSize="14" fontWeight={600} fill="#ffffff">Max {point.maxRequired}</text>

      {/* observation markers */}
      {indexed.map(d => {
        const inRange = d.o >= point.minRequired && d.o <= point.maxRequired;
        const cx = xScale(d.o);
        const cy = trackY + jitter(d.i);
        const color = inRange ? "#34d399" : "#f87171";
        return (
          <g key={d.i}>
            {cy !== trackY && <line x1={cx} x2={cx} y1={trackY} y2={cy} stroke={color} strokeOpacity={0.5} strokeWidth={1} />}
            <circle cx={cx} cy={cy} r={5} fill={color} stroke="#13161e" strokeWidth={1.5}>
              <title>{`S${d.i + 1}: ${d.o}`}</title>
            </circle>
          </g>
        );
      })}
    </svg>
  );
}

// ─── Point Detail Page ──────────────────────────────────────────────────────

export function PointDetail() {
  const { id, pointId } = useParams<{ id: string; pointId: string }>();
  const navigate = useNavigate();

  // Sample photo viewer — closes on the cross, on backdrop click, or on Esc.
  const [lightbox, setLightbox] = useState<
    { src: string; label: string; value: number | null; inRange: boolean; range: string } | null
  >(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setLightbox(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const [inspections, setInspections] = useState(INSPECTIONS);
  const [showEdit, setShowEdit] = useState(false);

  // Parameter index — jump straight to any point without stepping Prev/Next.
  const [showIndex, setShowIndex] = useState(false);
  const indexRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showIndex) return;
    function onClickOutside(e: MouseEvent) {
      if (indexRef.current && !indexRef.current.contains(e.target as Node)) setShowIndex(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [showIndex]);

  const inspection = inspections.find(i => i.id === id);
  const pointIndex = inspection?.points.findIndex(p => p.id === pointId) ?? -1;
  const point = inspection && pointIndex >= 0 ? inspection.points[pointIndex] : undefined;

  if (!inspection || !point) {
    return (
      <div className="min-h-full bg-[#13161e] flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#9ca3af] text-[15px] mb-4">Inspection point not found</p>
          <button onClick={() => navigate(`/inspections/${id ?? ""}`)} className="px-4 py-2 bg-[#D99E02] text-[#0f1117] rounded-xl text-[13px]">Back to Inspection</button>
        </div>
      </div>
    );
  }

  const pc = pointStatusColor(point.status);
  const typeIcon = point.type === "Dimension" ? <Ruler size={15} className="text-[#D99E02]" /> :
                   point.type === "Visual"    ? <Eye size={15} className="text-cyan-400" /> :
                                                <FlaskConical size={15} className="text-amber-400" />;

  const prevPoint = pointIndex > 0 ? inspection.points[pointIndex - 1] : null;
  const nextPoint = pointIndex < inspection.points.length - 1 ? inspection.points[pointIndex + 1] : null;

  function handleSavePoint(updated: InspectionPoint) {
    setInspections(prev => prev.map(ins =>
      ins.id !== id ? ins : { ...ins, points: ins.points.map(p => p.id === updated.id ? updated : p) }
    ));
    setShowEdit(false);
  }

  // Points grouped by type for the index, keeping their overall numbering.
  const numbered = inspection.points.map((p, i) => ({ p, n: i + 1 }));
  const grouped = (["Dimension", "Visual", "Test/Reports"] as const)
    .map(type => ({ type, items: numbered.filter(x => x.p.type === type) }))
    .filter(g => g.items.length > 0);

  // Test/Reports points with an uploaded report replace the part drawing with that report.
  const testReportPoint = point.type === "Test/Reports" ? (point as TestReportPoint) : null;
  const hasReport = !!testReportPoint?.reportFile;
  const docUrl = hasReport ? testReportPoint!.reportFile! : SAMPLE_DRAWING_URL;
  const docTitle = hasReport ? "Test Report" : "Drawing";
  const docFileName = hasReport
    ? `${testReportPoint!.parameterName.toLowerCase().replace(/\s+/g, "-")}-report.pdf`
    : `part-drawing-${inspection.partNumber || inspection.id}.pdf`;

  return (
    <div className="min-h-full bg-[#13161e] p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[13px] text-[#6b7280] mb-5">
        <Link to="/inspections" className="hover:text-white transition-colors">All Inspections</Link>
        <span>/</span>
        <Link to={`/inspections/${inspection.id}`} className="hover:text-white transition-colors">{inspection.id}</Link>
        <span>/</span>
        <span className="text-[#9ca3af]">{point.parameterName}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-start gap-4">
          <button onClick={() => navigate(`/inspections/${inspection.id}`)}
            className="mt-1 p-2 rounded-xl bg-[#1a1d26] border border-[#2a2d35] text-[#6b7280] hover:text-white transition-colors">
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center border bg-[#1a1d26] border-[#2a2d35]">{typeIcon}</div>
              <h1 className="text-white text-[20px] font-semibold">{point.parameterName}</h1>
            </div>
            <p className="text-[#6b7280] text-[13px] mt-0.5">{point.type} · {inspection.assemblyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Dimension points show status and instrument inside the observations
              card instead; other types have no such card, so keep it here. */}
          {point.type !== "Dimension" && (
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border ${pc.bg} ${pc.text} ${pc.border}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />
              {point.status}
            </span>
          )}
          {/* Parameter index — jump directly to any point */}
          <div className="relative" ref={indexRef}>
            <button onClick={() => setShowIndex(v => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[12px] font-medium transition-colors ${
                showIndex ? "bg-[#232733] text-white"
                          : "text-[#9ca3af] hover:text-white hover:bg-[#1a1d26]"}`}>
              <ListTree size={15} />
              All Parameters
            </button>
            {showIndex && (
              <div className="absolute right-0 top-full mt-2 w-72 max-h-[420px] overflow-y-auto bg-[#1a1d26] border border-[#2a2d35] rounded-xl shadow-2xl z-20 py-2">
                {grouped.map(group => (
                  <div key={group.type} className="mb-1 last:mb-0">
                    <p className="px-3 py-1 text-[#6b7280] text-[10px] font-semibold uppercase tracking-wider">{group.type}</p>
                    {group.items.map(({ p, n }) => {
                      const gc = pointStatusColor(p.status);
                      const active = p.id === point!.id;
                      return (
                        <button key={p.id}
                          onClick={() => { navigate(`/inspections/${inspection!.id}/points/${p.id}`); setShowIndex(false); }}
                          className={`w-full flex items-center gap-2.5 pl-5 pr-3 py-2 text-left text-[13px] transition-colors ${
                            active ? "bg-[#D99E02]/10 text-[#D99E02]" : "text-[#d1d5db] hover:bg-[#1e2130] hover:text-white"}`}>
                          <span className={`w-5 shrink-0 tabular-nums text-[11px] ${active ? "text-[#D99E02]" : "text-[#6b7280]"}`}>{n}.</span>
                          <span className="flex-1 truncate">{p.parameterName}</span>
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${gc.dot}`} title={p.status} />
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center rounded-xl border border-[#3a3f4c] bg-[#232733] overflow-hidden">
            <button disabled={!prevPoint} title={prevPoint?.parameterName}
              onClick={() => prevPoint && navigate(`/inspections/${inspection.id}/points/${prevPoint.id}`)}
              className="flex items-center gap-1 pl-2 pr-3 py-2 text-[12px] font-medium text-white hover:bg-[#2f3542] disabled:opacity-25 disabled:hover:bg-transparent transition-colors border-r border-[#3a3f4c]">
              <ChevronLeft size={15} />
              Prev
            </button>
            <span className="px-3 py-2 text-[12px] text-[#9ca3af] tabular-nums whitespace-nowrap">
              {pointIndex + 1} <span className="text-[#4b5563]">/</span> {inspection.points.length}
            </span>
            <button disabled={!nextPoint} title={nextPoint?.parameterName}
              onClick={() => nextPoint && navigate(`/inspections/${inspection.id}/points/${nextPoint.id}`)}
              className="flex items-center gap-1 pl-3 pr-2 py-2 text-[12px] font-medium text-white hover:bg-[#2f3542] disabled:opacity-25 disabled:hover:bg-transparent transition-colors border-l border-[#3a3f4c]">
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Drawing (left) + Point details (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          {hasReport && <h3 className="text-white text-[15px] font-semibold mb-3">{docTitle}</h3>}
          <div className={`bg-[#1a1d26] border border-[#2a2d35] rounded-2xl overflow-hidden flex flex-col ${PANEL_H}`}>
            <div className="h-[560px] xl:h-auto xl:flex-1 xl:min-h-0 overflow-y-auto bg-[#0f1117]">
              <iframe src={docUrl} title={docTitle} className="w-full h-full border-0" />
            </div>
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-[#2a2d35]">
              <span className="text-[#6b7280] text-[12px] truncate">{docFileName}</span>
              <a href={docUrl} target="_blank" rel="noreferrer"
                className="shrink-0 text-[#D99E02] text-[12px] hover:text-[#E8B422] transition-colors">Open in new tab</a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {point.type === "Dimension" && (() => {
            const dp = point as DimensionPoint;
            return (
              <div className={`bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4 flex flex-col ${PANEL_H}`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider">Observations</h3>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border shrink-0 ${pc.bg} ${pc.text} ${pc.border}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${pc.dot}`} />
                      {point.status}
                    </span>
                  </div>
                  <button onClick={() => setShowEdit(true)} title="Edit parameter"
                    className="flex items-center gap-1.5 px-2.5 py-1.5 -mr-1 rounded-lg bg-[#232733] border border-[#3a3f4c] text-[#d1d5db] hover:text-white hover:bg-[#2f3542] text-[11px] font-medium transition-colors shrink-0">
                    <Pencil size={12} className="text-[#D99E02]" /> Edit
                  </button>
                </div>

                {/* Instrument — quiet sub-line under the heading */}
                <span className="mt-2 inline-flex items-center gap-1.5 self-start px-2 py-px rounded-full text-[10px] bg-[#13161e] border border-[#2a2d35] text-[#6b7280]">
                  <Ruler size={10} className="text-[#D99E02]/70" />
                  {dp.instrument || "—"}
                </span>

                <div className="mt-5">
                  <DimensionRangeChart point={dp} />
                </div>

                {dp.comment && (
                  <div className="mt-3 flex items-start gap-2 shrink-0">
                    <span className="flex h-[18px] items-center shrink-0">
                      <MessageSquare size={13} className="text-[#6b7280]" />
                    </span>
                    <p className="text-[#9ca3af] text-[12px] leading-[18px]">{dp.comment}</p>
                  </div>
                )}

                <div className="mt-4 flex flex-col flex-1 min-h-0">
                  {/* heading intentionally blank for now — space reserved to keep the rhythm */}
                  <div className="h-[17px] mb-2 shrink-0" aria-hidden />
                  <div className="flex-1 min-h-0 max-h-[300px] xl:max-h-none overflow-y-auto pr-1 grid grid-cols-3 gap-2 auto-rows-min">
                    {dp.observations.map((o, i) => {
                      const photo = dp.photos?.[i];
                      const inRange = o !== null && o >= dp.minRequired && o <= dp.maxRequired;
                      return (
                        <div key={i} className="bg-[#13161e] border border-[#2a2d35] rounded-lg overflow-hidden">
                          {photo ? (
                            <button type="button"
                              onClick={() => setLightbox({
                                src: photo, label: `Sample ${i + 1}`, value: o, inRange,
                                range: `${dp.minRequired} – ${dp.maxRequired}`,
                              })}
                              className="block w-full cursor-zoom-in">
                              <img src={photo} alt={`Sample ${i + 1}`} className="w-full h-24 object-cover" />
                            </button>
                          ) : (
                            <div className="w-full h-24 flex items-center justify-center bg-[#0f1117]">
                              <Camera size={16} className="text-[#3a3d45]" />
                            </div>
                          )}
                          <div className="flex items-center justify-between px-2 py-1">
                            <span className="text-[#6b7280] text-[10px]">S{i + 1}</span>
                            <span className={`text-[11px] font-medium ${o === null ? "text-[#3a3d45]" : inRange ? "text-green-400" : "text-red-400"}`}>
                              {o === null ? "—" : o}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {point.type === "Visual" && (() => {
            const vp = point as VisualPoint;
            return (
              <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4">
                <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Visual Check</h3>
                <div className="space-y-3">
                  <div className="px-3 py-2 bg-[#13161e] border border-[#2a2d35] rounded-lg">
                    <p className="text-[#6b7280] text-[10px] mb-1">Instrument</p>
                    <p className="text-white text-[13px]">{vp.instrument || "—"}</p>
                  </div>
                  <div className="px-3 py-2 bg-[#13161e] border border-[#2a2d35] rounded-lg flex items-center gap-2">
                    <Camera size={14} className="text-[#6b7280]" />
                    <span className="text-[#6b7280] text-[12px]">{vp.photo ? "Photo attached" : "No photo"}</span>
                  </div>
                </div>
              </div>
            );
          })()}

          {point.type === "Test/Reports" && (() => {
            const tp = point as TestReportPoint;
            return tp.nrReason ? (
              <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4">
                <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Test / Reports</h3>
                <div className="px-3 py-2 bg-amber-500/5 border border-amber-500/20 rounded-lg">
                  <p className="text-[#6b7280] text-[10px] mb-1">N/R Reason</p>
                  <p className="text-amber-400 text-[12px]">{tp.nrReason}</p>
                </div>
              </div>
            ) : null;
          })()}

          {point.type !== "Dimension" && "comment" in point && point.comment && (
            <div className="bg-[#1a1d26] border border-[#2a2d35] rounded-2xl p-4">
              <h3 className="text-[#9ca3af] text-[11px] font-semibold uppercase tracking-wider mb-3">Comment</h3>
              <div className="flex items-start gap-2">
                <span className="flex h-[18px] items-center shrink-0">
                  <MessageSquare size={13} className="text-[#6b7280]" />
                </span>
                <p className="text-[#9ca3af] text-[12px] leading-[18px]">{point.comment}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showEdit && (
        <AddInspectionPointModal existing={point} onClose={() => setShowEdit(false)} onAdd={handleSavePoint} />
      )}

      {/* Sample photo overlay */}
      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label={lightbox.label}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-6">
          <div onClick={e => e.stopPropagation()} className="relative max-w-[90vw]">
            <img src={lightbox.src} alt={lightbox.label}
              className="max-w-[90vw] max-h-[80vh] object-contain rounded-xl border border-[#2a2d35]" />
            <div className="mt-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-[#9ca3af] text-[13px] shrink-0">{lightbox.label}</span>
                <span className={`shrink-0 px-2 py-0.5 rounded-full text-[12px] font-semibold border ${
                  lightbox.value === null ? "bg-[#1a1d26] text-[#6b7280] border-[#2a2d35]"
                  : lightbox.inRange ? "bg-green-500/10 text-green-400 border-green-500/20"
                  : "bg-red-500/10 text-red-400 border-red-500/20"}`}>
                  {lightbox.value === null ? "Not measured" : lightbox.value}
                </span>
                <span className="text-[#6b7280] text-[12px] truncate">Tolerance {lightbox.range}</span>
              </div>
              <a href={lightbox.src} target="_blank" rel="noreferrer"
                className="shrink-0 text-[#D99E02] text-[12px] hover:text-[#E8B422] transition-colors">Open original</a>
            </div>
            <button type="button" onClick={() => setLightbox(null)} aria-label="Close"
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-[#1a1d26] border border-[#3a3f4c] text-[#9ca3af] hover:text-white hover:bg-[#2f3542] flex items-center justify-center transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
